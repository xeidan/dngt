// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script, console2} from "forge-std/Script.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {DNGTSale} from "../contracts/DNGTSale.sol";
import {DNGTLiquidityManager} from "../contracts/DNGTLiquidityManager.sol";

contract DeployDNGT is Script {
    function run() external returns (DNGTToken token, DNGTSale sale, DNGTLiquidityManager liquidityManager) {
        // ============================================================
        // ADDRESSES
        // ============================================================

        // Final admin: 2-of-3 DNGT Safe
        address admin = vm.envAddress("DNGT_ADMIN");

        // Deployment/broadcast wallet
        address deployer = vm.envAddress("DNGT_DEPLOYER");

        // Sale administrator
        address saleAdmin = vm.envAddress("DNGT_SALE_ADMIN");

        // Liquidity administrator
        address liquidityAdmin = vm.envAddress("DNGT_LIQUIDITY_ADMIN");

        // Allocation wallets
        address liquidityWallet = vm.envAddress("DNGT_LIQUIDITY_WALLET");
        address treasuryWallet = vm.envAddress("DNGT_TREASURY_WALLET");
        address communityWallet = vm.envAddress("DNGT_COMMUNITY_WALLET");
        address teamWallet = vm.envAddress("DNGT_TEAM_WALLET");

        // USDC on the target network
        address usdc = vm.envAddress("DNGT_USDC");

        // Sale price in USDC 6-decimal units.
        //
        // Example:
        // 3750 = $0.003750 per DNGT
        //
        // Set this from the environment rather than hardcoding it.
        uint256 pricePerDNGT = vm.envUint("DNGT_PRICE_PER_TOKEN");

        // ============================================================
        // VALIDATION
        // ============================================================

        require(admin != address(0), "DNGT_ADMIN is zero");
        require(deployer != address(0), "DNGT_DEPLOYER is zero");
        require(saleAdmin != address(0), "DNGT_SALE_ADMIN is zero");
        require(liquidityAdmin != address(0), "DNGT_LIQUIDITY_ADMIN is zero");

        require(liquidityWallet != address(0), "liquidity wallet is zero");
        require(treasuryWallet != address(0), "treasury wallet is zero");
        require(communityWallet != address(0), "community wallet is zero");
        require(teamWallet != address(0), "team wallet is zero");

        require(usdc != address(0), "DNGT_USDC is zero");
        require(pricePerDNGT > 0, "DNGT_PRICE_PER_TOKEN is zero");

        /*
         * IMPORTANT:
         * The account used with --account must correspond to
         * DNGT_DEPLOYER.
         */
        vm.startBroadcast(deployer);

        // ============================================================
        // 1. DEPLOY TOKEN
        // ============================================================

        /*
         * The deployer temporarily controls the token.
         *
         * Initial token balances:
         *
         * Token contract:
         *   2.05B Sale
         *   410M Community
         *
         * Liquidity wallet:
         *   615M Liquidity
         *
         * Treasury:
         *   615M Treasury
         *
         * Team:
         *   410M Team
         */
        token = new DNGTToken(deployer, liquidityWallet, treasuryWallet, communityWallet, teamWallet);

        // ============================================================
        // 2. DEPLOY LIQUIDITY MANAGER
        // ============================================================

        liquidityManager = new DNGTLiquidityManager(deployer, liquidityAdmin, address(token), usdc);

        // ============================================================
        // 3. DEPLOY SALE
        // ============================================================

        sale = new DNGTSale(
            deployer, saleAdmin, address(token), usdc, address(liquidityManager), treasuryWallet, pricePerDNGT
        );

        // ============================================================
        // 4. CONNECT TOKEN → SALE
        // ============================================================

        /*
         * Grants SALE_ROLE to DNGTSale.
         */
        token.setSaleContract(address(sale));

        /*
         * Move the full 2.05B sale allocation
         * from the token contract to DNGTSale.
         */
        token.initializeSaleAllocation();

        // ============================================================
        // 5. CONNECT TOKEN → LIQUIDITY MANAGER
        // ============================================================

        /*
         * Register the Liquidity Manager permanently.
         */
        token.setLiquidityManager(address(liquidityManager));

        /*
         * Move the full 615M liquidity allocation
         * from the liquidity wallet to the manager.
         */
        token.initializeLiquidityAllocation();

        // ============================================================
        // 6. TRANSFER ADMIN CONTROL TO SAFE
        // ============================================================

        /*
         * The deployment wallet temporarily controls the contracts.
         *
         * After configuration, the DNGT Safe becomes the permanent
         * DEFAULT_ADMIN_ROLE.
         */
        if (admin != deployer) {
            token.grantRole(token.DEFAULT_ADMIN_ROLE(), admin);

            token.revokeRole(token.DEFAULT_ADMIN_ROLE(), deployer);

            sale.grantRole(sale.DEFAULT_ADMIN_ROLE(), admin);

            sale.revokeRole(sale.DEFAULT_ADMIN_ROLE(), deployer);

            liquidityManager.grantRole(liquidityManager.DEFAULT_ADMIN_ROLE(), admin);

            liquidityManager.revokeRole(liquidityManager.DEFAULT_ADMIN_ROLE(), deployer);
        }

        vm.stopBroadcast();

        // ============================================================
        // 7. POST-DEPLOYMENT VERIFICATION
        // ============================================================

        require(token.totalSupply() == 4_100_000_000 ether, "invalid total supply");

        // Sale allocation
        require(token.balanceOf(address(sale)) == 2_050_000_000 ether, "sale allocation incorrect");

        // Liquidity allocation
        require(
            token.balanceOf(address(liquidityManager)) == 615_000_000 ether, "liquidity manager allocation incorrect"
        );

        // Treasury allocation
        require(token.balanceOf(treasuryWallet) == 615_000_000 ether, "treasury allocation incorrect");

        // Community allocation
        require(token.balanceOf(address(token)) == 410_000_000 ether, "community allocation incorrect");

        // Team allocation
        require(token.balanceOf(teamWallet) == 410_000_000 ether, "team allocation incorrect");

        // Sale configuration
        require(token.saleContract() == address(sale), "sale contract incorrect");

        require(token.hasRole(token.SALE_ROLE(), address(sale)), "sale role missing");

        // Liquidity configuration
        require(token.liquidityManager() == address(liquidityManager), "liquidity manager incorrect");

        // Sale configuration
        require(sale.dngtToken() == address(token), "sale token incorrect");

        require(address(sale.usdc()) == usdc, "sale USDC incorrect");

        require(sale.liquidityManager() == address(liquidityManager), "sale liquidity manager incorrect");

        require(sale.treasurySafe() == treasuryWallet, "sale treasury incorrect");

        require(sale.pricePerDNGT() == pricePerDNGT, "sale price incorrect");

        require(sale.remainingSaleTokens() == 2_050_000_000 ether, "sale remaining allocation incorrect");

        // Liquidity Manager configuration
        require(address(liquidityManager.dngtToken()) == address(token), "liquidity manager token incorrect");

        require(address(liquidityManager.usdc()) == usdc, "liquidity manager USDC incorrect");

        require(liquidityManager.availableDNGT() == 615_000_000 ether, "liquidity manager DNGT balance incorrect");

        // Final admin
        require(token.hasRole(token.DEFAULT_ADMIN_ROLE(), admin), "final token admin missing");

        require(sale.hasRole(sale.DEFAULT_ADMIN_ROLE(), admin), "final sale admin missing");

        require(
            liquidityManager.hasRole(liquidityManager.DEFAULT_ADMIN_ROLE(), admin),
            "final liquidity manager admin missing"
        );

        // Sale admin
        require(sale.hasRole(sale.SALE_ADMIN_ROLE(), saleAdmin), "sale admin role missing");

        // Liquidity admin
        require(
            liquidityManager.hasRole(liquidityManager.LIQUIDITY_ADMIN_ROLE(), liquidityAdmin),
            "liquidity admin role missing"
        );

        // ============================================================
        // 8. DEPLOYMENT SUMMARY
        // ============================================================

        console2.log("====================================");
        console2.log("DNGT DEPLOYMENT COMPLETE");
        console2.log("====================================");

        console2.log("DNGT Token:", address(token));
        console2.log("DNGT Sale:", address(sale));
        console2.log("Liquidity Manager:", address(liquidityManager));

        console2.log("Admin Safe:", admin);
        console2.log("Deployer:", deployer);

        console2.log("Sale Admin:", saleAdmin);
        console2.log("Liquidity Admin:", liquidityAdmin);

        console2.log("USDC:", usdc);

        console2.log("Liquidity Wallet:", liquidityWallet);
        console2.log("Treasury Wallet:", treasuryWallet);
        console2.log("Community Wallet:", communityWallet);
        console2.log("Team Wallet:", teamWallet);

        console2.log("Price Per DNGT:", pricePerDNGT);

        console2.log("Sale Allocation:", token.balanceOf(address(sale)));

        console2.log("Liquidity Allocation:", token.balanceOf(address(liquidityManager)));

        console2.log("Community Allocation:", token.balanceOf(address(token)));

        console2.log("Treasury Allocation:", token.balanceOf(treasuryWallet));

        console2.log("Team Allocation:", token.balanceOf(teamWallet));

        console2.log("Total Supply:", token.totalSupply());

        console2.log("====================================");
    }
}
