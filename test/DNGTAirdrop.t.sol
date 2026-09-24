// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test} from "forge-std/Test.sol";
import {DNGTAirdrop} from "../contracts/DNGTAirdrop.sol";
import {DNGTToken} from "../contracts/DNGTToken.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract MockERC20 is IERC20 {
    string public name = "Mock";
    string public symbol = "MOCK";
    uint8 public decimals = 18;

    mapping(address => uint256) public override balanceOf;
    mapping(address => mapping(address => uint256)) public override allowance;

    uint256 public override totalSupply;

    function transfer(address to, uint256 amount)
        external
        override
        returns (bool)
    {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount)
        external
        override
        returns (bool)
    {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(
        address from,
        address to,
        uint256 amount
    )
        external
        override
        returns (bool)
    {
        uint256 allowed = allowance[from][msg.sender];

        if (allowed != type(uint256).max) {
            allowance[from][msg.sender] =
                allowed - amount;
        }

        balanceOf[from] -= amount;
        balanceOf[to] += amount;

        emit Transfer(from, to, amount);

        return true;
    }

    function mint(
        address to,
        uint256 amount
    )
        external
    {
        balanceOf[to] += amount;
        totalSupply += amount;

        emit Transfer(
            address(0),
            to,
            amount
        );
    }
}

contract DNGTAirdropTest is Test {
    DNGTToken internal token;
    DNGTAirdrop internal airdrop;

    address internal admin = address(0xA11CE);
    address internal campaignAdmin = address(0xB0B);

    address internal liquidity = address(0xC001);
    address internal treasury = address(0xC002);
    address internal community = address(0xC003);
    address internal team = address(0xC004);

    address internal alice = address(0xA1);
    address internal bob = address(0xB1);

    uint256 internal constant CLAIM_START =
        1791849600;

    uint256 internal constant CLAIM_END =
        1794528000;

    uint256 internal constant POOL =
        1_000 ether;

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
            campaignAdmin,
            address(token)
        );
    }

    function _createCampaign()
        internal
        returns (uint256 campaignId)
    {
        vm.prank(campaignAdmin);

        campaignId =
            airdrop.createCampaign(
                CLAIM_START,
                CLAIM_END,
                POOL
            );
    }

    function _prepareCampaign(
        uint256 campaignId
    )
        internal
    {
        vm.startPrank(campaignAdmin);

        airdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        airdrop.lockMerkleRoot(
            campaignId
        );

        airdrop.activateCampaign(
            campaignId
        );

        vm.stopPrank();
    }

    function test_ConstructorSetsConfiguration()
        public
        view
    {
        assertEq(
            address(airdrop.dngtToken()),
            address(token)
        );

        assertEq(
            airdrop.campaignCount(),
            0
        );

        assertTrue(
            airdrop.hasRole(
                airdrop.DEFAULT_ADMIN_ROLE(),
                admin
            )
        );

        assertTrue(
            airdrop.hasRole(
                airdrop.CAMPAIGN_ADMIN_ROLE(),
                campaignAdmin
            )
        );
    }

    function test_RevertConstructorZeroAddress()
        public
    {
        vm.expectRevert(
            DNGTAirdrop.ZeroAddress.selector
        );

        new DNGTAirdrop(
            address(0),
            campaignAdmin,
            address(token)
        );
    }

    function test_CreateCampaign()
        public
    {
        uint256 campaignId =
            _createCampaign();

        (
            uint256 claimStart,
            uint256 claimEnd,
            uint256 allocationPool,
            uint256 totalClaimed,
            bytes32 merkleRoot,
            bool rootLocked,
            bool active
        ) = airdrop.campaigns(
            campaignId
        );

        assertEq(
            campaignId,
            0
        );

        assertEq(
            claimStart,
            CLAIM_START
        );

        assertEq(
            claimEnd,
            CLAIM_END
        );

        assertEq(
            allocationPool,
            POOL
        );

        assertEq(
            totalClaimed,
            0
        );

        assertEq(
            merkleRoot,
            bytes32(0)
        );

        assertFalse(rootLocked);
        assertFalse(active);
    }

    function test_CanCreateMultipleCampaigns()
        public
    {
        uint256 first =
            _createCampaign();

        uint256 second =
            _createCampaign();

        assertEq(first, 0);
        assertEq(second, 1);
        assertEq(
            airdrop.campaignCount(),
            2
        );
    }

    function test_RevertNonCampaignAdminCreate()
        public
    {
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(
                    keccak256(
                        "AccessControlUnauthorizedAccount(address,bytes32)"
                    )
                ),
                alice,
                airdrop.CAMPAIGN_ADMIN_ROLE()
            )
        );

        vm.prank(alice);

        airdrop.createCampaign(
            CLAIM_START,
            CLAIM_END,
            POOL
        );
    }

    function test_RevertInvalidCampaignWindow()
        public
    {
        vm.expectRevert(
            DNGTAirdrop.InvalidCampaignWindow.selector
        );

        vm.prank(campaignAdmin);

        airdrop.createCampaign(
            CLAIM_END,
            CLAIM_START,
            POOL
        );
    }

    function test_RevertZeroAllocationPool()
        public
    {
        vm.expectRevert(
            DNGTAirdrop.InvalidAllocationPool.selector
        );

        vm.prank(campaignAdmin);

        airdrop.createCampaign(
            CLAIM_START,
            CLAIM_END,
            0
        );
    }

    function test_SetMerkleRoot()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.prank(campaignAdmin);

        airdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        (
            ,
            ,
            ,
            ,
            bytes32 merkleRoot,
            ,
            
        ) = airdrop.campaigns(
            campaignId
        );

        assertEq(
            merkleRoot,
            ROOT
        );
    }

    function test_RevertZeroMerkleRoot()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.expectRevert(
            DNGTAirdrop.InvalidRoot.selector
        );

        vm.prank(campaignAdmin);

        airdrop.setMerkleRoot(
            campaignId,
            bytes32(0)
        );
    }

    function test_RevertNonCampaignAdminSetRoot()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(
                    keccak256(
                        "AccessControlUnauthorizedAccount(address,bytes32)"
                    )
                ),
                alice,
                airdrop.CAMPAIGN_ADMIN_ROLE()
            )
        );

        vm.prank(alice);

        airdrop.setMerkleRoot(
            campaignId,
            ROOT
        );
    }

    function test_LockMerkleRoot()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.startPrank(campaignAdmin);

        airdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        airdrop.lockMerkleRoot(
            campaignId
        );

        vm.stopPrank();

        (
            ,
            ,
            ,
            ,
            ,
            bool rootLocked,
            
        ) = airdrop.campaigns(
            campaignId
        );

        assertTrue(rootLocked);
    }

    function test_RevertChangingLockedRoot()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.startPrank(campaignAdmin);

        airdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        airdrop.lockMerkleRoot(
            campaignId
        );

        vm.expectRevert(
            DNGTAirdrop.RootAlreadyLocked.selector
        );

        airdrop.setMerkleRoot(
            campaignId,
            bytes32(
                uint256(0xbb)
            )
        );

        vm.stopPrank();
    }

    function test_RevertLockWithoutRoot()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.expectRevert(
            DNGTAirdrop.InvalidRoot.selector
        );

        vm.prank(campaignAdmin);

        airdrop.lockMerkleRoot(
            campaignId
        );
    }

    function test_ActivateCampaign()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.startPrank(campaignAdmin);

        airdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        airdrop.lockMerkleRoot(
            campaignId
        );

        airdrop.activateCampaign(
            campaignId
        );

        vm.stopPrank();

        (
            ,
            ,
            ,
            ,
            ,
            ,
            bool active
        ) = airdrop.campaigns(
            campaignId
        );

        assertTrue(active);
    }

    function test_RevertActivateWithoutLockedRoot()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.expectRevert(
            DNGTAirdrop.InvalidRoot.selector
        );

        vm.prank(campaignAdmin);

        airdrop.activateCampaign(
            campaignId
        );
    }

    function test_CloseCampaign()
        public
    {
        uint256 campaignId =
            _createCampaign();

        _prepareCampaign(
            campaignId
        );

        vm.prank(campaignAdmin);

        airdrop.closeCampaign(
            campaignId
        );

        (
            ,
            ,
            ,
            ,
            ,
            ,
            bool active
        ) = airdrop.campaigns(
            campaignId
        );

        assertFalse(active);
    }

    function test_RevertClaimBeforeStart()
        public
    {
        uint256 campaignId =
            _createCampaign();

        _prepareCampaign(
            campaignId
        );

        vm.expectRevert(
            DNGTAirdrop.ClaimsNotStarted.selector
        );

        vm.prank(alice);

        airdrop.claim(
            campaignId,
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertClaimAfterEnd()
        public
    {
        uint256 campaignId =
            _createCampaign();

        _prepareCampaign(
            campaignId
        );

        vm.warp(
            CLAIM_END
        );

        vm.expectRevert(
            DNGTAirdrop.ClaimsEnded.selector
        );

        vm.prank(alice);

        airdrop.claim(
            campaignId,
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertClaimWhenCampaignInactive()
        public
    {
        uint256 campaignId =
            _createCampaign();

        vm.prank(campaignAdmin);

        airdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        vm.warp(
            CLAIM_START
        );

        vm.expectRevert(
            DNGTAirdrop.CampaignNotActive.selector
        );

        vm.prank(alice);

        airdrop.claim(
            campaignId,
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertClaimForDifferentSender()
        public
    {
        uint256 campaignId =
            _createCampaign();

        _prepareCampaign(
            campaignId
        );

        vm.warp(
            CLAIM_START
        );

        vm.expectRevert(
            DNGTAirdrop.InvalidProof.selector
        );

        vm.prank(bob);

        airdrop.claim(
            campaignId,
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertInvalidMerkleProof()
        public
    {
        uint256 campaignId =
            _createCampaign();

        _prepareCampaign(
            campaignId
        );

        vm.warp(
            CLAIM_START
        );

        vm.expectRevert(
            DNGTAirdrop.InvalidProof.selector
        );

        vm.prank(alice);

        airdrop.claim(
            campaignId,
            0,
            alice,
            100 ether,
            new bytes32[](0)
        );
    }

    function test_RevertClaimWithZeroAmount()
        public
    {
        uint256 campaignId =
            _createCampaign();

        _prepareCampaign(
            campaignId
        );

        vm.warp(
            CLAIM_START
        );

        vm.expectRevert(
            DNGTAirdrop.ZeroAmount.selector
        );

        vm.prank(alice);

        airdrop.claim(
            campaignId,
            0,
            alice,
            0,
            new bytes32[](0)
        );
    }

    function test_IsClaimedInitiallyFalse()
        public
        view
    {
        assertFalse(
            airdrop.isClaimed(
                0,
                0
            )
        );
    }

    function test_RevertUnknownCampaign()
        public
    {
        vm.expectRevert(
            DNGTAirdrop.CampaignNotFound.selector
        );

        airdrop.remainingAllocation(
            99
        );
    }

    function test_RemainingAllocation()
        public
    {
        uint256 campaignId =
            _createCampaign();

        assertEq(
            airdrop.remainingAllocation(
                campaignId
            ),
            POOL
        );
    }

    function test_PromotionalTransfer()
        public
    {
        MockERC20 mockToken =
            new MockERC20();

        DNGTAirdrop mockAirdrop =
            new DNGTAirdrop(
                admin,
                campaignAdmin,
                address(mockToken)
            );

        mockToken.mint(
            address(mockAirdrop),
            500 ether
        );

        bytes32 transferId =
            keccak256(
                "KOL-PROMO-001"
            );

        vm.prank(campaignAdmin);

        mockAirdrop.promotionalTransfer(
            alice,
            100 ether,
            transferId
        );

        assertEq(
            mockToken.balanceOf(alice),
            100 ether
        );

        assertEq(
            mockToken.balanceOf(
                address(mockAirdrop)
            ),
            400 ether
        );
    }

    function test_RevertPromotionalTransferInsufficientBalance()
        public
    {
        MockERC20 mockToken =
            new MockERC20();

        DNGTAirdrop mockAirdrop =
            new DNGTAirdrop(
                admin,
                campaignAdmin,
                address(mockToken)
            );

        vm.expectRevert(
            DNGTAirdrop.InsufficientTokenBalance.selector
        );

        vm.prank(campaignAdmin);

        mockAirdrop.promotionalTransfer(
            alice,
            100 ether,
            keccak256(
                "PROMO"
            )
        );
    }

    function test_RevertNonCampaignAdminPromotionalTransfer()
        public
    {
        MockERC20 mockToken =
            new MockERC20();

        DNGTAirdrop mockAirdrop =
            new DNGTAirdrop(
                admin,
                campaignAdmin,
                address(mockToken)
            );

        mockToken.mint(
            address(mockAirdrop),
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
                mockAirdrop.CAMPAIGN_ADMIN_ROLE()
            )
        );

        vm.prank(alice);

        mockAirdrop.promotionalTransfer(
            bob,
            100 ether,
            keccak256(
                "PROMO"
            )
        );
    }

    function test_RecoverNonDngtToken()
        public
    {
        MockERC20 mockToken =
            new MockERC20();

        DNGTAirdrop mockAirdrop =
            new DNGTAirdrop(
                admin,
                campaignAdmin,
                address(mockToken)
            );

        MockERC20 otherToken =
            new MockERC20();

        otherToken.mint(
            address(mockAirdrop),
            200 ether
        );

        vm.prank(admin);

        mockAirdrop.recoverERC20(
            address(otherToken),
            admin,
            200 ether
        );

        assertEq(
            otherToken.balanceOf(admin),
            200 ether
        );
    }

    function test_RevertRecoverDngtWhileCampaignLive()
        public
    {
        MockERC20 mockToken =
            new MockERC20();

        DNGTAirdrop mockAirdrop =
            new DNGTAirdrop(
                admin,
                campaignAdmin,
                address(mockToken)
            );

        mockToken.mint(
            address(mockAirdrop),
            500 ether
        );

        uint256 campaignId;

        vm.prank(campaignAdmin);

        campaignId =
            mockAirdrop.createCampaign(
                CLAIM_START,
                CLAIM_END,
                POOL
            );

        vm.startPrank(campaignAdmin);

        mockAirdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        mockAirdrop.lockMerkleRoot(
            campaignId
        );

        mockAirdrop.activateCampaign(
            campaignId
        );

        vm.stopPrank();

        vm.warp(
            CLAIM_START
        );

        vm.expectRevert(
            DNGTAirdrop.RecoveryLocked.selector
        );

        vm.prank(admin);

        mockAirdrop.recoverERC20(
            address(mockToken),
            admin,
            100 ether
        );
    }

    function test_RecoverDngtAfterCampaignEnds()
        public
    {
        MockERC20 mockToken =
            new MockERC20();

        DNGTAirdrop mockAirdrop =
            new DNGTAirdrop(
                admin,
                campaignAdmin,
                address(mockToken)
            );

        mockToken.mint(
            address(mockAirdrop),
            500 ether
        );

        uint256 campaignId;

        vm.prank(campaignAdmin);

        campaignId =
            mockAirdrop.createCampaign(
                CLAIM_START,
                CLAIM_END,
                POOL
            );

        vm.startPrank(campaignAdmin);

        mockAirdrop.setMerkleRoot(
            campaignId,
            ROOT
        );

        mockAirdrop.lockMerkleRoot(
            campaignId
        );

        mockAirdrop.activateCampaign(
            campaignId
        );

        vm.stopPrank();

        vm.warp(
            CLAIM_END
        );

        vm.prank(admin);

        mockAirdrop.recoverERC20(
            address(mockToken),
            admin,
            100 ether
        );

        assertEq(
            mockToken.balanceOf(admin),
            100 ether
        );
    }
}