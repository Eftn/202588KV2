import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiFileText, FiDownload, FiCalendar, FiFilter, FiClock, FiTrendingUp, FiDollarSign, FiPieChart, FiActivity, FiMail, FiPrinter, FiShare2 } from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToastContext } from '../contexts/ToastContext';
import { exportService } from '../services/exportService';
import { ExportButton } from '../components/ExportButton';
import { preparePieChartExportData, getExportFilename } from '../utils/chartExportUtils';
const Container = styled.div `
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
`;
const Header = styled.div `
  margin-bottom: 2rem;
`;
const Title = styled.h1 `
  font-size: 2rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;
const Subtitle = styled.p `
  color: ${props => props.theme.colors.textSecondary};
  font-size: 1rem;
`;
const QuickActionsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;
const QuickActionCard = styled(motion.div) `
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
const ActionIcon = styled.div `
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
const ActionTitle = styled.h3 `
  font-size: 1.125rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;
const ActionDescription = styled.p `
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;
const MainContent = styled.div `
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 1.5rem;
`;
const ReportsSection = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;
const SectionHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`;
const SectionTitle = styled.h2 `
  font-size: 1.25rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const FilterBar = styled.div `
  display: flex;
  align-items: center;
  gap: 1rem;
`;
const SearchInput = styled.input `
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
const FilterButton = styled.button `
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
const ReportsList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
const ReportItem = styled(motion.div) `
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
const ReportIcon = styled.div `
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
const ReportInfo = styled.div `
  flex: 1;
`;
const ReportName = styled.div `
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.25rem;
`;
const ReportDetails = styled.div `
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  gap: 1rem;
`;
const ReportActions = styled.div `
  display: flex;
  gap: 0.5rem;
`;
const ActionButton = styled.button `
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
const ScheduledReports = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;
const ScheduleList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
`;
const ScheduleItem = styled.div `
  padding: 1rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
  border: 1px solid ${props => props.theme.colors.border};
`;
const ScheduleName = styled.div `
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;
const ScheduleDetails = styled.div `
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
`;
const ScheduleFrequency = styled.span `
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
const ChartsSection = styled.div `
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 1.5rem;
`;
const ChartCard = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;
const ChartHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;
const ChartTitle = styled.h3 `
  font-size: 1.125rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;
const CreateReportButton = styled.button `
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
const ReportsCenter = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const toast = useToastContext();
    const getReportIcon = (type) => {
        switch (type) {
            case 'financial': return _jsx(FiDollarSign, {});
            case 'operational': return _jsx(FiActivity, {});
            case 'compliance': return _jsx(FiFileText, {});
            case 'analytics': return _jsx(FiPieChart, {});
            default: return _jsx(FiFileText, {});
        }
    };
    const filteredReports = recentReports.filter(report => report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.generatedBy.toLowerCase().includes(searchTerm.toLowerCase()));
    const handleQuickAction = (action) => {
        toast.info(`Generating ${action.title}...`, 'Please wait while we prepare your report');
        // Simulate report generation
        setTimeout(async () => {
            const exportData = exportService.generateSampleData(action.type === 'financial' || action.type === 'operational' ? 'claims' :
                action.type === 'analytics' ? 'analytics' : 'claims');
            exportData.title = action.title;
            const result = await exportService.export(exportData, {
                format: 'pdf',
                filename: action.title.replace(/\s+/g, '_'),
                includeMetadata: true
            });
            if (result.success) {
                toast.success('Report Generated', result.message);
            }
            else {
                toast.error('Generation Failed', result.message);
            }
        }, 2000);
    };
    const handleReportAction = async (action, report) => {
        switch (action) {
            case 'download':
                toast.info('Downloading Report', `Preparing ${report.name} for download`);
                // Simulate download
                setTimeout(async () => {
                    const exportData = exportService.generateSampleData(report.type === 'financial' || report.type === 'operational' ? 'claims' :
                        report.type === 'analytics' ? 'analytics' : 'claims');
                    exportData.title = report.name;
                    const result = await exportService.export(exportData, {
                        format: 'pdf',
                        filename: report.name.replace(/\s+/g, '_'),
                        includeMetadata: true
                    });
                    if (result.success) {
                        toast.success('Download Complete', `${report.name} has been downloaded`);
                    }
                    else {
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
    return (_jsx(PageTransition, { children: _jsxs(Container, { children: [_jsxs(Header, { children: [_jsx(Title, { children: "Reports Center" }), _jsx(Subtitle, { children: "Generate, schedule, and manage comprehensive reports" })] }), _jsx(QuickActionsGrid, { children: quickActions.map((action, index) => (_jsxs(QuickActionCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.1 }, whileHover: { scale: 1.02 }, onClick: () => handleQuickAction(action), "data-testid": `quick-action-${action.type}`, children: [_jsx(ActionIcon, { "$color": action.color, children: _jsx(action.icon, {}) }), _jsx(ActionTitle, { children: action.title }), _jsx(ActionDescription, { children: action.description })] }, action.id))) }), _jsxs(MainContent, { children: [_jsxs(ReportsSection, { children: [_jsxs(SectionHeader, { children: [_jsx(SectionTitle, { children: "Recent Reports" }), _jsxs(FilterBar, { children: [_jsx(SearchInput, { type: "text", placeholder: "Search reports...", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value) }), _jsxs(FilterButton, { onClick: handleFilter, "data-testid": "filter-reports-button", children: [_jsx(FiFilter, {}), " Filter"] }), _jsxs(FilterButton, { onClick: handleDateRange, "data-testid": "date-range-button", children: [_jsx(FiCalendar, {}), " Date Range"] })] })] }), _jsx(ReportsList, { children: filteredReports.map((report, index) => (_jsxs(ReportItem, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, transition: { delay: index * 0.05 }, children: [_jsx(ReportIcon, { "$type": report.type, children: getReportIcon(report.type) }), _jsxs(ReportInfo, { children: [_jsx(ReportName, { children: report.name }), _jsxs(ReportDetails, { children: [_jsx("span", { children: report.generatedAt }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: report.generatedBy }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: report.size })] })] }), _jsxs(ReportActions, { children: [_jsx(ActionButton, { title: "Download", onClick: () => handleReportAction('download', report), "data-testid": `download-report-${report.id}`, children: _jsx(FiDownload, {}) }), _jsx(ActionButton, { title: "Email", onClick: () => handleReportAction('email', report), "data-testid": `email-report-${report.id}`, children: _jsx(FiMail, {}) }), _jsx(ActionButton, { title: "Share", onClick: () => handleReportAction('share', report), "data-testid": `share-report-${report.id}`, children: _jsx(FiShare2, {}) }), _jsx(ActionButton, { title: "Print", onClick: () => handleReportAction('print', report), "data-testid": `print-report-${report.id}`, children: _jsx(FiPrinter, {}) })] })] }, report.id))) })] }), _jsxs(ScheduledReports, { children: [_jsx(SectionTitle, { children: "Scheduled Reports" }), _jsx(ScheduleList, { children: scheduledReports.map((schedule) => (_jsxs(ScheduleItem, { children: [_jsx(ScheduleName, { children: schedule.name }), _jsxs(ScheduleDetails, { children: ["Next run: ", schedule.nextRun, " \u2022 ", schedule.recipients, " recipients"] }), _jsxs(ScheduleFrequency, { children: [_jsx(FiClock, { size: 12 }), schedule.frequency] })] }, schedule.id))) }), _jsx(CreateReportButton, { onClick: handleCreateSchedule, "data-testid": "create-schedule-button", children: "+ Create New Schedule" })] })] }), _jsxs(ChartsSection, { children: [_jsxs(ChartCard, { children: [_jsxs(ChartHeader, { children: [_jsx(ChartTitle, { children: "Report Generation Trend" }), _jsx(ExportButton, { data: {
                                                title: 'Report Generation Trend',
                                                headers: ['Day', 'Reports Generated'],
                                                rows: reportGenerationTrend.map(d => [
                                                    d.day,
                                                    d.reports
                                                ])
                                            }, filename: getExportFilename('report_generation_trend'), formats: ['csv', 'excel'], size: "small" })] }), _jsx(ResponsiveContainer, { width: "100%", height: 250, children: _jsxs(BarChart, { data: reportGenerationTrend, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#374151" }), _jsx(XAxis, { dataKey: "day", stroke: "#9CA3AF" }), _jsx(YAxis, { stroke: "#9CA3AF" }), _jsx(Tooltip, { contentStyle: {
                                                    backgroundColor: '#1F2937',
                                                    border: '1px solid #374151',
                                                    borderRadius: '8px'
                                                } }), _jsx(Bar, { dataKey: "reports", fill: "#3B82F6", radius: [8, 8, 0, 0] })] }) })] }), _jsxs(ChartCard, { children: [_jsxs(ChartHeader, { children: [_jsx(ChartTitle, { children: "Report Types Distribution" }), _jsx(ExportButton, { data: preparePieChartExportData('Report Types Distribution', reportTypeDistribution.map(d => ({
                                                name: d.type,
                                                value: d.value,
                                                percentage: d.value
                                            }))), filename: getExportFilename('report_types_distribution'), formats: ['csv', 'excel'], size: "small" })] }), _jsx(ResponsiveContainer, { width: "100%", height: 250, children: _jsxs(PieChart, { children: [_jsx(Pie, { data: reportTypeDistribution, cx: "50%", cy: "50%", labelLine: false, label: ({ type, value }) => `${type} (${value}%)`, outerRadius: 80, fill: "#8884d8", dataKey: "value", children: reportTypeDistribution.map((entry, index) => (_jsx(Cell, { fill: entry.color }, `cell-${index}`))) }), _jsx(Tooltip, { contentStyle: {
                                                    backgroundColor: '#1F2937',
                                                    border: '1px solid #374151',
                                                    borderRadius: '8px'
                                                } })] }) })] })] })] }) }));
};
export default ReportsCenter;
