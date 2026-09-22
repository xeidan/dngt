// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test} from "forge-std/Test.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {DNGTSale} from "../contracts/DNGTSale.sol";

contract DNGTSaleTest is Test {
    DNGTToken token;
    DNGTSale sale;

    address admin = address(0xA11CE);
    address settlement = address(0xBEEF1);

    address liquidity = address(0xBEEF2);
    address treasury = address(0xBEEF3);
    address community = address(0xBEEF4);
    address team = address(0xBEEF5);

    address buyer = address(0xCAFE1);
    address attacker = address(0xBAD);

    function setUp() public {
        token = new DNGTToken(admin, liquidity, treasury, community, team);

        sale = new DNGTSale(admin, settlement, address(token));

        vm.prank(admin);
        token.setSaleContract(address(sale));

        // Move the fixed 2.05B sale allocation from the token
        // contract into the Sale Contract.
        vm.prank(admin);
        token.initializeSaleAllocation();
    }

    function testSaleContractHasFullSaleAllocation() public view {
        assertEq(token.balanceOf(address(sale)), 2_050_000_000 ether);

        assertEq(sale.remainingSaleTokens(), 2_050_000_000 ether);
    }

    function testSettlementCanReleaseTokens() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-000001"));

        vm.prank(settlement);

        sale.releaseTokens(purchaseId, buyer, 100_000 ether);

        assertEq(token.balanceOf(buyer), 100_000 ether);

        assertEq(sale.totalReleased(), 100_000 ether);

        assertEq(sale.remainingSaleTokens(), 2_049_900_000 ether);

        assertTrue(sale.settledPurchases(purchaseId));
    }

    function testPurchaseCannotBeSettledTwice() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-000002"));

        vm.startPrank(settlement);

        sale.releaseTokens(purchaseId, buyer, 100_000 ether);

        vm.expectRevert(DNGTSale.PurchaseAlreadySettled.selector);

        sale.releaseTokens(purchaseId, buyer, 100_000 ether);

        vm.stopPrank();
    }

    function testAttackerCannotReleaseTokens() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-ATTACK"));

        vm.prank(attacker);

        vm.expectRevert();
        sale.releaseTokens(purchaseId, attacker, 1_000_000 ether);
    }

    function testCannotReleaseMoreThanSaleAllocation() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-OVERFLOW"));

        vm.prank(settlement);

        vm.expectRevert(DNGTSale.SaleAllocationExceeded.selector);

        sale.releaseTokens(purchaseId, buyer, 2_050_000_001 ether);
    }

    function testCannotReleaseMoreThanContractBalance() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-NOT-ENOUGH"));

        // Keep accounting below the 2.05B sale allocation,
        // but make the actual Sale Contract token balance smaller.
        deal(address(token), address(sale), 50_000_000 ether);

        vm.prank(settlement);

        vm.expectRevert(DNGTSale.InsufficientSaleTokens.selector);

        sale.releaseTokens(purchaseId, buyer, 50_000_001 ether);
    }

    function testZeroAmountRejected() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-ZERO"));

        vm.prank(settlement);

        vm.expectRevert(DNGTSale.ZeroAmount.selector);

        sale.releaseTokens(purchaseId, buyer, 0);
    }

    function testZeroBuyerRejected() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-ZERO-BUYER"));

        vm.prank(settlement);

        vm.expectRevert(DNGTSale.ZeroAddress.selector);

        sale.releaseTokens(purchaseId, address(0), 1 ether);
    }

    function testZeroPurchaseIdRejected() public {
        vm.prank(settlement);

        vm.expectRevert(DNGTSale.InvalidPurchaseId.selector);

        sale.releaseTokens(bytes32(0), buyer, 1 ether);
    }

    function testAdminCannotDirectlyReleaseTokens() public {
        bytes32 purchaseId = keccak256(abi.encodePacked("DNGT-ADMIN"));

        vm.prank(admin);

        vm.expectRevert();
        sale.releaseTokens(purchaseId, buyer, 1_000_000 ether);
    }
}
