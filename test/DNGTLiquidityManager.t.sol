// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test} from "forge-std/Test.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {DNGTLiquidityManager} from "../contracts/DNGTLiquidityManager.sol";

contract MockUSDC {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    uint8 public constant decimals = 6;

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

contract DNGTLiquidityManagerTest is Test {
    DNGTToken public dngt;
    DNGTLiquidityManager public manager;
    MockUSDC public usdc;

    address public admin = address(1);
    address public liquidityAdmin = address(2);
    address public treasury = address(3);
    address public community = address(4);
    address public team = address(5);
    address public liquidityWallet = address(6);
    address public dex = address(7);
    address public attacker = address(8);

    uint256 public constant DNGT_RESERVE = 615_000_000 ether;

    uint256 public constant USDC_RESERVE = 5_000_000e6;

    function setUp() public {
        usdc = new MockUSDC();

        manager = new DNGTLiquidityManager(admin, liquidityAdmin, address(0x1234), address(usdc));

        dngt = new DNGTToken(admin, liquidityWallet, treasury, community, team);

        /*
         * Replace the manager's placeholder token reference
         * with the real DNGT token.
         *
         * A fresh manager is required because the token address
         * is immutable.
         */
        manager = new DNGTLiquidityManager(admin, liquidityAdmin, address(dngt), address(usdc));

        /*
         * Configure the real DNGT token.
         */
        vm.startPrank(admin);

        dngt.setLiquidityManager(address(manager));

        dngt.initializeLiquidityAllocation();

        vm.stopPrank();

        /*
         * Simulate USDC received from the sale.
         */
        usdc.mint(address(manager), USDC_RESERVE);
    }

    function testInitialLiquidityAllocation() public view {
        assertEq(dngt.balanceOf(liquidityWallet), 0);

        assertEq(dngt.balanceOf(address(manager)), DNGT_RESERVE);

        assertEq(usdc.balanceOf(address(manager)), USDC_RESERVE);

        assertEq(manager.totalDNGTDeployed(), 0);

        assertEq(manager.totalUSDCDeployed(), 0);

        assertEq(manager.deploymentCount(), 0);
    }

    function testLiquidityAllocationCannotBeInitializedTwice() public {
        vm.prank(admin);

        vm.expectRevert(DNGTToken.LiquidityAllocationAlreadyTransferred.selector);

        dngt.initializeLiquidityAllocation();
    }

    function testManagerCannotBeChanged() public {
        vm.prank(admin);

        vm.expectRevert(DNGTToken.LiquidityManagerAlreadySet.selector);

        dngt.setLiquidityManager(address(999));
    }

    function testManagerCannotDeployDNGTBeforeUnlock() public {
        vm.prank(liquidityAdmin);

        vm.expectRevert(DNGTToken.TransfersLocked.selector);

        manager.deployLiquidity(dex, 100_000_000 ether, 1_000_000e6);
    }

    function testManagerCanDeployAfterUnlock() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        manager.deployLiquidity(dex, 100_000_000 ether, 1_000_000e6);

        assertEq(dngt.balanceOf(dex), 100_000_000 ether);

        assertEq(usdc.balanceOf(dex), 1_000_000e6);

        assertEq(manager.totalDNGTDeployed(), 100_000_000 ether);

        assertEq(manager.totalUSDCDeployed(), 1_000_000e6);

        assertEq(manager.deploymentCount(), 1);
    }

    function testFullLiquidityAllocationIsAvailable() public view {
        assertEq(dngt.balanceOf(address(manager)), DNGT_RESERVE);

        assertEq(manager.remainingDNGTAllocation(), DNGT_RESERVE);
    }

    function testRemainingAllocationAfterDeployment() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        uint256 deploymentAmount = 100_000_000 ether;

        vm.prank(liquidityAdmin);

        manager.deployLiquidity(dex, deploymentAmount, 1_000_000e6);

        assertEq(manager.remainingDNGTAllocation(), DNGT_RESERVE - deploymentAmount);

        assertEq(dngt.balanceOf(address(manager)), DNGT_RESERVE - deploymentAmount);
    }

    function testMultipleDeployments() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.startPrank(liquidityAdmin);

        manager.deployLiquidity(dex, 100_000_000 ether, 1_000_000e6);

        manager.deployLiquidity(dex, 200_000_000 ether, 2_000_000e6);

        vm.stopPrank();

        assertEq(manager.totalDNGTDeployed(), 300_000_000 ether);

        assertEq(manager.totalUSDCDeployed(), 3_000_000e6);

        assertEq(manager.deploymentCount(), 2);
    }

    function testCannotExceedDNGTAllocation() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(DNGTLiquidityManager.AllocationExceeded.selector);

        manager.deployLiquidity(dex, 615_000_001 ether, 1_000_000e6);
    }

    function testCannotDeployMoreDNGTThanBalance() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        // Simulate 1 DNGT leaving the manager's actual
        // token balance without being recorded as a
        // liquidity deployment.
        vm.prank(address(manager));

        dngt.transfer(attacker, 1 ether);

        // Allocation remaining is still 615M,
        // but actual manager balance is now 614,999,999 DNGT.
        vm.prank(liquidityAdmin);

        vm.expectRevert(DNGTLiquidityManager.InsufficientDNGT.selector);

        manager.deployLiquidity(dex, 615_000_000 ether, 1_000_000e6);
    }

    function testCannotDeployMoreUSDCThanBalance() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(DNGTLiquidityManager.InsufficientUSDC.selector);

        manager.deployLiquidity(dex, 100_000_000 ether, USDC_RESERVE + 1);
    }

    function testZeroDNGTRejected() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(DNGTLiquidityManager.ZeroAmount.selector);

        manager.deployLiquidity(dex, 0, 1_000_000e6);
    }

    function testZeroUSDCRejected() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(DNGTLiquidityManager.ZeroAmount.selector);

        manager.deployLiquidity(dex, 100_000_000 ether, 0);
    }

    function testZeroRecipientRejected() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(DNGTLiquidityManager.InvalidRecipient.selector);

        manager.deployLiquidity(address(0), 100_000_000 ether, 1_000_000e6);
    }

    function testAttackerCannotDeployLiquidity() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(attacker);

        vm.expectRevert();

        manager.deployLiquidity(dex, 100_000_000 ether, 1_000_000e6);
    }

    function testAdminCannotDeployWithoutLiquidityRole() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(admin);

        vm.expectRevert();

        manager.deployLiquidity(dex, 100_000_000 ether, 1_000_000e6);
    }
}
