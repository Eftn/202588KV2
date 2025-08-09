import React from 'react';
import styled, { keyframes } from 'styled-components';

const shimmer = keyframes`
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;

const SkeletonBase = styled.div`
  background: linear-gradient(
    90deg,
    ${props => props.theme.colors.border} 0%,
    ${props => props.theme.colors.background} 50%,
    ${props => props.theme.colors.border} 100%
  );
  background-size: 1000px 100%;
  animation: ${shimmer} 2s infinite;
  border-radius: 4px;
`;

const SkeletonText = styled(SkeletonBase)<{ width?: string; height?: string }>`
  width: ${props => props.width || '100%'};
  height: ${props => props.height || '1rem'};
  margin-bottom: 0.5rem;
`;

const SkeletonCard = styled(SkeletonBase)`
  width: 100%;
  height: 120px;
  border-radius: 12px;
  margin-bottom: 1rem;
`;

const SkeletonCircle = styled(SkeletonBase)<{ size?: string }>`
  width: ${props => props.size || '40px'};
  height: ${props => props.size || '40px'};
  border-radius: 50%;
`;

const SkeletonChart = styled(SkeletonBase)`
  width: 100%;
  height: 300px;
  border-radius: 8px;
`;

const SkeletonTable = styled.div`
  width: 100%;
`;

const SkeletonRow = styled.div`
  display: flex;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const SkeletonCell = styled(SkeletonBase)<{ width?: string }>`
  width: ${props => props.width || 'auto'};
  height: 1rem;
  flex: ${props => props.width ? 'none' : '1'};
`;

// Composite skeleton components
const CardSkeletonContainer = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 1rem;
`;

const MetricCardSkeleton: React.FC = () => (
  <CardSkeletonContainer>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ flex: 1 }}>
        <SkeletonText width="60%" height="2rem" />
        <SkeletonText width="40%" height="0.875rem" />
      </div>
      <SkeletonCircle size="48px" />
    </div>
  </CardSkeletonContainer>
);

const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <SkeletonTable>
    {/* Header */}
    <SkeletonRow style={{ background: 'rgba(0,0,0,0.02)' }}>
      <SkeletonCell width="40px" />
      <SkeletonCell />
      <SkeletonCell />
      <SkeletonCell width="100px" />
      <SkeletonCell width="80px" />
    </SkeletonRow>
    {/* Rows */}
    {Array.from({ length: rows }).map((_, index) => (
      <SkeletonRow key={index}>
        <SkeletonCell width="40px" />
        <SkeletonCell />
        <SkeletonCell />
        <SkeletonCell width="100px" />
        <SkeletonCell width="80px" />
      </SkeletonRow>
    ))}
  </SkeletonTable>
);

const ChartSkeleton: React.FC = () => (
  <CardSkeletonContainer>
    <SkeletonText width="30%" height="1.25rem" style={{ marginBottom: '1rem' }} />
    <SkeletonChart />
  </CardSkeletonContainer>
);

const ListItemSkeleton: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', padding: '1rem 0', gap: '1rem' }}>
    <SkeletonCircle />
    <div style={{ flex: 1 }}>
      <SkeletonText width="70%" />
      <SkeletonText width="40%" height="0.75rem" />
    </div>
    <SkeletonText width="80px" height="2rem" />
  </div>
);

const DashboardSkeleton: React.FC = () => (
  <div>
    {/* Header */}
    <div style={{ marginBottom: '2rem' }}>
      <SkeletonText width="200px" height="2rem" />
      <SkeletonText width="400px" height="1rem" />
    </div>

    {/* Metric Cards */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
      <MetricCardSkeleton />
      <MetricCardSkeleton />
      <MetricCardSkeleton />
      <MetricCardSkeleton />
    </div>

    {/* Charts */}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
      <ChartSkeleton />
      <ChartSkeleton />
    </div>

    {/* Table */}
    <CardSkeletonContainer>
      <SkeletonText width="150px" height="1.25rem" style={{ marginBottom: '1rem' }} />
      <TableSkeleton />
    </CardSkeletonContainer>
  </div>
);

// Export individual components and composites
export {
  SkeletonText,
  SkeletonCard,
  SkeletonCircle,
  SkeletonChart,
  SkeletonTable,
  SkeletonRow,
  SkeletonCell,
  MetricCardSkeleton,
  TableSkeleton,
  ChartSkeleton,
  ListItemSkeleton,
  DashboardSkeleton
};

// Default export for convenience
export default {
  Text: SkeletonText,
  Card: SkeletonCard,
  Circle: SkeletonCircle,
  Chart: SkeletonChart,
  Table: TableSkeleton,
  MetricCard: MetricCardSkeleton,
  ListItem: ListItemSkeleton,
  Dashboard: DashboardSkeleton
};