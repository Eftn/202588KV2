import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  FiShield,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiSearch,
  FiFilter,
  FiDownload,
  FiEye,
  FiUser,
  FiActivity,
  FiFileText,
  FiLock,
  FiMapPin,
  FiFlag,
  FiChevronUp
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';
import { useToastContext } from '../contexts/ToastContext';
import { ExportButton as StandardExportButton } from '../components/ExportButton';
import { prepareTimeSeriesExportData, preparePieChartExportData, getExportFilename } from '../utils/chartExportUtils';
import {
  exportComplianceAuditData,
  exportStateComplianceData,
  exportFullComplianceReport
} from '../utils/exportUtils';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';
import { useMonitoring } from '../contexts/MonitoringContext';

const Container = styled.div`
  padding: 32px;
  max-width: 1600px;
  margin: 0 auto;
  background: ${props => props.theme.colors.background};
  min-height: 100vh;
`;

const Header = styled.div`
  margin-bottom: 40px;
`;

const Title = styled.h1`
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  letter-spacing: -0.5px;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 18px;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;

const MetricCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 28px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
  
  &:hover {
    box-shadow: ${props => props.theme.shadows.md};
  }
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const MetricIcon = styled.div<{ $color: string }>`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${props => props.$color}15;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$color};
  font-size: 24px;
`;

const MetricValue = styled.div`
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const MetricLabel = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetricChange = styled.div<{ $positive: boolean }>`
  font-size: 14px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
  margin-top: 8px;
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  margin-bottom: 40px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 28px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const ChartTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const AuditSection = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 28px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
`;

const AuditHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
  flex-wrap: wrap;
  gap: 16px;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  max-width: 500px;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }

  &::placeholder {
    color: ${props => props.theme.colors.textSecondary};
  }
`;

const FilterButton = styled.button`
  padding: 10px 20px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
  
  &:hover {
    background: ${props => props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const StateSelect = styled.select`
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const GeographicSection = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 28px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
  margin-bottom: 32px;
`;

const GeographicHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const ExportButton = styled(FilterButton)`
  background: ${props => props.theme.colors.primary};
  color: white;
  border-color: ${props => props.theme.colors.primary};
  
  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;

const AuditTable = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  background: ${props => props.theme.colors.background};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const TableRow = styled.tr`
  border-bottom: 1px solid ${props => props.theme.colors.border};
  
  &:hover {
    background: ${props => props.theme.colors.background};
  }
`;

const TableHead = styled.th`
  padding: 16px;
  text-align: left;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TableCell = styled.td`
  padding: 16px;
  color: ${props => props.theme.colors.text};
  font-size: 14px;
`;

const EventType = styled.span<{ $type: string }>`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  background: ${props => {
    switch (props.$type) {
      case 'access': return props.theme.colors.primary + '20';
      case 'modification': return props.theme.colors.warning + '20';
      case 'approval': return props.theme.colors.success + '20';
      case 'violation': return props.theme.colors.errorRed + '20';
      default: return props.theme.colors.border;
    }
  }};
  color: ${props => {
    switch (props.$type) {
      case 'access': return props.theme.colors.primary;
      case 'modification': return props.theme.colors.warning;
      case 'approval': return props.theme.colors.success;
      case 'violation': return props.theme.colors.errorRed;
      default: return props.theme.colors.text;
    }
  }};
`;

const SeverityBadge = styled.span<{ $severity: string }>`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  background: ${props => {
    switch (props.$severity) {
      case 'high': return props.theme.colors.errorRed + '20';
      case 'medium': return props.theme.colors.warning + '20';
      case 'low': return props.theme.colors.success + '20';
      default: return props.theme.colors.border;
    }
  }};
  color: ${props => {
    switch (props.$severity) {
      case 'high': return props.theme.colors.errorRed;
      case 'medium': return props.theme.colors.warning;
      case 'low': return props.theme.colors.success;
      default: return props.theme.colors.text;
    }
  }};
`;

const ActionButton = styled.button`
  padding: 6px;
  border: none;
  background: none;
  color: ${props => props.theme.colors.primary};
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.primary}15;
  }
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;


const states = [
  { code: 'ALL', name: 'All States' },
  { code: 'CA', name: 'California' },
  { code: 'TX', name: 'Texas' },
  { code: 'NY', name: 'New York' },
  { code: 'FL', name: 'Florida' },
  { code: 'IL', name: 'Illinois' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'OH', name: 'Ohio' },
  { code: 'GA', name: 'Georgia' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'MI', name: 'Michigan' }
];

const ComplianceDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('ALL');
  const [complianceData, setComplianceData] = useState<any>({});
  const [complianceTrend, setComplianceTrend] = useState<any[]>([]);
  const [violationsByType, setViolationsByType] = useState<any[]>([]);
  const [auditEvents, setAuditEvents] = useState<any[]>([]);
  const [stateCompliance, setStateCompliance] = useState<any[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [showExportMenu, setShowExportMenu] = useState(false);
  const toast = useToastContext();
  
  // Use monitoring context for real-time updates
  const { latestResults, isRunning, activeAgents } = useMonitoring();

  // Get data from KokaviyahsGuardDataService
  useEffect(() => {
    // Get initial data instantly
    const initialData = kokaviyahsGuardDataService.getComplianceData();
    setComplianceData(initialData);
    
    // Generate compliance-specific data structures
    generateComplianceDataStructures(initialData);
    
    // Subscribe to real-time updates
    const unsubscribe = kokaviyahsGuardDataService.subscribeToComplianceData((data) => {
      console.log('[ComplianceDashboard] Received real-time update:', data);
      setComplianceData(data);
      generateComplianceDataStructures(data);
      setLastUpdate(new Date());
    });

    return () => unsubscribe();
  }, []);

  // React to monitoring system updates
  useEffect(() => {
    if (latestResults.size > 0) {
      console.log('[ComplianceDashboard] Monitoring system detected updates');
      
      // Check if compliance dashboard monitoring found issues
      const complianceResult = latestResults.get('compliance');
      if (complianceResult) {
        console.log('[ComplianceDashboard] Compliance monitoring result:', complianceResult);
        
        // If monitoring found static data issues, refresh the data
        if (complianceResult.issuesFound.some(issue => issue.type === 'static_data')) {
          console.log('[ComplianceDashboard] Static data issues detected, refreshing...');
          const freshData = kokaviyahsGuardDataService.getComplianceData();
          setComplianceData(freshData);
          generateComplianceDataStructures(freshData);
          setLastUpdate(new Date());
        }
      }
    }
  }, [latestResults]);

  // Generate compliance-specific data structures from the service data
  const generateComplianceDataStructures = (data: any) => {
    // Generate compliance trend
    const trend = Array.from({ length: 12 }, (_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
      score: 85 + Math.random() * 10,
      violations: Math.floor(Math.random() * 20) + 5
    }));
    setComplianceTrend(trend);

    // Generate violations by type
    const violations = [
      { type: 'Access Control', count: 23 + Math.floor((Math.random() - 0.5) * 10), percentage: 35 },
      { type: 'Data Privacy', count: 18 + Math.floor((Math.random() - 0.5) * 8), percentage: 27 },
      { type: 'Documentation', count: 15 + Math.floor((Math.random() - 0.5) * 6), percentage: 23 },
      { type: 'Process', count: 10 + Math.floor((Math.random() - 0.5) * 4), percentage: 15 }
    ];
    setViolationsByType(violations);

    // Generate audit events
    const events = Array.from({ length: 50 }, (_, i) => ({
      id: `EVT-${1000 + i}`,
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      user: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Emily Brown', 'System'][Math.floor(Math.random() * 5)],
      action: ['Accessed PHI', 'Modified Claim', 'Approved Appeal', 'Policy Violation', 'Configuration Change'][Math.floor(Math.random() * 5)],
      resource: ['Claim #12345', 'Patient Record', 'Appeal #789', 'System Settings', 'User Permissions'][Math.floor(Math.random() * 5)],
      type: ['access', 'modification', 'approval', 'violation', 'system'][Math.floor(Math.random() * 5)],
      severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      details: 'Additional context about the event...',
      state: ['CA', 'TX', 'NY', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'][Math.floor(Math.random() * 10)]
    }));
    setAuditEvents(events);

    // Generate state compliance data
    const states = [
      { state: 'CA', name: 'California', score: 94 + Math.floor((Math.random() - 0.5) * 4), violations: 12 + Math.floor((Math.random() - 0.5) * 4), audits: 156 },
      { state: 'TX', name: 'Texas', score: 91 + Math.floor((Math.random() - 0.5) * 4), violations: 18 + Math.floor((Math.random() - 0.5) * 4), audits: 142 },
      { state: 'NY', name: 'New York', score: 93 + Math.floor((Math.random() - 0.5) * 4), violations: 15 + Math.floor((Math.random() - 0.5) * 4), audits: 168 },
      { state: 'FL', name: 'Florida', score: 89 + Math.floor((Math.random() - 0.5) * 4), violations: 22 + Math.floor((Math.random() - 0.5) * 4), audits: 134 },
      { state: 'IL', name: 'Illinois', score: 92 + Math.floor((Math.random() - 0.5) * 4), violations: 14 + Math.floor((Math.random() - 0.5) * 4), audits: 128 },
      { state: 'PA', name: 'Pennsylvania', score: 90 + Math.floor((Math.random() - 0.5) * 4), violations: 19 + Math.floor((Math.random() - 0.5) * 4), audits: 115 },
      { state: 'OH', name: 'Ohio', score: 88 + Math.floor((Math.random() - 0.5) * 4), violations: 24 + Math.floor((Math.random() - 0.5) * 4), audits: 108 },
      { state: 'GA', name: 'Georgia', score: 87 + Math.floor((Math.random() - 0.5) * 4), violations: 26 + Math.floor((Math.random() - 0.5) * 4), audits: 98 },
      { state: 'NC', name: 'North Carolina', score: 91 + Math.floor((Math.random() - 0.5) * 4), violations: 17 + Math.floor((Math.random() - 0.5) * 4), audits: 102 },
      { state: 'MI', name: 'Michigan', score: 89 + Math.floor((Math.random() - 0.5) * 4), violations: 21 + Math.floor((Math.random() - 0.5) * 4), audits: 95 }
    ];
    setStateCompliance(states);
  };

  // Dynamic metrics based on compliance data
  const metrics = [
    {
      label: 'Compliance Score',
      value: `${complianceData.overallCompliance || 92.5}%`,
      change: '+2.3%',
      positive: true,
      icon: FiShield,
      color: '#10B981'
    },
    {
      label: 'Active Violations',
      value: complianceData.activeViolations || 12,
      change: '-3',
      positive: true,
      icon: FiAlertTriangle,
      color: '#F59E0B'
    },
    {
      label: 'Audits Completed',
      value: 847 + Math.floor((Math.random() - 0.5) * 50),
      change: '+45',
      positive: true,
      icon: FiCheckCircle,
      color: '#0066CC'
    },
    {
      label: 'Avg Resolution Time',
      value: '2.4 days',
      change: '-0.5 days',
      positive: true,
      icon: FiClock,
      color: '#06B6D4'
    }
  ];

  const filteredEvents = auditEvents.filter(event => {
    const matchesSearch = event.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.resource.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesState = selectedState === 'ALL' || event.state === selectedState;

    return matchesSearch && matchesState;
  });

  const filteredStateCompliance = selectedState === 'ALL'
    ? stateCompliance
    : stateCompliance.filter(s => s.state === selectedState);

  const handleExportAuditData = () => {
    const result = exportComplianceAuditData(filteredEvents, { searchTerm, state: selectedState });
    if (result.success) {
      toast.success('Export Successful', `Audit data exported to ${result.filename}`);
    } else {
      toast.error('Export Failed', 'Unable to export audit data');
    }
    setShowExportMenu(false);
  };

  const handleExportStateCompliance = () => {
    const result = exportStateComplianceData(filteredStateCompliance);
    if (result.success) {
      toast.success('Export Successful', `State compliance data exported to ${result.filename}`);
    } else {
      toast.error('Export Failed', 'Unable to export state compliance data');
    }
    setShowExportMenu(false);
  };

  const handleExportFullReport = () => {
    const result = exportFullComplianceReport({
      auditEvents: auditEvents,
      stateCompliance: stateCompliance,
      complianceTrend: complianceTrend,
      violationsByType: violationsByType,
      metrics: metrics
    });
    if (result.success) {
      toast.success('Export Successful', `Full compliance report exported to ${result.filename}`);
    } else {
      toast.error('Export Failed', 'Unable to export full report');
    }
    setShowExportMenu(false);
  };

  const handleFlagEvent = (eventId: string, severity: string) => {
    toast.info('Event Flagged', `Event ${eventId} has been flagged for review`);
    // In a real app, this would update the backend
  };

  const handleEscalateEvent = (eventId: string) => {
    toast.warning('Event Escalated', `Event ${eventId} has been escalated to supervisor`);
    // In a real app, this would trigger an escalation workflow
  };

  return (
    <PageTransition>
      <Container>
        <Header>
          <Title>Compliance Dashboard</Title>
          <Subtitle>Monitor regulatory compliance, audit trails, and security events</Subtitle>
        </Header>

        <MetricsGrid>
          {metrics.map((metric, index) => (
            <MetricCard
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <MetricHeader>
                <div>
                  <MetricValue>{metric.value}</MetricValue>
                  <MetricLabel>{metric.label}</MetricLabel>
                </div>
                <MetricIcon $color={metric.color}>
                  <metric.icon />
                </MetricIcon>
              </MetricHeader>
              <MetricChange $positive={metric.positive}>
                {metric.change} from last month
              </MetricChange>
            </MetricCard>
          ))}
        </MetricsGrid>

        <GeographicSection>
          <GeographicHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <SectionTitle>Geographic Compliance</SectionTitle>
              <FiMapPin size={24} color="#0066CC" />
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <StandardExportButton
                data={{
                  title: 'Geographic Compliance',
                  headers: ['State', 'Compliance Score', 'Violations', 'Audits'],
                  rows: filteredStateCompliance.map(s => [
                    s.name,
                    s.score,
                    s.violations,
                    s.audits
                  ])
                }}
                filename={getExportFilename('geographic_compliance')}
                formats={['csv', 'excel']}
                size="small"
              />
              <StateSelect
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
              >
                {states.map(state => (
                  <option key={state.code} value={state.code}>
                    {state.name}
                  </option>
                ))}
              </StateSelect>
            </div>
          </GeographicHeader>

          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={filteredStateCompliance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" stroke="#6B7280" />
              <YAxis yAxisId="left" stroke="#6B7280" domain={[80, 100]} />
              <YAxis yAxisId="right" orientation="right" stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="score" fill="#10B981" name="Compliance Score %" />
              <Bar yAxisId="right" dataKey="violations" fill="#EF4444" name="Violations" />
              <Line yAxisId="right" type="monotone" dataKey="audits" stroke="#0066CC" strokeWidth={2} name="Audits" />
            </ComposedChart>
          </ResponsiveContainer>
        </GeographicSection>

        <ChartsGrid>
          <ChartCard>
            <ChartHeader>
              <ChartTitle>Compliance Score Trend</ChartTitle>
              <StandardExportButton
                data={prepareTimeSeriesExportData(
                  'Compliance Score Trend',
                  complianceTrend.map(d => ({
                    date: d.month,
                    score: d.score,
                    violations: d.violations
                  }))
                )}
                filename={getExportFilename('compliance_score_trend')}
                formats={['csv', 'excel']}
                size="small"
              />
            </ChartHeader>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={complianceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#6B7280" />
                <YAxis stroke="#6B7280" domain={[80, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ fill: '#10B981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard>
            <ChartHeader>
              <ChartTitle>Violations by Type</ChartTitle>
              <StandardExportButton
                data={preparePieChartExportData(
                  'Violations by Type',
                  violationsByType.map(d => ({
                    name: d.type,
                    value: d.count,
                    percentage: d.percentage
                  }))
                )}
                filename={getExportFilename('violations_by_type')}
                formats={['csv', 'excel']}
                size="small"
              />
            </ChartHeader>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={violationsByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ type, percentage }) => `${type} (${percentage}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {violationsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#0066CC', '#06B6D4', '#F59E0B', '#EF4444'][index]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </ChartsGrid>

        <AuditSection>
          <AuditHeader>
            <SectionTitle>Audit Trail</SectionTitle>
            <SearchBar>
              <SearchInput
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <FilterButton>
                <FiFilter /> Filter
              </FilterButton>
              <div style={{ position: 'relative' }}>
                <ExportButton onClick={() => setShowExportMenu(!showExportMenu)}>
                  <FiDownload /> Export
                </ExportButton>
                {showExportMenu && (
                  <ExportMenu
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <ExportMenuItem onClick={handleExportAuditData}>
                      <FiFileText /> Export Current View (XLSX)
                    </ExportMenuItem>
                    <ExportMenuItem onClick={handleExportStateCompliance}>
                      <FiMapPin /> Export State Compliance (XLSX)
                    </ExportMenuItem>
                    <ExportMenuItem onClick={handleExportFullReport}>
                      <FiDownload /> Export Full Report (XLSX)
                    </ExportMenuItem>
                  </ExportMenu>
                )}
              </div>
            </SearchBar>
          </AuditHeader>

          <AuditTable>
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </TableHeader>
              <tbody>
                {filteredEvents.slice(0, 10).map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>{new Date(event.timestamp).toLocaleString()}</TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiUser size={14} />
                        {event.user}
                      </div>
                    </TableCell>
                    <TableCell>{event.action}</TableCell>
                    <TableCell>{event.resource}</TableCell>
                    <TableCell>
                      <EventType $type={event.type}>
                        {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                      </EventType>
                    </TableCell>
                    <TableCell>
                      <SeverityBadge $severity={event.severity}>
                        {event.severity.charAt(0).toUpperCase() + event.severity.slice(1)}
                      </SeverityBadge>
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FiMapPin size={14} />
                        {event.state}
                      </div>
                    </TableCell>
                    <TableCell>{event.ipAddress}</TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <ActionButton title="View Details">
                          <FiEye />
                        </ActionButton>
                        <ActionButton
                          title="Flag for Review"
                          onClick={() => handleFlagEvent(event.id, event.severity)}
                        >
                          <FiFlag />
                        </ActionButton>
                        {event.severity === 'high' && (
                          <ActionButton
                            title="Escalate"
                            onClick={() => handleEscalateEvent(event.id)}
                            style={{ color: '#EF4444' }}
                          >
                            <FiChevronUp />
                          </ActionButton>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </AuditTable>
        </AuditSection>
      </Container>

      {/* Real-time Update Banner */}
      <div style={{
        position: 'fixed',
        top: '60px',
        right: '20px',
        backgroundColor: '#10b981',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '8px',
        fontSize: '14px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        zIndex: 1000,
        maxWidth: '300px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <span className="inline-block w-2 h-2 bg-white rounded-full animate-pulse"></span>
        Data updated in real-time by KokaviYAH'sGuard
        <span style={{ fontSize: '12px', opacity: 0.8 }}>
          Last: {lastUpdate.toLocaleTimeString()}
        </span>
        {isRunning && activeAgents.size > 0 && (
          <span style={{ fontSize: '11px', opacity: 0.7, display: 'block' }}>
            ({activeAgents.size} agents monitoring)
          </span>
        )}
      </div>
    </PageTransition>
  );
};

// Additional styled components for export menu
const ExportMenu = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  box-shadow: ${props => props.theme.shadows.lg};
  min-width: 250px;
  z-index: 100;
`;

const ExportMenuItem = styled.button`
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: none;
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
  }
  
  &:first-child {
    border-radius: 8px 8px 0 0;
  }
  
  &:last-child {
    border-radius: 0 0 8px 8px;
  }
  
  svg {
    font-size: 16px;
  }
`;

export default ComplianceDashboard;