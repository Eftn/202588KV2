import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { AnimatedCounter, AnimatedPercentage, AnimatedCurrency, AnimatedMetricCard, CircularProgressCounter } from './AnimatedCounter';
const DemoContainer = styled.div `
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;
const Title = styled.h1 `
  font-size: 2.5rem;
  text-align: center;
  margin-bottom: 1rem;
  color: ${props => props.theme.colors.text};
`;
const Subtitle = styled.p `
  font-size: 1.2rem;
  text-align: center;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 3rem;
`;
const Section = styled.section `
  margin-bottom: 3rem;
`;
const SectionTitle = styled.h2 `
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: ${props => props.theme.colors.text};
`;
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
`;
const DemoCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
`;
const CounterWrapper = styled.div `
  font-size: 2.5rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
  margin: 1rem 0;
`;
const Label = styled.p `
  color: ${props => props.theme.colors.textSecondary};
  margin-top: 0.5rem;
`;
const ButtonGroup = styled.div `
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
`;
const Button = styled.button `
  padding: 0.75rem 1.5rem;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;
const CircularProgressGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 2rem;
  justify-items: center;
`;
export const AnimatedCounterDemo = () => {
    const [basicValue, setBasicValue] = useState(1000);
    const [percentageValue, setPercentageValue] = useState(75.5);
    const [currencyValue, setCurrencyValue] = useState(49999.99);
    const [metricsKey, setMetricsKey] = useState(0);
    const randomizeValues = () => {
        setBasicValue(Math.floor(Math.random() * 10000));
        setPercentageValue(Math.random() * 100);
        setCurrencyValue(Math.random() * 100000);
        setMetricsKey(prev => prev + 1); // Force re-render of metric cards
    };
    const incrementValues = () => {
        setBasicValue(prev => prev + 1000);
        setPercentageValue(prev => Math.min(prev + 10, 100));
        setCurrencyValue(prev => prev + 5000);
        setMetricsKey(prev => prev + 1);
    };
    const decrementValues = () => {
        setBasicValue(prev => Math.max(prev - 1000, 0));
        setPercentageValue(prev => Math.max(prev - 10, 0));
        setCurrencyValue(prev => Math.max(prev - 5000, 0));
        setMetricsKey(prev => prev + 1);
    };
    return (_jsxs(DemoContainer, { children: [_jsx(Title, { children: "Animated Counter Demo" }), _jsx(Subtitle, { children: "Smooth number animations for metrics, KPIs, and data visualization" }), _jsxs(ButtonGroup, { children: [_jsx(Button, { onClick: randomizeValues, children: "Randomize Values" }), _jsx(Button, { onClick: incrementValues, children: "Increment" }), _jsx(Button, { onClick: decrementValues, children: "Decrement" })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Basic Counters" }), _jsxs(Grid, { children: [_jsxs(DemoCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 }, children: [_jsx("h3", { children: "Simple Counter" }), _jsx(CounterWrapper, { children: _jsx(AnimatedCounter, { to: basicValue, duration: 1.5, separator: "," }) }), _jsx(Label, { children: "Total Items" })] }), _jsxs(DemoCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay: 0.1 }, children: [_jsx("h3", { children: "Percentage Counter" }), _jsx(CounterWrapper, { children: _jsx(AnimatedPercentage, { to: percentageValue, duration: 1.5, decimals: 1 }) }), _jsx(Label, { children: "Success Rate" })] }), _jsxs(DemoCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay: 0.2 }, children: [_jsx("h3", { children: "Currency Counter" }), _jsx(CounterWrapper, { children: _jsx(AnimatedCurrency, { to: currencyValue, duration: 1.5, decimals: 2 }) }), _jsx(Label, { children: "Total Revenue" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Metric Cards" }), _jsxs(Grid, { children: [_jsx(AnimatedMetricCard, { title: "Claims Processed", value: basicValue, previousValue: basicValue * 0.85, format: "number", duration: 2, delay: 0 }), _jsx(AnimatedMetricCard, { title: "Approval Rate", value: percentageValue, previousValue: percentageValue * 0.9, format: "percentage", decimals: 1, duration: 2, delay: 0.2 }), _jsx(AnimatedMetricCard, { title: "Cost Savings", value: currencyValue, previousValue: currencyValue * 0.8, format: "currency", decimals: 0, duration: 2, delay: 0.4 })] }, metricsKey)] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Circular Progress" }), _jsxs(CircularProgressGrid, { children: [_jsxs("div", { children: [_jsx(CircularProgressCounter, { value: percentageValue, maxValue: 100, size: 120, strokeWidth: 8, duration: 2, color: "#667eea" }), _jsx(Label, { children: "Completion" })] }), _jsxs("div", { children: [_jsx(CircularProgressCounter, { value: 85, maxValue: 100, size: 120, strokeWidth: 10, duration: 2.5, delay: 0.2, color: "#48bb78" }), _jsx(Label, { children: "Efficiency" })] }), _jsxs("div", { children: [_jsx(CircularProgressCounter, { value: 92, maxValue: 100, size: 120, strokeWidth: 12, duration: 3, delay: 0.4, color: "#ed8936" }), _jsx(Label, { children: "Performance" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Advanced Examples" }), _jsxs(Grid, { children: [_jsxs(DemoCard, { children: [_jsx("h3", { children: "With Custom Format" }), _jsx(CounterWrapper, { children: _jsx(AnimatedCounter, { to: basicValue, duration: 2, format: (value) => `${(value / 1000).toFixed(1)}k` }) }), _jsx(Label, { children: "Formatted as thousands" })] }), _jsxs(DemoCard, { children: [_jsx("h3", { children: "With Prefix & Suffix" }), _jsx(CounterWrapper, { children: _jsx(AnimatedCounter, { to: basicValue, duration: 2, prefix: "~", suffix: " units", separator: "," }) }), _jsx(Label, { children: "Custom prefix and suffix" })] }), _jsxs(DemoCard, { children: [_jsx("h3", { children: "Slow Animation" }), _jsx(CounterWrapper, { children: _jsx(AnimatedCounter, { to: basicValue, duration: 5, separator: ",", label: "items" }) }), _jsx(Label, { children: "5 second duration" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Real-World Use Cases" }), _jsxs(Grid, { children: [_jsx(AnimatedMetricCard, { title: "Active Claims", value: 2847, previousValue: 2654, format: "number", duration: 2 }), _jsx(AnimatedMetricCard, { title: "Average Processing Time", value: 3.2, previousValue: 4.1, format: "number", decimals: 1, duration: 2, delay: 0.2 }), _jsx(AnimatedMetricCard, { title: "Monthly Savings", value: 125750, previousValue: 98500, format: "currency", decimals: 0, duration: 2, delay: 0.4 }), _jsx(AnimatedMetricCard, { title: "Customer Satisfaction", value: 94.7, previousValue: 91.2, format: "percentage", decimals: 1, duration: 2, delay: 0.6 })] })] })] }));
};
export default AnimatedCounterDemo;
