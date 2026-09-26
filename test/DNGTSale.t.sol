// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test} from "forge-std/Test.sol";
import {DNGTSale, IDNGTToken} from "../contracts/DNGTSale.sol";

contract MockUSDC {
    string public name = "USD Coin";
    string public symbol = "USDC";
    uint8 public decimals = 6;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address spender, uint256 amount)
        external
        returns (bool)
    {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function transfer(address to, uint256 amount)
        external
        returns (bool)
    {
        if (balanceOf[msg.sender] < amount) {
            return false;
        }

        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;

        return true;
    }

    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) external returns (bool) {
        if (balanceOf[from] < amount) {
            return false;
        }

        if (allowance[from][msg.sender] < amount) {
            return false;
        }

        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;

        return true;
    }
}

contract MockDNGTToken is IDNGTToken {
    mapping(address => uint256) public balanceOf;

    address public saleContract;

    function setSaleContract(address sale) external {
        saleContract = sale;
    }

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function releaseSaleTokens(
        address buyer,
        uint256 amount
    ) external {
        require(msg.sender == saleContract, "NOT_SALE");

        require(
            balanceOf[msg.sender] >= amount,
            "INSUFFICIENT"
        );

        balanceOf[msg.sender] -= amount;
        balanceOf[buyer] += amount;
    }
}

contract DNGTSaleTest is Test {
    DNGTSale public sale;
    MockDNGTToken public token;
    MockUSDC public usdc;

    address public admin = address(1);
    address public saleAdmin = address(2);
    address public settlementSigner = address(3);

    address public paymentWallet = address(4);
    address public liquidityManager = address(5);
    address public treasurySafe = address(6);

    address public buyer = address(7);
    address public attacker = address(8);

    uint256 public constant PRICE = 3_750;

    uint256 public constant DNGT_AMOUNT = 1_000 ether;

    bytes32 public constant PURCHASE_ID =
        keccak256("PURCHASE-001");

    function setUp() public {
        token = new MockDNGTToken();
        usdc = new MockUSDC();

        sale = new DNGTSale(
            admin,
            saleAdmin,
            settlementSigner,
            address(token),
            address(usdc),
            paymentWallet,
            liquidityManager,
            treasurySafe,
            PRICE
        );

        token.setSaleContract(address(sale));

        token.mint(
            address(sale),
            2_050_000_000 ether
        );

        // Simulate the buyer having already paid
        // USDC into the payment wallet.
        uint256 usdcAmount =
            sale.quote(DNGT_AMOUNT);

        usdc.mint(paymentWallet, usdcAmount);

        // The payment wallet gives the Sale contract
        // permission to pull its USDC.
        vm.prank(paymentWallet);

        usdc.approve(
            address(sale),
            usdcAmount
        );
    }

    function testSaleHasFullAllocation() public {
        assertEq(
            token.balanceOf(address(sale)),
            2_050_000_000 ether
        );

        assertEq(
            sale.remainingSaleTokens(),
            2_050_000_000 ether
        );
    }

    function testQuote() public view {
        uint256 quoteAmount =
            sale.quote(DNGT_AMOUNT);

        assertEq(
            quoteAmount,
            3_750_000
        );
    }

    function testSettlementPullsUSDCFromPaymentWallet()
        public
    {
        uint256 usdcAmount =
            sale.quote(DNGT_AMOUNT);

        uint256 paymentWalletBefore =
            usdc.balanceOf(paymentWallet);

        uint256 liquidityBefore =
            usdc.balanceOf(liquidityManager);

        uint256 treasuryBefore =
            usdc.balanceOf(treasurySafe);

        uint256 dngtBefore =
            token.balanceOf(buyer);

        uint256 liquidityAmount =
            usdcAmount / 2;

        uint256 treasuryAmount =
            usdcAmount - liquidityAmount;

        vm.prank(settlementSigner);

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );

        assertEq(
            usdc.balanceOf(paymentWallet),
            paymentWalletBefore - usdcAmount
        );

        assertEq(
            usdc.balanceOf(liquidityManager),
            liquidityBefore + liquidityAmount
        );

        assertEq(
            usdc.balanceOf(treasurySafe),
            treasuryBefore + treasuryAmount
        );

        assertEq(
            token.balanceOf(buyer),
            dngtBefore + DNGT_AMOUNT
        );

        assertEq(
            sale.totalReleased(),
            DNGT_AMOUNT
        );

        assertEq(
            sale.totalUSDCReceived(),
            usdcAmount
        );
    }

    function testBuyerDoesNotNeedUSDCApproval()
        public
    {
        uint256 usdcAmount =
            sale.quote(DNGT_AMOUNT);

        // Buyer has zero USDC.
        assertEq(
            usdc.balanceOf(buyer),
            0
        );

        // Buyer has given Sale no allowance.
        assertEq(
            usdc.allowance(
                buyer,
                address(sale)
            ),
            0
        );

        // Payment wallet has the money and allowance.
        assertEq(
            usdc.balanceOf(paymentWallet),
            usdcAmount
        );

        vm.prank(settlementSigner);

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );

        assertEq(
            token.balanceOf(buyer),
            DNGT_AMOUNT
        );
    }

    function testSettlementCannotBeCalledByAttacker()
        public
    {
        vm.prank(attacker);

        vm.expectRevert();

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );
    }

    function testSettlementCannotBeCalledByBuyer()
        public
    {
        vm.prank(buyer);

        vm.expectRevert();

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );
    }

    function testPurchaseCannotBeSettledTwice()
        public
    {
        vm.prank(settlementSigner);

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );

        vm.prank(settlementSigner);

        vm.expectRevert(
            DNGTSale.PurchaseAlreadySettled.selector
        );

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );
    }

    function testZeroPurchaseIdRejected()
        public
    {
        vm.prank(settlementSigner);

        vm.expectRevert(
            DNGTSale.InvalidPurchaseId.selector
        );

        sale.settle(
            bytes32(0),
            buyer,
            DNGT_AMOUNT
        );
    }

    function testZeroBuyerRejected()
        public
    {
        vm.prank(settlementSigner);

        vm.expectRevert(
            DNGTSale.InvalidBuyer.selector
        );

        sale.settle(
            PURCHASE_ID,
            address(0),
            DNGT_AMOUNT
        );
    }

    function testZeroAmountRejected()
        public
    {
        vm.prank(settlementSigner);

        vm.expectRevert(
            DNGTSale.ZeroAmount.selector
        );

        sale.settle(
            PURCHASE_ID,
            buyer,
            0
        );
    }

    function testCannotExceedSaleAllocation()
        public
    {
        uint256 amount =
            2_050_000_001 ether;

        uint256 usdcAmount =
            sale.quote(amount);

        usdc.mint(
            paymentWallet,
            usdcAmount
        );

        vm.prank(paymentWallet);

        usdc.approve(
            address(sale),
            usdcAmount
        );

        vm.prank(settlementSigner);

        vm.expectRevert(
            DNGTSale.SaleAllocationExceeded.selector
        );

        sale.settle(
            PURCHASE_ID,
            buyer,
            amount
        );
    }

    function testCannotSettleWithoutPaymentWalletApproval()
        public
    {
        uint256 usdcAmount =
            sale.quote(DNGT_AMOUNT);

        // Remove the payment wallet's allowance.
        vm.prank(paymentWallet);

        usdc.approve(
            address(sale),
            0
        );

        vm.prank(settlementSigner);

        vm.expectRevert(
            DNGTSale.PaymentFailed.selector
        );

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );
    }

    function testCannotSettleWithoutEnoughPaymentWalletUSDC()
        public
    {
        uint256 usdcAmount =
            sale.quote(DNGT_AMOUNT);

        // Give the Sale enough allowance,
        // but remove the actual USDC.
        usdc = new MockUSDC();

        sale = new DNGTSale(
            admin,
            saleAdmin,
            settlementSigner,
            address(token),
            address(usdc),
            paymentWallet,
            liquidityManager,
            treasurySafe,
            PRICE
        );

        token.setSaleContract(address(sale));

        token.mint(
            address(sale),
            2_050_000_000 ether
        );

        vm.prank(paymentWallet);

        usdc.approve(
            address(sale),
            usdcAmount
        );

        vm.prank(settlementSigner);

        vm.expectRevert(
            DNGTSale.PaymentFailed.selector
        );

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );
    }

    function testUnauthorizedCannotPause()
        public
    {
        vm.prank(attacker);

        vm.expectRevert();

        sale.pause();
    }

    function testUnauthorizedCannotUnpause()
        public
    {
        vm.prank(saleAdmin);

        sale.pause();

        vm.prank(attacker);

        vm.expectRevert();

        sale.unpause();
    }

    function testPausedSaleRejectsSettlement()
        public
    {
        vm.prank(saleAdmin);

        sale.pause();

        vm.prank(settlementSigner);

        vm.expectRevert();

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );
    }

    function testSaleAdminCanPauseAndUnpause()
        public
    {
        vm.prank(saleAdmin);

        sale.pause();

        assertTrue(sale.paused());

        vm.prank(saleAdmin);

        sale.unpause();

        assertFalse(sale.paused());
    }

    function testRemainingSaleTokens()
        public
    {
        vm.prank(settlementSigner);

        sale.settle(
            PURCHASE_ID,
            buyer,
            DNGT_AMOUNT
        );

        assertEq(
            sale.remainingSaleTokens(),
            2_050_000_000 ether - DNGT_AMOUNT
        );
    }

    function testPaymentWalletIsConfiguredCorrectly()
        public
        view
    {
        assertEq(
            sale.paymentWallet(),
            paymentWallet
        );
    }

    function testTreasurySafeIsConfiguredCorrectly()
        public
        view
    {
        assertEq(
            sale.treasurySafe(),
            treasurySafe
        );
    }

    function testLiquidityManagerIsConfiguredCorrectly()
        public
        view
    {
        assertEq(
            sale.liquidityManager(),
            liquidityManager
        );
    }

    function testSettlementSignerHasRole()
        public
        view
    {
        assertTrue(
            sale.hasRole(
                sale.SETTLEMENT_ROLE(),
                settlementSigner
            )
        );
    }
}