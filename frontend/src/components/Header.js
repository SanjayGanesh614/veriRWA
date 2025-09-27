import React from 'react';
import { Link } from 'react-router-dom';

const Header = ({
  account,
  chainId,
  isConnecting,
  onConnect,
  onDisconnect,
  onSwitchNetwork
}) => {
  const isCorrectNetwork = chainId === '16602'; // 0G testnet

  const formatAccount = (account) => {
    if (!account) return '';
    return `${account.substring(0, 6)}...${account.substring(account.length - 4)}`;
  };

  const getNetworkName = (chainId) => {
    switch (chainId) {
      case '16602':
        return '0G Testnet';
      case '16600':
        return '0G Mainnet';
      case '1':
        return 'Ethereum';
      case '137':
        return 'Polygon';
      default:
        return 'Unknown Network';
    }
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            VeriRWA
          </Link>

          <nav className="nav">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/upload" className="nav-link">Upload Asset</Link>
            <Link to="/marketplace" className="nav-link">Marketplace</Link>
            <Link to="/staking" className="nav-link">Staking</Link>
            {account && <Link to="/dashboard" className="nav-link">Dashboard</Link>}
          </nav>

          <div className="wallet-info">
            {chainId && (
              <div className={`network-badge ${!isCorrectNetwork ? 'wrong-network' : ''}`}>
                {getNetworkName(chainId)}
                {!isCorrectNetwork && (
                  <button
                    onClick={onSwitchNetwork}
                    style={{
                      marginLeft: '8px',
                      background: 'none',
                      border: 'none',
                      color: 'inherit',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    Switch to 0G
                  </button>
                )}
              </div>
            )}

            {account ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="account-info">
                  {formatAccount(account)}
                </div>
                <button className="disconnect-btn" onClick={onDisconnect}>
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                className="button"
                onClick={onConnect}
                disabled={isConnecting}
              >
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;