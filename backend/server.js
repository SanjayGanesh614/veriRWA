const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const aiVerificationService = require('./services/RealZeroGComputeService');
const blockchainService = require('./services/RealBlockchainService');
const storageService = require('./services/RealZeroGStorageService');
const real0GDAService = require('./services/RealZeroGDAService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Asset upload and verification endpoint
app.post('/api/assets/upload', upload.array('files', 10), async (req, res) => {
  try {
    const { assetType, description, estimatedValue } = req.body;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    console.log('Processing asset upload:', { assetType, description, estimatedValue });

    // Step 1: Store files on 0G Storage
    const storageResults = await Promise.all(
      files.map(file => storageService.uploadFile(file.path, file.originalname))
    );

    // Step 2: Perform AI verification
    const verificationResult = await aiVerificationService.verifyAsset({
      files: files,
      assetType,
      description,
      estimatedValue: parseFloat(estimatedValue),
      storageHashes: storageResults.map(r => r.hash)
    });

    // Step 3: Generate verification proof using 0G Compute
    const proof = await aiVerificationService.generateVerificationProof(verificationResult);

    const response = {
      success: true,
      assetId: verificationResult.assetId,
      verification: {
        score: verificationResult.score,
        confidence: verificationResult.confidence,
        fraudRisk: verificationResult.fraudRisk,
        valuation: verificationResult.valuation,
        issues: verificationResult.issues || []
      },
      storage: {
        hashes: storageResults.map(r => r.hash),
        urls: storageResults.map(r => r.url)
      },
      proof: proof.hash,
      timestamp: new Date().toISOString()
    };

    res.json(response);

  } catch (error) {
    console.error('Asset upload error:', error);
    res.status(500).json({
      error: 'Asset verification failed',
      details: error.message
    });
  }
});

// Get asset verification details
app.get('/api/assets/:assetId/verification', async (req, res) => {
  try {
    const { assetId } = req.params;
    const verification = await aiVerificationService.getVerificationDetails(assetId);

    if (!verification) {
      return res.status(404).json({ error: 'Verification not found' });
    }

    res.json(verification);
  } catch (error) {
    console.error('Get verification error:', error);
    res.status(500).json({
      error: 'Failed to fetch verification',
      details: error.message
    });
  }
});

// Mint NFT endpoint
app.post('/api/nft/mint', async (req, res) => {
  try {
    const {
      assetId,
      to,
      assetType,
      valuation,
      metadataUri,
      verificationProof
    } = req.body;

    // Get verification details
    const verificationDetails = await aiVerificationService.getVerificationDetails(assetId);
    if (!verificationDetails) {
      return res.status(400).json({
        error: 'Asset verification not found',
        details: 'Please verify the asset first'
      });
    }

    // Prepare INFT minting data
    const mintData = {
      to,
      assetType,
      valuationUSD: valuation,
      tokenURI: metadataUri,
      dataHash: verificationDetails.storage?.hashes?.[0] || '',
      aiVerificationHash: verificationDetails.verificationProof,
      verificationScore: verificationDetails.score,
      computeTaskId: verificationDetails.computeTaskIds?.fraudDetection || 0,
      encryptedAIMetadata: JSON.stringify({
        fraudAnalysis: verificationDetails.details.fraudAnalysis,
        valuationAnalysis: verificationDetails.details.valuationAnalysis,
        documentAnalysis: verificationDetails.details.documentAnalysis
      }),
      fraudProofHash: verificationDetails.daProof?.dataHash || '0x0000000000000000000000000000000000000000000000000000000000000000'
    };

    const result = await blockchainService.mintRWAINFT(mintData);

    // Submit integration proofs
    try {
      await blockchainService.submitIntegrationProofs(assetId, {
        storage: verificationDetails.storage ? {
          fileHash: verificationDetails.storage.hashes[0],
          merkleRoot: '0x' + require('crypto').createHash('sha256').update(verificationDetails.storage.hashes[0]).digest('hex'),
          fileSize: 1024 // Placeholder
        } : null,
        compute: {
          taskId: verificationDetails.computeTaskIds?.fraudDetection || 0,
          serviceId: 'fraud-detection',
          inputHash: '0x' + require('crypto').createHash('sha256').update(assetId).digest('hex'),
          outputHash: '0x' + require('crypto').createHash('sha256').update(verificationDetails.verificationProof).digest('hex'),
          cost: 0
        },
        da: verificationDetails.daProof ? {
          dataHash: verificationDetails.daProof.dataHash,
          blockHeight: verificationDetails.daProof.blockHeight,
          commitment: verificationDetails.daProof.commitment,
          samplingProof: verificationDetails.daProof.samplingProof || '0x'
        } : null
      });
    } catch (proofError) {
      console.warn('⚠️  Failed to submit integration proofs:', proofError.message);
    }

    res.json({
      success: true,
      transactionHash: result.transactionHash,
      tokenId: result.tokenId,
      blockNumber: result.blockNumber,
      contractAddress: result.contractAddress,
      gasUsed: result.gasUsed
    });

  } catch (error) {
    console.error('NFT minting error:', error);
    res.status(500).json({
      error: 'NFT minting failed',
      details: error.message
    });
  }
});

// Verify asset on blockchain
app.post('/api/nft/:tokenId/verify', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { aiAuditHash, auditScore } = req.body;

    const result = await blockchainService.verifyAsset(
      parseInt(tokenId),
      aiAuditHash,
      auditScore
    );

    res.json({
      success: true,
      transactionHash: result.hash,
      verified: auditScore >= 70
    });

  } catch (error) {
    console.error('Asset verification error:', error);
    res.status(500).json({
      error: 'Asset verification failed',
      details: error.message
    });
  }
});

// Get marketplace listings
app.get('/api/marketplace/listings', async (req, res) => {
  try {
    const { verifiedOnly = false, assetType } = req.query;
    const listings = await blockchainService.getMarketplaceListings({
      verifiedOnly: verifiedOnly === 'true',
      assetType
    });

    res.json({ listings });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({
      error: 'Failed to fetch listings',
      details: error.message
    });
  }
});

// Staking endpoints
app.post('/api/staking/stake', async (req, res) => {
  try {
    const { amount, userAddress } = req.body;
    const result = await blockchainService.stakeTokens(amount, userAddress);

    res.json({
      success: true,
      transactionHash: result.hash,
      stakedAmount: amount
    });
  } catch (error) {
    console.error('Staking error:', error);
    res.status(500).json({
      error: 'Staking failed',
      details: error.message
    });
  }
});

app.get('/api/staking/:address/info', async (req, res) => {
  try {
    const { address } = req.params;
    const stakeInfo = await blockchainService.getStakeInfo(address);

    res.json(stakeInfo);
  } catch (error) {
    console.error('Get stake info error:', error);
    res.status(500).json({
      error: 'Failed to fetch stake info',
      details: error.message
    });
  }
});

// 0G DA Verification Endpoints

// Get DA proof for an asset
app.get('/api/asset/:assetId/da-proof', async (req, res) => {
  try {
    const { assetId } = req.params;
    const daProof = await aiVerificationService.getDAProof(assetId);

    res.json({
      success: true,
      daProof: daProof
    });

  } catch (error) {
    console.error('DA proof retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve DA proof',
      details: error.message
    });
  }
});

// Verify all proofs for an asset
app.get('/api/asset/:assetId/verify-proofs', async (req, res) => {
  try {
    const { assetId } = req.params;
    const proofStatus = await aiVerificationService.verifyAllProofs(assetId);

    res.json({
      success: true,
      proofStatus: proofStatus
    });

  } catch (error) {
    console.error('Proof verification error:', error);
    res.status(500).json({
      error: 'Failed to verify proofs',
      details: error.message
    });
  }
});

// Get 0G DA service status
app.get('/api/da/status', async (req, res) => {
  try {
    const status = real0GDAService.getNetworkInfo();

    res.json({
      success: true,
      daService: status
    });

  } catch (error) {
    console.error('DA status error:', error);
    res.status(500).json({
      error: 'Failed to get DA status',
      details: error.message
    });
  }
});

// Verify sampling proof
app.post('/api/da/verify-sampling', async (req, res) => {
  try {
    const { dataHash, samplingProof } = req.body;

    if (!dataHash || !samplingProof) {
      return res.status(400).json({
        error: 'Missing required parameters: dataHash, samplingProof'
      });
    }

    const isValid = await real0GDAService.verifySamplingProof(dataHash, samplingProof);

    res.json({
      success: true,
      verified: isValid,
      dataHash: dataHash
    });

  } catch (error) {
    console.error('Sampling proof verification error:', error);
    res.status(500).json({
      error: 'Failed to verify sampling proof',
      details: error.message
    });
  }
});

// Get all proofs for an asset
app.get('/api/asset/:assetId/all-proofs', async (req, res) => {
  try {
    const { assetId } = req.params;

    // Get verification details
    const verificationResult = await aiVerificationService.getVerificationDetails(assetId);
    if (!verificationResult) {
      return res.status(404).json({
        error: 'Asset not found'
      });
    }

    // Get DA proofs
    const daProofs = real0GDAService.getAssetProofs(assetId);

    // Get proof verification status
    const proofStatus = await aiVerificationService.verifyAllProofs(assetId);

    // Get blockchain verification status if available
    let blockchainStatus = null;
    try {
      blockchainStatus = await blockchainService.getVerificationStatus(assetId);
    } catch (error) {
      console.warn('Could not get blockchain verification status:', error.message);
    }

    res.json({
      success: true,
      assetId: assetId,
      verification: verificationResult,
      daProofs: daProofs,
      proofStatus: proofStatus,
      blockchainStatus: blockchainStatus,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('All proofs retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve all proofs',
      details: error.message
    });
  }
});

// Blockchain Integration Endpoints

// Get INFT details
app.get('/api/inft/:tokenId', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const details = await blockchainService.getINFTDetails(tokenId);

    res.json({
      success: true,
      inft: details
    });

  } catch (error) {
    console.error('INFT details error:', error);
    res.status(500).json({
      error: 'Failed to get INFT details',
      details: error.message
    });
  }
});

// Update AI verification on blockchain
app.post('/api/inft/:tokenId/update-verification', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { assetId } = req.body;

    // Get latest verification details
    const verificationDetails = await aiVerificationService.getVerificationDetails(assetId);
    if (!verificationDetails) {
      return res.status(400).json({
        error: 'Asset verification not found'
      });
    }

    const result = await blockchainService.updateAIVerification(tokenId, {
      verificationHash: verificationDetails.verificationProof,
      score: verificationDetails.score,
      computeTaskId: verificationDetails.computeTaskIds?.fraudDetection || 0,
      fraudProofHash: verificationDetails.daProof?.dataHash,
      encryptedMetadata: JSON.stringify({
        fraudAnalysis: verificationDetails.details.fraudAnalysis,
        valuationAnalysis: verificationDetails.details.valuationAnalysis
      })
    });

    res.json({
      success: true,
      transaction: result
    });

  } catch (error) {
    console.error('INFT update error:', error);
    res.status(500).json({
      error: 'Failed to update INFT verification',
      details: error.message
    });
  }
});

// Get blockchain service status
app.get('/api/blockchain/status', async (req, res) => {
  try {
    const status = blockchainService.getNetworkInfo();

    res.json({
      success: true,
      blockchain: status
    });

  } catch (error) {
    console.error('Blockchain status error:', error);
    res.status(500).json({
      error: 'Failed to get blockchain status',
      details: error.message
    });
  }
});

// Get contract addresses
app.get('/api/blockchain/contracts', async (req, res) => {
  try {
    const contracts = blockchainService.getContractAddresses();

    res.json({
      success: true,
      contracts: contracts
    });

  } catch (error) {
    console.error('Contract addresses error:', error);
    res.status(500).json({
      error: 'Failed to get contract addresses',
      details: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        storage: storageService.getNetworkInfo(),
        compute: aiVerificationService.getNetworkInfo(),
        da: real0GDAService.getNetworkInfo(),
        blockchain: blockchainService.getNetworkInfo()
      }
    };

    res.json({
      success: true,
      healthy: true,
      ...health
    });

  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      success: false,
      healthy: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    details: error.message
  });
});

// Create uploads directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

app.listen(PORT, () => {
  console.log(`VeriRWA Backend running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});