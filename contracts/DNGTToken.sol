// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

contract DNGTToken is ERC20, AccessControl {
    bytes32 public constant SALE_ROLE = keccak256("SALE_ROLE");

    uint256 public constant TOTAL_SUPPLY = 4_100_000_000 ether;

    uint256 public constant SALE_ALLOCATION = 2_050_000_000 ether;
    uint256 public constant LIQUIDITY_ALLOCATION = 615_000_000 ether;
    uint256 public constant TREASURY_ALLOCATION = 615_000_000 ether;
    uint256 public constant COMMUNITY_ALLOCATION = 410_000_000 ether;
    uint256 public constant TEAM_ALLOCATION = 410_000_000 ether;

    // 13 October 2026, 00:00:00 UTC
    uint256 public constant UNLOCK_TIMESTAMP = 1791849600;

    error TransfersLocked();
    error InvalidAllocation();
    error ZeroAddress();
    error SaleContractAlreadySet();
    error SaleAllocationAlreadyTransferred();

    address public immutable liquidityWallet;
    address public immutable treasuryWallet;
    address public immutable communityWallet;
    address public immutable teamWallet;

    address public saleContract;
    bool public saleContractSet;
    bool public saleAllocationTransferred;

    constructor(
        address admin,
        address liquidityWallet_,
        address treasuryWallet_,
        address communityWallet_,
        address teamWallet_
    ) ERC20("DNGT", "DNGT") {
        if (
            admin == address(0) || liquidityWallet_ == address(0) || treasuryWallet_ == address(0)
                || communityWallet_ == address(0) || teamWallet_ == address(0)
        ) {
            revert ZeroAddress();
        }

        liquidityWallet = liquidityWallet_;
        treasuryWallet = treasuryWallet_;
        communityWallet = communityWallet_;
        teamWallet = teamWallet_;

        _grantRole(DEFAULT_ADMIN_ROLE, admin);

        // The fixed 2.05B sale allocation initially sits here.
        _mint(address(this), SALE_ALLOCATION);

        _mint(liquidityWallet_, LIQUIDITY_ALLOCATION);
        _mint(treasuryWallet_, TREASURY_ALLOCATION);
        _mint(communityWallet_, COMMUNITY_ALLOCATION);
        _mint(teamWallet_, TEAM_ALLOCATION);

        if (totalSupply() != TOTAL_SUPPLY) {
            revert InvalidAllocation();
        }
    }

    /**
     * @notice Set the primary-sale contract exactly once.
     */
    function setSaleContract(address saleContract_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (saleContractSet) {
            revert SaleContractAlreadySet();
        }

        if (saleContract_ == address(0)) {
            revert ZeroAddress();
        }

        saleContract = saleContract_;
        saleContractSet = true;

        _grantRole(SALE_ROLE, saleContract_);
    }

    /**
     * @notice One-time transfer of the fixed 2.05B sale allocation
     * from the token contract to the Sale Contract.
     *
     * This is an initialization operation, not a settlement operation.
     */
    function initializeSaleAllocation() external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (!saleContractSet) {
            revert ZeroAddress();
        }

        if (saleAllocationTransferred) {
            revert SaleAllocationAlreadyTransferred();
        }

        saleAllocationTransferred = true;

        _transfer(address(this), saleContract, SALE_ALLOCATION);
    }

    /**
     * @notice Release purchased DNGT from the Sale Contract's
     * fixed sale allocation.
     */
    function releaseSaleTokens(address buyer, uint256 amount) external onlyRole(SALE_ROLE) {
        if (buyer == address(0)) {
            revert ZeroAddress();
        }

        // The authorized Sale Contract owns the sale allocation.
        // It is therefore the sender of the DNGT being released.
        _transfer(msg.sender, buyer, amount);
    }

    function _update(address from, address to, uint256 amount) internal override {
        if (block.timestamp < UNLOCK_TIMESTAMP) {
            bool isMint = from == address(0);
            bool isBurn = to == address(0);

            // Before the unlock date, only an authorized Sale Contract
            // may distribute tokens from its own balance to a buyer.
            bool isSaleRelease = hasRole(SALE_ROLE, msg.sender) && from == msg.sender && to != address(0);

            // One-time initial movement of the fixed sale allocation
            // from this token contract into the Sale Contract.
            bool isSaleInitialization =
                hasRole(DEFAULT_ADMIN_ROLE, msg.sender) && from == address(this) && to == saleContract;

            if (!isMint && !isBurn && !isSaleRelease && !isSaleInitialization) {
                revert TransfersLocked();
            }
        }

        super._update(from, to, amount);
    }
}
