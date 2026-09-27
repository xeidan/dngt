// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script, console2} from "forge-std/Script.sol";
import {DNGTLiquidityManager} from "../contracts/DNGTLiquidityManager.sol";

contract DeployLiquidityManager is Script {
    address constant DNGT =
        0x888109e603F87a6AC75a0115d54316b3eAe9125d;

    address constant USDC =
        0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;

    address constant AERODROME_ROUTER =
        0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43;

    function run()
        external
        returns (DNGTLiquidityManager manager)
    {
        address deployer = vm.envAddress("DNGT_DEPLOYER");
        address admin = vm.envAddress("DNGT_ADMIN");
        address liquidityAdmin = vm.envAddress("DNGT_LIQUIDITY_ADMIN");

        require(deployer != address(0), "DNGT_DEPLOYER is zero");
        require(admin != address(0), "DNGT_ADMIN is zero");
        require(liquidityAdmin != address(0), "DNGT_LIQUIDITY_ADMIN is zero");

        vm.startBroadcast(vm.envUint("DNGT_DEPLOYER_PRIVATE_KEY"));

        manager = new DNGTLiquidityManager(
            admin,
            liquidityAdmin,
            DNGT,
            USDC,
            AERODROME_ROUTER
        );

        vm.stopBroadcast();

        console2.log("========================================");
        console2.log("DNGT LIQUIDITY MANAGER DEPLOYED");
        console2.log("========================================");
        console2.log("Manager:", address(manager));
        console2.log("DNGT:", DNGT);
        console2.log("USDC:", USDC);
        console2.log("Aerodrome Router:", AERODROME_ROUTER);
        console2.log("Admin:", admin);
        console2.log("Liquidity Admin:", liquidityAdmin);
    }
}
