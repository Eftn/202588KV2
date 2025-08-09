import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import styled from 'styled-components';
import { RealtimeDataFlow } from '../components/RealtimeDataFlow';
import { LiveMetricsDashboard } from '../components/LiveMetricsDashboard';
import { ActivityFeed } from '../components/ActivityFeed';
import { NotificationCenter } from '../components/NotificationCenter';
import { PerformanceMonitor } from '../components/PerformanceMonitor';
import { FiActivity, FiBarChart2, FiCpu, FiBell, FiList } from 'react-icons/fi';
// Styled Components
const Container = styled.div `
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
`;
const Header = styled.div `
  margin-bottom: 24px;
`;
const Title = styled.h1 `
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const Subtitle = styled.p `
  margin: 0;
  font-size: 16px;
  color: #666;
`;
const TabContainer = styled.div `
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;
const TabHeader = styled.div `
  display: flex;
  border-bottom: 2px solid #e0e0e0;
  background: #f8f9fa;
`;
const Tab = styled.button `
  flex: 1;
  padding: 16px 24px;
  border: none;
  background: ${props => props.$active ? 'white' : 'transparent'};
  color: ${props => props.$active ? '#007bff' : '#666'};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-bottom: 2px solid ${props => props.$active ? '#007bff' : 'transparent'};
  margin-bottom: -2px;
  
  &:hover {
    background: ${props => props.$active ? 'white' : '#f0f0f0'};
    color: ${props => props.$active ? '#007bff' : '#333'};
  }
  
  svg {
    font-size: 18px;
  }
`;
const TabContent = styled.div `
  padding: 24px;
  min-height: 600px;
  background: white;
`;
const NotificationWrapper = styled.div `
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
`;
const GridLayout = styled.div `
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  height: 100%;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;
const GridItem = styled.div `
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;
const ComponentWrapper = styled.div `
  height: 100%;
  display: flex;
  flex-direction: column;
`;
// Component
const RealtimeDashboard = () => {
    const [activeTab, setActiveTab] = React.useState('dataflow');
    const tabs = [
        { id: 'dataflow', label: 'Real-time Data Flow', icon: _jsx(FiActivity, {}) },
        { id: 'metrics', label: 'Live Metrics', icon: _jsx(FiBarChart2, {}) },
        { id: 'activity', label: 'Activity Feed', icon: _jsx(FiList, {}) },
        { id: 'performance', label: 'Performance Monitor', icon: _jsx(FiCpu, {}) },
        { id: 'overview', label: 'Overview', icon: _jsx(FiBell, {}) }
    ];
    const renderTabContent = () => {
        switch (activeTab) {
            case 'dataflow':
                return _jsx(RealtimeDataFlow, {});
            case 'metrics':
                return _jsx(LiveMetricsDashboard, {});
            case 'activity':
                return _jsx(ActivityFeed, {});
            case 'performance':
                return _jsx(PerformanceMonitor, {});
            case 'overview':
                return (_jsxs(GridLayout, { children: [_jsx(GridItem, { children: _jsx(ComponentWrapper, { children: _jsx(RealtimeDataFlow, {}) }) }), _jsx(GridItem, { children: _jsx(ComponentWrapper, { children: _jsx(ActivityFeed, {}) }) })] }));
            default:
                return null;
        }
    };
    return (_jsxs(Container, { children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(FiActivity, {}), "Real-time Dashboard"] }), _jsx(Subtitle, { children: "Monitor live data flows, metrics, and system performance in real-time" })] }), _jsxs(TabContainer, { children: [_jsx(TabHeader, { children: tabs.map(tab => (_jsxs(Tab, { "$active": activeTab === tab.id, onClick: () => setActiveTab(tab.id), children: [tab.icon, tab.label] }, tab.id))) }), _jsx(TabContent, { children: renderTabContent() })] }), _jsx(NotificationWrapper, { children: _jsx(NotificationCenter, {}) })] }));
};
export default RealtimeDashboard;
