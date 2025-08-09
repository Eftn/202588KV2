import React from 'react';
import { SkeletonLoader } from '../common/LoadingState';
import './KPICards.css';

interface KPIData {
    revenueRecovery: {
        value: number;
        trend: number;
        period: string;
    };
    aiAccuracy: {
        value: number;
        trend: number;
        benchmark: number;
    };
    riskIndicators: {
        high: number;
        medium: number;
        low: number;
        trend: string;
    };
    denialRate: {
        current: number;
        previous: number;
        target: number;
    };
}

interface KPICardsProps {
    data?: KPIData;
}

export const KPICards: React.FC<KPICardsProps> = ({ data }) => {
    if (!data) {
        return (
            <div className="kpi-cards-container">
                <div className="kpi-card">
                    <SkeletonLoader height="120px" />
                </div>
                <div className="kpi-card">
                    <SkeletonLoader height="120px" />
                </div>
                <div className="kpi-card">
                    <SkeletonLoader height="120px" />
                </div>
                <div className="kpi-card">
                    <SkeletonLoader height="120px" />
                </div>
            </div>
        );
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const formatPercentage = (value: number) => {
        return `${value.toFixed(1)}%`;
    };

    const getTrendIcon = (trend: number) => {
        if (trend > 0) return '📈';
        if (trend < 0) return '📉';
        return '➡️';
    };

    const getTrendClass = (trend: number, inverse = false) => {
        if (inverse) {
            if (trend > 0) return 'trend-negative';
            if (trend < 0) return 'trend-positive';
        } else {
            if (trend > 0) return 'trend-positive';
            if (trend < 0) return 'trend-negative';
        }
        return 'trend-neutral';
    };

    return (
        <div className="kpi-cards-container">
            {/* Revenue Recovery Card */}
            <div className="kpi-card kpi-card--revenue">
                <div className="kpi-header">
                    <span className="kpi-icon">💰</span>
                    <h3>Revenue Recovery</h3>
                </div>
                <div className="kpi-value">
                    {formatCurrency(data.revenueRecovery.value)}
                </div>
                <div className={`kpi-trend ${getTrendClass(data.revenueRecovery.trend)}`}>
                    <span className="trend-icon">{getTrendIcon(data.revenueRecovery.trend)}</span>
                    <span className="trend-value">
                        {data.revenueRecovery.trend > 0 ? '+' : ''}{formatPercentage(data.revenueRecovery.trend)}
                    </span>
                    <span className="trend-period">{data.revenueRecovery.period}</span>
                </div>
                <div className="kpi-footer">
                    <span className="kpi-agent">Powered by Revenue Rex</span>
                </div>
            </div>

            {/* AI Accuracy Card */}
            <div className="kpi-card kpi-card--accuracy">
                <div className="kpi-header">
                    <span className="kpi-icon">🎯</span>
                    <h3>AI Accuracy</h3>
                </div>
                <div className="kpi-value">
                    {formatPercentage(data.aiAccuracy.value)}
                </div>
                <div className={`kpi-trend ${getTrendClass(data.aiAccuracy.trend)}`}>
                    <span className="trend-icon">{getTrendIcon(data.aiAccuracy.trend)}</span>
                    <span className="trend-value">
                        {data.aiAccuracy.trend > 0 ? '+' : ''}{formatPercentage(data.aiAccuracy.trend)}
                    </span>
                </div>
                <div className="kpi-benchmark">
                    Benchmark: {formatPercentage(data.aiAccuracy.benchmark)}
                </div>
                <div className="kpi-footer">
                    <span className="kpi-agent">93+ Agents Active</span>
                </div>
            </div>

            {/* Risk Indicators Card */}
            <div className="kpi-card kpi-card--risk">
                <div className="kpi-header">
                    <span className="kpi-icon">⚠️</span>
                    <h3>Risk Indicators</h3>
                </div>
                <div className="risk-breakdown">
                    <div className="risk-item risk-high">
                        <span className="risk-label">High</span>
                        <span className="risk-value">{data.riskIndicators.high}</span>
                    </div>
                    <div className="risk-item risk-medium">
                        <span className="risk-label">Medium</span>
                        <span className="risk-value">{data.riskIndicators.medium}</span>
                    </div>
                    <div className="risk-item risk-low">
                        <span className="risk-label">Low</span>
                        <span className="risk-value">{data.riskIndicators.low}</span>
                    </div>
                </div>
                <div className="kpi-trend">
                    <span className="trend-text">Trend: {data.riskIndicators.trend}</span>
                </div>
                <div className="kpi-footer">
                    <span className="kpi-agent">Risk Ranger Monitoring</span>
                </div>
            </div>

            {/* Denial Rate Card */}
            <div className="kpi-card kpi-card--denial">
                <div className="kpi-header">
                    <span className="kpi-icon">🚫</span>
                    <h3>Denial Rate</h3>
                </div>
                <div className="kpi-value">
                    {formatPercentage(data.denialRate.current)}
                </div>
                <div className={`kpi-trend ${getTrendClass(data.denialRate.current - data.denialRate.previous, true)}`}>
                    <span className="trend-icon">
                        {getTrendIcon(data.denialRate.current - data.denialRate.previous)}
                    </span>
                    <span className="trend-value">
                        {data.denialRate.current > data.denialRate.previous ? '+' : ''}
                        {formatPercentage(data.denialRate.current - data.denialRate.previous)}
                    </span>
                </div>
                <div className="kpi-target">
                    Target: {formatPercentage(data.denialRate.target)}
                </div>
                <div className="kpi-footer">
                    <span className="kpi-agent">PredictPro Analysis</span>
                </div>
            </div>
        </div>
    );
};