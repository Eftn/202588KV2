import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText,
  Filter,
  Search,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  DollarSign,
  Calendar,
  User,
  Building,
  Tag,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Download,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  SortAsc,
  SortDesc,
  Layers
} from 'lucide-react';

// Styled components
const QueueContainer = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const QueueHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.backgroundLight};
`;

const HeaderTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const Title = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const QueueStats = styled.div`
  display: flex;
  gap: 24px;
`;

const Stat = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
`;

const FilterBar = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const SearchInput = styled.div`
  position: relative;
  flex: 1;
  max-width: 400px;
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textSecondary};
  pointer-events: none;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px 12px 8px 40px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
  
  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const FilterButton = styled.button<{ $active?: boolean }>`
  background: ${({ theme, $active }) => 
    $active ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $active }) => 
    $active ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $active }) => 
    $active ? theme.colors.primary : theme.colors.border};
  border-radius: 8px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $active }) => 
      $active ? theme.colors.primaryDark : theme.colors.backgroundLight};
  }
`;

const SortButton = styled(FilterButton)``;

const ActionButton = styled.button`
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
  }
`;

const QueueContent = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const ClaimTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  position: sticky;
  top: 0;
  background: ${({ theme }) => theme.colors.surface};
  z-index: 10;
`;

const TableRow = styled.tr<{ $clickable?: boolean }>`
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  cursor: ${({ $clickable }) => $clickable ? 'pointer' : 'default'};
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $clickable }) => 
      $clickable ? theme.colors.backgroundLight : 'transparent'};
  }
`;

const TableCell = styled.td`
  padding: 16px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
`;

const TableHeaderCell = styled.th`
  padding: 16px;
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: left;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
  white-space: nowrap;
  
  &.sortable {
    cursor: pointer;
    user-select: none;
    
    &:hover {
      color: ${({ theme }) => theme.colors.text};
    }
  }
`;

const ClaimId = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
`;

const StatusBadge = styled.div<{ $status: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  background: ${({ $status }) => {
    switch ($status) {
      case 'approved': return '#10b98120';
      case 'denied': return '#ef444420';
      case 'pending': return '#f59e0b20';
      case 'review': return '#3b82f620';
      default: return '#6b728020';
    }
  }};
  color: ${({ $status }) => {
    switch ($status) {
      case 'approved': return '#10b981';
      case 'denied': return '#ef4444';
      case 'pending': return '#f59e0b';
      case 'review': return '#3b82f6';
      default: return '#6b7280';
    }
  }};
`;

const PriorityIndicator = styled.div<{ $priority: 'high' | 'medium' | 'low' }>`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: ${({ $priority }) => 
    $priority === 'high' ? '#ef4444' :
    $priority === 'medium' ? '#f59e0b' :
    '#10b981'};
`;

const Amount = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const Provider = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ProviderIcon = styled.div`
  width: 32px;
  height: 32px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ProviderInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const ProviderName = styled.div`
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const ProviderType = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

const IconButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const EmptyIcon = styled.div`
  width: 64px;
  height: 64px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
`;

const Pagination = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.backgroundLight};
`;

const PageInfo = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const PageControls = styled.div`
  display: flex;
  gap: 8px;
`;

const PageButton = styled.button<{ $active?: boolean }>`
  background: ${({ theme, $active }) => 
    $active ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $active }) => 
    $active ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $active }) => 
    $active ? theme.colors.primary : theme.colors.border};
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: ${({ theme, $active }) => 
      $active ? theme.colors.primaryDark : theme.colors.backgroundLight};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// Claim interface
interface Claim {
  id: string;
  patientName: string;
  providerId: string;
  providerName: string;
  providerType: string;
  amount: number;
  status: 'pending' | 'review' | 'approved' | 'denied';
  priority: 'high' | 'medium' | 'low';
  submittedDate: Date;
  dueDate: Date;
  diagnosisCode: string;
  procedureCode: string;
  denialRisk: number;
}

// Mock data generator
const generateMockClaims = (count: number): Claim[] => {
  const providers = [
    { id: 'P001', name: 'St. Mary\'s Hospital', type: 'Hospital' },
    { id: 'P002', name: 'City Medical Center', type: 'Medical Center' },
    { id: 'P003', name: 'Dr. Smith\'s Clinic', type: 'Clinic' },
    { id: 'P004', name: 'Regional Health Network', type: 'Network' },
    { id: 'P005', name: 'Emergency Care Plus', type: 'Emergency' }
  ];

  const statuses: Claim['status'][] = ['pending', 'review', 'approved', 'denied'];
  const priorities: Claim['priority'][] = ['high', 'medium', 'low'];

  return Array.from({ length: count }, (_, i) => {
    const provider = providers[Math.floor(Math.random() * providers.length)];
    const submittedDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const dueDate = new Date(submittedDate.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000);

    return {
      id: `CLM-2024-${String(i + 1).padStart(4, '0')}`,
      patientName: `Patient ${i + 1}`,
      providerId: provider.id,
      providerName: provider.name,
      providerType: provider.type,
      amount: Math.floor(Math.random() * 50000) + 1000,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      submittedDate,
      dueDate,
      diagnosisCode: `D${Math.floor(Math.random() * 900) + 100}`,
      procedureCode: `P${Math.floor(Math.random() * 9000) + 1000}`,
      denialRisk: Math.random()
    };
  });
};

export const ClaimQueue: React.FC = () => {
  const [claims, setClaims] = useState<Claim[]>(generateMockClaims(100));
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<keyof Claim>('submittedDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedClaims, setSelectedClaims] = useState<Set<string>>(new Set());
  const itemsPerPage = 10;

  // Filter and sort claims
  const filteredClaims = useMemo(() => {
    let filtered = claims;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(claim =>
        claim.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.providerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(claim => claim.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(claim => claim.priority === priorityFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [claims, searchTerm, statusFilter, priorityFilter, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredClaims.length / itemsPerPage);
  const paginatedClaims = filteredClaims.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Stats
  const stats = useMemo(() => {
    return {
      total: filteredClaims.length,
      pending: filteredClaims.filter(c => c.status === 'pending').length,
      highPriority: filteredClaims.filter(c => c.priority === 'high').length,
      totalAmount: filteredClaims.reduce((sum, c) => sum + c.amount, 0)
    };
  }, [filteredClaims]);

  const handleSort = (field: keyof Claim) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectClaim = (claimId: string) => {
    const newSelected = new Set(selectedClaims);
    if (newSelected.has(claimId)) {
      newSelected.delete(claimId);
    } else {
      newSelected.add(claimId);
    }
    setSelectedClaims(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedClaims.size === paginatedClaims.length) {
      setSelectedClaims(new Set());
    } else {
      setSelectedClaims(new Set(paginatedClaims.map(c => c.id)));
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle size={14} />;
      case 'denied': return <XCircle size={14} />;
      case 'pending': return <Clock size={14} />;
      case 'review': return <Eye size={14} />;
      default: return null;
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle size={14} />;
      case 'medium': return <Tag size={14} />;
      case 'low': return <Layers size={14} />;
      default: return null;
    }
  };

  return (
    <QueueContainer>
      <QueueHeader>
        <HeaderTop>
          <Title>
            <FileText size={24} />
            Claim Queue
          </Title>
          <QueueStats>
            <Stat>
              <StatValue>{stats.total}</StatValue>
              <StatLabel>Total Claims</StatLabel>
            </Stat>
            <Stat>
              <StatValue>{stats.pending}</StatValue>
              <StatLabel>Pending</StatLabel>
            </Stat>
            <Stat>
              <StatValue>{stats.highPriority}</StatValue>
              <StatLabel>High Priority</StatLabel>
            </Stat>
            <Stat>
              <StatValue>${(stats.totalAmount / 1000000).toFixed(1)}M</StatValue>
              <StatLabel>Total Value</StatLabel>
            </Stat>
          </QueueStats>
        </HeaderTop>

        <FilterBar>
          <SearchInput>
            <SearchIcon size={18} />
            <Input
              type="text"
              placeholder="Search claims, patients, or providers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchInput>

          <FilterButton
            $active={statusFilter !== 'all'}
            onClick={() => setStatusFilter(statusFilter === 'all' ? 'pending' : 'all')}
          >
            <Filter size={16} />
            Status
            {statusFilter !== 'all' && `: ${statusFilter}`}
          </FilterButton>

          <FilterButton
            $active={priorityFilter !== 'all'}
            onClick={() => setPriorityFilter(priorityFilter === 'all' ? 'high' : 'all')}
          >
            <AlertTriangle size={16} />
            Priority
            {priorityFilter !== 'all' && `: ${priorityFilter}`}
          </FilterButton>

          <SortButton onClick={() => handleSort('submittedDate')}>
            {sortDirection === 'asc' ? <SortAsc size={16} /> : <SortDesc size={16} />}
            Sort
          </SortButton>

          <ActionButton>
            <Download size={16} />
            Export
          </ActionButton>
        </FilterBar>
      </QueueHeader>

      <QueueContent>
        {paginatedClaims.length === 0 ? (
          <EmptyState>
            <EmptyIcon>
              <FileText size={32} />
            </EmptyIcon>
            <h3>No claims found</h3>
            <p>Try adjusting your filters or search criteria</p>
          </EmptyState>
        ) : (
          <ClaimTable>
            <TableHeader>
              <TableRow>
                <TableHeaderCell style={{ width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={selectedClaims.size === paginatedClaims.length}
                    onChange={handleSelectAll}
                  />
                </TableHeaderCell>
                <TableHeaderCell className="sortable" onClick={() => handleSort('id')}>
                  Claim ID
                  {sortField === 'id' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </TableHeaderCell>
                <TableHeaderCell>Patient</TableHeaderCell>
                <TableHeaderCell>Provider</TableHeaderCell>
                <TableHeaderCell className="sortable" onClick={() => handleSort('amount')}>
                  Amount
                  {sortField === 'amount' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </TableHeaderCell>
                <TableHeaderCell className="sortable" onClick={() => handleSort('status')}>
                  Status
                  {sortField === 'status' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </TableHeaderCell>
                <TableHeaderCell className="sortable" onClick={() => handleSort('priority')}>
                  Priority
                  {sortField === 'priority' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </TableHeaderCell>
                <TableHeaderCell className="sortable" onClick={() => handleSort('submittedDate')}>
                  Submitted
                  {sortField === 'submittedDate' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <tbody>
              <AnimatePresence>
                {paginatedClaims.map((claim, index) => (
                  <motion.tr
                    key={claim.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedClaims.has(claim.id)}
                        onChange={() => handleSelectClaim(claim.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <ClaimId>{claim.id}</ClaimId>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div>{claim.patientName}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          {claim.diagnosisCode} | {claim.procedureCode}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Provider>
                        <ProviderIcon>
                          <Building size={16} />
                        </ProviderIcon>
                        <ProviderInfo>
                          <ProviderName>{claim.providerName}</ProviderName>
                          <ProviderType>{claim.providerType}</ProviderType>
                        </ProviderInfo>
                      </Provider>
                    </TableCell>
                    <TableCell>
                      <Amount>
                        <DollarSign size={14} />
                        {claim.amount.toLocaleString()}
                      </Amount>
                    </TableCell>
                    <TableCell>
                      <StatusBadge $status={claim.status}>
                        {getStatusIcon(claim.status)}
                        {claim.status}
                      </StatusBadge>
                    </TableCell>
                    <TableCell>
                      <PriorityIndicator $priority={claim.priority}>
                        {getPriorityIcon(claim.priority)}
                        {claim.priority}
                      </PriorityIndicator>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div>{claim.submittedDate.toLocaleDateString()}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          Due: {claim.dueDate.toLocaleDateString()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Actions>
                        <IconButton title="View details">
                          <Eye size={16} />
                        </IconButton>
                        <IconButton title="Edit claim">
                          <Edit size={16} />
                        </IconButton>
                        <IconButton title="More actions">
                          <MoreVertical size={16} />
                        </IconButton>
                      </Actions>
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </ClaimTable>
        )}
      </QueueContent>

      <Pagination>
        <PageInfo>
          Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
          {Math.min(currentPage * itemsPerPage, filteredClaims.length)} of{' '}
          {filteredClaims.length} claims
        </PageInfo>
        <PageControls>
          <PageButton
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            First
          </PageButton>
          <PageButton
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </PageButton>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const pageNum = currentPage - 2 + i;
            if (pageNum < 1 || pageNum > totalPages) return null;
            return (
              <PageButton
                key={pageNum}
                $active={pageNum === currentPage}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </PageButton>
            );
          }).filter(Boolean)}
          <PageButton
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </PageButton>
          <PageButton
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            Last
          </PageButton>
        </PageControls>
      </Pagination>
    </QueueContainer>
  );
};

// Standalone Claim Queue Page
export const ClaimQueuePage: React.FC = () => {
  return (
    <div style={{ height: '100vh', padding: '24px' }}>
      <ClaimQueue />
    </div>
  );
};