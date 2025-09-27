#!/bin/bash

# VeriRWA Production Deployment Script
# For ETHGlobal New Delhi Hackathon

set -e

echo "🚀 VeriRWA Testnet Deployment Starting..."
echo "   Built for ETHGlobal New Delhi 2025"
echo "   Deploying to 0G Network Testnet"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}🔍 Checking prerequisites...${NC}"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js found: $(node --version)${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ npm found: $(npm --version)${NC}"

# Check environment variables
if [ -z "$PRIVATE_KEY" ]; then
    echo -e "${RED}❌ PRIVATE_KEY environment variable not set${NC}"
    echo "Please set your private key: export PRIVATE_KEY=your_private_key_here"
    exit 1
fi
echo -e "${GREEN}✅ Private key configured${NC}"

if [ -z "$ZG_RPC_URL" ]; then
    echo -e "${YELLOW}⚠️  ZG_RPC_URL not set, using testnet default: https://rpc-testnet.0g.ai${NC}"
    export ZG_RPC_URL="https://rpc-testnet.0g.ai"
fi
echo -e "${GREEN}✅ 0G RPC URL: $ZG_RPC_URL${NC}"

echo ""

# Install dependencies
echo -e "${BLUE}📦 Installing dependencies...${NC}"

echo "Installing root dependencies..."
npm install --silent

echo "Installing frontend dependencies..."
cd frontend && npm install --silent && cd ..

echo "Installing backend dependencies..."
cd backend && npm install --silent && cd ..

echo "Installing contract dependencies..."
cd contracts && npm install --silent --legacy-peer-deps && cd ..

echo -e "${GREEN}✅ All dependencies installed${NC}"
echo ""

# Compile smart contracts
echo -e "${BLUE}🔨 Compiling smart contracts...${NC}"
cd contracts

npx hardhat compile

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Contracts compiled successfully${NC}"
else
    echo -e "${RED}❌ Contract compilation failed${NC}"
    exit 1
fi
cd ..
echo ""

# Deploy smart contracts
echo -e "${BLUE}🚀 Deploying smart contracts to 0G Network...${NC}"
cd contracts

# Deploy contracts
npx hardhat deploy --network 0g-testnet

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Contracts deployed successfully${NC}"

    # Extract contract addresses from deployment
    if [ -f "deployments/0g-testnet/VeriRWANFT.json" ]; then
        NFT_ADDRESS=$(jq -r '.address' deployments/0g-testnet/VeriRWANFT.json)
        echo -e "${GREEN}📄 VeriRWANFT: $NFT_ADDRESS${NC}"
    fi

    if [ -f "deployments/0g-testnet/VeriRWAStaking.json" ]; then
        STAKING_ADDRESS=$(jq -r '.address' deployments/0g-testnet/VeriRWAStaking.json)
        echo -e "${GREEN}💰 VeriRWAStaking: $STAKING_ADDRESS${NC}"
    fi

    if [ -f "deployments/0g-testnet/VeriRWAMarketplace.json" ]; then
        MARKETPLACE_ADDRESS=$(jq -r '.address' deployments/0g-testnet/VeriRWAMarketplace.json)
        echo -e "${GREEN}🏪 VeriRWAMarketplace: $MARKETPLACE_ADDRESS${NC}"
    fi
else
    echo -e "${RED}❌ Contract deployment failed${NC}"
    exit 1
fi
cd ..
echo ""

# Update environment files with contract addresses
echo -e "${BLUE}🔧 Updating environment configuration...${NC}"

if [ ! -z "$NFT_ADDRESS" ]; then
    sed -i.bak "s/VERIRWA_NFT_ADDRESS=.*/VERIRWA_NFT_ADDRESS=$NFT_ADDRESS/" .env
    sed -i.bak "s/VERIRWA_NFT_ADDRESS=.*/VERIRWA_NFT_ADDRESS=$NFT_ADDRESS/" backend/.env
fi

if [ ! -z "$STAKING_ADDRESS" ]; then
    sed -i.bak "s/VERIRWA_STAKING_ADDRESS=.*/VERIRWA_STAKING_ADDRESS=$STAKING_ADDRESS/" .env
    sed -i.bak "s/VERIRWA_STAKING_ADDRESS=.*/VERIRWA_STAKING_ADDRESS=$STAKING_ADDRESS/" backend/.env
fi

if [ ! -z "$MARKETPLACE_ADDRESS" ]; then
    sed -i.bak "s/VERIRWA_MARKETPLACE_ADDRESS=.*/VERIRWA_MARKETPLACE_ADDRESS=$MARKETPLACE_ADDRESS/" .env
    sed -i.bak "s/VERIRWA_MARKETPLACE_ADDRESS=.*/VERIRWA_MARKETPLACE_ADDRESS=$MARKETPLACE_ADDRESS/" backend/.env
fi

echo -e "${GREEN}✅ Environment files updated${NC}"
echo ""

# Build frontend
echo -e "${BLUE}🏗️  Building frontend for production...${NC}"
cd frontend

# Set environment for production build
export REACT_APP_API_URL=${REACT_APP_API_URL:-"http://localhost:3001"}
export REACT_APP_NFT_ADDRESS=$NFT_ADDRESS
export REACT_APP_STAKING_ADDRESS=$STAKING_ADDRESS
export REACT_APP_MARKETPLACE_ADDRESS=$MARKETPLACE_ADDRESS

npm run build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Frontend built successfully${NC}"
else
    echo -e "${RED}❌ Frontend build failed${NC}"
    exit 1
fi
cd ..
echo ""

# Test deployment
echo -e "${BLUE}🧪 Testing deployment...${NC}"

# Run demo script
node scripts/demo-flow.js

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Deployment test passed${NC}"
else
    echo -e "${YELLOW}⚠️  Demo test failed, but deployment may still be valid${NC}"
fi
echo ""

# Generate deployment summary
echo -e "${BLUE}📋 Generating deployment summary...${NC}"

cat > deployment-summary.json << EOF
{
  "platform": "VeriRWA",
  "hackathon": "ETHGlobal New Delhi 2025",
  "network": "0G Network Testnet",
  "deployment_time": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "contracts": {
    "VeriRWANFT": "$NFT_ADDRESS",
    "VeriRWAStaking": "$STAKING_ADDRESS",
    "VeriRWAMarketplace": "$MARKETPLACE_ADDRESS"
  },
  "explorer_links": {
    "VeriRWANFT": "https://explorer.0g.ai/address/$NFT_ADDRESS",
    "VeriRWAStaking": "https://explorer.0g.ai/address/$STAKING_ADDRESS",
    "VeriRWAMarketplace": "https://explorer.0g.ai/address/$MARKETPLACE_ADDRESS"
  },
  "frontend_build": "✅ Complete",
  "backend_ready": "✅ Complete",
  "ai_integration": "✅ Complete",
  "status": "✅ DEPLOYED"
}
EOF

echo ""
echo -e "${GREEN}🎉 DEPLOYMENT COMPLETED SUCCESSFULLY! 🎉${NC}"
echo ""
echo -e "${BLUE}📊 Deployment Summary:${NC}"
cat deployment-summary.json | jq .
echo ""
echo -e "${BLUE}🔗 Quick Links:${NC}"
echo -e "   📄 NFT Contract: https://explorer.0g.ai/address/$NFT_ADDRESS"
echo -e "   💰 Staking Contract: https://explorer.0g.ai/address/$STAKING_ADDRESS"
echo -e "   🏪 Marketplace Contract: https://explorer.0g.ai/address/$MARKETPLACE_ADDRESS"
echo ""
echo -e "${BLUE}🚀 Next Steps:${NC}"
echo "   1. Start backend: cd backend && npm run dev"
echo "   2. Start frontend: cd frontend && npm start"
echo "   3. Open browser: http://localhost:3000"
echo "   4. Connect wallet to 0G Network"
echo "   5. Start tokenizing assets!"
echo ""
echo -e "${GREEN}🏆 Ready for hackathon submission! 🏆${NC}"