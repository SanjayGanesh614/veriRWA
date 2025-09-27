const { ZgFile, Indexer } = require('@0glabs/0g-ts-sdk');
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

/**
 * Real 0G Storage Service Implementation
 * Based on official 0G documentation and SDK
 */
class Real0GStorageService {
  constructor() {
    // 0G Testnet Configuration (per documentation)
    this.config = {
      rpcUrl: 'https://evmrpc-testnet.0g.ai/',
      indexerRpc: 'https://indexer-storage-testnet-standard.0g.ai',
      chainId: 16602
    };

    this.provider = null;
    this.signer = null;
    this.indexer = null;
    this.initialized = false;
  }

  async initialize() {
    try {
      console.log('🔄 Initializing Real 0G Storage Service...');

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
      console.log(`🔑 Wallet address: ${this.signer.address}`);

      // Check balance
      const balance = await this.provider.getBalance(this.signer.address);
      console.log(`💰 Balance: ${ethers.formatEther(balance)} OG`);

      if (balance < ethers.parseEther('0.01')) {
        console.warn('⚠️  Low balance - get OG tokens from faucet: https://faucet.0g.ai');
      }

      // Initialize 0G Indexer
      this.indexer = new Indexer(this.config.indexerRpc);
      console.log(`📡 0G Indexer initialized: ${this.config.indexerRpc}`);

      this.initialized = true;
      console.log('🚀 Real 0G Storage Service ready');

    } catch (error) {
      console.error('❌ 0G Storage initialization failed:', error);
      throw error;
    }
  }

  async uploadFile(filePath, originalName) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      console.log(`📤 Uploading file to 0G Storage: ${originalName}`);

      // Verify file exists
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      // Create ZgFile from file path (per 0G documentation)
      const file = await ZgFile.fromFilePath(filePath);
      console.log(`📁 File loaded - Size: ${file.size} bytes`);

      // Generate Merkle tree (required by 0G Storage)
      const [tree, treeErr] = await file.merkleTree();
      if (treeErr !== null) {
        file.close();
        throw new Error(`Merkle tree generation failed: ${treeErr}`);
      }

      const rootHash = tree.rootHash();
      console.log(`🌳 Merkle root generated: ${rootHash}`);

      // Upload to 0G Storage network
      const [uploadResult, uploadErr] = await this.indexer.upload(
        file,
        0, // segment index
        this.signer
      );

      if (uploadErr !== null) {
        file.close();
        throw new Error(`0G Storage upload failed: ${uploadErr}`);
      }

      console.log(`✅ Upload successful - TX: ${uploadResult.txHash}`);

      // Clean up resources
      file.close();

      return {
        success: true,
        filename: originalName,
        hash: rootHash,
        txHash: uploadResult.txHash,
        size: file.size,
        url: `${this.config.indexerRpc}/files/${rootHash}`,
        uploadedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error(`❌ File upload failed: ${error.message}`);
      throw error;
    }
  }

  async uploadMultipleFiles(files) {
    const results = [];

    for (const file of files) {
      try {
        const result = await this.uploadFile(file.path, file.originalname);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          filename: file.originalname,
          error: error.message
        });
      }
    }

    return {
      success: true,
      files: results,
      totalFiles: files.length,
      successfulUploads: results.filter(r => r.success).length
    };
  }

  async downloadFile(fileHash) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      console.log(`📥 Downloading file: ${fileHash}`);

      // Download file from 0G Storage
      const [fileData, downloadErr] = await this.indexer.download(fileHash);

      if (downloadErr !== null) {
        throw new Error(`Download failed: ${downloadErr}`);
      }

      console.log(`✅ File downloaded successfully`);

      return {
        success: true,
        data: fileData,
        hash: fileHash,
        downloadedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error(`❌ File download failed: ${error.message}`);
      throw error;
    }
  }

  async uploadFromStream(readableStream, filename) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      console.log(`📤 Uploading stream: ${filename}`);

      // Upload stream to 0G Storage (per documentation)
      const streamRoot = await this.indexer.uploadStream(
        readableStream,
        filename,
        this.signer
      );

      console.log(`✅ Stream uploaded - Root: ${streamRoot}`);

      return {
        success: true,
        filename: filename,
        hash: streamRoot,
        url: `${this.config.indexerRpc}/files/${streamRoot}`,
        uploadedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error(`❌ Stream upload failed: ${error.message}`);
      throw error;
    }
  }

  async downloadAsStream(fileHash) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      console.log(`📥 Downloading file as stream: ${fileHash}`);

      // Download as stream from 0G Storage
      const downloadStream = await this.indexer.downloadFileAsStream(fileHash);

      return {
        success: true,
        stream: downloadStream,
        hash: fileHash
      };

    } catch (error) {
      console.error(`❌ Stream download failed: ${error.message}`);
      throw error;
    }
  }

  async getFileInfo(fileHash) {
    try {
      console.log(`ℹ️  Getting file info: ${fileHash}`);

      // Get file metadata from 0G Storage
      const fileInfo = await this.indexer.getFileInfo(fileHash);

      return {
        success: true,
        hash: fileHash,
        info: fileInfo,
        url: `${this.config.indexerRpc}/files/${fileHash}`
      };

    } catch (error) {
      console.error(`❌ Failed to get file info: ${error.message}`);
      throw error;
    }
  }

  getNetworkInfo() {
    return {
      network: '0G Testnet',
      config: this.config,
      initialized: this.initialized,
      signerAddress: this.signer?.address
    };
  }
}

module.exports = new Real0GStorageService();