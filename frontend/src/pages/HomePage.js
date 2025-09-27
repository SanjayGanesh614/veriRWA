import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const features = [
    {
      title: 'AI-Powered Verification',
      description: 'Advanced AI models verify asset authenticity and detect fraud using 0G Compute',
      icon: '🤖'
    },
    {
      title: 'Secure Tokenization',
      description: 'Transform real-world assets into secure NFTs with verifiable proofs',
      icon: '🏠'
    },
    {
      title: 'Decentralized Storage',
      description: 'Asset documents stored securely on 0G Storage with cryptographic hashes',
      icon: '💾'
    },
    {
      title: 'Staking Rewards',
      description: 'Earn 12% APY by validating asset authenticity and contributing to network security',
      icon: '💰'
    },
    {
      title: 'Global Marketplace',
      description: 'Trade verified RWA tokens with confidence in a transparent marketplace',
      icon: '🌍'
    },
    {
      title: 'Zero-Knowledge Proofs',
      description: 'Cryptographic proofs ensure AI verification results are tamper-proof',
      icon: '🔒'
    }
  ];

  const stats = [
    { label: 'Total Value Locked', value: '$2.5M', change: '+15%' },
    { label: 'Assets Verified', value: '1,247', change: '+23%' },
    { label: 'Active Validators', value: '156', change: '+8%' },
    { label: 'Success Rate', value: '99.2%', change: '+0.1%' }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content text-center">
            <h1 className="hero-title">
              Verifiable AI-Powered<br />
              <span className="gradient-text">RWA Tokenization</span>
            </h1>
            <p className="hero-subtitle">
              Transform real-world assets into secure, AI-verified tokens on 0G Network.
              The first platform combining artificial intelligence with blockchain for
              trustworthy asset tokenization.
            </p>
            <div className="hero-actions">
              <Link to="/upload" className="button button-primary">
                Tokenize Asset
              </Link>
              <Link to="/marketplace" className="button button-secondary">
                Explore Marketplace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-change positive">{stat.change}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title text-center">
            Why Choose VeriRWA?
          </h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title text-center">How It Works</h2>
          <div className="steps-container">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Upload Asset Documents</h3>
                <p>Upload property deeds, certificates, or asset documentation securely to 0G Storage</p>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>AI Verification</h3>
                <p>Advanced AI models analyze documents for authenticity, fraud detection, and valuation</p>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Generate Proof</h3>
                <p>0G Compute generates cryptographic proofs of AI verification results</p>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Mint & Trade</h3>
                <p>Asset is tokenized as NFT with embedded proofs, ready for marketplace trading</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content text-center">
            <h2>Ready to Tokenize Your Assets?</h2>
            <p>Join the future of real-world asset tokenization with AI-powered verification</p>
            <div className="cta-actions">
              <Link to="/upload" className="button button-primary">
                Get Started Now
              </Link>
              <Link to="/staking" className="button button-outline">
                Become a Validator
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .hero {
          padding: 80px 0 60px;
          text-align: center;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 24px;
          color: white;
        }

        .gradient-text {
          background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-subtitle {
          font-size: 1.25rem;
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.8);
          max-width: 700px;
          margin: 0 auto 40px;
        }

        .hero-actions {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .button-primary {
          background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
        }

        .button-secondary {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .button-outline {
          background: transparent;
          border: 2px solid #4ECDC4;
          color: #4ECDC4;
        }

        .stats-section {
          padding: 40px 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 30px;
        }

        .stat-card {
          text-align: center;
          padding: 30px 20px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 800;
          color: #4ECDC4;
          margin-bottom: 8px;
        }

        .stat-label {
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
          margin-bottom: 4px;
        }

        .stat-change {
          font-size: 12px;
          font-weight: 600;
        }

        .stat-change.positive {
          color: #4ECDC4;
        }

        .features-section {
          padding: 80px 0;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: white;
          margin-bottom: 60px;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 40px;
        }

        .feature-card {
          text-align: center;
          padding: 40px 30px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: transform 0.3s ease;
        }

        .feature-card:hover {
          transform: translateY(-5px);
        }

        .feature-icon {
          font-size: 3rem;
          margin-bottom: 20px;
        }

        .feature-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: white;
          margin-bottom: 16px;
        }

        .feature-description {
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
        }

        .how-it-works {
          padding: 80px 0;
          background: rgba(0, 0, 0, 0.1);
        }

        .steps-container {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 20px;
          max-width: 1000px;
          margin: 0 auto;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          max-width: 200px;
          text-align: center;
        }

        .step-number {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
          margin-bottom: 20px;
        }

        .step-content h3 {
          color: white;
          font-size: 1.1rem;
          margin-bottom: 12px;
        }

        .step-content p {
          color: rgba(255, 255, 255, 0.7);
          font-size: 14px;
          line-height: 1.5;
        }

        .step-arrow {
          font-size: 2rem;
          color: #4ECDC4;
          font-weight: bold;
        }

        .cta-section {
          padding: 80px 0;
        }

        .cta-content h2 {
          font-size: 2.5rem;
          color: white;
          margin-bottom: 20px;
        }

        .cta-content p {
          font-size: 1.2rem;
          color: rgba(255, 255, 255, 0.8);
          margin-bottom: 40px;
        }

        .cta-actions {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.5rem;
          }

          .steps-container {
            flex-direction: column;
          }

          .step-arrow {
            transform: rotate(90deg);
          }

          .section-title {
            font-size: 2rem;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;