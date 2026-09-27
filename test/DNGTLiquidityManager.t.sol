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
        if (balanceOf[msg.sender] < amount) return false;

        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;

        return true;
    }

    function transferFrom(address from, address to, uint256 amount)
        external
        returns (bool)
    {
        if (balanceOf[from] < amount) return false;
        if (allowance[from][msg.sender] < amount) return false;

        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;

        return true;
    }
}

contract MockAerodromeRouter {
    MockUSDC public immutable usdc;
    DNGTToken public immutable dngt;

    uint256 public liquidityMinted;

    uint256 public lastDNGT;
    uint256 public lastUSDC;
    address public lastRecipient;

    constructor(address dngt_, address usdc_) {
        dngt = DNGTToken(dngt_);
        usdc = MockUSDC(usdc_);
    }

    function addLiquidity(
        address tokenA,
        address tokenB,
        bool stable,
        uint256 amountADesired,
        uint256 amountBDesired,
        uint256 amountAMin,
        uint256 amountBMin,
        address to,
        uint256
    )
        external
        returns (
            uint256 amountA,
            uint256 amountB,
            uint256 liquidity
        )
    {
        require(tokenA == address(dngt), "wrong token A");
        require(tokenB == address(usdc), "wrong token B");
        require(!stable, "must be volatile");
        require(amountADesired >= amountAMin, "DNGT slippage");
        require(amountBDesired >= amountBMin, "USDC slippage");
        require(to != address(0), "zero recipient");

        require(
            dngt.transferFrom(msg.sender, address(this), amountADesired),
            "DNGT transfer failed"
        );

        require(
            usdc.transferFrom(msg.sender, address(this), amountBDesired),
            "USDC transfer failed"
        );

        amountA = amountADesired;
        amountB = amountBDesired;

        liquidity = amountA + amountB;
        liquidityMinted += liquidity;

        lastDNGT = amountA;
        lastUSDC = amountB;
        lastRecipient = to;
    }
}

contract DNGTLiquidityManagerTest is Test {
    DNGTToken public dngt;
    DNGTLiquidityManager public manager;
    MockUSDC public usdc;
    MockAerodromeRouter public router;

    address public admin = address(1);
    address public liquidityAdmin = address(2);
    address public treasury = address(3);
    address public community = address(4);
    address public team = address(5);
    address public liquidityWallet = address(6);
    address public lpRecipient = address(7);

    uint256 public constant DNGT_RESERVE = 615_000_000 ether;
    uint256 public constant USDC_RESERVE = 5_000_000e6;

    function setUp() public {
        usdc = new MockUSDC();

        dngt = new DNGTToken(
            admin,
            liquidityWallet,
            treasury,
            community,
            team
        );

        router = new MockAerodromeRouter(
            address(dngt),
            address(usdc)
        );

        manager = new DNGTLiquidityManager(
            admin,
            liquidityAdmin,
            address(dngt),
            address(usdc),
            address(router)
        );

        vm.startPrank(admin);

        dngt.setLiquidityManager(address(manager));
        dngt.initializeLiquidityAllocation();

        vm.stopPrank();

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

        vm.expectRevert(
            DNGTToken.LiquidityAllocationAlreadyTransferred.selector
        );

        dngt.initializeLiquidityAllocation();
    }

    function testManagerCannotBeChanged() public {
        vm.prank(admin);

        vm.expectRevert(
            DNGTToken.LiquidityManagerAlreadySet.selector
        );

        dngt.setLiquidityManager(address(999));
    }

    function testManagerCannotDeployDNGTBeforeUnlock() public {
        vm.prank(liquidityAdmin);

        vm.expectRevert(
            DNGTToken.TransfersLocked.selector
        );

        manager.deployLiquidity(
            100_000_000 ether,
            1_000_000e6,
            100_000_000 ether,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );
    }

    function testManagerCanDeployAfterUnlock() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        manager.deployLiquidity(
            100_000_000 ether,
            1_000_000e6,
            99_000_000 ether,
            990_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );

        assertEq(
            router.lastDNGT(),
            100_000_000 ether
        );

        assertEq(
            router.lastUSDC(),
            1_000_000e6
        );

        assertEq(
            router.lastRecipient(),
            lpRecipient
        );

        assertEq(
            manager.totalDNGTDeployed(),
            100_000_000 ether
        );

        assertEq(
            manager.totalUSDCDeployed(),
            1_000_000e6
        );

        assertEq(manager.deploymentCount(), 1);
    }

    function testFullLiquidityAllocationIsAvailable() public view {
        assertEq(
            dngt.balanceOf(address(manager)),
            DNGT_RESERVE
        );

        assertEq(
            manager.remainingDNGTAllocation(),
            DNGT_RESERVE
        );
    }

    function testRemainingAllocationAfterDeployment() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        uint256 deploymentAmount = 100_000_000 ether;

        vm.prank(liquidityAdmin);

        manager.deployLiquidity(
            deploymentAmount,
            1_000_000e6,
            deploymentAmount,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );

        assertEq(
            manager.remainingDNGTAllocation(),
            DNGT_RESERVE - deploymentAmount
        );

        assertEq(
            dngt.balanceOf(address(manager)),
            DNGT_RESERVE - deploymentAmount
        );
    }

    function testMultipleDeployments() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.startPrank(liquidityAdmin);

        manager.deployLiquidity(
            100_000_000 ether,
            1_000_000e6,
            100_000_000 ether,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );

        manager.deployLiquidity(
            200_000_000 ether,
            2_000_000e6,
            200_000_000 ether,
            2_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );

        vm.stopPrank();

        assertEq(
            manager.totalDNGTDeployed(),
            300_000_000 ether
        );

        assertEq(
            manager.totalUSDCDeployed(),
            3_000_000e6
        );

        assertEq(manager.deploymentCount(), 2);
    }

    function testCannotExceedDNGTAllocation() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(
            DNGTLiquidityManager.AllocationExceeded.selector
        );

        manager.deployLiquidity(
            615_000_001 ether,
            1_000_000e6,
            615_000_001 ether,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );
    }

    function testCannotExceedAvailableDNGT() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.startPrank(liquidityAdmin);

        // Deploy 100M DNGT.
        manager.deployLiquidity(
            100_000_000 ether,
            1_000_000e6,
            100_000_000 ether,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );

        vm.stopPrank();

        // Remove 1 DNGT from the manager without recording
        // it as a liquidity deployment.
        vm.prank(address(manager));
        dngt.transfer(address(999), 1 ether);

        // Allocation remaining = 515M.
        // Actual DNGT balance = 514,999,999 DNGT.
        //
        // Request exactly 515M:
        // - Does not exceed the allocation limit.
        // - Does exceed the manager's actual DNGT balance.
        vm.prank(liquidityAdmin);

        vm.expectRevert(
            DNGTLiquidityManager.InsufficientDNGT.selector
        );

        manager.deployLiquidity(
            515_000_000 ether,
            1_000_000e6,
            515_000_000 ether,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );
    }

    function testCannotExceedAvailableUSDC() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(
            DNGTLiquidityManager.InsufficientUSDC.selector
        );

        manager.deployLiquidity(
            100_000_000 ether,
            USDC_RESERVE + 1,
            100_000_000 ether,
            USDC_RESERVE + 1,
            lpRecipient,
            block.timestamp + 1 days
        );
    }

    function testCannotUseZeroAmounts() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(
            DNGTLiquidityManager.ZeroAmount.selector
        );

        manager.deployLiquidity(
            0,
            1_000_000e6,
            0,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );
    }

    function testCannotUseZeroRecipient() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(
            DNGTLiquidityManager.InvalidRecipient.selector
        );

        manager.deployLiquidity(
            100_000_000 ether,
            1_000_000e6,
            100_000_000 ether,
            1_000_000e6,
            address(0),
            block.timestamp + 1 days
        );
    }

    function testCannotUseExpiredDeadline() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        vm.expectRevert(
            DNGTLiquidityManager.DeadlineExpired.selector
        );

        manager.deployLiquidity(
            100_000_000 ether,
            1_000_000e6,
            100_000_000 ether,
            1_000_000e6,
            lpRecipient,
            block.timestamp - 1
        );
    }

    function testDeploymentRecorded() public {
        vm.warp(dngt.UNLOCK_TIMESTAMP());

        vm.prank(liquidityAdmin);

        manager.deployLiquidity(
            100_000_000 ether,
            1_000_000e6,
            100_000_000 ether,
            1_000_000e6,
            lpRecipient,
            block.timestamp + 1 days
        );

        (
            uint256 dngtAmount,
            uint256 usdcAmount,
            uint256 liquidity,
            address recipient,
            uint256 timestamp
        ) = manager.deployments(0);

        assertEq(dngtAmount, 100_000_000 ether);
        assertEq(usdcAmount, 1_000_000e6);
        assertEq(liquidity, 100_000_000 ether + 1_000_000e6);
        assertEq(recipient, lpRecipient);
        assertEq(timestamp, block.timestamp);
    }
}
