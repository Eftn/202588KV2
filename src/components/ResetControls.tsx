import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RotateCcw,
  RefreshCw,
  Trash2,
  AlertCircle,
  Check,
  X
} from 'lucide-react';

// Types
export interface ResetOptions {
  filters?: boolean;
  search?: boolean;
  sorting?: boolean;
  pagination?: boolean;
  selections?: boolean;
  formData?: boolean;
  cache?: boolean;
  all?: boolean;
}

export interface ResetableComponent {
  id: string;
  name: string;
  reset: () => void;
  hasChanges: () => boolean;
}

// Styled Components
const ResetButtonStyled = styled(motion.button)<{ $variant?: 'primary' | 'secondary' | 'danger' }>`
  background: ${({ theme, $variant }) => {
    switch ($variant) {
      case 'danger': return theme.colors.error;
      case 'secondary': return theme.colors.backgroundLight;
      default: return theme.colors.primary;
    }
  }};
  color: ${({ theme, $variant }) => 
    $variant === 'secondary' ? theme.colors.text : 'white'};
  border: 1px solid ${({ theme, $variant }) => {
    switch ($variant) {
      case 'danger': return theme.colors.error;
      case 'secondary': return theme.colors.border;
      default: return theme.colors.primary;
    }
  }};
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const ResetDropdown = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  z-index: 1000;
`;

const ResetOption = styled.button`
  width: 100%;
  padding: 12px 16px;
  background: none;
  border: none;
  text-align: left;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: background 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
  
  &:first-child {
    border-radius: 8px 8px 0 0;
  }
  
  &:last-child {
    border-radius: 0 0 8px 8px;
  }
`;

const ResetIcon = styled.div<{ $active?: boolean }>`
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 2px solid ${({ theme, $active }) => 
    $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) => 
    $active ? theme.colors.primary : 'transparent'};
  display: flex;
  align-items: center;
  justify-content: center;
  
  svg {
    width: 10px;
    height: 10px;
    color: white;
    opacity: ${({ $active }) => $active ? 1 : 0};
  }
`;

const ConfirmDialog = styled(motion.div)`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  max-width: 400px;
  width: 90%;
  z-index: 1001;
`;

const DialogOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
`;

const DialogHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const DialogIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.error}20;
  color: ${({ theme }) => theme.colors.error};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const DialogTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const DialogMessage = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 24px;
  line-height: 1.5;
`;

const DialogActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const Badge = styled.span`
  background: ${({ theme }) => theme.colors.primary}20;
  color: ${({ theme }) => theme.colors.primary};
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
`;

// Reset Manager
class ResetManager {
  private components: Map<string, ResetableComponent> = new Map();
  private listeners: Set<() => void> = new Set();
  
  register(component: ResetableComponent): () => void {
    this.components.set(component.id, component);
    this.notifyListeners();
    
    return () => {
      this.components.delete(component.id);
      this.notifyListeners();
    };
  }
  
  reset(options: ResetOptions = {}): void {
    if (options.all) {
      this.components.forEach(component => component.reset());
    } else {
      this.components.forEach(component => {
        const shouldReset = this.shouldResetComponent(component, options);
        if (shouldReset) {
          component.reset();
        }
      });
    }
    
    this.notifyListeners();
  }
  
  hasChanges(): boolean {
    return Array.from(this.components.values()).some(c => c.hasChanges());
  }
  
  getChangedComponents(): ResetableComponent[] {
    return Array.from(this.components.values()).filter(c => c.hasChanges());
  }
  
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  
  private shouldResetComponent(component: ResetableComponent, options: ResetOptions): boolean {
    const name = component.name.toLowerCase();
    
    if (options.filters && name.includes('filter')) return true;
    if (options.search && name.includes('search')) return true;
    if (options.sorting && name.includes('sort')) return true;
    if (options.pagination && name.includes('page')) return true;
    if (options.selections && name.includes('select')) return true;
    if (options.formData && name.includes('form')) return true;
    if (options.cache && name.includes('cache')) return true;
    
    return false;
  }
  
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }
}

// Singleton instance
const resetManager = new ResetManager();

// Reset Button Component
export const ResetButton: React.FC<{
  options?: ResetOptions;
  variant?: 'primary' | 'secondary' | 'danger';
  showDropdown?: boolean;
  confirmReset?: boolean;
  onReset?: () => void;
}> = ({ 
  options = { all: true }, 
  variant = 'secondary',
  showDropdown = false,
  confirmReset = true,
  onReset
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<ResetOptions>(options);
  const [hasChanges, setHasChanges] = useState(false);
  
  React.useEffect(() => {
    const unsubscribe = resetManager.subscribe(() => {
      setHasChanges(resetManager.hasChanges());
    });
    
    setHasChanges(resetManager.hasChanges());
    
    return unsubscribe;
  }, []);
  
  const handleReset = () => {
    if (confirmReset && hasChanges) {
      setConfirmOpen(true);
    } else {
      performReset();
    }
  };
  
  const performReset = () => {
    resetManager.reset(selectedOptions);
    onReset?.();
    setConfirmOpen(false);
    setDropdownOpen(false);
  };
  
  const toggleOption = (key: keyof ResetOptions) => {
    setSelectedOptions(prev => ({
      ...prev,
      [key]: !prev[key],
      all: false
    }));
  };
  
  const resetOptions = [
    { key: 'filters', label: 'Filters', icon: <RotateCcw size={16} /> },
    { key: 'search', label: 'Search', icon: <RotateCcw size={16} /> },
    { key: 'sorting', label: 'Sorting', icon: <RotateCcw size={16} /> },
    { key: 'pagination', label: 'Pagination', icon: <RotateCcw size={16} /> },
    { key: 'selections', label: 'Selections', icon: <RotateCcw size={16} /> },
    { key: 'formData', label: 'Form Data', icon: <RotateCcw size={16} /> },
    { key: 'cache', label: 'Cache', icon: <Trash2 size={16} /> },
    { key: 'all', label: 'Reset All', icon: <RefreshCw size={16} /> }
  ];
  
  const changedComponents = resetManager.getChangedComponents();
  
  return (
    <>
      <div style={{ position: 'relative' }}>
        <ResetButtonStyled
          $variant={variant}
          onClick={showDropdown ? () => setDropdownOpen(!dropdownOpen) : handleReset}
          disabled={!hasChanges}
          whileHover={{ scale: hasChanges ? 1.02 : 1 }}
          whileTap={{ scale: hasChanges ? 0.98 : 1 }}
        >
          <RotateCcw size={16} />
          Reset
          {hasChanges && changedComponents.length > 0 && (
            <Badge>{changedComponents.length}</Badge>
          )}
        </ResetButtonStyled>
        
        <AnimatePresence>
          {showDropdown && dropdownOpen && (
            <ResetDropdown
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {resetOptions.map(option => (
                <ResetOption
                  key={option.key}
                  onClick={() => {
                    if (option.key === 'all') {
                      setSelectedOptions({ all: true });
                      handleReset();
                    } else {
                      toggleOption(option.key as keyof ResetOptions);
                    }
                  }}
                >
                  {option.icon}
                  {option.label}
                  {option.key !== 'all' && (
                    <ResetIcon 
                      $active={selectedOptions[option.key as keyof ResetOptions]}
                      style={{ marginLeft: 'auto' }}
                    >
                      <Check />
                    </ResetIcon>
                  )}
                </ResetOption>
              ))}
            </ResetDropdown>
          )}
        </AnimatePresence>
      </div>
      
      <AnimatePresence>
        {confirmOpen && (
          <>
            <DialogOverlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmOpen(false)}
            />
            <ConfirmDialog
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              <DialogHeader>
                <DialogIcon>
                  <AlertCircle size={24} />
                </DialogIcon>
                <div>
                  <DialogTitle>Reset Changes?</DialogTitle>
                </div>
              </DialogHeader>
              
              <DialogMessage>
                This will reset {changedComponents.length} component{changedComponents.length !== 1 ? 's' : ''}:
                <ul style={{ margin: '12px 0 0', paddingLeft: '20px' }}>
                  {changedComponents.slice(0, 5).map(c => (
                    <li key={c.id} style={{ marginBottom: '4px' }}>{c.name}</li>
                  ))}
                  {changedComponents.length > 5 && (
                    <li>and {changedComponents.length - 5} more...</li>
                  )}
                </ul>
              </DialogMessage>
              
              <DialogActions>
                <ResetButtonStyled
                  $variant="secondary"
                  onClick={() => setConfirmOpen(false)}
                >
                  <X size={16} />
                  Cancel
                </ResetButtonStyled>
                <ResetButtonStyled
                  $variant="danger"
                  onClick={performReset}
                >
                  <RotateCcw size={16} />
                  Reset
                </ResetButtonStyled>
              </DialogActions>
            </ConfirmDialog>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

// Hook for registering resetable components
export const useResetable = (
  id: string,
  name: string,
  reset: () => void,
  hasChanges: () => boolean
) => {
  React.useEffect(() => {
    return resetManager.register({ id, name, reset, hasChanges });
  }, [id, name, reset, hasChanges]);
};

// Quick Reset Bar Component
const QuickResetBar = styled(motion.div)`
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 12px 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  z-index: 100;
`;

const QuickResetText = styled.span`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const QuickResetNotification: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [changedCount, setChangedCount] = useState(0);
  
  React.useEffect(() => {
    const unsubscribe = resetManager.subscribe(() => {
      const count = resetManager.getChangedComponents().length;
      setChangedCount(count);
      setVisible(count > 0);
    });
    
    return unsubscribe;
  }, []);
  
  if (!visible) return null;
  
  return (
    <QuickResetBar
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
    >
      <QuickResetText>
        {changedCount} unsaved change{changedCount !== 1 ? 's' : ''}
      </QuickResetText>
      <ResetButton
        variant="primary"
        confirmReset={false}
        onReset={() => setVisible(false)}
      />
    </QuickResetBar>
  );
};

// Export reset manager for external use
export { resetManager };