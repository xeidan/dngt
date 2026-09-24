// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script} from "forge-std/Script.sol";
import {DNGTAirdrop} from "../contracts/DNGTAirdrop.sol";

contract DeployDNGTAirdrop is Script {
    address constant ADMIN =
        0x4806178a608875f0eF5f9ced69271FC9dFDe0A36;

    address constant CAMPAIGN_ADMIN =
        0x4806178a608875f0eF5f9ced69271FC9dFDe0A36;

    address constant DNGT_TOKEN =
        0xcD2b9Df332e39dc08FD80be3730D1E3679D4F321;

    function run() external returns (DNGTAirdrop airdrop) {
        vm.startBroadcast();

        airdrop = new DNGTAirdrop(
            ADMIN,
            CAMPAIGN_ADMIN,
            DNGT_TOKEN
        );

        vm.stopBroadcast();
    }
}