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
    error AirdropContractAlreadySet();
    error LiquidityManagerAlreadySet();
    error SaleAllocationAlreadyTransferred();
    error CommunityAllocationAlreadyTransferred();
    error LiquidityAllocationAlreadyTransferred();

    address public immutable liquidityWallet;
    address public immutable treasuryWallet;
    address public immutable communityWallet;
    address public immutable teamWallet;

    address public saleContract;
    address public airdropContract;
    address public liquidityManager;

    bool public saleContractSet;
    bool public airdropContractSet;
    bool public liquidityManagerSet;

    bool public saleAllocationTransferred;
    bool public communityAllocationTransferred;
    bool public liquidityAllocationTransferred;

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

        // Sale + Community allocations initially remain in the token.
        _mint(address(this), SALE_ALLOCATION + COMMUNITY_ALLOCATION);

        // Liquidity allocation.
        _mint(liquidityWallet_, LIQUIDITY_ALLOCATION);

        // Treasury allocation.
        _mint(treasuryWallet_, TREASURY_ALLOCATION);

        // Team allocation.
        _mint(teamWallet_, TEAM_ALLOCATION);

        if (totalSupply() != TOTAL_SUPPLY) {
            revert InvalidAllocation();
        }
    }

    /**
     * @notice Configure Sale Contract exactly once.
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
     * @notice Configure Airdrop Contract exactly once.
     */
    function setAirdropContract(address airdropContract_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (airdropContractSet) {
            revert AirdropContractAlreadySet();
        }

        if (airdropContract_ == address(0)) {
            revert ZeroAddress();
        }

        airdropContract = airdropContract_;
        airdropContractSet = true;
    }

    /**
     * @notice Configure Liquidity Manager exactly once.
     */
    function setLiquidityManager(address liquidityManager_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (liquidityManagerSet) {
            revert LiquidityManagerAlreadySet();
        }

        if (liquidityManager_ == address(0)) {
            revert ZeroAddress();
        }

        liquidityManager = liquidityManager_;
        liquidityManagerSet = true;
    }

    /**
     * @notice Move the fixed Sale allocation to Sale Contract.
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
     * @notice Move the fixed Community allocation to Airdrop Contract.
     */
    function initializeCommunityAllocation() external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (!airdropContractSet) {
            revert ZeroAddress();
        }

        if (communityAllocationTransferred) {
            revert CommunityAllocationAlreadyTransferred();
        }

        communityAllocationTransferred = true;

        _transfer(address(this), airdropContract, COMMUNITY_ALLOCATION);
    }

    /**
     * @notice Move the fixed Liquidity allocation to Liquidity Manager.
     */
    function initializeLiquidityAllocation() external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (!liquidityManagerSet) {
            revert ZeroAddress();
        }

        if (liquidityAllocationTransferred) {
            revert LiquidityAllocationAlreadyTransferred();
        }

        liquidityAllocationTransferred = true;

        _transfer(liquidityWallet, liquidityManager, LIQUIDITY_ALLOCATION);
    }

    /**
     * @notice Release purchased DNGT from Sale Contract.
     */
    function releaseSaleTokens(address buyer, uint256 amount) external onlyRole(SALE_ROLE) {
        if (buyer == address(0)) {
            revert ZeroAddress();
        }

        _transfer(msg.sender, buyer, amount);
    }

    /**
     * @dev Lock ordinary transfers until October 13, 2026.
     */
    function _update(address from, address to, uint256 amount) internal override {
        if (block.timestamp < UNLOCK_TIMESTAMP) {
            bool isMint = from == address(0);
            bool isBurn = to == address(0);

            bool isSaleRelease = hasRole(SALE_ROLE, msg.sender) && from == msg.sender && to != address(0);

            bool isSaleInitialization =
                hasRole(DEFAULT_ADMIN_ROLE, msg.sender) && from == address(this) && to == saleContract;

            bool isCommunityInitialization =
                hasRole(DEFAULT_ADMIN_ROLE, msg.sender) && from == address(this) && to == airdropContract;

            bool isLiquidityInitialization =
                hasRole(DEFAULT_ADMIN_ROLE, msg.sender) && from == liquidityWallet && to == liquidityManager;

            /*
             * Treasury, team, community and liquidity wallets
             * cannot move tokens before unlock.
             */
            if (
                !isMint && !isBurn && !isSaleRelease && !isSaleInitialization && !isCommunityInitialization
                    && !isLiquidityInitialization
            ) {
                revert TransfersLocked();
            }
        }

        super._update(from, to, amount);
    }
}
