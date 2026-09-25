// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IDNGTToken {
    function releaseSaleTokens(address buyer, uint256 amount) external;

    function balanceOf(address account) external view returns (uint256);
}

contract DNGTSale is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant SALE_ADMIN_ROLE = keccak256("SALE_ADMIN_ROLE");

    uint256 public constant SALE_ALLOCATION = 2_050_000_000 ether;

    uint256 public constant USDC_DECIMALS = 6;

    IDNGTToken public immutable dngtToken;
    IERC20 public immutable usdc;

    address public immutable liquidityManager;
    address public immutable treasurySafe;

    // USDC required for 1 DNGT.
    // Example:
    // 0.00375 USDC = 3750
    // because USDC has 6 decimals.
    uint256 public immutable pricePerDNGT;

    uint256 public totalReleased;
    uint256 public totalUSDCReceived;

    mapping(bytes32 => bool) public settledPurchases;

    error ZeroAddress();
    error ZeroAmount();
    error InvalidPurchaseId();
    error PurchaseAlreadySettled();
    error SaleAllocationExceeded();
    error InsufficientSaleTokens();
    error InvalidPrice();
    error InvalidUSDCAmount();
    error InvalidBuyer();
    error PaymentFailed();
    error TokenReleaseFailed();

    event TokensPurchased(
        bytes32 indexed purchaseId,
        address indexed buyer,
        uint256 dngtAmount,
        uint256 usdcAmount,
        uint256 liquidityUSDC,
        uint256 treasuryUSDC
    );

    event SalePaused(address indexed account);

    event SaleUnpaused(address indexed account);

    constructor(
        address admin,
        address saleAdmin,
        address dngtToken_,
        address usdc_,
        address liquidityManager_,
        address treasurySafe_,
        uint256 pricePerDNGT_
    ) {
        if (
            admin == address(0) || saleAdmin == address(0) || dngtToken_ == address(0) || usdc_ == address(0)
                || liquidityManager_ == address(0) || treasurySafe_ == address(0)
        ) {
            revert ZeroAddress();
        }

        if (pricePerDNGT_ == 0) {
            revert InvalidPrice();
        }

        dngtToken = IDNGTToken(dngtToken_);
        usdc = IERC20(usdc_);

        liquidityManager = liquidityManager_;
        treasurySafe = treasurySafe_;
        pricePerDNGT = pricePerDNGT_;

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(SALE_ADMIN_ROLE, saleAdmin);
    }

    /**
     * @notice Buy DNGT with USDC.
     *
     * The buyer must first approve this contract
     * to spend the required USDC.
     *
     * USDC is immediately split:
     * 50% -> Liquidity Manager
     * 50% -> Treasury Safe
     *
     * DNGT is immediately released to the buyer.
     */
    function buy(bytes32 purchaseId, address buyer, uint256 dngtAmount) external nonReentrant whenNotPaused {
        if (purchaseId == bytes32(0)) {
            revert InvalidPurchaseId();
        }

        if (buyer == address(0)) {
            revert InvalidBuyer();
        }

        if (dngtAmount == 0) {
            revert ZeroAmount();
        }

        if (settledPurchases[purchaseId]) {
            revert PurchaseAlreadySettled();
        }

        if (totalReleased + dngtAmount > SALE_ALLOCATION) {
            revert SaleAllocationExceeded();
        }

        if (dngtToken.balanceOf(address(this)) < dngtAmount) {
            revert InsufficientSaleTokens();
        }

        uint256 usdcAmount = _calculateUSDCAmount(dngtAmount);

        if (usdcAmount == 0) {
            revert InvalidUSDCAmount();
        }

        uint256 liquidityAmount = usdcAmount / 2;
        uint256 treasuryAmount = usdcAmount - liquidityAmount;

        settledPurchases[purchaseId] = true;
        totalReleased += dngtAmount;
        totalUSDCReceived += usdcAmount;

        if (!usdc.transferFrom(msg.sender, liquidityManager, liquidityAmount)) {
            revert PaymentFailed();
        }

        if (!usdc.transferFrom(msg.sender, treasurySafe, treasuryAmount)) {
            revert PaymentFailed();
        }

        try dngtToken.releaseSaleTokens(buyer, dngtAmount) {
        // Successful release.
        }
        catch {
            revert TokenReleaseFailed();
        }

        emit TokensPurchased(purchaseId, buyer, dngtAmount, usdcAmount, liquidityAmount, treasuryAmount);
    }

    /**
     * @notice Calculate the USDC cost of a DNGT amount.
     */
    function quote(uint256 dngtAmount) external view returns (uint256) {
        return _calculateUSDCAmount(dngtAmount);
    }

    /**
     * @notice Remaining DNGT available for sale.
     */
    function remainingSaleTokens() external view returns (uint256) {
        return SALE_ALLOCATION - totalReleased;
    }

    /**
     * @notice Pause new purchases.
     */
    function pause() external onlyRole(SALE_ADMIN_ROLE) {
        _pause();

        emit SalePaused(msg.sender);
    }

    /**
     * @notice Resume purchases.
     */
    function unpause() external onlyRole(SALE_ADMIN_ROLE) {
        _unpause();

        emit SaleUnpaused(msg.sender);
    }

    function _calculateUSDCAmount(uint256 dngtAmount) internal view returns (uint256) {
        return (dngtAmount * pricePerDNGT) / 1 ether;
    }
}
