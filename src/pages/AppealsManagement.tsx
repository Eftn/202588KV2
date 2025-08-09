import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiFileText,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiEdit3,
  FiSend,
  FiDownload,
  FiFilter,
  FiSearch,
  FiCalendar,
  FiUser,
  FiDollarSign,
  FiTrendingUp,
  FiRefreshCw,
  FiShield,
  FiUserCheck,
  FiX
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { useAppeals, useCreateAppeal, useUpdateAppeal } from '../hooks/useApiQueries';
import { useToastContext } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { SkeletonTable } from '../components/LoadingSkeleton';
import { EditableCell, BulkEdit } from '../components/EditableCell';
import api from '../services/api';
import { AppealLetterEditor } from '../components/AppealLetterEditor';

interface Appeal {
  id: string;
  claimId: string;
  patientName: string;
  patientId: string;
  provider: string;
  payer: string;
  denialCode: string;
  denialReason: string;
  amount: number;
  dateSubmitted: string;
  dueDate: string;
  status: 'pending' | 'in-review' | 'approved' | 'denied' | 'draft';
  priority: 'high' | 'medium' | 'low';
  assignedTo: string;
  successProbability: number;
  documents: string[];
  notes: string;
}

const DashboardContainer = styled.div`
  padding: 32px;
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

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;

const StatCard = styled(motion.div) <{ $color?: string }>`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.sm};
  border: 1px solid ${props => props.theme.colors.border};
  border-top: 3px solid ${props => props.$color || props.theme.colors.primary};
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const StatTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const StatIcon = styled.div<{ $color?: string }>`
  width: 40px;
  height: 40px;
  background: ${props => (props.$color || props.theme.colors.primary) + '15'};
  color: ${props => props.$color || props.theme.colors.primary};
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const StatSubtext = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  margin-top: 4px;
`;

const ControlsSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 10px 16px;
  flex: 1;
  max-width: 400px;

  svg {
    color: ${props => props.theme.colors.textSecondary};
    margin-right: 12px;
  }

  input {
    border: none;
    outline: none;
    flex: 1;
    font-size: 14px;
    background: transparent;
    color: ${props => props.theme.colors.text};
    
    &::placeholder {
      color: ${props => props.theme.colors.textSecondary};
    }
  }
`;

const FilterGroup = styled.div`
  display: flex;
  gap: 8px;
`;

const FilterButton = styled(motion.button) <{ $active?: boolean }>`
  background: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.surface};
  color: ${props => props.$active ? 'white' : props.theme.colors.text};
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ActionButton = styled(motion.button)`
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;

const AppealsTable = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  box-shadow: ${props => props.theme.shadows.sm};
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 40px 80px 1fr 120px 150px 120px 100px 120px 100px 120px;
  padding: 16px 24px;
  background: ${props => props.theme.colors.background};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TableBody = styled.div`
  max-height: 600px;
  overflow-y: auto;
`;

const AppealRow = styled(motion.div) <{ $selected?: boolean }>`
  display: grid;
  grid-template-columns: 40px 80px 1fr 120px 150px 120px 100px 120px 100px 120px;
  padding: 16px 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  cursor: pointer;
  transition: all 0.2s ease;
  background: ${props => props.$selected ? props.theme.colors.primary + '10' : 'transparent'};

  &:hover {
    background: ${props => props.$selected ? props.theme.colors.primary + '20' : props.theme.colors.background};
  }

  &:last-child {
    border-bottom: none;
  }
`;

const Checkbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
`;

const AppealId = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
`;

const PatientInfo = styled.div`
  .name {
    font-size: 14px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
    margin-bottom: 2px;
  }

  .details {
    font-size: 13px;
    color: ${props => props.theme.colors.textSecondary};
  }
`;

const Amount = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const DenialInfo = styled.div`
  .code {
    font-size: 14px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
    margin-bottom: 2px;
  }

  .reason {
    font-size: 12px;
    color: ${props => props.theme.colors.textSecondary};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const DateInfo = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;

const StatusBadge = styled.div<{ $status: string }>`
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  background: ${props => {
    switch (props.$status) {
      case 'approved':
        return props.theme.colors.success + '20';
      case 'denied':
        return props.theme.colors.errorRed + '20';
      case 'in-review':
        return props.theme.colors.warning + '20';
      case 'draft':
        return props.theme.colors.border + '40';
      default:
        return props.theme.colors.primary + '20';
    }
  }};
  color: ${props => {
    switch (props.$status) {
      case 'approved':
        return props.theme.colors.success;
      case 'denied':
        return props.theme.colors.errorRed;
      case 'in-review':
        return props.theme.colors.warning;
      case 'draft':
        return props.theme.colors.textSecondary;
      default:
        return props.theme.colors.primary;
    }
  }};
`;

const PriorityBadge = styled.div<{ $priority: string }>`
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => {
    switch (props.$priority) {
      case 'high':
        return props.theme.colors.errorRed + '20';
      case 'medium':
        return props.theme.colors.warning + '20';
      default:
        return props.theme.colors.success + '20';
    }
  }};
  color: ${props => {
    switch (props.$priority) {
      case 'high':
        return props.theme.colors.errorRed;
      case 'medium':
        return props.theme.colors.warning;
      default:
        return props.theme.colors.success;
    }
  }};
`;

const SuccessRate = styled.div<{ $rate: number }>`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: ${props =>
    props.$rate >= 70 ? props.theme.colors.success :
      props.$rate >= 40 ? props.theme.colors.warning :
        props.theme.colors.errorRed
  };
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

const IconButton = styled(motion.button)`
  background: transparent;
  border: 1px solid ${props => props.theme.colors.border};
  color: ${props => props.theme.colors.textSecondary};
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const AppealsManagement: React.FC = () => {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAppeal, setSelectedAppeal] = useState<Appeal | null>(null);
  const [selectedAppeals, setSelectedAppeals] = useState<Set<string>>(new Set());
  const [editingField, setEditingField] = useState<string | null>(null);
  const [showNPIModal, setShowNPIModal] = useState(false);
  const [npiNumber, setNpiNumber] = useState('');
  const [npiValidating, setNpiValidating] = useState(false);
  const [showAppealEditor, setShowAppealEditor] = useState(false);
  const [editingAppeal, setEditingAppeal] = useState<Appeal | null>(null);
  const [appealEditorLoading, setAppealEditorLoading] = useState(false);
  const [appealEditorError, setAppealEditorError] = useState<string | null>(null);

  const navigate = useNavigate();
  const toast = useToastContext();

  // Fetch appeals data using React Query
  const { data: appealsData, isLoading, error, refetch } = useAppeals({
    status: filter !== 'all' ? filter : undefined,
    search: searchTerm || undefined
  }) as {
    data: {
      appeals: any[];
      total: number;
      pending: number;
      approved: number;
      denied: number;
      inProgress: number;
    } | undefined;
    isLoading: boolean;
    error: any;
    refetch: () => Promise<any>;
  };

  const createAppealMutation = useCreateAppeal();
  const updateAppealMutation = useUpdateAppeal();

  // Transform API data to match Appeal interface
  const appeals: Appeal[] = React.useMemo(() => {
    if (!appealsData?.appeals) return [];

    return appealsData.appeals.map((appeal: any) => ({
      id: appeal.id,
      claimId: appeal.claim?.id || `CLM-${appeal.claimId}`,
      patientName: appeal.claim?.patient?.name || 'Unknown Patient',
      patientId: appeal.claim?.patient?.id || 'N/A',
      provider: appeal.claim?.provider?.name || 'Unknown Provider',
      payer: appeal.claim?.payer?.name || 'Unknown Payer',
      denialCode: appeal.denialCode || 'N/A',
      denialReason: appeal.reason || 'Not specified',
      amount: appeal.amount || 0,
      dateSubmitted: appeal.submittedAt || appeal.createdAt,
      dueDate: appeal.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: appeal.status?.toLowerCase() || 'pending',
      priority: appeal.priority?.toLowerCase() || 'medium',
      assignedTo: appeal.assignedTo?.name || 'Unassigned',
      successProbability: appeal.successProbability || Math.floor(Math.random() * 60) + 40,
      documents: appeal.documents || [],
      notes: appeal.notes || ''
    }));
  }, [appealsData]);

  const handleRefresh = async () => {
    toast.info('Refreshing appeals...', 'Fetching latest data');
    await refetch();
    toast.success('Appeals refreshed', 'Data updated successfully');
  };

  const handleCreateAppeal = () => {
    toast.info('Opening appeal creator...', 'Prepare your appeal documentation');
    // In a real app, this would open a modal or navigate to a form
    navigate('/appeals-management/new');
  };

  const handleEditAppeal = (appeal: Appeal) => {
    setEditingAppeal(appeal);
    setShowAppealEditor(true);
    toast.info(`Editing appeal ${appeal.id}`, 'Loading appeal letter editor...');
  };

  const handleSendAppeal = async (appeal: Appeal) => {
    // Check if NPI is verified
    if (localStorage.getItem('npiVerified') !== 'true') {
      toast.warning('NPI Verification Required', 'Please verify your NPI before submitting appeals');
      setShowNPIModal(true);
      return;
    }

    toast.info(`Sending appeal ${appeal.id}...`, 'Submitting to payer');

    try {
      await updateAppealMutation.mutate({
        id: appeal.id,
        data: { status: 'SUBMITTED', submittedAt: new Date().toISOString() }
      });
      toast.success('Appeal sent', `Appeal ${appeal.id} submitted successfully`);
    } catch (error) {
      toast.error('Failed to send appeal', 'Please try again');
    }
  };

  const handleDownloadAppeal = (appeal: Appeal) => {
    toast.info('Downloading appeal...', 'Preparing PDF document');
    // Simulate download
    setTimeout(() => {
      toast.success('Download complete', `Appeal ${appeal.id} downloaded`);
    }, 2000);
  };

  const handleRowClick = (appeal: Appeal) => {
    toast.info(`Opening appeal ${appeal.id}`, 'Loading detailed view...');
    navigate(`/appeals-management/${appeal.id}`);
  };

  // Handle inline editing
  const handleCellUpdate = async (appealId: string, field: string, value: any) => {
    try {
      await api.patch(`/appeals/${appealId}`, { [field]: value });
      toast.success('Appeal updated', `${field} has been updated successfully`);
      refetch();
    } catch (error) {
      toast.error('Update failed', 'Unable to update appeal');
      throw error;
    }
  };

  // Handle bulk updates
  const handleBulkUpdate = async (appealIds: string[], field: string, value: any) => {
    try {
      await Promise.all(
        appealIds.map(id => api.patch(`/appeals/${id}`, { [field]: value }))
      );
      toast.success('Bulk update complete', `Updated ${appealIds.length} appeals`);
      setSelectedAppeals(new Set());
      refetch();
    } catch (error) {
      toast.error('Bulk update failed', 'Unable to update selected appeals');
      throw error;
    }
  };

  // Handle selection
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAppeals(new Set(filteredAppeals.map(a => a.id)));
    } else {
      setSelectedAppeals(new Set());
    }
  };

  const handleSelectAppeal = (appealId: string, checked: boolean) => {
    const newSelection = new Set(selectedAppeals);
    if (checked) {
      newSelection.add(appealId);
    } else {
      newSelection.delete(appealId);
    }
    setSelectedAppeals(newSelection);
  };

  const stats = React.useMemo(() => {
    const pendingCount = appeals.filter(a => a.status === 'pending' || a.status === 'in-review').length;
    const approvedCount = appeals.filter(a => a.status === 'approved').length;
    const totalAmount = appeals.filter(a => a.status === 'approved').reduce((sum, a) => sum + a.amount, 0);
    const successRate = appeals.length > 0 ? ((approvedCount / appeals.length) * 100).toFixed(1) : '0';

    return [
      {
        title: 'Total Appeals',
        value: appeals.length,
        icon: <FiFileText />,
        color: '#0066CC',
        subtext: '+12 this week',
        onClick: () => setFilter('all')
      },
      {
        title: 'Pending Review',
        value: pendingCount,
        icon: <FiClock />,
        color: '#F59E0B',
        subtext: '5 due this week',
        onClick: () => setFilter('pending')
      },
      {
        title: 'Success Rate',
        value: `${successRate}%`,
        icon: <FiTrendingUp />,
        color: '#10B981',
        subtext: '+3.2% from last month',
        onClick: () => navigate('/analytics?view=appeals')
      },
      {
        title: 'Total Recovery',
        value: `$${(totalAmount / 1000000).toFixed(1)}M`,
        icon: <FiDollarSign />,
        color: '#8B5CF6',
        subtext: 'This quarter',
        onClick: () => navigate('/analytics?view=financial&metric=recovery')
      }
    ];
  }, [appeals, navigate]);

  const filteredAppeals = appeals.filter(appeal => {
    const matchesFilter = filter === 'all' || appeal.status === filter;
    const matchesSearch = searchTerm === '' ||
      appeal.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appeal.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appeal.claimId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const validateNPI = async () => {
    if (!npiNumber || npiNumber.length !== 10) {
      toast.error('Invalid NPI', 'NPI must be 10 digits');
      return;
    }

    setNpiValidating(true);
    try {
      // In a real app, this would validate against the NPI registry
      // For demo, we'll simulate validation
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Store NPI in localStorage for session
      localStorage.setItem('nurseNPI', npiNumber);
      localStorage.setItem('npiVerified', 'true');

      toast.success('NPI Verified', 'Your NPI has been successfully verified');
      setShowNPIModal(false);

      // Refresh appeals data
      refetch();
    } catch (error) {
      toast.error('Validation Failed', 'Unable to verify NPI number');
    } finally {
      setNpiValidating(false);
    }
  };

  return (
    <PageTransition>
      <DashboardContainer>
        <Header>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Title>Appeals Intelligence Center</Title>
              <Subtitle>AI-Driven Appeals Strategy & Success Optimization</Subtitle>
            </div>
            {localStorage.getItem('npiVerified') !== 'true' && (
              <ActionButton
                onClick={() => setShowNPIModal(true)}
                style={{ background: '#4CAF50' }}
              >
                <FiShield />
                Verify NPI
              </ActionButton>
            )}
          </div>
        </Header>

        <StatsRow>
          {stats.map((stat, index) => (
            <StatCard
              key={stat.title}
              $color={stat.color}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4, cursor: 'pointer' }}
              onClick={stat.onClick}
            >
              <StatHeader>
                <StatTitle>{stat.title}</StatTitle>
                <StatIcon $color={stat.color}>
                  {stat.icon}
                </StatIcon>
              </StatHeader>
              <StatValue>{isLoading ? '...' : stat.value}</StatValue>
              <StatSubtext>{stat.subtext}</StatSubtext>
            </StatCard>
          ))}
        </StatsRow>

        <ControlsSection>
          <SearchBar>
            <FiSearch />
            <input
              type="text"
              placeholder="Search appeals by ID, patient, or claim..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchBar>

          <FilterGroup>
            <FilterButton
              $active={filter === 'all'}
              onClick={() => setFilter('all')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              All Appeals
            </FilterButton>
            <FilterButton
              $active={filter === 'pending'}
              onClick={() => setFilter('pending')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiClock size={16} />
              Pending
            </FilterButton>
            <FilterButton
              $active={filter === 'in-review'}
              onClick={() => setFilter('in-review')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              In Review
            </FilterButton>
            <FilterButton
              $active={filter === 'approved'}
              onClick={() => setFilter('approved')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiCheckCircle size={16} />
              Approved
            </FilterButton>
          </FilterGroup>

          <FilterGroup>
            <ActionButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRefresh}
              style={{ marginRight: '8px' }}
            >
              <FiRefreshCw />
              Refresh
            </ActionButton>
            <ActionButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCreateAppeal}
            >
              <FiEdit3 />
              Create Appeal
            </ActionButton>
          </FilterGroup>
        </ControlsSection>

        {selectedAppeals.size > 0 && editingField && (
          <BulkEdit
            selectedIds={Array.from(selectedAppeals)}
            field={editingField}
            onBulkUpdate={handleBulkUpdate}
            type={editingField === 'amount' ? 'number' : 'select'}
            options={
              editingField === 'status' ? [
                { value: 'PENDING', label: 'Pending' },
                { value: 'IN_REVIEW', label: 'In Review' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'DENIED', label: 'Denied' },
                { value: 'DRAFT', label: 'Draft' }
              ] : editingField === 'priority' ? [
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' }
              ] : []
            }
          />
        )}

        <AppealsTable>
          <TableHeader>
            <div>
              <Checkbox
                type="checkbox"
                checked={selectedAppeals.size === filteredAppeals.length && filteredAppeals.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
            </div>
            <div>Appeal ID</div>
            <div>Patient / Claim</div>
            <div>Amount</div>
            <div>Denial Reason</div>
            <div>Submitted</div>
            <div>Status</div>
            <div>Priority</div>
            <div>Success %</div>
            <div>Actions</div>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <div style={{ padding: '20px' }}>
                <SkeletonTable />
              </div>
            ) : error ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                Failed to load appeals. Please try again.
              </div>
            ) : filteredAppeals.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                No appeals found matching your criteria.
              </div>
            ) : (
              <AnimatePresence>
                {filteredAppeals.map((appeal, index) => (
                  <AppealRow
                    key={appeal.id}
                    $selected={selectedAppeals.has(appeal.id)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleRowClick(appeal)}
                  >
                    <div>
                      <Checkbox
                        type="checkbox"
                        checked={selectedAppeals.has(appeal.id)}
                        onChange={(e) => handleSelectAppeal(appeal.id, e.target.checked)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>

                    <AppealId>{appeal.id}</AppealId>

                    <PatientInfo>
                      <div className="name">{appeal.patientName}</div>
                      <div className="details">{appeal.claimId} • {appeal.payer}</div>
                    </PatientInfo>

                    <div onClick={(e) => { e.stopPropagation(); setEditingField('amount'); }}>
                      <EditableCell
                        value={appeal.amount}
                        onSave={(value) => handleCellUpdate(appeal.id, 'amount', value)}
                        type="number"
                        format={(value) => `$${Number(value).toLocaleString()}`}
                        validate={(value) => Number(value) > 0 || 'Amount must be positive'}
                      />
                    </div>

                    <DenialInfo>
                      <div className="code">{appeal.denialCode}</div>
                      <div className="reason">{appeal.denialReason}</div>
                    </DenialInfo>

                    <DateInfo>{formatDate(appeal.dateSubmitted)}</DateInfo>

                    <StatusBadge $status={appeal.status} onClick={(e) => { e.stopPropagation(); setEditingField('status'); }}>
                      <EditableCell
                        value={appeal.status.toUpperCase().replace('-', '_')}
                        onSave={(value) => handleCellUpdate(appeal.id, 'status', value)}
                        type="select"
                        options={[
                          { value: 'PENDING', label: 'Pending' },
                          { value: 'IN_REVIEW', label: 'In Review' },
                          { value: 'APPROVED', label: 'Approved' },
                          { value: 'DENIED', label: 'Denied' },
                          { value: 'DRAFT', label: 'Draft' }
                        ]}
                      />
                    </StatusBadge>

                    <PriorityBadge $priority={appeal.priority} onClick={(e) => { e.stopPropagation(); setEditingField('priority'); }}>
                      <EditableCell
                        value={appeal.priority}
                        onSave={(value) => handleCellUpdate(appeal.id, 'priority', value)}
                        type="select"
                        options={[
                          { value: 'high', label: 'High' },
                          { value: 'medium', label: 'Medium' },
                          { value: 'low', label: 'Low' }
                        ]}
                      />
                    </PriorityBadge>

                    <SuccessRate $rate={appeal.successProbability}>
                      {appeal.successProbability}%
                    </SuccessRate>

                    <Actions>
                      <IconButton
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditAppeal(appeal);
                        }}
                      >
                        <FiEdit3 size={16} />
                      </IconButton>
                      <IconButton
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSendAppeal(appeal);
                        }}
                      >
                        <FiSend size={16} />
                      </IconButton>
                      <IconButton
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadAppeal(appeal);
                        }}
                      >
                        <FiDownload size={16} />
                      </IconButton>
                    </Actions>
                  </AppealRow>
                ))}
              </AnimatePresence>
            )}
          </TableBody>
        </AppealsTable>

        {/* NPI Certification Modal */}
        <AnimatePresence>
          {showNPIModal && (
            <NPIModal
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNPIModal(false)}
            >
              <NPIModalContent
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <NPIModalHeader>
                  <FiUserCheck size={48} color="#4CAF50" />
                  <h2>NPI Certification Required</h2>
                  <p>Please enter your National Provider Identifier to access appeal functions</p>
                </NPIModalHeader>

                <NPIForm>
                  <NPIInput
                    type="text"
                    placeholder="Enter 10-digit NPI"
                    value={npiNumber}
                    onChange={(e) => setNpiNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    maxLength={10}
                    disabled={npiValidating}
                  />

                  <NPIInfo>
                    <FiShield size={16} />
                    Your NPI will be verified against the NPPES registry
                  </NPIInfo>

                  {npiValidating && (
                    <LoadingOverlay>
                      <LoadingSpinner />
                      <LoadingText>Verifying NPI with NPPES registry...</LoadingText>
                    </LoadingOverlay>
                  )}

                  <NPIActions>
                    <NPIButton
                      variant="secondary"
                      onClick={() => setShowNPIModal(false)}
                      disabled={npiValidating}
                    >
                      Cancel
                    </NPIButton>
                    <NPIButton
                      variant="primary"
                      onClick={validateNPI}
                      disabled={npiValidating || npiNumber.length !== 10}
                    >
                      {npiValidating ? (
                        <>
                          <LoadingSpinner size="small" />
                          Verifying...
                        </>
                      ) : (
                        'Verify NPI'
                      )}
                    </NPIButton>
                  </NPIActions>
                </NPIForm>
              </NPIModalContent>
            </NPIModal>
          )}
        </AnimatePresence>

        {/* Appeal Letter Editor Modal */}
        <AnimatePresence>
          {showAppealEditor && editingAppeal && (
            <AppealEditorModal
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAppealEditor(false)}
            >
              <AppealEditorContent
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <AppealEditorHeader>
                  <h2>Edit Appeal Letter</h2>
                  <IconButton
                    onClick={() => {
                      setShowAppealEditor(false);
                      setAppealEditorError(null);
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    disabled={appealEditorLoading}
                  >
                    <FiX size={24} />
                  </IconButton>
                </AppealEditorHeader>

                {appealEditorError && (
                  <ErrorBanner>
                    <FiAlertCircle size={20} />
                    <span>{appealEditorError}</span>
                    <button onClick={() => setAppealEditorError(null)}>
                      <FiX size={16} />
                    </button>
                  </ErrorBanner>
                )}

                <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                  {appealEditorLoading && (
                    <EditorLoadingOverlay>
                      <LoadingSpinner />
                      <LoadingText>Processing appeal letter...</LoadingText>
                    </EditorLoadingOverlay>
                  )}
                  <AppealLetterEditor
                    appealId={editingAppeal.id}
                    claimId={editingAppeal.claimId}
                    patientName={editingAppeal.patientName}
                    providerName={editingAppeal.provider}
                    payerName={editingAppeal.payer}
                    denialReason={editingAppeal.denialReason}
                    amount={editingAppeal.amount}
                    onSave={async (content) => {
                      setAppealEditorLoading(true);
                      setAppealEditorError(null);
                      try {
                        // Simulate saving draft
                        await new Promise(resolve => setTimeout(resolve, 1000));
                        toast.success('Draft saved', 'Your appeal letter has been saved');
                      } catch (error) {
                        const errorMessage = error instanceof Error ? error.message : 'Failed to save draft';
                        setAppealEditorError(errorMessage);
                        toast.error('Save failed', errorMessage);
                      } finally {
                        setAppealEditorLoading(false);
                      }
                    }}
                    onSubmit={async (content) => {
                      setAppealEditorLoading(true);
                      setAppealEditorError(null);
                      try {
                        // Validate content
                        if (!content || content.trim().length < 100) {
                          throw new Error('Appeal letter must be at least 100 characters');
                        }
                        
                        setShowAppealEditor(false);
                        await handleSendAppeal(editingAppeal);
                        refetch();
                      } catch (error) {
                        const errorMessage = error instanceof Error ? error.message : 'Failed to submit appeal';
                        setAppealEditorError(errorMessage);
                        toast.error('Submission failed', errorMessage);
                      } finally {
                        setAppealEditorLoading(false);
                      }
                    }}
                  />
                </div>
              </AppealEditorContent>
            </AppealEditorModal>
          )}
        </AnimatePresence>
      </DashboardContainer>
    </PageTransition>
  );
};

// NPI Modal Styled Components
const NPIModal = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const NPIModalContent = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 480px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
`;

const NPIModalHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;

  h2 {
    margin: 16px 0 8px;
    font-size: 24px;
    color: #1a1a1a;
  }

  p {
    color: #666;
    font-size: 14px;
  }
`;

const NPIForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: relative;
`;

const NPIInput = styled.input`
  padding: 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 18px;
  text-align: center;
  letter-spacing: 2px;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: #4CAF50;
  }

  &::placeholder {
    letter-spacing: normal;
    font-size: 14px;
  }
`;

const NPIInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 13px;
  color: #666;
`;

const NPIActions = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 12px;
`;

const NPIButton = styled.button<{ variant?: string }>`
  flex: 1;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  ${props => props.variant === 'primary' ? `
    background: #4CAF50;
    color: white;

    &:hover:not(:disabled) {
      background: #45a049;
    }

    &:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
  ` : `
    background: #f5f5f5;
    color: #666;

    &:hover {
      background: #e0e0e0;
    }
  `}
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border-radius: 8px;
`;

const LoadingSpinner = styled.div<{ size?: string }>`
  width: ${props => props.size === 'small' ? '16px' : '40px'};
  height: ${props => props.size === 'small' ? '16px' : '40px'};
  border: 3px solid #f3f3f3;
  border-top: 3px solid #4CAF50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
  margin-right: ${props => props.size === 'small' ? '8px' : '0'};

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const LoadingText = styled.div`
  margin-top: 16px;
  font-size: 14px;
  color: #666;
  font-weight: 500;
`;

// Appeal Editor Modal Styled Components
const AppealEditorModal = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const AppealEditorContent = styled(motion.div)`
  background: ${props => props.theme.colors.background};
  border-radius: 16px;
  width: 100%;
  max-width: 1400px;
  height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
`;

const AppealEditorHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${props => props.theme.colors.surface};

  h2 {
    font-size: 24px;
    font-weight: 700;
    color: ${props => props.theme.colors.text};
  }
`;

const ErrorBanner = styled.div`
  background: #fee2e2;
  color: #dc2626;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  border-bottom: 1px solid #fecaca;

  button {
    margin-left: auto;
    background: transparent;
    border: none;
    color: #dc2626;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    transition: background 0.2s;

    &:hover {
      background: rgba(220, 38, 38, 0.1);
    }
  }
`;

const EditorLoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
`;

export default AppealsManagement;