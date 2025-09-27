# VeriRWA Deployment Guide

## 🚀 Quick Deployment for Hackathon

This guide will help you deploy VeriRWA to 0G Network mainnet for the hackathon submission.

## Prerequisites

1. **Node.js 18+** installed
2. **MetaMask** with 0G Network added
3. **0G tokens** for gas fees
4. **Git** for cloning the repository

## Step 1: Environment Setup

```bash
# Clone and install
git clone https://github.com/vijaygopalbalasa/VeriRWA.git
cd VeriRWA
npm install

# Install all dependencies
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
cd contracts && npm install && cd ..
```

## Step 2: Configure Environment

```bash
# Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env
```

Edit `.env` with your configuration:

```env
# 0G Network Configuration
ZG_RPC_URL=https://rpc.0g.ai
PRIVATE_KEY=your_private_key_here

# These will be filled after contract deployment
VERIRWA_NFT_ADDRESS=
VERIRWA_STAKING_ADDRESS=
VERIRWA_MARKETPLACE_ADDRESS=
```

## Step 3: Add 0G Network to MetaMask

```json
{
  "chainName": "0G Network",
  "chainId": "0x40d8",
  "rpcUrls": ["https://rpc.0g.ai"],
  "nativeCurrency": {
    "name": "0G",
    "symbol": "0G",
    "decimals": 18
  },
  "blockExplorerUrls": ["https://explorer.0g.ai"]
}
```

## Step 4: Deploy Smart Contracts

```bash
cd contracts

# Compile contracts
npx hardhat compile

# Deploy to 0G mainnet
npx hardhat deploy --network 0g-mainnet

# Note the deployed contract addresses from output
```

## Step 5: Update Environment with Contract Addresses

After deployment, update your `.env` files:

```env
VERIRWA_NFT_ADDRESS=0x... # From deployment output
VERIRWA_STAKING_ADDRESS=0x...
VERIRWA_MARKETPLACE_ADDRESS=0x...
```

## Step 6: Start Backend

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:3001`

## Step 7: Start Frontend

```bash
cd frontend
npm start
```

Frontend will run on `http://localhost:3000`

## Step 8: Test the Application

1. **Connect Wallet**: Connect MetaMask to the app
2. **Upload Asset**: Try uploading a sample document
3. **AI Verification**: Verify the AI audit works
4. **Mint NFT**: Complete the tokenization process
5. **Marketplace**: List and view assets
6. **Staking**: Test the staking functionality

## Production Deployment

### Frontend (Vercel)

```bash
cd frontend

# Build for production
npm run build

# Deploy to Vercel
npx vercel --prod
```

### Backend (Railway/Heroku)

```bash
cd backend

# Create production build
npm run build

# Deploy to your preferred platform
# Set environment variables in platform dashboard
```

## Verification Commands

```bash
# Verify contracts on block explorer
cd contracts
npx hardhat verify --network 0g-mainnet CONTRACT_ADDRESS

# Check deployment status
npx hardhat run scripts/verify-deployment.js --network 0g-mainnet
```

## Troubleshooting

### Common Issues

1. **Gas Estimation Failed**
   ```bash
   # Increase gas limit in hardhat.config.js
   gas: 8000000
   ```

2. **Contract Deployment Failed**
   ```bash
   # Check your private key has enough 0G tokens
   # Verify RPC URL is correct
   ```

3. **Frontend Won't Connect**
   ```bash
   # Ensure MetaMask is on 0G Network
   # Check contract addresses are correct
   ```

4. **Backend API Errors**
   ```bash
   # Verify environment variables
   # Check 0G Storage/Compute API keys
   ```

### Getting Test Tokens

1. **0G Testnet Faucet**: (If testing first)
   - Visit 0G testnet faucet
   - Request test tokens

2. **0G Mainnet Tokens**:
   - Purchase from exchanges
   - Bridge from other networks

## Performance Optimization

### Contract Gas Optimization
```solidity
// Already optimized in our contracts
optimizer: {
  enabled: true,
  runs: 200,
}
```

### Frontend Optimization
```bash
# Build with optimization
GENERATE_SOURCEMAP=false npm run build
```

### Backend Optimization
```javascript
// Enable compression
app.use(compression());

// Cache static files
app.use(express.static('public', { maxAge: '1y' }));
```

## Monitoring & Analytics

### Contract Events
```bash
# Listen to contract events
npx hardhat run scripts/listen-events.js --network 0g-mainnet
```

### API Monitoring
```javascript
// Add to backend
app.use('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});
```

## Security Checklist

- ✅ Private keys secured
- ✅ Environment variables set
- ✅ Contract addresses verified
- ✅ API endpoints secured
- ✅ File upload limits set
- ✅ Input validation implemented

## Hackathon Submission Checklist

- ✅ Smart contracts deployed on 0G mainnet
- ✅ Frontend deployed and accessible
- ✅ Backend API running
- ✅ Demo video recorded
- ✅ GitHub repository public
- ✅ README documentation complete
- ✅ Team information provided

## Support

If you encounter issues during deployment:

1. Check the [GitHub Issues](https://github.com/vijaygopalbalasa/VeriRWA/issues)
2. Contact: vijaygopalbalasa@gmail.com
3. Telegram: @vijaygopal

---

**Good luck with your deployment! 🚀**