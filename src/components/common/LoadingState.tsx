import React from 'react';
import './LoadingState.css';

interface LoadingStateProps {
    message?: string;
    size?: 'small' | 'medium' | 'large';
}

export const LoadingState: React.FC<LoadingStateProps> = ({
    message = 'Loading...',
    size = 'medium'
}) => {
    return (
        <div className={`loading-state loading-state--${size}`}>
            <div className="loading-spinner">
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
            </div>
            <p className="loading-message">{message}</p>
            <div className="kokaviyahs-guard-indicator">
                <span className="guard-icon">🛡️</span>
                <span className="guard-text">KokaviYAH'sGuard Active</span>
            </div>
        </div>
    );
};

// Skeleton loader for content
export const SkeletonLoader: React.FC<{
    width?: string;
    height?: string;
    className?: string;
}> = ({ width = '100%', height = '20px', className = '' }) => {
    return (
        <div
            className={`skeleton-loader ${className}`}
            style={{ width, height }}
        />
    );
};

// Loading card for dashboard components
export const LoadingCard: React.FC<{ title?: string }> = ({ title }) => {
    return (
        <div className="loading-card">
            {title && <h3>{title}</h3>}
            <SkeletonLoader height="60px" className="mb-2" />
            <SkeletonLoader width="60%" height="16px" className="mb-1" />
            <SkeletonLoader width="40%" height="16px" />
        </div>
    );
};