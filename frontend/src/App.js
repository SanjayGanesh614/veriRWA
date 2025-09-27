import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Web3Provider, useWeb3 } from './contexts/Web3Context';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import MarketplacePage from './pages/MarketplacePage';
import StakingPage from './pages/StakingPage';
import DashboardPage from './pages/DashboardPage';
import NetworkStatus from './components/NetworkStatus';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import zeroGService from './services/zeroGService';
import './App.css';

function AppContent() {
  const {
    account,
    chainId,
    isConnecting,
    connectWallet,
    disconnect,
    switchToZGNetwork
  } = useWeb3();

  return (
    <Router>
      <div className="App">
        <Header
          account={account}
          chainId={chainId}
          isConnecting={isConnecting}
          onConnect={connectWallet}
          onDisconnect={disconnect}
          onSwitchNetwork={switchToZGNetwork}
        />
        <NetworkStatus />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/staking" element={<StakingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </main>

            <footer className="app-footer">
              <div className="footer-content">
                <div className="footer-section">
                  <h4>VeriRWA</h4>
                  <p>AI-Powered RWA Tokenization on 0G Network</p>
                  <p>Real implementation with 0G Storage, Compute & DA</p>
                </div>
                <div className="footer-section">
                  <h4>0G Network Services</h4>
                  <ul>
                    <li>✅ 0G Storage - Decentralized file storage</li>
                    <li>✅ 0G Compute - AI inference network</li>
                    <li>✅ 0G DA - Data availability proofs</li>
                    <li>✅ ERC-7857 INFTs - Intelligent NFTs</li>
                  </ul>
                </div>
                <div className="footer-section">
                  <h4>Resources</h4>
                  <ul>
                    <li><a href="https://docs.0g.ai" target="_blank" rel="noopener noreferrer">0G Documentation</a></li>
                    <li><a href="https://explorer-testnet.0g.ai" target="_blank" rel="noopener noreferrer">0G Explorer</a></li>
                    <li><a href="https://faucet.0g.ai" target="_blank" rel="noopener noreferrer">0G Faucet</a></li>
                    <li><a href="https://github.com/vijaygopalbalasa/VeriRWA" target="_blank" rel="noopener noreferrer">GitHub</a></li>
                  </ul>
                </div>
                <div className="footer-section">
                  <h4>Network</h4>
                  <ul>
                    <li>Chain ID: 16601 (0G Testnet)</li>
                    <li>RPC: evmrpc-testnet.0g.ai</li>
                    <li>Native Token: OG</li>
                    <li>EVM Compatible</li>
                  </ul>
                </div>
              </div>
              <div className="footer-bottom">
                <p>&copy; 2024 VeriRWA. Built for ETHGlobal New Delhi Hackathon with real 0G Network integration.</p>
                <p>🚀 No mocks, no templates - Real blockchain implementation</p>
              </div>
            </footer>
          </div>
    </Router>
  );
}

function App() {
  // Health check on app load
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const health = await zeroGService.healthCheck();
        if (!health.healthy) {
          console.warn('⚠️  Backend services may be unavailable:', health.error);
        } else {
          console.log('✅ Backend services healthy');
        }
      } catch (error) {
        console.warn('⚠️  Could not connect to backend services');
      }
    };

    checkHealth();
  }, []);

  return (
    <ErrorBoundary>
      <Web3Provider>
        <AppContent />
      </Web3Provider>
    </ErrorBoundary>
  );
}

export default App;