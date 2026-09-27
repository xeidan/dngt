// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IAerodromeRouter {
    function addLiquidity(
        address tokenA,
        address tokenB,
        bool stable,
        uint256 amountADesired,
        uint256 amountBDesired,
        uint256 amountAMin,
        uint256 amountBMin,
        address to,
        uint256 deadline
    )
        external
        returns (
            uint256 amountA,
            uint256 amountB,
            uint256 liquidity
        );
}

interface IDNGTUnlock {
    function UNLOCK_TIMESTAMP() external view returns (uint256);
}

contract DNGTLiquidityManager is AccessControl, ReentrancyGuard {
    bytes32 public constant LIQUIDITY_ADMIN_ROLE =
        keccak256("LIQUIDITY_ADMIN_ROLE");

    uint256 public constant MAX_DNGT_ALLOCATION =
        615_000_000 ether;

    IERC20 public immutable dngtToken;
    IERC20 public immutable usdc;
    IAerodromeRouter public immutable aerodromeRouter;

    uint256 public totalDNGTDeployed;
    uint256 public totalUSDCDeployed;
    uint256 public deploymentCount;

    struct Deployment {
        uint256 dngtAmount;
        uint256 usdcAmount;
        uint256 liquidity;
        address lpRecipient;
        uint256 timestamp;
    }

    mapping(uint256 => Deployment) public deployments;

    error ZeroAddress();
    error ZeroAmount();
    error InvalidRecipient();
    error InsufficientDNGT();
    error InsufficientUSDC();
    error AllocationExceeded();
    error DeadlineExpired();
    error TransfersLocked();
    error TransferFailed();
    error LiquidityAddFailed();

    event LiquidityDeployed(
        uint256 indexed deploymentId,
        address indexed lpRecipient,
        uint256 dngtAmount,
        uint256 usdcAmount,
        uint256 liquidity
    );

    constructor(
        address admin,
        address liquidityAdmin,
        address dngtToken_,
        address usdc_,
        address aerodromeRouter_
    ) {
        if (
            admin == address(0) ||
            liquidityAdmin == address(0) ||
            dngtToken_ == address(0) ||
            usdc_ == address(0) ||
            aerodromeRouter_ == address(0)
        ) {
            revert ZeroAddress();
        }

        dngtToken = IERC20(dngtToken_);
        usdc = IERC20(usdc_);
        aerodromeRouter = IAerodromeRouter(aerodromeRouter_);

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(LIQUIDITY_ADMIN_ROLE, liquidityAdmin);
    }

    /**
     * @notice Add DNGT/USDC liquidity to Aerodrome's volatile pool.
     *
     * The manager supplies DNGT and USDC to Aerodrome.
     * The resulting LP position is sent directly to lpRecipient.
     */
    function deployLiquidity(
        uint256 dngtAmount,
        uint256 usdcAmount,
        uint256 minDNGT,
        uint256 minUSDC,
        address lpRecipient,
        uint256 deadline
    )
        external
        onlyRole(LIQUIDITY_ADMIN_ROLE)
        nonReentrant
        returns (
            uint256 amountDNGT,
            uint256 amountUSDC,
            uint256 liquidity
        )
    {
        if (dngtAmount == 0 || usdcAmount == 0) {
            revert ZeroAmount();
        }

        if (lpRecipient == address(0)) {
            revert InvalidRecipient();
        }

        if (deadline < block.timestamp) {
            revert DeadlineExpired();
        }

        if (
            block.timestamp <
            IDNGTUnlock(address(dngtToken)).UNLOCK_TIMESTAMP()
        ) {
            revert TransfersLocked();
        }

        if (
            totalDNGTDeployed + dngtAmount >
            MAX_DNGT_ALLOCATION
        ) {
            revert AllocationExceeded();
        }

        if (
            dngtToken.balanceOf(address(this)) <
            dngtAmount
        ) {
            revert InsufficientDNGT();
        }

        if (
            usdc.balanceOf(address(this)) <
            usdcAmount
        ) {
            revert InsufficientUSDC();
        }

        uint256 deploymentId = deploymentCount++;

        if (
            !dngtToken.approve(
                address(aerodromeRouter),
                dngtAmount
            )
        ) {
            revert TransferFailed();
        }

        if (
            !usdc.approve(
                address(aerodromeRouter),
                usdcAmount
            )
        ) {
            revert TransferFailed();
        }

        try
            aerodromeRouter.addLiquidity(
                address(dngtToken),
                address(usdc),
                false,
                dngtAmount,
                usdcAmount,
                minDNGT,
                minUSDC,
                lpRecipient,
                deadline
            )
        returns (
            uint256 usedDNGT,
            uint256 usedUSDC,
            uint256 lpAmount
        ) {
            amountDNGT = usedDNGT;
            amountUSDC = usedUSDC;
            liquidity = lpAmount;
        } catch {
            revert LiquidityAddFailed();
        }

        totalDNGTDeployed += amountDNGT;
        totalUSDCDeployed += amountUSDC;

        deployments[deploymentId] = Deployment({
            dngtAmount: amountDNGT,
            usdcAmount: amountUSDC,
            liquidity: liquidity,
            lpRecipient: lpRecipient,
            timestamp: block.timestamp
        });

        emit LiquidityDeployed(
            deploymentId,
            lpRecipient,
            amountDNGT,
            amountUSDC,
            liquidity
        );
    }

    function remainingDNGTAllocation()
        external
        view
        returns (uint256)
    {
        return
            MAX_DNGT_ALLOCATION -
            totalDNGTDeployed;
    }

    function availableDNGT()
        external
        view
        returns (uint256)
    {
        return dngtToken.balanceOf(address(this));
    }

    function availableUSDC()
        external
        view
        returns (uint256)
    {
        return usdc.balanceOf(address(this));
    }
}