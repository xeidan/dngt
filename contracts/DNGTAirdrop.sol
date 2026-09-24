// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {MerkleProof} from "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract DNGTAirdrop is AccessControl, ReentrancyGuard {
    bytes32 public constant CAMPAIGN_ADMIN_ROLE =
        keccak256("CAMPAIGN_ADMIN_ROLE");

    IERC20 public immutable dngtToken;

    struct Campaign {
        uint256 claimStart;
        uint256 claimEnd;
        uint256 allocationPool;
        uint256 totalClaimed;
        bytes32 merkleRoot;
        bool rootLocked;
        bool active;
    }

    mapping(uint256 => Campaign) public campaigns;

    mapping(uint256 => mapping(uint256 => uint256))
        private claimedBitMap;

    uint256 public campaignCount;

    error ZeroAddress();
    error InvalidCampaignWindow();
    error InvalidRoot();
    error CampaignNotFound();
    error CampaignAlreadyActive();
    error CampaignNotActive();
    error CampaignAlreadyEnded();
    error ClaimsNotStarted();
    error ClaimsEnded();
    error RootAlreadyLocked();
    error ClaimsAlreadyStarted();
    error AlreadyClaimed();
    error InvalidProof();
    error ZeroAmount();
    error InvalidAllocationPool();
    error InsufficientTokenBalance();
    error AllocationExceeded();
    error RecoveryLocked();
    error CampaignStillActive();

    event CampaignCreated(
        uint256 indexed campaignId,
        uint256 claimStart,
        uint256 claimEnd,
        uint256 allocationPool
    );

    event MerkleRootSet(
        uint256 indexed campaignId,
        bytes32 indexed merkleRoot
    );

    event MerkleRootLocked(
        uint256 indexed campaignId,
        bytes32 indexed merkleRoot
    );

    event CampaignActivated(
        uint256 indexed campaignId
    );

    event CampaignClosed(
        uint256 indexed campaignId
    );

    event Claimed(
        uint256 indexed campaignId,
        uint256 indexed index,
        address indexed account,
        uint256 amount
    );

   event PromotionalTransfer(
    address indexed to,
    uint256 amount,
    bytes32 indexed transferId
);

    constructor(
        address admin,
        address campaignAdmin,
        address dngtToken_
    ) {
        if (
            admin == address(0) ||
            campaignAdmin == address(0) ||
            dngtToken_ == address(0)
        ) {
            revert ZeroAddress();
        }

        dngtToken = IERC20(dngtToken_);

        _grantRole(
            DEFAULT_ADMIN_ROLE,
            admin
        );

        _grantRole(
            CAMPAIGN_ADMIN_ROLE,
            campaignAdmin
        );
    }

    function createCampaign(
        uint256 claimStart,
        uint256 claimEnd,
        uint256 allocationPool
    )
        external
        onlyRole(CAMPAIGN_ADMIN_ROLE)
        returns (uint256 campaignId)
    {
        if (
            claimStart == 0 ||
            claimEnd <= claimStart
        ) {
            revert InvalidCampaignWindow();
        }

        if (allocationPool == 0) {
            revert InvalidAllocationPool();
        }

        campaignId = campaignCount;

        campaignCount++;

        campaigns[campaignId] = Campaign({
            claimStart: claimStart,
            claimEnd: claimEnd,
            allocationPool: allocationPool,
            totalClaimed: 0,
            merkleRoot: bytes32(0),
            rootLocked: false,
            active: false
        });

        emit CampaignCreated(
            campaignId,
            claimStart,
            claimEnd,
            allocationPool
        );
    }

    function setMerkleRoot(
        uint256 campaignId,
        bytes32 root
    )
        external
        onlyRole(CAMPAIGN_ADMIN_ROLE)
    {
        Campaign storage campaign =
            _campaign(campaignId);

        if (root == bytes32(0)) {
            revert InvalidRoot();
        }

        if (campaign.rootLocked) {
            revert RootAlreadyLocked();
        }

        if (
            block.timestamp >= campaign.claimStart
        ) {
            revert ClaimsAlreadyStarted();
        }

        campaign.merkleRoot = root;

        emit MerkleRootSet(
            campaignId,
            root
        );
    }

    function lockMerkleRoot(
        uint256 campaignId
    )
        external
        onlyRole(CAMPAIGN_ADMIN_ROLE)
    {
        Campaign storage campaign =
            _campaign(campaignId);

        if (campaign.merkleRoot == bytes32(0)) {
            revert InvalidRoot();
        }

        if (campaign.rootLocked) {
            revert RootAlreadyLocked();
        }

        if (
            block.timestamp >= campaign.claimStart
        ) {
            revert ClaimsAlreadyStarted();
        }

        campaign.rootLocked = true;

        emit MerkleRootLocked(
            campaignId,
            campaign.merkleRoot
        );
    }

    function activateCampaign(
        uint256 campaignId
    )
        external
        onlyRole(CAMPAIGN_ADMIN_ROLE)
    {
        Campaign storage campaign =
            _campaign(campaignId);

        if (campaign.active) {
            revert CampaignAlreadyActive();
        }

        if (!campaign.rootLocked) {
            revert InvalidRoot();
        }

        if (
            block.timestamp >= campaign.claimEnd
        ) {
            revert CampaignAlreadyEnded();
        }

        campaign.active = true;

        emit CampaignActivated(
            campaignId
        );
    }

    function closeCampaign(
        uint256 campaignId
    )
        external
        onlyRole(CAMPAIGN_ADMIN_ROLE)
    {
        Campaign storage campaign =
            _campaign(campaignId);

        if (!campaign.active) {
            revert CampaignNotActive();
        }

        campaign.active = false;

        emit CampaignClosed(
            campaignId
        );
    }

    function claim(
        uint256 campaignId,
        uint256 index,
        address account,
        uint256 amount,
        bytes32[] calldata merkleProof
    )
        external
        nonReentrant
    {
        Campaign storage campaign =
            _campaign(campaignId);

        if (!campaign.active) {
            revert CampaignNotActive();
        }

        if (
            block.timestamp < campaign.claimStart
        ) {
            revert ClaimsNotStarted();
        }

        if (
            block.timestamp >= campaign.claimEnd
        ) {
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
            campaign.merkleRoot == bytes32(0) ||
            !campaign.rootLocked
        ) {
            revert InvalidProof();
        }

        if (
            isClaimed(
                campaignId,
                index
            )
        ) {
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
                campaign.merkleRoot,
                leaf
            )
        ) {
            revert InvalidProof();
        }

        if (
            campaign.totalClaimed + amount >
            campaign.allocationPool
        ) {
            revert AllocationExceeded();
        }

        if (
            dngtToken.balanceOf(
                address(this)
            ) < amount
        ) {
            revert InsufficientTokenBalance();
        }

        _setClaimed(
            campaignId,
            index
        );

        campaign.totalClaimed += amount;

        if (
            !dngtToken.transfer(
                account,
                amount
            )
        ) {
            revert InsufficientTokenBalance();
        }

        emit Claimed(
            campaignId,
            index,
            account,
            amount
        );
    }

    function isClaimed(
        uint256 campaignId,
        uint256 index
    )
        public
        view
        returns (bool)
    {
        uint256 wordIndex =
            index / 256;

        uint256 bitIndex =
            index % 256;

        uint256 word =
            claimedBitMap[campaignId][wordIndex];

        return (
            word &
            (uint256(1) << bitIndex)
        ) != 0;
    }

    function remainingAllocation(
        uint256 campaignId
    )
        external
        view
        returns (uint256)
    {
        Campaign storage campaign =
            _campaign(campaignId);

        return
            campaign.allocationPool -
            campaign.totalClaimed;
    }

   function promotionalTransfer(
    address to,
    uint256 amount,
    bytes32 transferId
)
        external
        onlyRole(CAMPAIGN_ADMIN_ROLE)
        nonReentrant
    {
        if (to == address(0)) {
            revert ZeroAddress();
        }

        if (amount == 0) {
            revert ZeroAmount();
        }

        if (
            dngtToken.balanceOf(
                address(this)
            ) < amount
        ) {
            revert InsufficientTokenBalance();
        }

        if (
            !dngtToken.transfer(
                to,
                amount
            )
        ) {
            revert InsufficientTokenBalance();
        }

        emit PromotionalTransfer(
    to,
    amount,
    transferId
);
    }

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
            for (
                uint256 i = 0;
                i < campaignCount;
                i++
            ) {
                Campaign storage campaign =
                    campaigns[i];

                if (
                    campaign.active &&
                    block.timestamp >=
                        campaign.claimStart &&
                    block.timestamp <
                        campaign.claimEnd
                ) {
                    revert RecoveryLocked();
                }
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

    function _campaign(
        uint256 campaignId
    )
        internal
        view
        returns (Campaign storage campaign)
    {
        if (campaignId >= campaignCount) {
            revert CampaignNotFound();
        }

        campaign = campaigns[campaignId];
    }

    function _setClaimed(
        uint256 campaignId,
        uint256 index
    )
        internal
    {
        uint256 wordIndex =
            index / 256;

        uint256 bitIndex =
            index % 256;

        claimedBitMap[campaignId][wordIndex] |=
            (uint256(1) << bitIndex);
    }
}