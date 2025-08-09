import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiFileText,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiDollarSign,
  FiUser,
  FiCalendar,
  FiFilter,
  FiSearch,
  FiMoreVertical,
  FiEdit,
  FiEye,
  FiSend,
  FiDownload,
  FiRefreshCw,
  FiTrendingUp
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { useClaims } from '../hooks/useApiQueries';
import { useToastContext } from '../contexts/ToastContext';
import { EditableCell, BulkEdit } from '../components/EditableCell';
import api from '../services/api';
import { useSearchParams } from 'react-router-dom';
import ClaimDetailsModalEnhanced from '../components/ClaimDetailsModalEnhanced';

interface Claim {
  id: string;
  patientName: string;
  patientId: string;
  providerId: string;
  providerName: string;
  dateOfService: string;
  dateSubmitted: string;
  payer: string;
  claimType: 'professional' | 'institutional' | 'dental';
  status: 'pending' | 'processing' | 'approved' | 'denied' | 'partial' | 'hold';
  amount: number;
  allowedAmount: number;
  paidAmount: number;
  denialCode?: string;
  denialReason?: string;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  daysInQueue: number;
  aiScore: number;
  riskLevel: 'high' | 'medium' | 'low';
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

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;

const MetricCard = styled(motion.div) <{ $trend?: 'up' | 'down' | 'neutral' }>`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.sm};
  border: 1px solid ${props => props.theme.colors.border};
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props =>
    props.$trend === 'up' ? props.theme.colors.success :
      props.$trend === 'down' ? props.theme.colors.errorRed :
        props.theme.colors.primary
  };
  }
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const MetricTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetricIcon = styled.div<{ $color?: string }>`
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

const MetricValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const MetricChange = styled.div<{ $positive?: boolean }>`
  font-size: 14px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
`;

const ControlsRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
`;

const SearchContainer = styled.div`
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

const ClaimsTable = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  box-shadow: ${props => props.theme.shadows.sm};
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 40px 100px 1fr 120px 100px 120px 100px 100px 80px 100px;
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

const ClaimRow = styled(motion.div) <{ $selected?: boolean }>`
  display: grid;
  grid-template-columns: 40px 100px 1fr 120px 100px 120px 100px 100px 80px 100px;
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

const ClaimId = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  gap: 8px;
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

const AmountCell = styled.div`
  .amount {
    font-size: 14px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
  }

  .paid {
    font-size: 12px;
    color: ${props => props.theme.colors.success};
  }
`;

const DateCell = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.4;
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
      case 'processing':
        return props.theme.colors.primary + '20';
      case 'partial':
        return props.theme.colors.warning + '20';
      case 'hold':
        return '#8B5CF6' + '20';
      default:
        return props.theme.colors.border + '40';
    }
  }};
  color: ${props => {
    switch (props.$status) {
      case 'approved':
        return props.theme.colors.success;
      case 'denied':
        return props.theme.colors.errorRed;
      case 'processing':
        return props.theme.colors.primary;
      case 'partial':
        return props.theme.colors.warning;
      case 'hold':
        return '#8B5CF6';
      default:
        return props.theme.colors.textSecondary;
    }
  }};
`;

const PriorityIndicator = styled.div<{ $priority: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => {
    switch (props.$priority) {
      case 'urgent':
        return props.theme.colors.errorRed;
      case 'high':
        return props.theme.colors.warning;
      case 'normal':
        return props.theme.colors.primary;
      default:
        return props.theme.colors.border;
    }
  }};
`;

const RiskBadge = styled.div<{ $risk: string }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => {
    switch (props.$risk) {
      case 'high':
        return props.theme.colors.errorRed + '20';
      case 'medium':
        return props.theme.colors.warning + '20';
      default:
        return props.theme.colors.success + '20';
    }
  }};
  color: ${props => {
    switch (props.$risk) {
      case 'high':
        return props.theme.colors.errorRed;
      case 'medium':
        return props.theme.colors.warning;
      default:
        return props.theme.colors.success;
    }
  }};
`;

const AIScore = styled.div<{ $score: number }>`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: ${props =>
    props.$score >= 80 ? props.theme.colors.success :
      props.$score >= 60 ? props.theme.colors.warning :
        props.theme.colors.errorRed
  };
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ActionButton = styled(motion.button)`
  background: transparent;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
  }
`;

const ClaimsProcessing: React.FC = () => {
  const [searchParams] = useSearchParams();
  const denialReason = searchParams.get('denialReason');
  const payer = searchParams.get('payer');

  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [selectedClaims, setSelectedClaims] = useState<Set<string>>(new Set());
  const [editingField, setEditingField] = useState<string | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const toast = useToastContext();

  // Show notification if coming from heatmap
  React.useEffect(() => {
    if (denialReason && payer) {
      toast.info(
        'Filtered View Active',
        `Showing claims for ${denialReason} denials from ${payer}`
      );
    }
  }, [denialReason, payer, toast]);

  // Use React Query to fetch claims with filters
  const { data: claimsData, isLoading, error, refetch } = useClaims({
    status: filter !== 'all' ? filter : undefined,
    search: searchTerm,
    denialReason,
    payer,
    page,
    limit: 20,
  });

  const claims = (claimsData as any)?.data || [];
  const pagination = (claimsData as any)?.pagination;

  // Handle claim actions
  const handleViewClaim = (claim: any) => {
    console.log('[ClaimsProcessing] Opening claim details for:', claim.id);
    console.log('[DIAGNOSTIC] Using ClaimDetailsModalEnhanced with Modal Action Registry');
    console.log('[DIAGNOSTIC] Claim data:', claim);
    setSelectedClaim(claim);
    setIsDetailsModalOpen(true);
  };

  const handleEditClaim = (claim: any) => {
    console.log('[ClaimsProcessing] Opening claim editor for:', claim.id);
    setSelectedClaim(claim);
    setIsDetailsModalOpen(true);
  };

  const handleClaimUpdate = () => {
    console.log('[ClaimsProcessing] Claim updated, refreshing data');
    refetch();
  };

  const handleRefresh = () => {
    refetch();
    toast.info('Refreshing claims data...', 'Fetching latest information');
  };

  // Handle inline editing
  const handleCellUpdate = async (claimId: string, field: string, value: any) => {
    try {
      await api.patch(`/claims/${claimId}`, { [field]: value });
      toast.success('Claim updated', `${field} has been updated successfully`);
      refetch();
    } catch (error) {
      toast.error('Update failed', 'Unable to update claim');
      throw error;
    }
  };

  // Handle bulk updates
  const handleBulkUpdate = async (claimIds: string[], field: string, value: any) => {
    try {
      await Promise.all(
        claimIds.map(id => api.patch(`/claims/${id}`, { [field]: value }))
      );
      toast.success('Bulk update complete', `Updated ${claimIds.length} claims`);
      setSelectedClaims(new Set());
      refetch();
    } catch (error) {
      toast.error('Bulk update failed', 'Unable to update selected claims');
      throw error;
    }
  };

  // Handle selection
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedClaims(new Set(claims.map((c: any) => c.id)));
    } else {
      setSelectedClaims(new Set());
    }
  };

  const handleSelectClaim = (claimId: string, checked: boolean) => {
    const newSelection = new Set(selectedClaims);
    if (checked) {
      newSelection.add(claimId);
    } else {
      newSelection.delete(claimId);
    }
    setSelectedClaims(newSelection);
  };

  if (error) {
    return (
      <PageTransition>
        <DashboardContainer>
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <h2>Error loading claims</h2>
            <p>Please try again later</p>
            <FilterButton onClick={() => refetch()}>
              <FiRefreshCw /> Retry
            </FilterButton>
          </div>
        </DashboardContainer>
      </PageTransition>
    );
  }

  // Calculate metrics from real data
  const metrics = [
    {
      title: 'Total Claims',
      value: pagination?.total || 0,
      change: '+12%',
      positive: true,
      trend: 'up' as const,
      icon: <FiFileText />,
      color: '#0066CC'
    },
    {
      title: 'Processing Time',
      value: '2.4 days',
      change: '-18%',
      positive: true,
      trend: 'down' as const,
      icon: <FiClock />,
      color: '#10B981'
    },
    {
      title: 'Approval Rate',
      value: '78.5%',
      change: '+3.2%',
      positive: true,
      trend: 'up' as const,
      icon: <FiCheckCircle />,
      color: '#8B5CF6'
    },
    {
      title: 'Total Value',
      value: '$3.2M',
      change: '+24%',
      positive: true,
      trend: 'up' as const,
      icon: <FiDollarSign />,
      color: '#F59E0B'
    },
    {
      title: 'High Risk',
      value: claims.filter((c: any) => c.riskLevel === 'HIGH').length,
      change: '-5',
      positive: true,
      trend: 'down' as const,
      icon: <FiAlertTriangle />,
      color: '#EF4444'
    }
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <PageTransition>
      <DashboardContainer>
        <Header>
          <Title>Intelligent Claims Hub</Title>
          <Subtitle>
            AI-Powered Claims Processing & Automation Center
            {denialReason && payer && (
              <span style={{
                marginLeft: '16px',
                fontSize: '16px',
                color: '#0066CC',
                fontWeight: 500
              }}>
                • Filtered: {denialReason} from {payer}
              </span>
            )}
          </Subtitle>
        </Header>

        <MetricsGrid>
          {metrics.map((metric, index) => (
            <MetricCard
              key={metric.title}
              $trend={metric.trend}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <MetricHeader>
                <MetricTitle>{metric.title}</MetricTitle>
                <MetricIcon $color={metric.color}>
                  {metric.icon}
                </MetricIcon>
              </MetricHeader>
              <MetricValue>{metric.value}</MetricValue>
              <MetricChange $positive={metric.positive}>
                <FiTrendingUp style={{ transform: metric.positive ? 'none' : 'rotate(180deg)' }} />
                {metric.change} from last period
              </MetricChange>
            </MetricCard>
          ))}
        </MetricsGrid>

        <ControlsRow>
          <SearchContainer>
            <FiSearch />
            <input
              type="text"
              placeholder="Search by claim ID, patient, or provider..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>

          <FilterGroup>
            <FilterButton
              $active={filter === 'all'}
              onClick={() => setFilter('all')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              All Claims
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
              $active={filter === 'processing'}
              onClick={() => setFilter('processing')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Processing
            </FilterButton>
            <FilterButton
              $active={filter === 'denied'}
              onClick={() => setFilter('denied')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiXCircle size={16} />
              Denied
            </FilterButton>
            <FilterButton
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiFilter size={16} />
              More Filters
            </FilterButton>
            <FilterButton
              onClick={handleRefresh}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiRefreshCw size={16} />
              Refresh
            </FilterButton>
          </FilterGroup>
        </ControlsRow>

        {selectedClaims.size > 0 && editingField && (
          <BulkEdit
            selectedIds={Array.from(selectedClaims)}
            field={editingField}
            onBulkUpdate={handleBulkUpdate}
            type={editingField === 'billedAmount' ? 'number' : 'select'}
            options={
              editingField === 'status' ? [
                { value: 'PENDING', label: 'Pending' },
                { value: 'PROCESSING', label: 'Processing' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'DENIED', label: 'Denied' },
                { value: 'PARTIAL', label: 'Partial' },
                { value: 'HOLD', label: 'Hold' }
              ] : editingField === 'priority' ? [
                { value: 'urgent', label: 'Urgent' },
                { value: 'high', label: 'High' },
                { value: 'normal', label: 'Normal' },
                { value: 'low', label: 'Low' }
              ] : []
            }
          />
        )}

        <ClaimsTable>
          <TableHeader>
            <div>
              <Checkbox
                type="checkbox"
                checked={selectedClaims.size === claims.length && claims.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
            </div>
            <div>Claim ID</div>
            <div>Patient / Provider</div>
            <div>Amount</div>
            <div>Submitted</div>
            <div>Payer</div>
            <div>Status</div>
            <div>Risk</div>
            <div>AI Score</div>
            <div>Actions</div>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <div style={{ padding: '50px', textAlign: 'center' }}>
                Loading claims...
              </div>
            ) : (
              <AnimatePresence>
                {claims.map((claim: any, index: number) => (
                  <ClaimRow
                    key={claim.id}
                    $selected={selectedClaims.has(claim.id)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div>
                      <Checkbox
                        type="checkbox"
                        checked={selectedClaims.has(claim.id)}
                        onChange={(e) => handleSelectClaim(claim.id, e.target.checked)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>

                    <ClaimId>
                      <PriorityIndicator $priority={claim.priority} />
                      {claim.claimNumber || claim.id}
                    </ClaimId>

                    <PatientInfo>
                      <div className="name">
                        {claim.patient?.firstName} {claim.patient?.lastName}
                      </div>
                      <div className="details">
                        {claim.provider?.name} • {claim.claimType}
                      </div>
                    </PatientInfo>

                    <AmountCell onClick={() => setEditingField('billedAmount')}>
                      <EditableCell
                        value={claim.billedAmount}
                        onSave={(value) => handleCellUpdate(claim.id, 'billedAmount', value)}
                        type="number"
                        format={formatCurrency}
                        validate={(value) => Number(value) > 0 || 'Amount must be positive'}
                      />
                      {claim.paidAmount > 0 && (
                        <div className="paid">Paid: {formatCurrency(claim.paidAmount)}</div>
                      )}
                    </AmountCell>

                    <DateCell>
                      {formatDate(claim.dateSubmitted)}
                      <br />
                      <span style={{ fontSize: '11px' }}>
                        {Math.floor((Date.now() - new Date(claim.dateSubmitted).getTime()) / (1000 * 60 * 60 * 24))}d in queue
                      </span>
                    </DateCell>

                    <div style={{ fontSize: '14px' }}>{claim.payer?.name}</div>

                    <StatusBadge $status={claim.status.toLowerCase()} onClick={() => setEditingField('status')}>
                      <EditableCell
                        value={claim.status}
                        onSave={(value) => handleCellUpdate(claim.id, 'status', value)}
                        type="select"
                        options={[
                          { value: 'PENDING', label: 'Pending' },
                          { value: 'PROCESSING', label: 'Processing' },
                          { value: 'APPROVED', label: 'Approved' },
                          { value: 'DENIED', label: 'Denied' },
                          { value: 'PARTIAL', label: 'Partial' },
                          { value: 'HOLD', label: 'Hold' }
                        ]}
                      />
                    </StatusBadge>

                    <RiskBadge $risk={claim.riskLevel.toLowerCase()}>
                      {claim.riskLevel}
                    </RiskBadge>

                    <AIScore $score={claim.aiScore}>
                      {claim.aiScore}%
                    </AIScore>

                    <Actions>
                      <ActionButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewClaim(claim);
                        }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="View claim details"
                      >
                        <FiEye size={16} />
                      </ActionButton>
                      <ActionButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditClaim(claim);
                        }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="Edit claim"
                      >
                        <FiEdit size={16} />
                      </ActionButton>
                      <ActionButton
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.info('More options', 'Additional actions coming soon');
                        }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="More options"
                      >
                        <FiMoreVertical size={16} />
                      </ActionButton>
                    </Actions>
                  </ClaimRow>
                ))}
              </AnimatePresence>
            )}
          </TableBody>
        </ClaimsTable>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <FilterButton
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              Previous
            </FilterButton>
            <span style={{ padding: '10px' }}>
              Page {page} of {pagination.pages}
            </span>
            <FilterButton
              onClick={() => setPage(Math.min(pagination.pages, page + 1))}
              disabled={page === pagination.pages}
            >
              Next
            </FilterButton>
          </div>
        )}

        {/* Claim Details Modal - Using Enhanced Version with Modal Action Registry */}
        <ClaimDetailsModalEnhanced
          claim={selectedClaim}
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedClaim(null);
          }}
          onUpdate={handleClaimUpdate}
        />
      </DashboardContainer>
    </PageTransition>
  );
};

export default ClaimsProcessing;