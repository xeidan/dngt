// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IDNGTToken {
    function releaseSaleTokens(address buyer, uint256 amount) external;
    function balanceOf(address account) external view returns (uint256);
}

contract DNGTSale is AccessControl {
    bytes32 public constant SETTLEMENT_ROLE = keccak256("SETTLEMENT_ROLE");

    uint256 public constant SALE_ALLOCATION = 2_050_000_000 ether;

    IDNGTToken public immutable dngtToken;

    uint256 public totalReleased;

    mapping(bytes32 => bool) public settledPurchases;

    error ZeroAddress();
    error ZeroAmount();
    error PurchaseAlreadySettled();
    error SaleAllocationExceeded();
    error InsufficientSaleTokens();
    error InvalidPurchaseId();

    event TokensReleased(
        bytes32 indexed purchaseId, address indexed buyer, uint256 amount, address indexed settlementExecutor
    );

    constructor(address admin, address settlementSigner, address dngtToken_) {
        if (admin == address(0) || settlementSigner == address(0) || dngtToken_ == address(0)) {
            revert ZeroAddress();
        }

        dngtToken = IDNGTToken(dngtToken_);

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(SETTLEMENT_ROLE, settlementSigner);
    }

    /**
     * @notice Release purchased DNGT to a buyer.
     *
     * The backend calls this only after it has independently
     * verified the buyer's USDC payment.
     *
     * Every purchaseId can only be used once.
     */
    function releaseTokens(bytes32 purchaseId, address buyer, uint256 amount) external onlyRole(SETTLEMENT_ROLE) {
        if (purchaseId == bytes32(0)) {
            revert InvalidPurchaseId();
        }

        if (buyer == address(0)) {
            revert ZeroAddress();
        }

        if (amount == 0) {
            revert ZeroAmount();
        }

        if (settledPurchases[purchaseId]) {
            revert PurchaseAlreadySettled();
        }

        if (totalReleased + amount > SALE_ALLOCATION) {
            revert SaleAllocationExceeded();
        }

        if (dngtToken.balanceOf(address(this)) < amount) {
            revert InsufficientSaleTokens();
        }

        settledPurchases[purchaseId] = true;
        totalReleased += amount;

        dngtToken.releaseSaleTokens(buyer, amount);

        emit TokensReleased(purchaseId, buyer, amount, msg.sender);
    }

    /**
     * @notice Remaining DNGT available for primary-sale settlement.
     */
    function remainingSaleTokens() external view returns (uint256) {
        return SALE_ALLOCATION - totalReleased;
    }
}
