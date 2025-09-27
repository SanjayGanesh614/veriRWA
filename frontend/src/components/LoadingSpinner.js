import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({
  size = 'medium',
  message = 'Loading...',
  overlay = false,
  color = 'primary'
}) => {
  const spinnerClass = `loading-spinner ${size} ${color}`;

  const content = (
    <div className={`spinner-container ${overlay ? 'overlay' : ''}`}>
      <div className={spinnerClass}>
        <div className="spinner-ring">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
      </div>
      {message && <p className="spinner-message">{message}</p>}
    </div>
  );

  if (overlay) {
    return (
      <div className="spinner-overlay">
        {content}
      </div>
    );
  }

  return content;
};

// Specialized loading spinners for different use cases
export const BlockchainLoadingSpinner = ({ message = 'Processing blockchain transaction...' }) => (
  <LoadingSpinner
    size="large"
    message={message}
    overlay={true}
    color="blockchain"
  />
);

export const AIVerificationSpinner = ({ message = 'AI verification in progress...' }) => (
  <LoadingSpinner
    size="large"
    message={message}
    overlay={true}
    color="ai"
  />
);

export const StorageUploadSpinner = ({ message = 'Uploading to 0G Storage...' }) => (
  <LoadingSpinner
    size="medium"
    message={message}
    color="storage"
  />
);

export const ComputeSpinner = ({ message = 'Running 0G Compute...' }) => (
  <LoadingSpinner
    size="medium"
    message={message}
    color="compute"
  />
);

export const DAProofSpinner = ({ message = 'Generating DA proof...' }) => (
  <LoadingSpinner
    size="medium"
    message={message}
    color="da"
  />
);

// Component for showing multiple loading states
export const MultiStepLoader = ({ steps, currentStep, completed = [] }) => {
  return (
    <div className="multi-step-loader">
      <div className="steps-container">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = completed.includes(index);
          const stepClass = `step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`;

          return (
            <div key={index} className={stepClass}>
              <div className="step-indicator">
                {isCompleted ? (
                  <span className="step-check">✓</span>
                ) : isActive ? (
                  <LoadingSpinner size="small" />
                ) : (
                  <span className="step-number">{index + 1}</span>
                )}
              </div>
              <div className="step-content">
                <p className="step-title">{step.title}</p>
                <p className="step-description">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LoadingSpinner;