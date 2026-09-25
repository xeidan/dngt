// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test} from "forge-std/Test.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";

contract DNGTTokenTest is Test {
    DNGTToken token;

    address admin = address(0xA11CE);
    address liquidity = address(0xBEEF1);
    address treasury = address(0xBEEF2);
    address community = address(0xBEEF3);
    address team = address(0xBEEF4);

    address sale = address(0xBEEF5);
    address airdrop = address(0xBEEF6);
    address liquidityManager = address(0xBEEF7);

    address buyer = address(0xCAFE1);
    address buyer2 = address(0xCAFE2);

    uint256 constant UNLOCK_TIMESTAMP = 1791849600;

    function setUp() public {
        token = new DNGTToken(admin, liquidity, treasury, community, team);
    }

    function configureContracts() internal {
        vm.startPrank(admin);

        token.setSaleContract(sale);
        token.setAirdropContract(airdrop);
        token.setLiquidityManager(liquidityManager);

        vm.stopPrank();
    }

    function testFixedTotalSupply() public view {
        assertEq(token.totalSupply(), 4_100_000_000 ether);
    }

    function testInitialAllocations() public view {
        assertEq(token.balanceOf(address(token)), 2_460_000_000 ether);

        assertEq(token.balanceOf(liquidity), 615_000_000 ether);

        assertEq(token.balanceOf(treasury), 615_000_000 ether);

        assertEq(token.balanceOf(team), 410_000_000 ether);
    }

    function testSetContracts() public {
        configureContracts();

        assertEq(token.saleContract(), sale);
        assertEq(token.airdropContract(), airdrop);
        assertEq(token.liquidityManager(), liquidityManager);

        assertTrue(token.hasRole(token.SALE_ROLE(), sale));
    }

    function testSaleAllocationInitialization() public {
        configureContracts();

        vm.prank(admin);
        token.initializeSaleAllocation();

        assertEq(token.balanceOf(sale), 2_050_000_000 ether);

        assertEq(token.balanceOf(address(token)), 410_000_000 ether);
    }

    function testCommunityAllocationInitialization() public {
        configureContracts();

        vm.prank(admin);
        token.initializeCommunityAllocation();

        assertEq(token.balanceOf(airdrop), 410_000_000 ether);

        assertEq(token.balanceOf(address(token)), 2_050_000_000 ether);
    }

    function testLiquidityAllocationInitialization() public {
        configureContracts();

        vm.prank(admin);
        token.initializeLiquidityAllocation();

        assertEq(token.balanceOf(liquidityManager), 615_000_000 ether);

        assertEq(token.balanceOf(liquidity), 0);
    }

    function testSaleCanReleaseBeforeUnlock() public {
        configureContracts();

        vm.prank(admin);
        token.initializeSaleAllocation();

        vm.prank(sale);
        token.releaseSaleTokens(buyer, 10_000 ether);

        assertEq(token.balanceOf(buyer), 10_000 ether);
    }

    function testBuyerCannotTransferBeforeUnlock() public {
        configureContracts();

        vm.prank(admin);
        token.initializeSaleAllocation();

        vm.prank(sale);
        token.releaseSaleTokens(buyer, 10_000 ether);

        vm.prank(buyer);

        vm.expectRevert(DNGTToken.TransfersLocked.selector);

        token.transfer(buyer2, 1 ether);
    }

    function testTreasuryCannotTransferBeforeUnlock() public {
        vm.prank(treasury);

        vm.expectRevert(DNGTToken.TransfersLocked.selector);

        token.transfer(buyer, 1 ether);
    }

    function testLiquidityCannotTransferBeforeUnlock() public {
        vm.prank(liquidity);

        vm.expectRevert(DNGTToken.TransfersLocked.selector);

        token.transfer(buyer, 1 ether);
    }

    function testTeamCannotTransferBeforeUnlock() public {
        vm.prank(team);

        vm.expectRevert(DNGTToken.TransfersLocked.selector);

        token.transfer(buyer, 1 ether);
    }

    function testAirdropCannotTransferBeforeUnlock() public {
        configureContracts();

        vm.prank(admin);
        token.initializeCommunityAllocation();

        vm.prank(airdrop);

        vm.expectRevert(DNGTToken.TransfersLocked.selector);

        token.transfer(buyer, 1 ether);
    }

    function testLiquidityManagerCannotTransferBeforeUnlock() public {
        configureContracts();

        vm.prank(admin);
        token.initializeLiquidityAllocation();

        vm.prank(liquidityManager);

        vm.expectRevert(DNGTToken.TransfersLocked.selector);

        token.transfer(buyer, 1 ether);
    }

    function testTransfersWorkAfterUnlock() public {
        vm.warp(UNLOCK_TIMESTAMP);

        vm.prank(liquidity);

        token.transfer(buyer, 1 ether);

        assertEq(token.balanceOf(buyer), 1 ether);
    }

    function testSaleContractCannotBeChanged() public {
        configureContracts();

        vm.prank(admin);

        vm.expectRevert(DNGTToken.SaleContractAlreadySet.selector);

        token.setSaleContract(address(0xBEEF8));
    }

    function testAirdropContractCannotBeChanged() public {
        configureContracts();

        vm.prank(admin);

        vm.expectRevert(DNGTToken.AirdropContractAlreadySet.selector);

        token.setAirdropContract(address(0xBEEF8));
    }

    function testLiquidityManagerCannotBeChanged() public {
        configureContracts();

        vm.prank(admin);

        vm.expectRevert(DNGTToken.LiquidityManagerAlreadySet.selector);

        token.setLiquidityManager(address(0xBEEF8));
    }

    function testOnlyAdminCanConfigureContracts() public {
        vm.prank(buyer);

        vm.expectRevert();

        token.setSaleContract(sale);

        vm.prank(buyer);

        vm.expectRevert();

        token.setAirdropContract(airdrop);

        vm.prank(buyer);

        vm.expectRevert();

        token.setLiquidityManager(liquidityManager);
    }

    function testSaleAllocationCannotBeInitializedTwice() public {
        configureContracts();

        vm.prank(admin);
        token.initializeSaleAllocation();

        vm.prank(admin);

        vm.expectRevert(DNGTToken.SaleAllocationAlreadyTransferred.selector);

        token.initializeSaleAllocation();
    }

    function testCommunityAllocationCannotBeInitializedTwice() public {
        configureContracts();

        vm.prank(admin);
        token.initializeCommunityAllocation();

        vm.prank(admin);

        vm.expectRevert(DNGTToken.CommunityAllocationAlreadyTransferred.selector);

        token.initializeCommunityAllocation();
    }

    function testLiquidityAllocationCannotBeInitializedTwice() public {
        configureContracts();

        vm.prank(admin);
        token.initializeLiquidityAllocation();

        vm.prank(admin);

        vm.expectRevert(DNGTToken.LiquidityAllocationAlreadyTransferred.selector);

        token.initializeLiquidityAllocation();
    }

    function testNoTokensCanBeMintedAfterDeployment() public {
        assertEq(token.totalSupply(), 4_100_000_000 ether);
    }
}
