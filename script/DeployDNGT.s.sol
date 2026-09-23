// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script, console2} from "forge-std/Script.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {DNGTSale} from "../contracts/DNGTSale.sol";

contract DeployDNGT is Script {
    function run() external returns (DNGTToken token, DNGTSale sale) {
        // Final admin: 2-of-3 DNGT Safe
        address admin = vm.envAddress("DNGT_ADMIN");

        // Deployment/broadcast wallet
        address deployer = vm.envAddress("DNGT_DEPLOYER");

        // Allocation wallets
        address liquidityWallet = vm.envAddress("DNGT_LIQUIDITY_WALLET");
        address treasuryWallet = vm.envAddress("DNGT_TREASURY_WALLET");
        address communityWallet = vm.envAddress("DNGT_COMMUNITY_WALLET");
        address teamWallet = vm.envAddress("DNGT_TEAM_WALLET");

        // Separate settlement signer
        address settlementSigner = vm.envAddress("DNGT_SETTLEMENT_SIGNER");

        // Validate addresses
        require(admin != address(0), "DNGT_ADMIN is zero");
        require(deployer != address(0), "DNGT_DEPLOYER is zero");
        require(liquidityWallet != address(0), "liquidity wallet is zero");
        require(treasuryWallet != address(0), "treasury wallet is zero");
        require(communityWallet != address(0), "community wallet is zero");
        require(teamWallet != address(0), "team wallet is zero");
        require(settlementSigner != address(0), "settlement signer is zero");

        /*
         * IMPORTANT:
         * The account used with --account must correspond to DNGT_DEPLOYER.
         */
        vm.startBroadcast(deployer);

        /*
         * Deploy token with the temporary deployer as admin.
         *
         * The deployer temporarily controls the token so the deployment
         * sequence can configure the Sale contract and move the sale
         * allocation.
         */
        token = new DNGTToken(
            deployer,
            liquidityWallet,
            treasuryWallet,
            communityWallet,
            teamWallet
        );

        /*
         * Deploy Sale contract with:
         * - temporary deployer as admin
         * - dedicated settlement signer for token releases
         * - newly deployed DNGT token
         */
        sale = new DNGTSale(
            deployer,
            settlementSigner,
            address(token)
        );

        /*
         * Connect Token → Sale.
         *
         * This grants SALE_ROLE to the Sale contract.
         */
        token.setSaleContract(address(sale));

        /*
         * Move the entire 2.05B DNGT sale allocation
         * from the token contract to DNGTSale.
         */
        token.initializeSaleAllocation();

        /*
         * Transfer permanent administrative control
         * from the temporary deployer to the DNGT Safe.
         */
        if (admin != deployer) {
            token.grantRole(
                token.DEFAULT_ADMIN_ROLE(),
                admin
            );

            token.revokeRole(
                token.DEFAULT_ADMIN_ROLE(),
                deployer
            );

            sale.grantRole(
                sale.DEFAULT_ADMIN_ROLE(),
                admin
            );

            sale.revokeRole(
                sale.DEFAULT_ADMIN_ROLE(),
                deployer
            );
        }

        vm.stopBroadcast();

        /*
         * Post-deployment verification.
         */

        require(
            token.totalSupply() == 4_100_000_000 ether,
            "invalid total supply"
        );

        require(
            token.balanceOf(address(sale)) == 2_050_000_000 ether,
            "sale allocation incorrect"
        );

        require(
            token.balanceOf(liquidityWallet) == 615_000_000 ether,
            "liquidity allocation incorrect"
        );

        require(
            token.balanceOf(treasuryWallet) == 615_000_000 ether,
            "treasury allocation incorrect"
        );

        require(
            token.balanceOf(communityWallet) == 410_000_000 ether,
            "community allocation incorrect"
        );

        require(
            token.balanceOf(teamWallet) == 410_000_000 ether,
            "team allocation incorrect"
        );

        require(
            sale.remainingSaleTokens() == 2_050_000_000 ether,
            "sale contract remaining allocation incorrect"
        );

        require(
            token.hasRole(
                token.DEFAULT_ADMIN_ROLE(),
                admin
            ),
            "final token admin missing"
        );

        require(
            sale.hasRole(
                sale.DEFAULT_ADMIN_ROLE(),
                admin
            ),
            "final sale admin missing"
        );

        require(
            sale.hasRole(
                sale.SETTLEMENT_ROLE(),
                settlementSigner
            ),
            "settlement signer missing"
        );

        /*
         * Deployment summary.
         */
        console2.log("====================================");
        console2.log("DNGT DEPLOYMENT COMPLETE");
        console2.log("====================================");
        console2.log("DNGT Token:", address(token));
        console2.log("DNGT Sale:", address(sale));
        console2.log("Admin Safe:", admin);
        console2.log("Deployer:", deployer);
        console2.log("Settlement Signer:", settlementSigner);
        console2.log("Liquidity Wallet:", liquidityWallet);
        console2.log("Treasury Wallet:", treasuryWallet);
        console2.log("Community Wallet:", communityWallet);
        console2.log("Team Wallet:", teamWallet);
        console2.log(
            "Sale Allocation:",
            token.balanceOf(address(sale))
        );
        console2.log(
            "Total Supply:",
            token.totalSupply()
        );
        console2.log("====================================");
    }
}