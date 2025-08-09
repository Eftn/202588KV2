import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiActivity,
  FiClock,
  FiUser,
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiTrendingUp,
  FiFilter,
  FiBell,
  FiSearch
} from 'react-icons/fi';
import { useRealtimeStore, useRealtimeUpdates } from '../state/realtimeStore';
import { useNotificationStore } from '../state/notificationStore';
import { format, formatDistanceToNow } from 'date-fns';
import { debounce } from '../services/realtime/performanceUtils';

// Types
interface ActivityItem {
  id: string;
  type: 'claim' | 'appeal' | 'agent' | 'system' | 'user';
  action: string;
  title: string;
  description: string;
  timestamp: Date;
  user?: {
    id: string;
    name: string;
    avatar?: string;
  };
  metadata?: {
    claimId?: string;
    amount?: number;
    status?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    tags?: string[];
  };
  icon?: React.ReactNode;
  color?: string;
}

interface FilterState {
  types: string[];
  search: string;
  dateRange: 'all' | 'today' | 'week' | 'month';
  priority?: string[];
}

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const Header = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #f8f9fa;
`;

const HeaderTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Badge = styled.span`
  background: #007bff;
  color: white;
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 12px;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FilterButton = styled.button<{ active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid ${props => props.active ? '#007bff' : '#e0e0e0'};
  background: ${props => props.active ? '#007bff' : 'white'};
  color: ${props => props.active ? 'white' : '#666'};
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.active ? '#0056b3' : '#f0f0f0'};
  }
`;

const SearchContainer = styled.div`
  position: relative;
  width: 100%;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 8px 12px 8px 36px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
  }
`;

const SearchIcon = styled(FiSearch)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
  font-size: 16px;
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ActivityCard = styled(motion.div)`
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 16px;
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }
`;

const ActivityIcon = styled.div<{ color?: string }>`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.color ? `${props.color}20` : '#f0f0f0'};
  color: ${props => props.color || '#666'};
  flex-shrink: 0;
`;

const ActivityContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const ActivityHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
`;

const ActivityTitle = styled.h4`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ActivityTime = styled.span`
  font-size: 12px;
  color: #999;
  white-space: nowrap;
`;

const ActivityDescription = styled.p`
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #666;
  line-height: 1.4;
`;

const ActivityMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

const MetaItem = styled.span`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
  
  svg {
    font-size: 14px;
  }
`;

const Tag = styled.span<{ color?: string }>`
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  background: ${props => props.color ? `${props.color}20` : '#f0f0f0'};
  color: ${props => props.color || '#666'};
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #999;
  
  svg {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.5;
  }
  
  p {
    margin: 0;
    font-size: 16px;
  }
`;

const LoadMoreButton = styled.button`
  width: 100%;
  padding: 12px;
  margin-top: 16px;
  border: 1px solid #e0e0e0;
  background: white;
  color: #666;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f0f0f0;
  }
`;

// Component
export const ActivityFeed: React.FC = () => {
  const [filters, setFilters] = useState<FilterState>({
    types: [],
    search: '',
    dateRange: 'all'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [displayCount, setDisplayCount] = useState(20);
  
  const searchInputRef = useRef<HTMLInputElement>(null);
  const updates = useRealtimeUpdates();
  const notifications = useNotificationStore(state => state.notifications);
  
  // Convert updates to activity items
  const activities: ActivityItem[] = React.useMemo(() => {
    const items: ActivityItem[] = [];
    
    // Add real-time updates
    updates.forEach(update => {
      let icon: React.ReactNode;
      let color: string;
      let title: string;
      let description: string;
      
      switch (update.type) {
        case 'claim':
          icon = <FiFileText />;
          color = '#0088FE';
          title = update.action === 'created' ? 'New Claim Created' : 'Claim Updated';
          description = update.data.patientName 
            ? `Claim for ${update.data.patientName} - $${update.data.amount?.toLocaleString() || 0}`
            : `Claim ${update.data.claimId || update.data.id} has been updated`;
          break;
          
        case 'appeal':
          icon = <FiAlertCircle />;
          color = '#FFBB28';
          title = 'Appeal Activity';
          description = `Appeal ${update.data.id} - ${update.action}`;
          break;
          
        case 'agent':
          icon = <FiUser />;
          color = '#00C49F';
          title = 'Agent Update';
          description = `Agent performance metrics updated`;
          break;
          
        default:
          icon = <FiActivity />;
          color = '#8884D8';
          title = 'System Activity';
          description = `${update.type} - ${update.action}`;
      }
      
      items.push({
        id: update.id,
        type: update.type as any,
        action: update.action,
        title,
        description,
        timestamp: update.timestamp,
        metadata: {
          priority: update.metadata?.priority,
          ...update.data
        },
        icon,
        color
      });
    });
    
    // Add notifications as activities
    notifications.forEach(notification => {
      items.push({
        id: notification.id,
        type: 'system',
        action: 'notification',
        title: notification.message,
        description: notification.description || '',
        timestamp: new Date(notification.timestamp),
        icon: <FiBell />,
        color: notification.type === 'error' ? '#dc3545' : 
               notification.type === 'warning' ? '#ffc107' : 
               notification.type === 'success' ? '#28a745' : '#17a2b8'
      });
    });
    
    // Sort by timestamp
    items.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    return items;
  }, [updates, notifications]);
  
  // Filter activities
  const filteredActivities = React.useMemo(() => {
    let filtered = [...activities];
    
    // Filter by types
    if (filters.types.length > 0) {
      filtered = filtered.filter(activity => filters.types.includes(activity.type));
    }
    
    // Filter by search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(activity => 
        activity.title.toLowerCase().includes(searchLower) ||
        activity.description.toLowerCase().includes(searchLower) ||
        activity.metadata?.claimId?.toLowerCase().includes(searchLower)
      );
    }
    
    // Filter by date range
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoff: Date;
      
      switch (filters.dateRange) {
        case 'today':
          cutoff = new Date(now.setHours(0, 0, 0, 0));
          break;
        case 'week':
          cutoff = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'month':
          cutoff = new Date(now.setMonth(now.getMonth() - 1));
          break;
        default:
          cutoff = new Date(0);
      }
      
      filtered = filtered.filter(activity => activity.timestamp > cutoff);
    }
    
    return filtered;
  }, [activities, filters]);
  
  // Debounced search
  const handleSearch = React.useMemo(
    () => debounce((value: string) => {
      setFilters(prev => ({ ...prev, search: value }));
    }, 300),
    []
  );
  
  // Get activity type icon
  const getActivityIcon = (activity: ActivityItem) => {
    return activity.icon || <FiActivity />;
  };
  
  // Format timestamp
  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return formatDistanceToNow(date, { addSuffix: true });
    } else if (diffInHours < 24) {
      return format(date, 'h:mm a');
    } else {
      return format(date, 'MMM d, h:mm a');
    }
  };
  
  // Get priority color
  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'critical': return '#dc3545';
      case 'high': return '#ffc107';
      case 'medium': return '#17a2b8';
      case 'low': return '#6c757d';
      default: return undefined;
    }
  };
  
  return (
    <Container>
      <Header>
        <HeaderTop>
          <Title>
            <FiActivity />
            Activity Feed
            <Badge>{filteredActivities.length}</Badge>
          </Title>
          
          <Controls>
            <FilterButton
              active={showFilters}
              onClick={() => setShowFilters(!showFilters)}
            >
              <FiFilter />
              Filters
            </FilterButton>
          </Controls>
        </HeaderTop>
        
        <SearchContainer>
          <SearchIcon />
          <SearchInput
            ref={searchInputRef}
            type="text"
            placeholder="Search activities..."
            onChange={(e) => handleSearch(e.target.value)}
          />
        </SearchContainer>
      </Header>
      
      <Content>
        {filteredActivities.length === 0 ? (
          <EmptyState>
            <FiActivity />
            <p>No activities found</p>
          </EmptyState>
        ) : (
          <ActivityList>
            <AnimatePresence>
              {filteredActivities.slice(0, displayCount).map((activity) => (
                <ActivityCard
                  key={activity.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  whileHover={{ scale: 1.01 }}
                >
                  <ActivityIcon color={activity.color}>
                    {getActivityIcon(activity)}
                  </ActivityIcon>
                  
                  <ActivityContent>
                    <ActivityHeader>
                      <ActivityTitle>{activity.title}</ActivityTitle>
                      <ActivityTime>{formatTimestamp(activity.timestamp)}</ActivityTime>
                    </ActivityHeader>
                    
                    <ActivityDescription>{activity.description}</ActivityDescription>
                    
                    <ActivityMeta>
                      {activity.user && (
                        <MetaItem>
                          <FiUser />
                          {activity.user.name}
                        </MetaItem>
                      )}
                      
                      {activity.metadata?.claimId && (
                        <MetaItem>
                          <FiFileText />
                          {activity.metadata.claimId}
                        </MetaItem>
                      )}
                      
                      {activity.metadata?.status && (
                        <Tag color={
                          activity.metadata.status === 'approved' ? '#28a745' :
                          activity.metadata.status === 'denied' ? '#dc3545' :
                          undefined
                        }>
                          {activity.metadata.status}
                        </Tag>
                      )}
                      
                      {activity.metadata?.priority && (
                        <Tag color={getPriorityColor(activity.metadata.priority)}>
                          {activity.metadata.priority}
                        </Tag>
                      )}
                    </ActivityMeta>
                  </ActivityContent>
                </ActivityCard>
              ))}
            </AnimatePresence>
            
            {displayCount < filteredActivities.length && (
              <LoadMoreButton onClick={() => setDisplayCount(prev => prev + 20)}>
                Load More ({filteredActivities.length - displayCount} remaining)
              </LoadMoreButton>
            )}
          </ActivityList>
        )}
      </Content>
    </Container>
  );
};

export default ActivityFeed;