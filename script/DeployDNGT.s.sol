// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script} from "forge-std/Script.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {DNGTSale} from "../contracts/DNGTSale.sol";

contract DeployDNGT is Script {
    function run()
        external
        returns (DNGTToken token, DNGTSale sale)
    {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");

        address admin = vm.envAddress("DNGT_ADMIN");
        address settlementSigner = vm.envAddress("DNGT_SETTLEMENT_SIGNER");
        address liquidityWallet = vm.envAddress("DNGT_LIQUIDITY_WALLET");
        address treasuryWallet = vm.envAddress("DNGT_TREASURY_WALLET");
        address communityWallet = vm.envAddress("DNGT_COMMUNITY_WALLET");
        address teamWallet = vm.envAddress("DNGT_TEAM_WALLET");

        vm.startBroadcast(deployerPrivateKey);

        token = new DNGTToken(
            admin,
            liquidityWallet,
            treasuryWallet,
            communityWallet,
            teamWallet
        );

        sale = new DNGTSale(
            admin,
            settlementSigner,
            address(token)
        );

        token.setSaleContract(address(sale));
        token.initializeSaleAllocation();

        vm.stopBroadcast();
    }
}