import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  FiFileText,
  FiDownload,
  FiCalendar,
  FiFilter,
  FiSearch,
  FiClock,
  FiTrendingUp,
  FiDollarSign,
  FiUsers,
  FiPieChart,
  FiBarChart2,
  FiActivity,
  FiMail,
  FiSlack,
  FiPrinter,
  FiShare2
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useToastContext } from '../contexts/ToastContext';
import { exportService } from '../services/exportService';
import { ExportButton } from '../components/ExportButton';
import { preparePieChartExportData, getExportFilename } from '../utils/chartExportUtils';

const Container = styled.div`
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 1rem;
`;

const QuickActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const QuickActionCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const ActionIcon = styled.div<{ $color: string }>`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${props => props.$color}20;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$color};
  font-size: 1.5rem;
  margin-bottom: 1rem;
`;

const ActionTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;

const ActionDescription = styled.p`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const MainContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 1.5rem;
`;

const ReportsSection = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const FilterBar = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const SearchInput = styled.input`
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 6px;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  font-size: 0.875rem;
  width: 200px;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const FilterButton = styled.button`
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 6px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.border};
  }
`;

const ReportsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ReportItem = styled(motion.div)`
  display: flex;
  align-items: center;
  padding: 1rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.2s;
  cursor: pointer;
  
  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const ReportIcon = styled.div<{ $type: string }>`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: ${props => {
    switch (props.$type) {
      case 'financial': return '#10B981';
      case 'operational': return '#3B82F6';
      case 'compliance': return '#F59E0B';
      case 'analytics': return '#8B5CF6';
      default: return props.theme.colors.primary;
    }
  }}20;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => {
    switch (props.$type) {
      case 'financial': return '#10B981';
      case 'operational': return '#3B82F6';
      case 'compliance': return '#F59E0B';
      case 'analytics': return '#8B5CF6';
      default: return props.theme.colors.primary;
    }
  }};
  margin-right: 1rem;
`;

const ReportInfo = styled.div`
  flex: 1;
`;

const ReportName = styled.div`
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.25rem;
`;

const ReportDetails = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  gap: 1rem;
`;

const ReportActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  padding: 0.5rem;
  border: none;
  background: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.border};
    color: ${props => props.theme.colors.text};
  }
`;

const ScheduledReports = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;

const ScheduleList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
`;

const ScheduleItem = styled.div`
  padding: 1rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
  border: 1px solid ${props => props.theme.colors.border};
`;

const ScheduleName = styled.div`
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;

const ScheduleDetails = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const ScheduleFrequency = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background: ${props => props.theme.colors.primary}20;
  color: ${props => props.theme.colors.primary};
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  margin-top: 0.5rem;
`;

const ChartsSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 1.5rem;
`;

const ChartCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const ChartTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const CreateReportButton = styled.button`
  width: 100%;
  padding: 1rem;
  margin-top: 1rem;
  border: 2px dashed ${props => props.theme.colors.primary};
  border-radius: 8px;
  background: ${props => props.theme.colors.primary}10;
  color: ${props => props.theme.colors.primary};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.primary}20;
  }
`;

// Mock data
const quickActions = [
  {
    id: 1,
    title: 'Financial Summary',
    description: 'Monthly revenue and claims analysis',
    icon: FiDollarSign,
    color: '#10B981',
    type: 'financial'
  },
  {
    id: 2,
    title: 'Operational Metrics',
    description: 'Processing times and efficiency',
    icon: FiActivity,
    color: '#3B82F6',
    type: 'operational'
  },
  {
    id: 3,
    title: 'Compliance Report',
    description: 'Regulatory compliance status',
    icon: FiFileText,
    color: '#F59E0B',
    type: 'compliance'
  },
  {
    id: 4,
    title: 'Analytics Dashboard',
    description: 'Trends and predictive insights',
    icon: FiTrendingUp,
    color: '#8B5CF6',
    type: 'analytics'
  }
];

const recentReports = [
  {
    id: 1,
    name: 'Q4 2023 Financial Report',
    type: 'financial',
    generatedAt: '2024-01-15',
    generatedBy: 'System',
    size: '2.4 MB'
  },
  {
    id: 2,
    name: 'Claims Processing Analysis',
    type: 'operational',
    generatedAt: '2024-01-14',
    generatedBy: 'John Smith',
    size: '1.8 MB'
  },
  {
    id: 3,
    name: 'HIPAA Compliance Audit',
    type: 'compliance',
    generatedAt: '2024-01-13',
    generatedBy: 'Sarah Johnson',
    size: '3.2 MB'
  },
  {
    id: 4,
    name: 'Denial Trends Report',
    type: 'analytics',
    generatedAt: '2024-01-12',
    generatedBy: 'AI System',
    size: '1.5 MB'
  },
  {
    id: 5,
    name: 'Monthly KPI Summary',
    type: 'operational',
    generatedAt: '2024-01-11',
    generatedBy: 'System',
    size: '0.8 MB'
  }
];

const scheduledReports = [
  {
    id: 1,
    name: 'Weekly Performance Report',
    frequency: 'Every Monday',
    nextRun: '2024-01-22',
    recipients: 5
  },
  {
    id: 2,
    name: 'Monthly Financial Summary',
    frequency: 'First of month',
    nextRun: '2024-02-01',
    recipients: 12
  },
  {
    id: 3,
    name: 'Daily Claims Report',
    frequency: 'Daily at 6 AM',
    nextRun: '2024-01-16',
    recipients: 8
  }
];

const reportGenerationTrend = Array.from({ length: 7 }, (_, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  reports: Math.floor(Math.random() * 20 + 10)
}));

const reportTypeDistribution = [
  { type: 'Financial', value: 35, color: '#10B981' },
  { type: 'Operational', value: 30, color: '#3B82F6' },
  { type: 'Compliance', value: 20, color: '#F59E0B' },
  { type: 'Analytics', value: 15, color: '#8B5CF6' }
];

const ReportsCenter: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const toast = useToastContext();

  const getReportIcon = (type: string) => {
    switch (type) {
      case 'financial': return <FiDollarSign />;
      case 'operational': return <FiActivity />;
      case 'compliance': return <FiFileText />;
      case 'analytics': return <FiPieChart />;
      default: return <FiFileText />;
    }
  };

  const filteredReports = recentReports.filter(report =>
    report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.generatedBy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleQuickAction = (action: typeof quickActions[0]) => {
    toast.info(`Generating ${action.title}...`, 'Please wait while we prepare your report');
    
    // Simulate report generation
    setTimeout(async () => {
      const exportData = exportService.generateSampleData(
        action.type === 'financial' || action.type === 'operational' ? 'claims' :
        action.type === 'analytics' ? 'analytics' : 'claims'
      );
      
      exportData.title = action.title;
      
      const result = await exportService.export(exportData, {
        format: 'pdf',
        filename: action.title.replace(/\s+/g, '_'),
        includeMetadata: true
      });
      
      if (result.success) {
        toast.success('Report Generated', result.message);
      } else {
        toast.error('Generation Failed', result.message);
      }
    }, 2000);
  };

  const handleReportAction = async (action: 'download' | 'email' | 'share' | 'print', report: typeof recentReports[0]) => {
    switch (action) {
      case 'download':
        toast.info('Downloading Report', `Preparing ${report.name} for download`);
        
        // Simulate download
        setTimeout(async () => {
          const exportData = exportService.generateSampleData(
            report.type === 'financial' || report.type === 'operational' ? 'claims' :
            report.type === 'analytics' ? 'analytics' : 'claims'
          );
          
          exportData.title = report.name;
          
          const result = await exportService.export(exportData, {
            format: 'pdf',
            filename: report.name.replace(/\s+/g, '_'),
            includeMetadata: true
          });
          
          if (result.success) {
            toast.success('Download Complete', `${report.name} has been downloaded`);
          } else {
            toast.error('Download Failed', result.message);
          }
        }, 1000);
        break;
      
      case 'email':
        toast.info('Email Report', `Opening email composer for ${report.name}`);
        // In a real app, this would open an email modal
        setTimeout(() => {
          toast.success('Email Sent', `${report.name} has been sent to your email`);
        }, 1500);
        break;
      
      case 'share':
        toast.info('Share Report', `Generating shareable link for ${report.name}`);
        // In a real app, this would generate a shareable link
        setTimeout(() => {
          toast.success('Link Copied', 'Shareable link has been copied to clipboard');
        }, 1000);
        break;
      
      case 'print':
        toast.info('Print Report', `Preparing ${report.name} for printing`);
        // In a real app, this would open print dialog
        setTimeout(() => {
          window.print();
          toast.success('Print Ready', 'Report has been sent to printer');
        }, 1000);
        break;
    }
  };

  const handleFilter = () => {
    toast.info('Filter Options', 'Opening report filter settings');
    setShowFilterModal(true);
    // In a real app, this would open a filter modal
    setTimeout(() => {
      setShowFilterModal(false);
      toast.success('Filters Applied', 'Your filter preferences have been saved');
    }, 2000);
  };

  const handleDateRange = () => {
    toast.info('Date Range', 'Opening date range selector');
    setShowDatePicker(true);
    // In a real app, this would open a date picker
    setTimeout(() => {
      setShowDatePicker(false);
      toast.success('Date Range Set', 'Reports filtered to selected date range');
    }, 2000);
  };

  const handleCreateSchedule = () => {
    toast.info('Schedule Report', 'Opening report scheduling wizard');
    setShowScheduleModal(true);
    // In a real app, this would open a scheduling modal
    setTimeout(() => {
      setShowScheduleModal(false);
      toast.success('Schedule Created', 'Your report has been scheduled successfully');
    }, 2500);
  };

  return (
    <PageTransition>
      <Container>
        <Header>
          <Title>Reports Center</Title>
          <Subtitle>Generate, schedule, and manage comprehensive reports</Subtitle>
        </Header>

        <QuickActionsGrid>
          {quickActions.map((action, index) => (
            <QuickActionCard
              key={action.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => handleQuickAction(action)}
              data-testid={`quick-action-${action.type}`}
            >
              <ActionIcon $color={action.color}>
                <action.icon />
              </ActionIcon>
              <ActionTitle>{action.title}</ActionTitle>
              <ActionDescription>{action.description}</ActionDescription>
            </QuickActionCard>
          ))}
        </QuickActionsGrid>

        <MainContent>
          <ReportsSection>
            <SectionHeader>
              <SectionTitle>Recent Reports</SectionTitle>
              <FilterBar>
                <SearchInput
                  type="text"
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <FilterButton
                  onClick={handleFilter}
                  data-testid="filter-reports-button"
                >
                  <FiFilter /> Filter
                </FilterButton>
                <FilterButton
                  onClick={handleDateRange}
                  data-testid="date-range-button"
                >
                  <FiCalendar /> Date Range
                </FilterButton>
              </FilterBar>
            </SectionHeader>

            <ReportsList>
              {filteredReports.map((report, index) => (
                <ReportItem
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ReportIcon $type={report.type}>
                    {getReportIcon(report.type)}
                  </ReportIcon>
                  <ReportInfo>
                    <ReportName>{report.name}</ReportName>
                    <ReportDetails>
                      <span>{report.generatedAt}</span>
                      <span>•</span>
                      <span>{report.generatedBy}</span>
                      <span>•</span>
                      <span>{report.size}</span>
                    </ReportDetails>
                  </ReportInfo>
                  <ReportActions>
                    <ActionButton
                      title="Download"
                      onClick={() => handleReportAction('download', report)}
                      data-testid={`download-report-${report.id}`}
                    >
                      <FiDownload />
                    </ActionButton>
                    <ActionButton
                      title="Email"
                      onClick={() => handleReportAction('email', report)}
                      data-testid={`email-report-${report.id}`}
                    >
                      <FiMail />
                    </ActionButton>
                    <ActionButton
                      title="Share"
                      onClick={() => handleReportAction('share', report)}
                      data-testid={`share-report-${report.id}`}
                    >
                      <FiShare2 />
                    </ActionButton>
                    <ActionButton
                      title="Print"
                      onClick={() => handleReportAction('print', report)}
                      data-testid={`print-report-${report.id}`}
                    >
                      <FiPrinter />
                    </ActionButton>
                  </ReportActions>
                </ReportItem>
              ))}
            </ReportsList>
          </ReportsSection>

          <ScheduledReports>
            <SectionTitle>Scheduled Reports</SectionTitle>
            <ScheduleList>
              {scheduledReports.map((schedule) => (
                <ScheduleItem key={schedule.id}>
                  <ScheduleName>{schedule.name}</ScheduleName>
                  <ScheduleDetails>
                    Next run: {schedule.nextRun} • {schedule.recipients} recipients
                  </ScheduleDetails>
                  <ScheduleFrequency>
                    <FiClock size={12} />
                    {schedule.frequency}
                  </ScheduleFrequency>
                </ScheduleItem>
              ))}
            </ScheduleList>
            <CreateReportButton
              onClick={handleCreateSchedule}
              data-testid="create-schedule-button"
            >
              + Create New Schedule
            </CreateReportButton>
          </ScheduledReports>
        </MainContent>

        <ChartsSection>
          <ChartCard>
            <ChartHeader>
              <ChartTitle>Report Generation Trend</ChartTitle>
              <ExportButton
                data={{
                  title: 'Report Generation Trend',
                  headers: ['Day', 'Reports Generated'],
                  rows: reportGenerationTrend.map(d => [
                    d.day,
                    d.reports
                  ])
                }}
                filename={getExportFilename('report_generation_trend')}
                formats={['csv', 'excel']}
                size="small"
              />
            </ChartHeader>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={reportGenerationTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="day" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="reports" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard>
            <ChartHeader>
              <ChartTitle>Report Types Distribution</ChartTitle>
              <ExportButton
                data={preparePieChartExportData(
                  'Report Types Distribution',
                  reportTypeDistribution.map(d => ({
                    name: d.type,
                    value: d.value,
                    percentage: d.value
                  }))
                )}
                filename={getExportFilename('report_types_distribution')}
                formats={['csv', 'excel']}
                size="small"
              />
            </ChartHeader>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={reportTypeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ type, value }) => `${type} (${value}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {reportTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </ChartsSection>
      </Container>
    </PageTransition>
  );
};

export default ReportsCenter;