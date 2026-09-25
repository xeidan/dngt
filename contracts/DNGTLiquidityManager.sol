// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract DNGTLiquidityManager is AccessControl, ReentrancyGuard {
    bytes32 public constant LIQUIDITY_ADMIN_ROLE = keccak256("LIQUIDITY_ADMIN_ROLE");

    uint256 public constant MAX_DNGT_ALLOCATION = 615_000_000 ether;

    IERC20 public immutable dngtToken;
    IERC20 public immutable usdc;

    uint256 public totalDNGTDeployed;
    uint256 public totalUSDCDeployed;
    uint256 public deploymentCount;

    struct Deployment {
        uint256 dngtAmount;
        uint256 usdcAmount;
        address recipient;
        uint256 timestamp;
    }

    mapping(uint256 => Deployment) public deployments;

    error ZeroAddress();
    error ZeroAmount();
    error InvalidRecipient();
    error InsufficientDNGT();
    error InsufficientUSDC();
    error AllocationExceeded();
    error TransferFailed();

    event LiquidityDeployed(
        uint256 indexed deploymentId, address indexed recipient, uint256 dngtAmount, uint256 usdcAmount
    );

    constructor(address admin, address liquidityAdmin, address dngtToken_, address usdc_) {
        if (admin == address(0) || liquidityAdmin == address(0) || dngtToken_ == address(0) || usdc_ == address(0)) {
            revert ZeroAddress();
        }

        dngtToken = IERC20(dngtToken_);
        usdc = IERC20(usdc_);

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(LIQUIDITY_ADMIN_ROLE, liquidityAdmin);
    }

    /**
     * @notice Deploy a portion of the reserved DNGT and USDC
     * into an approved liquidity destination.
     *
     * The recipient should be the DEX liquidity contract,
     * position manager, or other specifically approved
     * liquidity destination.
     */
    function deployLiquidity(address recipient, uint256 dngtAmount, uint256 usdcAmount)
        external
        onlyRole(LIQUIDITY_ADMIN_ROLE)
        nonReentrant
    {
        if (recipient == address(0)) {
            revert InvalidRecipient();
        }

        if (dngtAmount == 0 || usdcAmount == 0) {
            revert ZeroAmount();
        }

        if (totalDNGTDeployed + dngtAmount > MAX_DNGT_ALLOCATION) {
            revert AllocationExceeded();
        }

        if (dngtToken.balanceOf(address(this)) < dngtAmount) {
            revert InsufficientDNGT();
        }

        if (usdc.balanceOf(address(this)) < usdcAmount) {
            revert InsufficientUSDC();
        }

        uint256 deploymentId = deploymentCount++;

        if (!dngtToken.transfer(recipient, dngtAmount)) {
            revert TransferFailed();
        }

        if (!usdc.transfer(recipient, usdcAmount)) {
            revert TransferFailed();
        }

        totalDNGTDeployed += dngtAmount;
        totalUSDCDeployed += usdcAmount;

        deployments[deploymentId] = Deployment({
            dngtAmount: dngtAmount, usdcAmount: usdcAmount, recipient: recipient, timestamp: block.timestamp
        });

        emit LiquidityDeployed(deploymentId, recipient, dngtAmount, usdcAmount);
    }

    function remainingDNGTAllocation() external view returns (uint256) {
        return MAX_DNGT_ALLOCATION - totalDNGTDeployed;
    }

    function availableDNGT() external view returns (uint256) {
        return dngtToken.balanceOf(address(this));
    }

    function availableUSDC() external view returns (uint256) {
        return usdc.balanceOf(address(this));
    }
}
