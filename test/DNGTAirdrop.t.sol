// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test} from "forge-std/Test.sol";
import {DNGTAirdrop} from "../contracts/DNGTAirdrop.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract DNGTAirdropTest is Test {
    DNGTToken internal token;
    DNGTAirdrop internal airdrop;

    address internal admin = address(0xA11CE);
    address internal rootAdmin = address(0xB0B);

    address internal liquidity = address(0xC001);
    address internal treasury = address(0xC002);
    address internal community = address(0xC003);
    address internal team = address(0xC004);

    address internal alice = address(0xA1);
    address internal bob = address(0xB1);

    uint256 internal constant CLAIM_START = 1791849600;
    uint256 internal constant CLAIM_END = 1794528000;

    bytes32 internal constant ROOT =
        0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa;

    function setUp() public {
        token = new DNGTToken(
            admin,
            liquidity,
            treasury,
            community,
            team
        );

        airdrop = new DNGTAirdrop(
            admin,
            rootAdmin,
            address(token),
            CLAIM_START,
            CLAIM_END
        );
    }

    function test_ConstructorSetsConfiguration() public view {
        assertEq(
            address(airdrop.dngtToken()),
            address(token)
        );

        assertEq(
            airdrop.claimStart(),
            CLAIM_START
        );

        assertEq(
            airdrop.claimEnd(),
            CLAIM_END
        );

        assertEq(
            airdrop.merkleRoot(),
            bytes32(0)
        );

        assertFalse(
            airdrop.rootLocked()
        );

        assertTrue(
            airdrop.hasRole(
                airdrop.DEFAULT_ADMIN_ROLE(),
                admin
            )
        );

        assertTrue(
            airdrop.hasRole(
                airdrop.ROOT_ADMIN_ROLE(),
                rootAdmin
            )
        );
    }

    function test_RevertConstructorZeroAddress() public {
        vm.expectRevert(
            DNGTAirdrop.ZeroAddress.selector
        );

        new DNGTAirdrop(
            address(0),
            rootAdmin,
            address(token),
            CLAIM_START,
            CLAIM_END
        );
    }

    function test_RevertConstructorInvalidWindow() public {
        vm.expectRevert(
            DNGTAirdrop.InvalidClaimWindow.selector
        );

        new DNGTAirdrop(
            admin,
            rootAdmin,
            address(token),
            CLAIM_END,
            CLAIM_START
        );
    }

    function test_RootAdminCanSetRoot() public {
        vm.prank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);

        assertEq(
            airdrop.merkleRoot(),
            ROOT
        );

        assertFalse(
            airdrop.rootLocked()
        );
    }

    function test_RevertNonRootAdminSetRoot() public {
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(
                    keccak256(
                        "AccessControlUnauthorizedAccount(address,bytes32)"
                    )
                ),
                alice,
                airdrop.ROOT_ADMIN_ROLE()
            )
        );

        vm.prank(alice);

        airdrop.setMerkleRoot(ROOT);
    }

    function test_RevertZeroMerkleRoot() public {
        vm.expectRevert(
            DNGTAirdrop.InvalidRoot.selector
        );

        vm.prank(rootAdmin);

        airdrop.setMerkleRoot(bytes32(0));
    }

    function test_RootCanBeLocked() public {
        vm.startPrank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);
        airdrop.lockMerkleRoot();

        vm.stopPrank();

        assertEq(
            airdrop.merkleRoot(),
            ROOT
        );

        assertTrue(
            airdrop.rootLocked()
        );
    }

    function test_RevertChangingLockedRoot() public {
        bytes32 anotherRoot =
            0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb;

        vm.startPrank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);
        airdrop.lockMerkleRoot();

        vm.expectRevert(
            DNGTAirdrop.RootAlreadyLocked.selector
        );

        airdrop.setMerkleRoot(anotherRoot);

        vm.stopPrank();
    }

    function test_RevertLockWithoutRoot() public {
        vm.expectRevert(
            DNGTAirdrop.InvalidRoot.selector
        );

        vm.prank(rootAdmin);

        airdrop.lockMerkleRoot();
    }

    function test_RevertClaimBeforeStart() public {
        vm.prank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);

        vm.expectRevert(
            DNGTAirdrop.ClaimsNotStarted.selector
        );

        vm.prank(alice);

        airdrop.claim(
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertRootModificationAfterClaimStart()
        public
    {
        vm.prank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);

        vm.warp(CLAIM_START);

        vm.expectRevert(
            DNGTAirdrop.ClaimsStarted.selector
        );

        vm.prank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);
    }

    function test_RevertRootLockAfterClaimStart()
        public
    {
        vm.prank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);

        vm.warp(CLAIM_START);

        vm.expectRevert(
            DNGTAirdrop.ClaimsStarted.selector
        );

        vm.prank(rootAdmin);

        airdrop.lockMerkleRoot();
    }

    function test_IsClaimedInitiallyFalse() public view {
        assertFalse(
            airdrop.isClaimed(0)
        );

        assertFalse(
            airdrop.isClaimed(255)
        );

        assertFalse(
            airdrop.isClaimed(256)
        );
    }

    function test_RevertClaimWithZeroAmount() public {
        vm.startPrank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);
        airdrop.lockMerkleRoot();

        vm.stopPrank();

        vm.warp(CLAIM_START);

        vm.expectRevert(
            DNGTAirdrop.ZeroAmount.selector
        );

        vm.prank(alice);

        airdrop.claim(
            0,
            alice,
            0,
            new bytes32[](0)
        );
    }

    function test_RevertClaimForDifferentSender() public {
        vm.startPrank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);
        airdrop.lockMerkleRoot();

        vm.stopPrank();

        vm.warp(CLAIM_START);

        vm.expectRevert(
            DNGTAirdrop.InvalidProof.selector
        );

        vm.prank(alice);

        airdrop.claim(
            0,
            bob,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertClaimWithoutLockedRoot() public {
        vm.prank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);

        vm.warp(CLAIM_START);

        vm.expectRevert(
            DNGTAirdrop.InvalidProof.selector
        );

        vm.prank(alice);

        airdrop.claim(
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertInvalidMerkleProof() public {
        vm.startPrank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);
        airdrop.lockMerkleRoot();

        vm.stopPrank();

        vm.warp(CLAIM_START);

        vm.expectRevert(
            DNGTAirdrop.InvalidProof.selector
        );

        vm.prank(alice);

        airdrop.claim(
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertClaimAfterEnd() public {
        vm.startPrank(rootAdmin);

        airdrop.setMerkleRoot(ROOT);
        airdrop.lockMerkleRoot();

        vm.stopPrank();

        vm.warp(CLAIM_END);

        vm.expectRevert(
            DNGTAirdrop.ClaimsEnded.selector
        );

        vm.prank(alice);

        airdrop.claim(
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RecoverNonDngtTokenBeforeClaims()
        public
    {
        MockERC20 otherToken = new MockERC20();

        otherToken.mint(
            address(airdrop),
            500 ether
        );

        vm.prank(admin);

        airdrop.recoverERC20(
            address(otherToken),
            admin,
            500 ether
        );

        assertEq(
            otherToken.balanceOf(admin),
            500 ether
        );
    }

    function test_RevertRecoverDngtWhileClaimsLive()
        public
    {
        /*
         * The real DNGT token intentionally blocks
         * transfers before the Oct 13 unlock.
         *
         * We therefore do not try to fund the real
         * airdrop contract before claimStart here.
         *
         * Instead, this test verifies the recovery
         * protection using a mock token.
         */
        MockERC20 mockDngt = new MockERC20();

        DNGTAirdrop mockAirdrop = new DNGTAirdrop(
            admin,
            rootAdmin,
            address(mockDngt),
            CLAIM_START,
            CLAIM_END
        );

        mockDngt.mint(
            address(mockAirdrop),
            1000 ether
        );

        vm.warp(CLAIM_START);

        vm.prank(admin);

        vm.expectRevert(
            DNGTAirdrop.RecoveryLocked.selector
        );

        mockAirdrop.recoverERC20(
            address(mockDngt),
            admin,
            1000 ether
        );
    }

    function test_RecoverDngtAfterClaimEnd()
        public
    {
        MockERC20 mockDngt = new MockERC20();

        DNGTAirdrop mockAirdrop = new DNGTAirdrop(
            admin,
            rootAdmin,
            address(mockDngt),
            CLAIM_START,
            CLAIM_END
        );

        mockDngt.mint(
            address(mockAirdrop),
            1000 ether
        );

        vm.warp(CLAIM_END);

        vm.prank(admin);

        mockAirdrop.recoverERC20(
            address(mockDngt),
            admin,
            1000 ether
        );

        assertEq(
            mockDngt.balanceOf(
                address(mockAirdrop)
            ),
            0
        );

        assertEq(
            mockDngt.balanceOf(admin),
            1000 ether
        );
    }

    function test_RevertNonAdminRecovery()
        public
    {
        MockERC20 otherToken = new MockERC20();

        otherToken.mint(
            address(airdrop),
            500 ether
        );

        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(
                    keccak256(
                        "AccessControlUnauthorizedAccount(address,bytes32)"
                    )
                ),
                alice,
                airdrop.DEFAULT_ADMIN_ROLE()
            )
        );

        vm.prank(alice);

        airdrop.recoverERC20(
            address(otherToken),
            alice,
            500 ether
        );
    }
}

contract MockERC20 is IERC20 {
    string public constant name = "Mock";
    string public constant symbol = "MOCK";
    uint8 public constant decimals = 18;

    uint256 private _totalSupply;

    mapping(address => uint256)
        private _balances;

    mapping(address => mapping(address => uint256))
        private _allowances;

    function mint(
        address account,
        uint256 amount
    ) external {
        _totalSupply += amount;
        _balances[account] += amount;

        emit Transfer(
            address(0),
            account,
            amount
        );
    }

    function totalSupply()
        external
        view
        returns (uint256)
    {
        return _totalSupply;
    }

    function balanceOf(
        address account
    )
        external
        view
        returns (uint256)
    {
        return _balances[account];
    }

    function transfer(
        address to,
        uint256 amount
    )
        external
        returns (bool)
    {
        uint256 balance =
            _balances[msg.sender];

        require(
            balance >= amount,
            "INSUFFICIENT_BALANCE"
        );

        _balances[msg.sender] =
            balance - amount;

        _balances[to] += amount;

        emit Transfer(
            msg.sender,
            to,
            amount
        );

        return true;
    }

    function allowance(
        address owner,
        address spender
    )
        external
        view
        returns (uint256)
    {
        return _allowances[owner][spender];
    }

    function approve(
        address spender,
        uint256 amount
    )
        external
        returns (bool)
    {
        _allowances[msg.sender][spender] =
            amount;

        emit Approval(
            msg.sender,
            spender,
            amount
        );

        return true;
    }

    function transferFrom(
        address from,
        address to,
        uint256 amount
    )
        external
        returns (bool)
    {
        uint256 allowed =
            _allowances[from][msg.sender];

        require(
            allowed >= amount,
            "INSUFFICIENT_ALLOWANCE"
        );

        uint256 balance =
            _balances[from];

        require(
            balance >= amount,
            "INSUFFICIENT_BALANCE"
        );

        _allowances[from][msg.sender] =
            allowed - amount;

        _balances[from] =
            balance - amount;

        _balances[to] += amount;

        emit Transfer(
            from,
            to,
            amount
        );

        return true;
    }
}