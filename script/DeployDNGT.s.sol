// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script, console2} from "forge-std/Script.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {DNGTSale} from "../contracts/DNGTSale.sol";
import {DNGTLiquidityManager} from "../contracts/DNGTLiquidityManager.sol";
import {DNGTAirdrop} from "../contracts/DNGTAirdrop.sol";

contract DeployDNGT is Script {
    struct Config {
        address admin;
        address deployer;
        address saleAdmin;
        address settlementSigner;
        address liquidityAdmin;
        address campaignAdmin;

        address paymentWallet;
        address liquidityWallet;
        address treasuryWallet;
        address communityWallet;
        address teamWallet;

        address usdc;
        uint256 pricePerDNGT;
    }

    function run()
        external
        returns (DNGTToken token, DNGTSale sale, DNGTLiquidityManager liquidityManager, DNGTAirdrop airdrop)
    {
        Config memory cfg = _loadConfig();

        _validateConfig(cfg);

        vm.startBroadcast(vm.envUint("DNGT_DEPLOYER_PRIVATE_KEY"));

        // ============================================================
        // 1. DEPLOY TOKEN
        // ============================================================

        token =
            new DNGTToken(cfg.deployer, cfg.liquidityWallet, cfg.treasuryWallet, cfg.communityWallet, cfg.teamWallet);

        // ============================================================
        // 2. DEPLOY LIQUIDITY MANAGER
        // ============================================================

        liquidityManager = new DNGTLiquidityManager(
            cfg.deployer,
            cfg.liquidityAdmin,
            address(token),
            cfg.usdc,
            0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43
        );

        // ============================================================
        // 3. DEPLOY SALE
        // ============================================================

        sale = new DNGTSale(
            cfg.deployer,
            cfg.saleAdmin,
            cfg.settlementSigner,
            address(token),
            cfg.usdc,
            cfg.paymentWallet,
            address(liquidityManager),
            cfg.treasuryWallet,
            cfg.pricePerDNGT
        );

        // ============================================================
        // 4. DEPLOY AIRDROP
        // ============================================================

        airdrop = new DNGTAirdrop(cfg.deployer, cfg.campaignAdmin, address(token));

        // ============================================================
        // 5. CONNECT TOKEN → SALE
        // ============================================================

        token.setSaleContract(address(sale));
        token.initializeSaleAllocation();

        // ============================================================
        // 6. CONNECT TOKEN → LIQUIDITY MANAGER
        // ============================================================

        token.setLiquidityManager(address(liquidityManager));
        token.initializeLiquidityAllocation();

        // ============================================================
        // 7. CONNECT TOKEN → AIRDROP
        // ============================================================

        token.setAirdropContract(address(airdrop));
        token.initializeCommunityAllocation();

        // ============================================================
        // 8. TRANSFER ADMIN CONTROL TO SAFE
        // ============================================================

        _transferAdmin(token, sale, liquidityManager, airdrop, cfg.deployer, cfg.admin);

        vm.stopBroadcast();

        // ============================================================
        // 9. VERIFY EVERYTHING
        // ============================================================

        _verifyDeployment(token, sale, liquidityManager, airdrop, cfg);

        // ============================================================
        // 10. SUMMARY
        // ============================================================

        _logDeploymentSummary(token, sale, liquidityManager, airdrop, cfg);
    }

    // ================================================================
    // CONFIG
    // ================================================================

    function _loadConfig() internal view returns (Config memory cfg) {
        cfg.admin = vm.envAddress("DNGT_ADMIN");
        cfg.deployer = vm.envAddress("DNGT_DEPLOYER");

        cfg.saleAdmin = vm.envAddress("DNGT_SALE_ADMIN");
        cfg.settlementSigner = vm.envAddress("DNGT_SETTLEMENT_SIGNER");

        cfg.liquidityAdmin = vm.envAddress("DNGT_LIQUIDITY_ADMIN");
        cfg.campaignAdmin = vm.envAddress("DNGT_CAMPAIGN_ADMIN");

        cfg.paymentWallet = vm.envAddress("DNGT_PAYMENT_WALLET");

        cfg.liquidityWallet = vm.envAddress("DNGT_LIQUIDITY_WALLET");
        cfg.treasuryWallet = vm.envAddress("DNGT_TREASURY_WALLET");

        cfg.communityWallet = vm.envAddress("DNGT_COMMUNITY_WALLET");
        cfg.teamWallet = vm.envAddress("DNGT_TEAM_WALLET");

        cfg.usdc = vm.envAddress("DNGT_USDC");

        cfg.pricePerDNGT = vm.envUint("DNGT_PRICE_PER_TOKEN");
    }

    function _validateConfig(Config memory cfg) internal pure {
        require(cfg.admin != address(0), "DNGT_ADMIN is zero");
        require(cfg.deployer != address(0), "DNGT_DEPLOYER is zero");

        require(cfg.saleAdmin != address(0), "DNGT_SALE_ADMIN is zero");
        require(
            cfg.settlementSigner != address(0),
            "DNGT_SETTLEMENT_SIGNER is zero"
        );

        require(
            cfg.liquidityAdmin != address(0),
            "DNGT_LIQUIDITY_ADMIN is zero"
        );

        require(
            cfg.campaignAdmin != address(0),
            "DNGT_CAMPAIGN_ADMIN is zero"
        );

        require(
            cfg.paymentWallet != address(0),
            "DNGT_PAYMENT_WALLET is zero"
        );

        require(
            cfg.liquidityWallet != address(0),
            "liquidity wallet is zero"
        );

        require(
            cfg.treasuryWallet != address(0),
            "treasury wallet is zero"
        );

        require(
            cfg.communityWallet != address(0),
            "community wallet is zero"
        );

        require(
            cfg.teamWallet != address(0),
            "team wallet is zero"
        );

        require(cfg.usdc != address(0), "DNGT_USDC is zero");

        require(
            cfg.pricePerDNGT > 0,
            "DNGT_PRICE_PER_TOKEN is zero"
        );
    }

    // ================================================================
    // ADMIN TRANSFER
    // ================================================================

    function _transferAdmin(
        DNGTToken token,
        DNGTSale sale,
        DNGTLiquidityManager liquidityManager,
        DNGTAirdrop airdrop,
        address deployer,
        address admin
    ) internal {
        if (admin == deployer) {
            return;
        }

        // Token
        token.grantRole(token.DEFAULT_ADMIN_ROLE(), admin);

        token.revokeRole(token.DEFAULT_ADMIN_ROLE(), deployer);

        // Sale
        sale.grantRole(sale.DEFAULT_ADMIN_ROLE(), admin);

        sale.revokeRole(sale.DEFAULT_ADMIN_ROLE(), deployer);

        // Liquidity Manager
        liquidityManager.grantRole(liquidityManager.DEFAULT_ADMIN_ROLE(), admin);

        liquidityManager.revokeRole(liquidityManager.DEFAULT_ADMIN_ROLE(), deployer);

        // Airdrop
        airdrop.grantRole(airdrop.DEFAULT_ADMIN_ROLE(), admin);

        airdrop.revokeRole(airdrop.DEFAULT_ADMIN_ROLE(), deployer);
    }

    // ================================================================
    // VERIFICATION
    // ================================================================

    function _verifyDeployment(
        DNGTToken token,
        DNGTSale sale,
        DNGTLiquidityManager liquidityManager,
        DNGTAirdrop airdrop,
        Config memory cfg
    ) internal view {
        // ------------------------------------------------------------
        // TOTAL SUPPLY
        // ------------------------------------------------------------

        require(token.totalSupply() == 4_100_000_000 ether, "invalid total supply");

        // ------------------------------------------------------------
        // SALE
        // ------------------------------------------------------------

        require(token.balanceOf(address(sale)) == 2_050_000_000 ether, "sale allocation incorrect");

        require(token.saleContract() == address(sale), "sale contract incorrect");

        require(token.hasRole(token.SALE_ROLE(), address(sale)), "sale role missing");

        require(address(sale.dngtToken()) == address(token), "sale token incorrect");

        require(address(sale.usdc()) == cfg.usdc, "sale USDC incorrect");

        require(sale.liquidityManager() == address(liquidityManager), "sale liquidity manager incorrect");

        require(sale.treasurySafe() == cfg.treasuryWallet, "sale treasury incorrect");

        require(sale.pricePerDNGT() == cfg.pricePerDNGT, "sale price incorrect");

        require(sale.remainingSaleTokens() == 2_050_000_000 ether, "sale remaining allocation incorrect");

        // ------------------------------------------------------------
        // LIQUIDITY
        // ------------------------------------------------------------

        require(token.balanceOf(address(liquidityManager)) == 615_000_000 ether, "liquidity allocation incorrect");

        require(token.liquidityManager() == address(liquidityManager), "liquidity manager incorrect");

        require(address(liquidityManager.dngtToken()) == address(token), "liquidity manager token incorrect");

        require(address(liquidityManager.usdc()) == cfg.usdc, "liquidity manager USDC incorrect");

        require(liquidityManager.availableDNGT() == 615_000_000 ether, "liquidity manager DNGT incorrect");

        // ------------------------------------------------------------
        // AIRDROP
        // ------------------------------------------------------------

        require(token.balanceOf(address(airdrop)) == 410_000_000 ether, "airdrop allocation incorrect");

        require(token.airdropContract() == address(airdrop), "airdrop contract incorrect");

        // ------------------------------------------------------------
        // TREASURY
        // ------------------------------------------------------------

        require(token.balanceOf(cfg.treasuryWallet) == 615_000_000 ether, "treasury allocation incorrect");

        // ------------------------------------------------------------
        // TEAM
        // ------------------------------------------------------------

        require(token.balanceOf(cfg.teamWallet) == 410_000_000 ether, "team allocation incorrect");

        // ------------------------------------------------------------
        // TOKEN ADMIN
        // ------------------------------------------------------------

        require(token.hasRole(token.DEFAULT_ADMIN_ROLE(), cfg.admin), "final token admin missing");

        // ------------------------------------------------------------
        // SALE ADMIN
        // ------------------------------------------------------------

        require(sale.hasRole(sale.DEFAULT_ADMIN_ROLE(), cfg.admin), "final sale admin missing");

        require(sale.hasRole(sale.SALE_ADMIN_ROLE(), cfg.saleAdmin), "sale admin role missing");

        // ------------------------------------------------------------
        // LIQUIDITY ADMIN
        // ------------------------------------------------------------

        require(
            liquidityManager.hasRole(liquidityManager.DEFAULT_ADMIN_ROLE(), cfg.admin), "final liquidity admin missing"
        );

        require(
            liquidityManager.hasRole(liquidityManager.LIQUIDITY_ADMIN_ROLE(), cfg.liquidityAdmin),
            "liquidity role missing"
        );

        // ------------------------------------------------------------
        // AIRDROP ADMIN
        // ------------------------------------------------------------

        require(airdrop.hasRole(airdrop.DEFAULT_ADMIN_ROLE(), cfg.admin), "final airdrop admin missing");

        require(airdrop.hasRole(airdrop.CAMPAIGN_ADMIN_ROLE(), cfg.campaignAdmin), "campaign admin role missing");
    }

    // ================================================================
    // SUMMARY
    // ================================================================

    function _logDeploymentSummary(
        DNGTToken token,
        DNGTSale sale,
        DNGTLiquidityManager liquidityManager,
        DNGTAirdrop airdrop,
        Config memory cfg
    ) internal view {
        console2.log("====================================");
        console2.log("DNGT FULL STACK DEPLOYMENT COMPLETE");
        console2.log("====================================");

        console2.log("DNGT Token:", address(token));

        console2.log("DNGT Sale:", address(sale));

        console2.log("Liquidity Manager:", address(liquidityManager));

        console2.log("Airdrop:", address(airdrop));

        console2.log("Admin Safe:", cfg.admin);

        console2.log("Sale Admin:", cfg.saleAdmin);

        console2.log("Liquidity Admin:", cfg.liquidityAdmin);

        console2.log("Campaign Admin:", cfg.campaignAdmin);

        console2.log("USDC:", cfg.usdc);

        console2.log("Price Per DNGT:", cfg.pricePerDNGT);

        console2.log("------------------------------------");
        console2.log("ALLOCATIONS");

        console2.log("Sale:", token.balanceOf(address(sale)));

        console2.log("Liquidity:", token.balanceOf(address(liquidityManager)));

        console2.log("Airdrop:", token.balanceOf(address(airdrop)));

        console2.log("Treasury:", token.balanceOf(cfg.treasuryWallet));

        console2.log("Team:", token.balanceOf(cfg.teamWallet));

        console2.log("Total Supply:", token.totalSupply());

        console2.log("====================================");
    }
}
