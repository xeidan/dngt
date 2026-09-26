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
    bytes32 public constant SETTLEMENT_ROLE = keccak256("SETTLEMENT_ROLE");

    uint256 public constant SALE_ALLOCATION = 2_050_000_000 ether;
    uint256 public constant USDC_DECIMALS = 6;

    IDNGTToken public immutable dngtToken;
    IERC20 public immutable usdc;

    address public immutable paymentWallet;
    address public immutable liquidityManager;
    address public immutable treasurySafe;

    // USDC required for 1 DNGT.
    // Example:
    // 0.00375 USDC = 3750 USDC base units.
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
        address settlementSigner,
        address dngtToken_,
        address usdc_,
        address paymentWallet_,
        address liquidityManager_,
        address treasurySafe_,
        uint256 pricePerDNGT_
    ) {
        if (
            admin == address(0) ||
            saleAdmin == address(0) ||
            settlementSigner == address(0) ||
            dngtToken_ == address(0) ||
            usdc_ == address(0) ||
            paymentWallet_ == address(0) ||
            liquidityManager_ == address(0) ||
            treasurySafe_ == address(0)
        ) {
            revert ZeroAddress();
        }

        if (pricePerDNGT_ == 0) {
            revert InvalidPrice();
        }

        dngtToken = IDNGTToken(dngtToken_);
        usdc = IERC20(usdc_);

        paymentWallet = paymentWallet_;
        liquidityManager = liquidityManager_;
        treasurySafe = treasurySafe_;
        pricePerDNGT = pricePerDNGT_;

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(SALE_ADMIN_ROLE, saleAdmin);
        _grantRole(SETTLEMENT_ROLE, settlementSigner);
    }

    /**
     * @notice Settle a verified off-chain payment.
     *
     * The buyer has already paid USDC to paymentWallet.
     *
     * This function pulls the required USDC from paymentWallet
     * using the allowance previously granted to this contract.
     *
     * USDC:
     * 50% -> Liquidity Manager
     * 50% -> Treasury Safe
     *
     * DNGT:
     * Sale Contract -> Buyer
     */
    function settle(
        bytes32 purchaseId,
        address buyer,
        uint256 dngtAmount
    ) external onlyRole(SETTLEMENT_ROLE) nonReentrant whenNotPaused {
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

        // Mark the purchase before external calls.
        settledPurchases[purchaseId] = true;

        totalReleased += dngtAmount;
        totalUSDCReceived += usdcAmount;

        // Pull USDC from the payment wallet.
        if (
            !usdc.transferFrom(
                paymentWallet,
                liquidityManager,
                liquidityAmount
            )
        ) {
            revert PaymentFailed();
        }

        if (
            !usdc.transferFrom(
                paymentWallet,
                treasurySafe,
                treasuryAmount
            )
        ) {
            revert PaymentFailed();
        }

        // Release DNGT from this Sale contract to the buyer.
        try dngtToken.releaseSaleTokens(buyer, dngtAmount) {
            // Successful release.
        } catch {
            revert TokenReleaseFailed();
        }

        emit TokensPurchased(
            purchaseId,
            buyer,
            dngtAmount,
            usdcAmount,
            liquidityAmount,
            treasuryAmount
        );
    }

    /**
     * @notice Calculate the USDC cost of a DNGT amount.
     */
    function quote(uint256 dngtAmount)
        external
        view
        returns (uint256)
    {
        return _calculateUSDCAmount(dngtAmount);
    }

    /**
     * @notice Remaining DNGT available for sale.
     */
    function remainingSaleTokens()
        external
        view
        returns (uint256)
    {
        return SALE_ALLOCATION - totalReleased;
    }

    /**
     * @notice Pause new settlements.
     */
    function pause()
        external
        onlyRole(SALE_ADMIN_ROLE)
    {
        _pause();

        emit SalePaused(msg.sender);
    }

    /**
     * @notice Resume settlements.
     */
    function unpause()
        external
        onlyRole(SALE_ADMIN_ROLE)
    {
        _unpause();

        emit SaleUnpaused(msg.sender);
    }

    function _calculateUSDCAmount(uint256 dngtAmount)
        internal
        view
        returns (uint256)
    {
        return (dngtAmount * pricePerDNGT) / 1 ether;
    }
}