import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  FileText,
  Users,
  BarChart3,
  Settings,
  Clock,
  TrendingUp,
  Filter,
  ChevronRight,
  Command
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { debounce } from 'lodash';

// Types
interface SearchResult {
  id: string;
  type: 'claim' | 'patient' | 'provider' | 'report' | 'setting' | 'action';
  title: string;
  subtitle?: string;
  path?: string;
  action?: () => void;
  metadata?: Record<string, any>;
  score: number;
}

interface SearchFilter {
  type: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
}

// Styled components
const SearchContainer = styled.div`
  position: relative;
  width: 100%;
  max-width: 600px;
`;

const SearchInputWrapper = styled.div<{ $focused: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  background: ${({ theme }) => theme.colors.surface};
  border: 2px solid ${({ theme, $focused }) => 
    $focused ? theme.colors.primary : theme.colors.border};
  border-radius: 12px;
  transition: all 0.2s ease;
  box-shadow: ${({ $focused }) => 
    $focused ? '0 4px 12px rgba(0, 0, 0, 0.1)' : 'none'};
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 12px 16px 12px 48px;
  border: none;
  background: transparent;
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
  
  &:focus {
    outline: none;
  }
  
  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const ShortcutHint = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  margin-right: 8px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 6px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ClearButton = styled.button`
  background: none;
  border: none;
  padding: 8px;
  margin-right: 8px;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const SearchDropdown = styled(motion.div)`
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  max-height: 400px;
  overflow: hidden;
  z-index: 1000;
`;

const FilterBar = styled.div`
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  overflow-x: auto;
  
  &::-webkit-scrollbar {
    height: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.border};
    border-radius: 2px;
  }
`;

const FilterChip = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
  
  ${({ theme, $active }) => $active ? `
    background: ${theme.colors.primary};
    color: white;
    border: 1px solid ${theme.colors.primary};
  ` : `
    background: ${theme.colors.backgroundLight};
    color: ${theme.colors.text};
    border: 1px solid ${theme.colors.border};
    
    &:hover {
      border-color: ${theme.colors.primary};
    }
  `}
`;

const ResultsContainer = styled.div`
  max-height: 320px;
  overflow-y: auto;
`;

const ResultGroup = styled.div`
  padding: 8px 0;
`;

const ResultGroupHeader = styled.div`
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
`;

const ResultItem = styled(motion.div)<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${({ theme, $selected }) => $selected ? `
    background: ${theme.colors.primary}10;
  ` : `
    &:hover {
      background: ${theme.colors.backgroundLight};
    }
  `}
`;

const ResultIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.backgroundLight};
  color: ${({ theme }) => theme.colors.primary};
`;

const ResultContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const ResultTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ResultSubtitle = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ResultMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const EmptyState = styled.div`
  padding: 40px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const RecentSearches = styled.div`
  padding: 16px;
`;

const RecentItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

// Mock search function
const performSearch = async (query: string, filters: SearchFilter[]): Promise<SearchResult[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const results: SearchResult[] = [];
  const activeFilters = filters.filter(f => f.active).map(f => f.type);
  
  // Mock data
  const mockData = {
    claim: [
      { id: 'c1', title: 'Claim #12345', subtitle: 'John Doe - $1,234.56', path: '/claims/12345' },
      { id: 'c2', title: 'Claim #12346', subtitle: 'Jane Smith - $2,345.67', path: '/claims/12346' },
      { id: 'c3', title: 'Claim #12347', subtitle: 'Bob Johnson - $3,456.78', path: '/claims/12347' }
    ],
    patient: [
      { id: 'p1', title: 'John Doe', subtitle: 'Patient ID: P001234', path: '/patients/P001234' },
      { id: 'p2', title: 'Jane Smith', subtitle: 'Patient ID: P001235', path: '/patients/P001235' }
    ],
    provider: [
      { id: 'pr1', title: 'Dr. Sarah Johnson', subtitle: 'NPI: 1234567890', path: '/providers/1234567890' },
      { id: 'pr2', title: 'Dr. Michael Brown', subtitle: 'NPI: 0987654321', path: '/providers/0987654321' }
    ],
    report: [
      { id: 'r1', title: 'Monthly Analytics Report', subtitle: 'Generated: 2024-02-15', path: '/reports/monthly' },
      { id: 'r2', title: 'Denial Trends Analysis', subtitle: 'Last updated: 2 hours ago', path: '/reports/denials' }
    ],
    action: [
      { id: 'a1', title: 'Create New Claim', subtitle: 'Start a new claim submission', action: () => console.log('New claim') },
      { id: 'a2', title: 'Generate Report', subtitle: 'Create custom analytics report', action: () => console.log('Generate report') }
    ]
  };
  
  // Filter and score results
  Object.entries(mockData).forEach(([type, items]) => {
    if (activeFilters.length === 0 || activeFilters.includes(type)) {
      items.forEach(item => {
        const score = item.title.toLowerCase().includes(query.toLowerCase()) ? 1 : 0.5;
        if (score > 0.3) {
          results.push({
            ...item,
            type: type as SearchResult['type'],
            score
          });
        }
      });
    }
  });
  
  // Sort by score
  return results.sort((a, b) => b.score - a.score);
};

export const GlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [filters, setFilters] = useState<SearchFilter[]>([
    { type: 'claim', label: 'Claims', icon: <FileText size={14} />, active: false },
    { type: 'patient', label: 'Patients', icon: <Users size={14} />, active: false },
    { type: 'provider', label: 'Providers', icon: <Users size={14} />, active: false },
    { type: 'report', label: 'Reports', icon: <BarChart3 size={14} />, active: false },
    { type: 'action', label: 'Actions', icon: <Settings size={14} />, active: false }
  ]);
  
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);
  
  // Debounced search
  const debouncedSearch = useCallback(
    debounce(async (searchQuery: string, searchFilters: SearchFilter[]) => {
      if (searchQuery.trim()) {
        setLoading(true);
        const searchResults = await performSearch(searchQuery, searchFilters);
        setResults(searchResults);
        setLoading(false);
        setSelectedIndex(0);
      } else {
        setResults([]);
      }
    }, 300),
    []
  );
  
  useEffect(() => {
    debouncedSearch(query, filters);
  }, [query, filters, debouncedSearch]);
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      
      if (!focused) return;
      
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (results[selectedIndex]) {
            handleResultClick(results[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          setFocused(false);
          inputRef.current?.blur();
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focused, results, selectedIndex]);
  
  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleResultClick = (result: SearchResult) => {
    // Save to recent searches
    const newRecent = [result.title, ...recentSearches.filter(s => s !== result.title)].slice(0, 5);
    setRecentSearches(newRecent);
    localStorage.setItem('recentSearches', JSON.stringify(newRecent));
    
    // Navigate or execute action
    if (result.path) {
      navigate(result.path);
    } else if (result.action) {
      result.action();
    }
    
    // Reset search
    setQuery('');
    setFocused(false);
    inputRef.current?.blur();
  };
  
  const toggleFilter = (type: string) => {
    setFilters(prev => prev.map(filter => 
      filter.type === type ? { ...filter, active: !filter.active } : filter
    ));
  };
  
  const clearSearch = () => {
    setQuery('');
    setResults([]);
    inputRef.current?.focus();
  };
  
  // Group results by type
  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.type]) {
      acc[result.type] = [];
    }
    acc[result.type].push(result);
    return acc;
  }, {} as Record<string, SearchResult[]>);
  
  const getTypeIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'claim': return <FileText size={20} />;
      case 'patient': return <Users size={20} />;
      case 'provider': return <Users size={20} />;
      case 'report': return <BarChart3 size={20} />;
      case 'action': return <Settings size={20} />;
      default: return <Search size={20} />;
    }
  };
  
  const getTypeLabel = (type: SearchResult['type']) => {
    switch (type) {
      case 'claim': return 'Claims';
      case 'patient': return 'Patients';
      case 'provider': return 'Providers';
      case 'report': return 'Reports';
      case 'action': return 'Quick Actions';
      default: return 'Results';
    }
  };
  
  return (
    <SearchContainer ref={dropdownRef}>
      <SearchInputWrapper $focused={focused}>
        <SearchIcon size={20} />
        <SearchInput
          ref={inputRef}
          type="text"
          placeholder="Search claims, patients, providers..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
        />
        {!query && !focused && (
          <ShortcutHint>
            <Command size={12} />
            <span>K</span>
          </ShortcutHint>
        )}
        {query && (
          <ClearButton onClick={clearSearch}>
            <X size={16} />
          </ClearButton>
        )}
      </SearchInputWrapper>
      
      <AnimatePresence>
        {focused && (
          <SearchDropdown
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <FilterBar>
              {filters.map(filter => (
                <FilterChip
                  key={filter.type}
                  $active={filter.active}
                  onClick={() => toggleFilter(filter.type)}
                >
                  {filter.icon}
                  {filter.label}
                </FilterChip>
              ))}
            </FilterBar>
            
            <ResultsContainer>
              {loading ? (
                <EmptyState>Searching...</EmptyState>
              ) : query && results.length === 0 ? (
                <EmptyState>No results found for "{query}"</EmptyState>
              ) : query ? (
                Object.entries(groupedResults).map(([type, typeResults]) => (
                  <ResultGroup key={type}>
                    <ResultGroupHeader>{getTypeLabel(type as SearchResult['type'])}</ResultGroupHeader>
                    {typeResults.map((result, index) => {
                      const globalIndex = results.indexOf(result);
                      return (
                        <ResultItem
                          key={result.id}
                          $selected={globalIndex === selectedIndex}
                          onClick={() => handleResultClick(result)}
                          onMouseEnter={() => setSelectedIndex(globalIndex)}
                        >
                          <ResultIcon>{getTypeIcon(result.type)}</ResultIcon>
                          <ResultContent>
                            <ResultTitle>{result.title}</ResultTitle>
                            {result.subtitle && <ResultSubtitle>{result.subtitle}</ResultSubtitle>}
                          </ResultContent>
                          <ChevronRight size={16} />
                        </ResultItem>
                      );
                    })}
                  </ResultGroup>
                ))
              ) : recentSearches.length > 0 ? (
                <RecentSearches>
                  <ResultGroupHeader>Recent Searches</ResultGroupHeader>
                  {recentSearches.map((search, index) => (
                    <RecentItem
                      key={index}
                      onClick={() => {
                        setQuery(search);
                        inputRef.current?.focus();
                      }}
                    >
                      <Clock size={14} />
                      {search}
                    </RecentItem>
                  ))}
                </RecentSearches>
              ) : (
                <EmptyState>Start typing to search...</EmptyState>
              )}
            </ResultsContainer>
          </SearchDropdown>
        )}
      </AnimatePresence>
    </SearchContainer>
  );
};

// Advanced filter component
export const AdvancedFilter: React.FC<{
  onApply: (filters: any) => void;
  onReset: () => void;
}> = ({ onApply, onReset }) => {
  const [filters, setFilters] = useState({
    dateRange: { start: '', end: '' },
    status: [],
    amount: { min: '', max: '' },
    provider: '',
    payer: ''
  });
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
      }}
    >
      <h3 style={{ marginBottom: '20px' }}>Advanced Filters</h3>
      {/* Filter implementation would go here */}
      <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
        <button onClick={() => onApply(filters)}>Apply Filters</button>
        <button onClick={onReset}>Reset</button>
      </div>
    </motion.div>
  );
};