import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled, { keyframes } from 'styled-components';
const shimmer = keyframes `
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;
const SkeletonBase = styled.div `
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
const SkeletonText = styled(SkeletonBase) `
  width: ${props => props.width || '100%'};
  height: ${props => props.height || '1rem'};
  margin-bottom: 0.5rem;
`;
const SkeletonCard = styled(SkeletonBase) `
  width: 100%;
  height: 120px;
  border-radius: 12px;
  margin-bottom: 1rem;
`;
const SkeletonCircle = styled(SkeletonBase) `
  width: ${props => props.size || '40px'};
  height: ${props => props.size || '40px'};
  border-radius: 50%;
`;
const SkeletonChart = styled(SkeletonBase) `
  width: 100%;
  height: 300px;
  border-radius: 8px;
`;
const SkeletonTable = styled.div `
  width: 100%;
`;
const SkeletonRow = styled.div `
  display: flex;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;
const SkeletonCell = styled(SkeletonBase) `
  width: ${props => props.width || 'auto'};
  height: 1rem;
  flex: ${props => props.width ? 'none' : '1'};
`;
// Composite skeleton components
const CardSkeletonContainer = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 1rem;
`;
const MetricCardSkeleton = () => (_jsx(CardSkeletonContainer, { children: _jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, children: [_jsxs("div", { style: { flex: 1 }, children: [_jsx(SkeletonText, { width: "60%", height: "2rem" }), _jsx(SkeletonText, { width: "40%", height: "0.875rem" })] }), _jsx(SkeletonCircle, { size: "48px" })] }) }));
const TableSkeleton = ({ rows = 5 }) => (_jsxs(SkeletonTable, { children: [_jsxs(SkeletonRow, { style: { background: 'rgba(0,0,0,0.02)' }, children: [_jsx(SkeletonCell, { width: "40px" }), _jsx(SkeletonCell, {}), _jsx(SkeletonCell, {}), _jsx(SkeletonCell, { width: "100px" }), _jsx(SkeletonCell, { width: "80px" })] }), Array.from({ length: rows }).map((_, index) => (_jsxs(SkeletonRow, { children: [_jsx(SkeletonCell, { width: "40px" }), _jsx(SkeletonCell, {}), _jsx(SkeletonCell, {}), _jsx(SkeletonCell, { width: "100px" }), _jsx(SkeletonCell, { width: "80px" })] }, index)))] }));
const ChartSkeleton = () => (_jsxs(CardSkeletonContainer, { children: [_jsx(SkeletonText, { width: "30%", height: "1.25rem", style: { marginBottom: '1rem' } }), _jsx(SkeletonChart, {})] }));
const ListItemSkeleton = () => (_jsxs("div", { style: { display: 'flex', alignItems: 'center', padding: '1rem 0', gap: '1rem' }, children: [_jsx(SkeletonCircle, {}), _jsxs("div", { style: { flex: 1 }, children: [_jsx(SkeletonText, { width: "70%" }), _jsx(SkeletonText, { width: "40%", height: "0.75rem" })] }), _jsx(SkeletonText, { width: "80px", height: "2rem" })] }));
const DashboardSkeleton = () => (_jsxs("div", { children: [_jsxs("div", { style: { marginBottom: '2rem' }, children: [_jsx(SkeletonText, { width: "200px", height: "2rem" }), _jsx(SkeletonText, { width: "400px", height: "1rem" })] }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }, children: [_jsx(MetricCardSkeleton, {}), _jsx(MetricCardSkeleton, {}), _jsx(MetricCardSkeleton, {}), _jsx(MetricCardSkeleton, {})] }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }, children: [_jsx(ChartSkeleton, {}), _jsx(ChartSkeleton, {})] }), _jsxs(CardSkeletonContainer, { children: [_jsx(SkeletonText, { width: "150px", height: "1.25rem", style: { marginBottom: '1rem' } }), _jsx(TableSkeleton, {})] })] }));
// Export individual components and composites
export { SkeletonText, SkeletonCard, SkeletonCircle, SkeletonChart, SkeletonTable, SkeletonRow, SkeletonCell, MetricCardSkeleton, TableSkeleton, ChartSkeleton, ListItemSkeleton, DashboardSkeleton };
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
