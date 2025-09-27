const { ethers } = require('ethers');

/**
 * Real Blockchain Service for VeriRWA INFT Contracts
 * Integrates with deployed contracts on 0G Network
 */
class RealBlockchainService {
  constructor() {
    this.config = {
      rpcUrl: process.env.ZG_TESTNET_RPC || 'https://evmrpc-testnet.0g.ai/',
      chainId: 16602, // 0G Galileo Testnet
      // Contract addresses from deployment
      contracts: {
        veriRWAINFT: process.env.VERIRWA_INFT_ADDRESS || '',
        marketplace: process.env.VERIRWA_MARKETPLACE_ADDRESS || '',
        staking: process.env.VERIRWA_STAKING_ADDRESS || '',
        zgIntegration: process.env.VERIRWA_0G_INTEGRATION_ADDRESS || ''
      }
    };

    this.provider = null;
    this.signer = null;
    this.contracts = {};
    this.initialized = false;
  }

  async initialize() {
    try {
      console.log('🔄 Initializing Real Blockchain Service...');

      // Initialize provider
      this.provider = new ethers.JsonRpcProvider(this.config.rpcUrl);

      // Verify connection
      const network = await this.provider.getNetwork();
      console.log(`✅ Connected to 0G testnet - Chain ID: ${network.chainId}`);

      // Initialize signer
      if (!process.env.PRIVATE_KEY) {
        throw new Error('PRIVATE_KEY environment variable required');
      }

      this.signer = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
      console.log(`🔑 Signer address: ${this.signer.address}`);

      // Check balance
      const balance = await this.provider.getBalance(this.signer.address);
      console.log(`💰 Balance: ${ethers.formatEther(balance)} OG`);

      if (balance < ethers.parseEther('0.01')) {
        console.warn('⚠️  Low balance - need OG tokens for transactions');
      }

      // Initialize contracts
      await this.initializeContracts();

      this.initialized = true;
      console.log('🚀 Real Blockchain Service ready');

    } catch (error) {
      console.error('❌ Blockchain service initialization failed:', error);
      throw error;
    }
  }

  async initializeContracts() {
    // VeriRWA INFT Contract ABI (ERC-7857)
    const VERIRWA_INFT_ABI = [
      "function mintRWAAsset(address to, string memory assetType, uint256 valuationUSD, string memory tokenURI, string memory dataHash, string memory aiVerificationHash, uint256 verificationScore, uint256 computeTaskId, bytes memory encryptedAIMetadata, bytes32 fraudProofHash) external returns (uint256)",
      "function getAssetDetails(uint256 tokenId) external view returns (tuple(string assetType, uint256 valuationUSD, string aiVerificationHash, uint256 verificationScore, uint256 timestamp, bool verified, string dataHash, bytes32 encryptedMetadataHash, uint256 computeTaskId, bytes32 fraudProofHash, uint256 lastUpdated))",
      "function secureTransfer(address to, uint256 tokenId, bytes calldata encryptedData) external",
      "function authorizeUsage(uint256 tokenId, address user, uint256 duration) external",
      "function getUsageAuthorization(uint256 tokenId, address user) external view returns (bool authorized, uint256 expiresAt)",
      "function updateAIVerification(uint256 tokenId, string memory newVerificationHash, uint256 newScore, uint256 newComputeTaskId, bytes32 newFraudProofHash, bytes memory newEncryptedMetadata) external",
      "function ownerOf(uint256 tokenId) external view returns (address)",
      "function balanceOf(address owner) external view returns (uint256)",
      "function tokenURI(uint256 tokenId) external view returns (string)",
      "function setAuthorizedAuditor(address auditor, bool authorized) external",
      "function authorizedAuditors(address) external view returns (bool)",
      "event AssetTokenized(uint256 indexed tokenId, address indexed owner, string assetType, uint256 valuation, string aiVerificationHash, uint256 computeTaskId)",
      "event SecureTransfer(address indexed from, address indexed to, uint256 indexed tokenId, bytes32 metadataHash)",
      "event AIVerificationUpdated(uint256 indexed tokenId, string newVerificationHash, uint256 newScore, uint256 newComputeTaskId)"
    ];

    const MARKETPLACE_ABI = [
      "function listAsset(uint256 tokenId, uint256 price, bool verifiedOnly) external",
      "function buyAsset(uint256 tokenId) external",
      "function makeOffer(uint256 tokenId, uint256 amount, uint256 duration) external",
      "function acceptOffer(uint256 tokenId, uint256 offerIndex) external",
      "function getActiveOffers(uint256 tokenId) external view returns (tuple(address buyer, uint256 amount, uint256 expiry, bool active)[])",
      "function listings(uint256) external view returns (address seller, uint256 price, bool active, uint256 timestamp, bool verifiedOnly)",
      "event Listed(uint256 indexed tokenId, address indexed seller, uint256 price)",
      "event Sold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price)"
    ];

    const STAKING_ABI = [
      "function stake(uint256 amount) external",
      "function unstake(uint256 amount) external",
      "function claimRewards() external",
      "function calculatePendingRewards(address user) external view returns (uint256)",
      "function getStakeInfo(address user) external view returns (tuple(uint256 amount, uint256 timestamp, uint256 lastRewardTimestamp, uint256 accumulatedRewards))",
      "function validators(address) external view returns (bool)",
      "event Staked(address indexed user, uint256 amount)",
      "event RewardsClaimed(address indexed user, uint256 amount)"
    ];

    const ZG_INTEGRATION_ABI = [
      "function submitStorageProof(string memory fileHash, bytes32 merkleRoot, uint256 fileSize, uint256 assetId) external",
      "function registerComputeTask(uint256 taskId, string memory serviceId, bytes32 inputHash, bytes32 outputHash, uint256 computeCost, uint256 assetId) external",
      "function submitDAProof(bytes32 dataHash, uint256 blockHeight, bytes32 commitment, bytes memory samplingProof, uint256 assetId) external",
      "function getAssetVerificationStatus(uint256 assetId) external view returns (uint256 storageProofsCount, uint256 verifiedStorageProofs, uint256 computeTasksCount, uint256 verifiedComputeTasks, uint256 daProofsCount, uint256 verifiedDAProofs)"
    ];

    // Initialize contract instances
    if (this.config.contracts.veriRWAINFT) {
      this.contracts.veriRWAINFT = new ethers.Contract(
        this.config.contracts.veriRWAINFT,
        VERIRWA_INFT_ABI,
        this.signer
      );
      console.log(`✅ VeriRWA INFT contract initialized: ${this.config.contracts.veriRWAINFT}`);
    }

    if (this.config.contracts.marketplace) {
      this.contracts.marketplace = new ethers.Contract(
        this.config.contracts.marketplace,
        MARKETPLACE_ABI,
        this.signer
      );
      console.log(`✅ Marketplace contract initialized: ${this.config.contracts.marketplace}`);
    }

    if (this.config.contracts.staking) {
      this.contracts.staking = new ethers.Contract(
        this.config.contracts.staking,
        STAKING_ABI,
        this.signer
      );
      console.log(`✅ Staking contract initialized: ${this.config.contracts.staking}`);
    }

    if (this.config.contracts.zgIntegration) {
      this.contracts.zgIntegration = new ethers.Contract(
        this.config.contracts.zgIntegration,
        ZG_INTEGRATION_ABI,
        this.signer
      );
      console.log(`✅ 0G Integration contract initialized: ${this.config.contracts.zgIntegration}`);
    }
  }

  /**
   * Mint RWA INFT with AI verification data
   */
  async mintRWAINFT(mintData) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.contracts.veriRWAINFT) {
      throw new Error('VeriRWA INFT contract not initialized');
    }

    try {
      console.log(`🎨 Minting RWA INFT for: ${mintData.to}`);

      // Prepare encrypted AI metadata
      const encryptedMetadata = mintData.encryptedAIMetadata || ethers.toUtf8Bytes('{}');

      // Convert fraud proof hash to bytes32
      const fraudProofHash = mintData.fraudProofHash || ethers.ZeroHash;

      const tx = await this.contracts.veriRWAINFT.mintRWAAsset(
        mintData.to,
        mintData.assetType,
        ethers.parseUnits(mintData.valuationUSD.toString(), 0), // Convert to wei equivalent
        mintData.tokenURI,
        mintData.dataHash,
        mintData.aiVerificationHash,
        mintData.verificationScore,
        mintData.computeTaskId || 0,
        encryptedMetadata,
        fraudProofHash,
        {
          gasLimit: 1000000 // Set appropriate gas limit
        }
      );

      console.log(`⏳ Transaction submitted: ${tx.hash}`);
      const receipt = await tx.wait();

      // Extract token ID from events
      const tokenizedEvent = receipt.logs.find(log => {
        try {
          const parsed = this.contracts.veriRWAINFT.interface.parseLog(log);
          return parsed.name === 'AssetTokenized';
        } catch {
          return false;
        }
      });

      const tokenId = tokenizedEvent ?
        this.contracts.veriRWAINFT.interface.parseLog(tokenizedEvent).args.tokenId.toString() :
        null;

      console.log(`✅ RWA INFT minted - Token ID: ${tokenId}, TX: ${receipt.hash}`);

      return {
        success: true,
        tokenId,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        contractAddress: this.config.contracts.veriRWAINFT
      };

    } catch (error) {
      console.error('❌ Failed to mint RWA INFT:', error);
      throw new Error(`Minting failed: ${error.message}`);
    }
  }

  /**
   * Get INFT asset details
   */
  async getINFTDetails(tokenId) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.contracts.veriRWAINFT) {
      throw new Error('VeriRWA INFT contract not initialized');
    }

    try {
      console.log(`📋 Getting INFT details for token: ${tokenId}`);

      const details = await this.contracts.veriRWAINFT.getAssetDetails(tokenId);
      const owner = await this.contracts.veriRWAINFT.ownerOf(tokenId);
      const tokenURI = await this.contracts.veriRWAINFT.tokenURI(tokenId);

      return {
        tokenId: tokenId.toString(),
        owner,
        tokenURI,
        assetType: details.assetType,
        valuationUSD: details.valuationUSD.toString(),
        aiVerificationHash: details.aiVerificationHash,
        verificationScore: details.verificationScore.toString(),
        timestamp: details.timestamp.toString(),
        verified: details.verified,
        dataHash: details.dataHash,
        encryptedMetadataHash: details.encryptedMetadataHash,
        computeTaskId: details.computeTaskId.toString(),
        fraudProofHash: details.fraudProofHash,
        lastUpdated: details.lastUpdated.toString()
      };

    } catch (error) {
      console.error('❌ Failed to get INFT details:', error);
      throw new Error(`Failed to get INFT details: ${error.message}`);
    }
  }

  /**
   * Update AI verification for an INFT
   */
  async updateAIVerification(tokenId, verificationData) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.contracts.veriRWAINFT) {
      throw new Error('VeriRWA INFT contract not initialized');
    }

    try {
      console.log(`🔄 Updating AI verification for token: ${tokenId}`);

      const encryptedMetadata = verificationData.encryptedMetadata || ethers.toUtf8Bytes('{}');
      const fraudProofHash = verificationData.fraudProofHash || ethers.ZeroHash;

      const tx = await this.contracts.veriRWAINFT.updateAIVerification(
        tokenId,
        verificationData.verificationHash,
        verificationData.score,
        verificationData.computeTaskId || 0,
        fraudProofHash,
        encryptedMetadata,
        {
          gasLimit: 500000
        }
      );

      const receipt = await tx.wait();

      console.log(`✅ AI verification updated - TX: ${receipt.hash}`);

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };

    } catch (error) {
      console.error('❌ Failed to update AI verification:', error);
      throw new Error(`Update failed: ${error.message}`);
    }
  }

  /**
   * Submit proofs to 0G Integration contract
   */
  async submitIntegrationProofs(assetId, proofs) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.contracts.zgIntegration) {
      throw new Error('0G Integration contract not initialized');
    }

    try {
      console.log(`📡 Submitting integration proofs for asset: ${assetId}`);

      const txs = [];

      // Submit storage proof
      if (proofs.storage) {
        const storageTx = await this.contracts.zgIntegration.submitStorageProof(
          proofs.storage.fileHash,
          proofs.storage.merkleRoot,
          proofs.storage.fileSize,
          assetId,
          { gasLimit: 200000 }
        );
        txs.push({ type: 'storage', hash: storageTx.hash });
        await storageTx.wait();
      }

      // Submit compute task
      if (proofs.compute) {
        const computeTx = await this.contracts.zgIntegration.registerComputeTask(
          proofs.compute.taskId,
          proofs.compute.serviceId,
          proofs.compute.inputHash,
          proofs.compute.outputHash,
          proofs.compute.cost || 0,
          assetId,
          { gasLimit: 200000 }
        );
        txs.push({ type: 'compute', hash: computeTx.hash });
        await computeTx.wait();
      }

      // Submit DA proof
      if (proofs.da) {
        const daTx = await this.contracts.zgIntegration.submitDAProof(
          proofs.da.dataHash,
          proofs.da.blockHeight,
          proofs.da.commitment,
          proofs.da.samplingProof,
          assetId,
          { gasLimit: 300000 }
        );
        txs.push({ type: 'da', hash: daTx.hash });
        await daTx.wait();
      }

      console.log(`✅ Integration proofs submitted - ${txs.length} transactions`);

      return {
        success: true,
        transactions: txs
      };

    } catch (error) {
      console.error('❌ Failed to submit integration proofs:', error);
      throw new Error(`Proof submission failed: ${error.message}`);
    }
  }

  /**
   * Get verification status from 0G Integration
   */
  async getVerificationStatus(assetId) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.contracts.zgIntegration) {
      throw new Error('0G Integration contract not initialized');
    }

    try {
      const status = await this.contracts.zgIntegration.getAssetVerificationStatus(assetId);

      return {
        storageProofs: {
          total: status.storageProofsCount.toString(),
          verified: status.verifiedStorageProofs.toString()
        },
        computeTasks: {
          total: status.computeTasksCount.toString(),
          verified: status.verifiedComputeTasks.toString()
        },
        daProofs: {
          total: status.daProofsCount.toString(),
          verified: status.verifiedDAProofs.toString()
        }
      };

    } catch (error) {
      console.error('❌ Failed to get verification status:', error);
      throw new Error(`Status retrieval failed: ${error.message}`);
    }
  }

  /**
   * List asset on marketplace
   */
  async listAsset(tokenId, price, verifiedOnly = true) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.contracts.marketplace) {
      throw new Error('Marketplace contract not initialized');
    }

    try {
      const tx = await this.contracts.marketplace.listAsset(
        tokenId,
        ethers.parseEther(price.toString()),
        verifiedOnly,
        { gasLimit: 300000 }
      );

      const receipt = await tx.wait();

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };

    } catch (error) {
      console.error('❌ Failed to list asset:', error);
      throw new Error(`Listing failed: ${error.message}`);
    }
  }

  /**
   * Get contract addresses
   */
  getContractAddresses() {
    return this.config.contracts;
  }

  /**
   * Get network information
   */
  getNetworkInfo() {
    return {
      network: '0G Galileo Testnet',
      chainId: this.config.chainId,
      rpcUrl: this.config.rpcUrl,
      contracts: this.config.contracts,
      initialized: this.initialized,
      signerAddress: this.signer?.address
    };
  }

  /**
   * Check if service is ready
   */
  isReady() {
    return this.initialized && this.contracts.veriRWAINFT;
  }
}

module.exports = new RealBlockchainService();