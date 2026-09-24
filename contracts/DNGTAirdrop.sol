// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {MerkleProof} from "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract DNGTAirdrop is AccessControl, ReentrancyGuard {
    bytes32 public constant ROOT_ADMIN_ROLE =
        keccak256("ROOT_ADMIN_ROLE");

    IERC20 public immutable dngtToken;

    uint256 public immutable claimStart;
    uint256 public immutable claimEnd;

    bytes32 public merkleRoot;
    bool public rootLocked;

    mapping(uint256 => uint256) private claimedBitMap;

    error ZeroAddress();
    error InvalidClaimWindow();
    error InvalidRoot();
    error RootAlreadyLocked();
    error ClaimsStarted();
    error ClaimsNotStarted();
    error ClaimsEnded();
    error AlreadyClaimed();
    error InvalidProof();
    error ZeroAmount();
    error InsufficientTokenBalance();
    error RecoveryLocked();

    event MerkleRootSet(bytes32 indexed merkleRoot);

    event MerkleRootLocked(
        bytes32 indexed merkleRoot
    );

    event Claimed(
        uint256 indexed index,
        address indexed account,
        uint256 amount
    );

    constructor(
        address admin,
        address rootAdmin,
        address dngtToken_,
        uint256 claimStart_,
        uint256 claimEnd_
    ) {
        if (
            admin == address(0) ||
            rootAdmin == address(0) ||
            dngtToken_ == address(0)
        ) {
            revert ZeroAddress();
        }

        if (
            claimStart_ == 0 ||
            claimEnd_ <= claimStart_
        ) {
            revert InvalidClaimWindow();
        }

        dngtToken = IERC20(dngtToken_);

        claimStart = claimStart_;
        claimEnd = claimEnd_;

        _grantRole(
            DEFAULT_ADMIN_ROLE,
            admin
        );

        _grantRole(
            ROOT_ADMIN_ROLE,
            rootAdmin
        );
    }

    /**
     * @notice Set the Merkle root before claims begin.
     * @dev The root can only be changed until it is locked.
     */
    function setMerkleRoot(bytes32 root)
        external
        onlyRole(ROOT_ADMIN_ROLE)
    {
        if (root == bytes32(0)) {
            revert InvalidRoot();
        }

        if (rootLocked) {
            revert RootAlreadyLocked();
        }

        if (block.timestamp >= claimStart) {
            revert ClaimsStarted();
        }

        merkleRoot = root;

        emit MerkleRootSet(root);
    }

    /**
     * @notice Permanently lock the Merkle root.
     * @dev Must happen before claims begin.
     */
    function lockMerkleRoot()
        external
        onlyRole(ROOT_ADMIN_ROLE)
    {
        if (merkleRoot == bytes32(0)) {
            revert InvalidRoot();
        }

        if (rootLocked) {
            revert RootAlreadyLocked();
        }

        if (block.timestamp >= claimStart) {
            revert ClaimsStarted();
        }

        rootLocked = true;

        emit MerkleRootLocked(
            merkleRoot
        );
    }

    /**
     * @notice Claim an allocation using a valid Merkle proof.
     *
     * Leaf:
     *
     * keccak256(
     *     bytes.concat(
     *         keccak256(
     *             abi.encode(
     *                 index,
     *                 account,
     *                 amount
     *             )
     *         )
     *     )
     * )
     */
    function claim(
        uint256 index,
        address account,
        uint256 amount,
        bytes32[] calldata merkleProof
    )
        external
        nonReentrant
    {
        if (block.timestamp < claimStart) {
            revert ClaimsNotStarted();
        }

        if (block.timestamp >= claimEnd) {
            revert ClaimsEnded();
        }

        if (amount == 0) {
            revert ZeroAmount();
        }

        if (account == address(0)) {
            revert ZeroAddress();
        }

        if (account != msg.sender) {
            revert InvalidProof();
        }

        if (
            merkleRoot == bytes32(0) ||
            !rootLocked
        ) {
            revert InvalidProof();
        }

        if (isClaimed(index)) {
            revert AlreadyClaimed();
        }

        bytes32 leaf = keccak256(
            bytes.concat(
                keccak256(
                    abi.encode(
                        index,
                        account,
                        amount
                    )
                )
            )
        );

        if (
            !MerkleProof.verify(
                merkleProof,
                merkleRoot,
                leaf
            )
        ) {
            revert InvalidProof();
        }

        if (
            dngtToken.balanceOf(
                address(this)
            ) < amount
        ) {
            revert InsufficientTokenBalance();
        }

        // Mark the allocation as claimed
        // before the external token transfer.
        _setClaimed(index);

        if (
            !dngtToken.transfer(
                account,
                amount
            )
        ) {
            revert InsufficientTokenBalance();
        }

        emit Claimed(
            index,
            account,
            amount
        );
    }

    /**
     * @notice Check whether an allocation
     *         index has already been claimed.
     */
    function isClaimed(
        uint256 index
    )
        public
        view
        returns (bool)
    {
        uint256 wordIndex = index / 256;
        uint256 bitIndex = index % 256;

        uint256 word =
            claimedBitMap[wordIndex];

        return (
            word &
            (uint256(1) << bitIndex)
        ) != 0;
    }

    /**
     * @notice Count claimed entries.
     * @dev Intended for off-chain monitoring.
     */
    function claimedCount(
        uint256 totalEntries
    )
        external
        view
        returns (uint256 count)
    {
        for (
            uint256 i = 0;
            i < totalEntries;
            i++
        ) {
            if (isClaimed(i)) {
                count++;
            }
        }
    }

    /**
     * @notice Recover ERC20 tokens.
     *
     * DNGT cannot be recovered while claims
     * are live.
     *
     * After claimEnd, remaining DNGT may
     * be recovered by the admin.
     */
    function recoverERC20(
        address token,
        address to,
        uint256 amount
    )
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        if (token == address(0)) {
            revert ZeroAddress();
        }

        if (to == address(0)) {
            revert ZeroAddress();
        }

        if (amount == 0) {
            revert ZeroAmount();
        }

        if (token == address(dngtToken)) {
            if (
                block.timestamp >= claimStart &&
                block.timestamp < claimEnd
            ) {
                revert RecoveryLocked();
            }
        }

        if (
            !IERC20(token).transfer(
                to,
                amount
            )
        ) {
            revert InsufficientTokenBalance();
        }
    }

    /**
     * @dev Mark an allocation index as claimed.
     */
    function _setClaimed(
        uint256 index
    )
        internal
    {
        uint256 wordIndex = index / 256;
        uint256 bitIndex = index % 256;

        claimedBitMap[wordIndex] |=
            (uint256(1) << bitIndex);
    }
}