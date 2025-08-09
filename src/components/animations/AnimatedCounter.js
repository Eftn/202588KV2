import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
// Styled components
const CounterContainer = styled.div `
  display: inline-flex;
  align-items: baseline;
  font-variant-numeric: tabular-nums;
`;
const CounterDigit = styled(motion.span) `
  display: inline-block;
  font-weight: bold;
`;
const CounterLabel = styled.span `
  margin-left: 0.5rem;
  font-size: 0.875em;
  color: ${props => props.theme.colors.textSecondary};
`;
const CounterPrefix = styled.span `
  margin-right: 0.25rem;
  color: ${props => props.theme.colors.textSecondary};
`;
const CounterSuffix = styled.span `
  margin-left: 0.25rem;
  color: ${props => props.theme.colors.textSecondary};
`;
export const AnimatedCounter = ({ from = 0, to, duration = 2, delay = 0, decimals = 0, prefix = '', suffix = '', label = '', separator = ',', onComplete, format, className }) => {
    const prefersReducedMotion = useReducedMotion();
    const [displayValue, setDisplayValue] = useState(prefersReducedMotion ? to : from);
    const motionValue = useMotionValue(from);
    const previousToRef = useRef(to);
    // Format number with separator
    const formatNumber = (num) => {
        if (format)
            return format(num);
        const fixed = num.toFixed(decimals);
        const parts = fixed.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
        return parts.join('.');
    };
    useEffect(() => {
        // Skip animation if reduced motion is preferred
        if (prefersReducedMotion) {
            setDisplayValue(to);
            onComplete?.();
            return;
        }
        // Only animate if the value has changed
        if (previousToRef.current !== to) {
            const controls = animate(motionValue, to, {
                duration,
                delay,
                ease: 'easeOut',
                onUpdate: (latest) => setDisplayValue(latest),
                onComplete
            });
            previousToRef.current = to;
            return controls.stop;
        }
    }, [to, duration, delay, motionValue, onComplete, prefersReducedMotion]);
    return (_jsxs(CounterContainer, { className: className, children: [prefix && _jsx(CounterPrefix, { children: prefix }), _jsx(CounterDigit, { children: formatNumber(displayValue) }), suffix && _jsx(CounterSuffix, { children: suffix }), label && _jsx(CounterLabel, { children: label })] }));
};
export const AnimatedPercentage = ({ decimals = 1, ...props }) => {
    return _jsx(AnimatedCounter, { ...props, suffix: "%", decimals: decimals });
};
export const AnimatedCurrency = ({ currency = '$', decimals = 2, ...props }) => {
    return _jsx(AnimatedCounter, { ...props, prefix: currency, decimals: decimals });
};
// Animated metric card with counter
const MetricCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const MetricTitle = styled.h3 `
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;
const MetricValue = styled.div `
  font-size: 2rem;
  font-weight: bold;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;
const MetricChange = styled.div `
  font-size: 0.875rem;
  color: ${props => props.positive ? props.theme.colors.success : props.theme.colors.error};
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;
const ChangeIcon = styled.span `
  font-size: 1rem;
`;
export const AnimatedMetricCard = ({ title, value, previousValue, format = 'number', decimals = 0, duration = 2, delay = 0, showChange = true }) => {
    const change = previousValue ? ((value - previousValue) / previousValue) * 100 : 0;
    const isPositive = change >= 0;
    const renderCounter = () => {
        switch (format) {
            case 'currency':
                return (_jsx(AnimatedCurrency, { to: value, duration: duration, delay: delay, decimals: decimals }));
            case 'percentage':
                return (_jsx(AnimatedPercentage, { to: value, duration: duration, delay: delay, decimals: decimals }));
            default:
                return (_jsx(AnimatedCounter, { to: value, duration: duration, delay: delay, decimals: decimals }));
        }
    };
    return (_jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay }, children: [_jsx(MetricTitle, { children: title }), _jsx(MetricValue, { children: renderCounter() }), showChange && previousValue !== undefined && (_jsxs(MetricChange, { positive: isPositive, children: [_jsx(ChangeIcon, { children: isPositive ? '↑' : '↓' }), _jsx(AnimatedPercentage, { to: Math.abs(change), duration: duration, delay: delay + 0.2, decimals: 1 }), _jsx("span", { children: "vs last period" })] }))] }));
};
// Circular progress counter
const CircularProgressContainer = styled.div `
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;
const CircularProgressSvg = styled.svg `
  transform: rotate(-90deg);
`;
const CircularProgressText = styled.div `
  position: absolute;
  font-size: 1.5rem;
  font-weight: bold;
`;
export const CircularProgressCounter = ({ value, maxValue = 100, size = 120, strokeWidth = 8, duration = 2, delay = 0, color = '#667eea', backgroundColor = '#e0e0e0' }) => {
    const prefersReducedMotion = useReducedMotion();
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const progress = useMotionValue(0);
    const strokeDashoffset = useTransform(progress, [0, 1], [circumference, circumference - (circumference * value) / maxValue]);
    useEffect(() => {
        if (prefersReducedMotion) {
            progress.set(1);
        }
        else {
            const controls = animate(progress, 1, {
                duration,
                delay,
                ease: 'easeOut'
            });
            return controls.stop;
        }
    }, [value, duration, delay, progress, prefersReducedMotion]);
    return (_jsxs(CircularProgressContainer, { children: [_jsxs(CircularProgressSvg, { width: size, height: size, children: [_jsx("circle", { cx: size / 2, cy: size / 2, r: radius, fill: "none", stroke: backgroundColor, strokeWidth: strokeWidth }), _jsx(motion.circle, { cx: size / 2, cy: size / 2, r: radius, fill: "none", stroke: color, strokeWidth: strokeWidth, strokeDasharray: circumference, style: { strokeDashoffset }, strokeLinecap: "round" })] }), _jsx(CircularProgressText, { children: _jsx(AnimatedPercentage, { to: (value / maxValue) * 100, duration: duration, delay: delay, decimals: 0 }) })] }));
};
// Export all counter components
export default {
    AnimatedCounter,
    AnimatedPercentage,
    AnimatedCurrency,
    AnimatedMetricCard,
    CircularProgressCounter
};
