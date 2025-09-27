import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import zeroGService from '../services/zeroGService';
import './NetworkStatus.css';

const NetworkStatus = () => {
  const { isConnected, isCorrectNetwork, chainId, switchToZGNetwork, balance } = useWeb3();
  const [networkStatus, setNetworkStatus] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch 0G Network status
  useEffect(() => {
    const fetchNetworkStatus = async () => {
      try {
        setLoading(true);
        const status = await zeroGService.getNetworkStatus();
        setNetworkStatus(status);
      } catch (error) {
        console.error('Failed to fetch network status:', error);
        setNetworkStatus({
          storage: { error: 'Unavailable' },
          compute: { error: 'Unavailable' },
          da: { error: 'Unavailable' },
        });
      } finally {
        setLoading(false);
      }
    };

    fetchNetworkStatus();

    // Refresh status every 30 seconds
    const interval = setInterval(fetchNetworkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!isConnected) {
    return (
      <div className="network-status disconnected">
        <div className="status-indicator">
          <span className="status-dot offline"></span>
          <span className="status-text">Wallet Not Connected</span>
        </div>
      </div>
    );
  }

  const getNetworkName = (chainId) => {
    switch (chainId) {
      case '16601':
        return '0G Galileo Testnet';
      case '16600':
        return '0G Mainnet';
      case '1':
        return 'Ethereum Mainnet';
      case '11155111':
        return 'Sepolia Testnet';
      default:
        return `Chain ${chainId}`;
    }
  };

  const getServiceStatus = (service) => {
    if (!service) return 'unknown';
    if (service.error) return 'error';
    if (service.initialized === false) return 'offline';
    return 'online';
  };

  const getServiceIcon = (status) => {
    switch (status) {
      case 'online':
        return '✅';
      case 'error':
        return '❌';
      case 'offline':
        return '⚠️';
      default:
        return '❓';
    }
  };

  return (
    <div className={`network-status ${isCorrectNetwork ? 'connected' : 'wrong-network'}`}>
      <div className="status-main" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="status-indicator">
          <span className={`status-dot ${isCorrectNetwork ? 'online' : 'warning'}`}></span>
          <span className="status-text">
            {isCorrectNetwork ? '0G Network Connected' : 'Wrong Network'}
          </span>
        </div>

        <div className="status-info">
          <span className="network-name">{getNetworkName(chainId)}</span>
          <span className="balance">{parseFloat(balance).toFixed(4)} OG</span>
        </div>

        <button className="expand-btn">
          {isExpanded ? '▼' : '▶'}
        </button>
      </div>

      {!isCorrectNetwork && (
        <div className="network-warning">
          <p>Please switch to 0G Testnet to use VeriRWA</p>
          <button onClick={switchToZGNetwork} className="switch-network-btn">
            Switch to 0G Testnet
          </button>
        </div>
      )}

      {isExpanded && (
        <div className="status-details">
          <div className="services-status">
            <h4>0G Network Services Status</h4>

            {loading ? (
              <div className="loading">Loading network status...</div>
            ) : networkStatus ? (
              <div className="services-grid">
                <div className="service-item">
                  <span className="service-icon">
                    {getServiceIcon(getServiceStatus(networkStatus.storage))}
                  </span>
                  <div className="service-info">
                    <span className="service-name">0G Storage</span>
                    <span className="service-status">
                      {networkStatus.storage.error || 'Decentralized File Storage'}
                    </span>
                  </div>
                </div>

                <div className="service-item">
                  <span className="service-icon">
                    {getServiceIcon(getServiceStatus(networkStatus.compute))}
                  </span>
                  <div className="service-info">
                    <span className="service-name">0G Compute</span>
                    <span className="service-status">
                      {networkStatus.compute.error || 'AI Inference Network'}
                    </span>
                  </div>
                </div>

                <div className="service-item">
                  <span className="service-icon">
                    {getServiceIcon(getServiceStatus(networkStatus.da))}
                  </span>
                  <div className="service-info">
                    <span className="service-name">0G DA</span>
                    <span className="service-status">
                      {networkStatus.da.error || 'Data Availability Layer'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="error">Failed to load network status</div>
            )}
          </div>

          <div className="network-details">
            <h4>Network Information</h4>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Chain ID:</span>
                <span className="detail-value">{chainId}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">RPC URL:</span>
                <span className="detail-value">evmrpc-testnet.0g.ai</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Explorer:</span>
                <a
                  href="https://explorer-testnet.0g.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-link"
                >
                  explorer-testnet.0g.ai
                </a>
              </div>
              <div className="detail-item">
                <span className="detail-label">Faucet:</span>
                <a
                  href="https://faucet.0g.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-link"
                >
                  faucet.0g.ai
                </a>
              </div>
            </div>
          </div>

          {networkStatus && (
            <div className="last-updated">
              Last updated: {new Date(networkStatus.timestamp).toLocaleTimeString()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NetworkStatus;