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

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        if (balanceOf[msg.sender] < amount) {
            return false;
        }

        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;

        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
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

    function releaseSaleTokens(address buyer, uint256 amount) external {
        require(msg.sender == saleContract, "NOT_SALE");

        require(balanceOf[msg.sender] >= amount, "INSUFFICIENT");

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
    address public liquidityManager = address(3);
    address public treasurySafe = address(4);
    address public buyer = address(5);
    address public attacker = address(6);

    uint256 public constant PRICE = 3_750;

    uint256 public constant DNGT_AMOUNT = 1_000 ether;

    bytes32 public constant PURCHASE_ID = keccak256("PURCHASE-001");

    function setUp() public {
        token = new MockDNGTToken();
        usdc = new MockUSDC();

        sale = new DNGTSale(admin, saleAdmin, address(token), address(usdc), liquidityManager, treasurySafe, PRICE);

        token.setSaleContract(address(sale));

        token.mint(address(sale), 2_050_000_000 ether);

        usdc.mint(buyer, 1_000_000e6);
    }

    function testSaleHasFullAllocation() public {
        assertEq(token.balanceOf(address(sale)), 2_050_000_000 ether);

        assertEq(sale.remainingSaleTokens(), 2_050_000_000 ether);
    }

    function testQuote() public view {
        uint256 quoteAmount = sale.quote(DNGT_AMOUNT);

        assertEq(quoteAmount, 3_750_000);
    }

    function testPurchaseSplitsUSDC50_50() public {
        uint256 usdcBefore = usdc.balanceOf(buyer);

        uint256 liquidityBefore = usdc.balanceOf(liquidityManager);

        uint256 treasuryBefore = usdc.balanceOf(treasurySafe);

        uint256 dngtBefore = token.balanceOf(buyer);

        uint256 usdcAmount = sale.quote(DNGT_AMOUNT);

        uint256 liquidityAmount = usdcAmount / 2;

        uint256 treasuryAmount = usdcAmount - liquidityAmount;

        vm.startPrank(buyer);

        usdc.approve(address(sale), usdcAmount);

        sale.buy(PURCHASE_ID, buyer, DNGT_AMOUNT);

        vm.stopPrank();

        assertEq(usdc.balanceOf(buyer), usdcBefore - usdcAmount);

        assertEq(usdc.balanceOf(liquidityManager), liquidityBefore + liquidityAmount);

        assertEq(usdc.balanceOf(treasurySafe), treasuryBefore + treasuryAmount);

        assertEq(token.balanceOf(buyer), dngtBefore + DNGT_AMOUNT);

        assertEq(sale.totalReleased(), DNGT_AMOUNT);

        assertEq(sale.totalUSDCReceived(), usdcAmount);
    }

    function testPurchaseCannotBeSettledTwice() public {
        uint256 usdcAmount = sale.quote(DNGT_AMOUNT);

        vm.startPrank(buyer);

        usdc.approve(address(sale), usdcAmount * 2);

        sale.buy(PURCHASE_ID, buyer, DNGT_AMOUNT);

        vm.expectRevert(DNGTSale.PurchaseAlreadySettled.selector);

        sale.buy(PURCHASE_ID, buyer, DNGT_AMOUNT);

        vm.stopPrank();
    }

    function testZeroPurchaseIdRejected() public {
        uint256 usdcAmount = sale.quote(DNGT_AMOUNT);

        vm.startPrank(buyer);

        usdc.approve(address(sale), usdcAmount);

        vm.expectRevert(DNGTSale.InvalidPurchaseId.selector);

        sale.buy(bytes32(0), buyer, DNGT_AMOUNT);

        vm.stopPrank();
    }

    function testZeroBuyerRejected() public {
        uint256 usdcAmount = sale.quote(DNGT_AMOUNT);

        vm.startPrank(buyer);

        usdc.approve(address(sale), usdcAmount);

        vm.expectRevert(DNGTSale.InvalidBuyer.selector);

        sale.buy(PURCHASE_ID, address(0), DNGT_AMOUNT);

        vm.stopPrank();
    }

    function testZeroAmountRejected() public {
        vm.prank(buyer);

        vm.expectRevert(DNGTSale.ZeroAmount.selector);

        sale.buy(PURCHASE_ID, buyer, 0);
    }

    function testCannotExceedSaleAllocation() public {
        uint256 amount = 2_050_000_001 ether;

        uint256 usdcAmount = sale.quote(amount);

        usdc.mint(buyer, usdcAmount);

        vm.startPrank(buyer);

        usdc.approve(address(sale), usdcAmount);

        vm.expectRevert(DNGTSale.SaleAllocationExceeded.selector);

        sale.buy(PURCHASE_ID, buyer, amount);

        vm.stopPrank();
    }

    function testCannotBuyWithoutUSDCApproval() public {
        vm.prank(buyer);

        vm.expectRevert(DNGTSale.PaymentFailed.selector);

        sale.buy(PURCHASE_ID, buyer, DNGT_AMOUNT);
    }

    function testUnauthorizedCannotPause() public {
        vm.prank(attacker);

        vm.expectRevert();

        sale.pause();
    }

    function testUnauthorizedCannotUnpause() public {
        vm.prank(saleAdmin);
        sale.pause();

        vm.prank(attacker);

        vm.expectRevert();

        sale.unpause();
    }

    function testPausedSaleRejectsPurchase() public {
        vm.prank(saleAdmin);
        sale.pause();

        uint256 usdcAmount = sale.quote(DNGT_AMOUNT);

        vm.startPrank(buyer);

        usdc.approve(address(sale), usdcAmount);

        vm.expectRevert();

        sale.buy(PURCHASE_ID, buyer, DNGT_AMOUNT);

        vm.stopPrank();
    }

    function testSaleAdminCanPauseAndUnpause() public {
        vm.prank(saleAdmin);
        sale.pause();

        assertTrue(sale.paused());

        vm.prank(saleAdmin);
        sale.unpause();

        assertFalse(sale.paused());
    }

    function testRemainingSaleTokens() public {
        uint256 usdcAmount = sale.quote(DNGT_AMOUNT);

        vm.startPrank(buyer);

        usdc.approve(address(sale), usdcAmount);

        sale.buy(PURCHASE_ID, buyer, DNGT_AMOUNT);

        vm.stopPrank();

        assertEq(sale.remainingSaleTokens(), 2_050_000_000 ether - DNGT_AMOUNT);
    }
}
