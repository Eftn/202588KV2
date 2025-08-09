import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Plus,
  Save,
  Play,
  AlertCircle,
  CheckCircle,
  Code,
  FileText,
  Zap,
  Filter,
  Search,
  Trash2,
  Edit,
  Terminal,
  Clock,
  ToggleLeft,
  ToggleRight,
  X
} from 'lucide-react';

// Types
interface RuleCondition {
  id: string;
  field: string;
  operator: string;
  value: any;
}

interface RuleAction {
  id: string;
  type: string;
  parameters: Record<string, any>;
}

interface Rule {
  id: string;
  name: string;
  description: string;
  category: string;
  priority: number;
  enabled: boolean;
  conditions: RuleCondition[];
  actions: RuleAction[];
  executionCount: number;
  avgExecutionTime: number;
}

// Styled components
const Container = styled.div`
  display: flex;
  height: calc(100vh - 120px);
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const Sidebar = styled.div`
  width: 300px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
`;

const SidebarHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const SearchBar = styled.div`
  position: relative;
  margin-bottom: 16px;
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 8px 12px 8px 40px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.surface};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const RulesList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
`;

const RuleItem = styled(motion.div)<{ $active?: boolean }>`
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid ${({ theme }) => theme.colors.border};
  
  ${({ theme, $active }) => $active ? `
    background: ${theme.colors.primary}10;
    border-color: ${theme.colors.primary};
  ` : `
    background: ${theme.colors.surface};
    
    &:hover {
      background: ${theme.colors.backgroundLight};
      border-color: ${theme.colors.primary}50;
    }
  `}
`;

const RuleName = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;

const RuleDescription = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 8px;
`;

const RuleMeta = styled.div`
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const EditorHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const EditorTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const EditorActions = styled.div`
  display: flex;
  gap: 12px;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' | 'danger' }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${({ theme, $variant = 'secondary' }) => {
    switch ($variant) {
      case 'primary':
        return `
          background: ${theme.colors.primary};
          color: white;
          border: none;
          
          &:hover {
            background: ${theme.colors.primaryDark};
            transform: translateY(-1px);
          }
        `;
      case 'danger':
        return `
          background: ${theme.colors.error};
          color: white;
          border: none;
          
          &:hover {
            background: ${theme.colors.error}dd;
            transform: translateY(-1px);
          }
        `;
      default:
        return `
          background: ${theme.colors.backgroundLight};
          color: ${theme.colors.text};
          border: 1px solid ${theme.colors.border};
          
          &:hover {
            background: ${theme.colors.border};
          }
        `;
    }
  }}
`;

const EditorContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;

const Section = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
`;

const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const Input = styled.input`
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const TextArea = styled.textarea`
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  resize: vertical;
  min-height: 80px;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const ConditionBuilder = styled.div`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 16px;
`;

const ConditionRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const ActionBuilder = styled.div`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 16px;
`;

const ActionItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  margin-bottom: 12px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const CodeEditor = styled.div`
  background: #1e1e1e;
  border-radius: 8px;
  padding: 16px;
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 13px;
  overflow-x: auto;
  color: #d4d4d4;
  white-space: pre;
`;

const TestResult = styled.div<{ $success?: boolean }>`
  margin-top: 16px;
  padding: 12px;
  border-radius: 6px;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
  
  ${({ theme, $success }) => $success ? `
    background: ${theme.colors.success}20;
    color: ${theme.colors.success};
    border: 1px solid ${theme.colors.success}50;
  ` : `
    background: ${theme.colors.error}20;
    color: ${theme.colors.error};
    border: 1px solid ${theme.colors.error}50;
  `}
`;

const Badge = styled.span<{ $variant?: 'success' | 'warning' }>`
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
  
  ${({ theme, $variant = 'success' }) => {
    const colors = {
      success: theme.colors.success,
      warning: theme.colors.warning
    };
    
    return `
      background: ${colors[$variant]}20;
      color: ${colors[$variant]};
    `;
  }}
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
  padding: 40px;
`;

// Mock data
const mockRules: Rule[] = [
  {
    id: 'rule_1',
    name: 'Auto-Approve Low Risk Claims',
    description: 'Automatically approve claims under $500 with valid CPT codes',
    category: 'claim',
    priority: 1,
    enabled: true,
    conditions: [
      {
        id: 'cond_1',
        field: 'claim.amount',
        operator: 'less_than',
        value: 500
      },
      {
        id: 'cond_2',
        field: 'claim.cpt_valid',
        operator: 'equals',
        value: true
      }
    ],
    actions: [
      {
        id: 'action_1',
        type: 'approve',
        parameters: {
          reason: 'Auto-approved: Low risk claim'
        }
      }
    ],
    executionCount: 1523,
    avgExecutionTime: 45
  },
  {
    id: 'rule_2',
    name: 'Flag High-Value Appeals',
    description: 'Flag appeals over $10,000 for manual review',
    category: 'appeal',
    priority: 2,
    enabled: true,
    conditions: [
      {
        id: 'cond_1',
        field: 'appeal.amount',
        operator: 'greater_than',
        value: 10000
      }
    ],
    actions: [
      {
        id: 'action_1',
        type: 'flag',
        parameters: {
          flag_type: 'high_value',
          priority: 'urgent'
        }
      },
      {
        id: 'action_2',
        type: 'notify',
        parameters: {
          recipient: 'appeals_manager',
          message: 'High-value appeal requires review'
        }
      }
    ],
    executionCount: 234,
    avgExecutionTime: 67
  }
];

export const RulesEngineEditor: React.FC = () => {
  const [rules, setRules] = useState<Rule[]>(mockRules);
  const [selectedRule, setSelectedRule] = useState<Rule | null>(rules[0]);
  const [editMode, setEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCodeView, setShowCodeView] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  
  const filteredRules = rules.filter(rule => 
    rule.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rule.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const handleSaveRule = () => {
    if (selectedRule) {
      setRules(prev => prev.map(rule => 
        rule.id === selectedRule.id ? selectedRule : rule
      ));
      setEditMode(false);
    }
  };
  
  const handleDeleteRule = () => {
    if (selectedRule && window.confirm('Are you sure you want to delete this rule?')) {
      setRules(prev => prev.filter(rule => rule.id !== selectedRule.id));
      setSelectedRule(null);
    }
  };
  
  const handleTestRule = () => {
    setTestResult(null);
    setTimeout(() => {
      setTestResult({
        success: Math.random() > 0.3,
        message: Math.random() > 0.3 
          ? 'Rule executed successfully. 5 claims processed, 3 approved.'
          : 'Rule execution failed. Invalid condition: claim.amount is not defined.'
      });
    }, 1000);
  };
  
  const handleToggleRule = (ruleId: string) => {
    setRules(prev => prev.map(rule =>
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    ));
    if (selectedRule && selectedRule.id === ruleId) {
      setSelectedRule({ ...selectedRule, enabled: !selectedRule.enabled });
    }
  };
  
  const generateRuleCode = (rule: Rule): string => {
    const conditions = rule.conditions
      .map(cond => `${cond.field} ${cond.operator} ${JSON.stringify(cond.value)}`)
      .join(' AND ');
      
    const actions = rule.actions
      .map(action => `${action.type}(${JSON.stringify(action.parameters)})`)
      .join('\n  ');
      
    return `rule "${rule.name}" {
  when {
    ${conditions}
  }
  then {
    ${actions}
  }
}`;
  };
  
  return (
    <Container>
      <Sidebar>
        <SidebarHeader>
          <SearchBar>
            <SearchIcon size={18} />
            <SearchInput
              type="text"
              placeholder="Search rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </SearchBar>
          
          <Button $variant="primary" style={{ width: '100%' }}>
            <Plus size={16} />
            New Rule
          </Button>
        </SidebarHeader>
        
        <RulesList>
          <AnimatePresence>
            {filteredRules.map((rule) => (
              <RuleItem
                key={rule.id}
                $active={selectedRule?.id === rule.id}
                onClick={() => setSelectedRule(rule)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <RuleName>{rule.name}</RuleName>
                <RuleDescription>{rule.description}</RuleDescription>
                <RuleMeta>
                  <span>
                    <Zap size={12} style={{ marginRight: '4px' }} />
                    {rule.executionCount} runs
                  </span>
                  <span>
                    <Clock size={12} style={{ marginRight: '4px' }} />
                    {rule.avgExecutionTime}ms avg
                  </span>
                  <Badge $variant={rule.enabled ? 'success' : 'warning'}>
                    {rule.enabled ? 'Active' : 'Inactive'}
                  </Badge>
                </RuleMeta>
              </RuleItem>
            ))}
          </AnimatePresence>
        </RulesList>
      </Sidebar>
      
      <MainContent>
        {selectedRule ? (
          <>
            <EditorHeader>
              <EditorTitle>
                <Settings size={20} />
                {selectedRule.name}
              </EditorTitle>
              <EditorActions>
                <Button onClick={() => setShowCodeView(!showCodeView)}>
                  <Code size={16} />
                  {showCodeView ? 'Visual Editor' : 'Code View'}
                </Button>
                <Button onClick={handleTestRule}>
                  <Terminal size={16} />
                  Test Rule
                </Button>
                <Button onClick={() => handleToggleRule(selectedRule.id)}>
                  {selectedRule.enabled ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  {selectedRule.enabled ? 'Disable' : 'Enable'}
                </Button>
                {editMode ? (
                  <>
                    <Button $variant="primary" onClick={handleSaveRule}>
                      <Save size={16} />
                      Save
                    </Button>
                    <Button onClick={() => setEditMode(false)}>
                      <X size={16} />
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setEditMode(true)}>
                    <Edit size={16} />
                    Edit
                  </Button>
                )}
                <Button $variant="danger" onClick={handleDeleteRule}>
                  <Trash2 size={16} />
                  Delete
                </Button>
              </EditorActions>
            </EditorHeader>
            
            <EditorContent>
              {showCodeView ? (
                <Section>
                  <SectionTitle>
                    <Code size={18} />
                    Rule Code
                  </SectionTitle>
                  <CodeEditor>
                    {generateRuleCode(selectedRule)}
                  </CodeEditor>
                </Section>
              ) : (
                <>
                  <Section>
                    <SectionTitle>
                      <FileText size={18} />
                      Basic Information
                    </SectionTitle>
                    <FormGrid>
                      <FormField>
                        <Label>Rule Name</Label>
                        <Input
                          type="text"
                          value={selectedRule.name}
                          onChange={(e) => setSelectedRule({ ...selectedRule, name: e.target.value })}
                          disabled={!editMode}
                        />
                      </FormField>
                      <FormField>
                        <Label>Category</Label>
                        <Select
                          value={selectedRule.category}
                          onChange={(e) => setSelectedRule({ ...selectedRule, category: e.target.value })}
                          disabled={!editMode}
                        >
                          <option value="claim">Claim</option>
                          <option value="appeal">Appeal</option>
                          <option value="authorization">Authorization</option>
                          <option value="payment">Payment</option>
                          <option value="compliance">Compliance</option>
                        </Select>
                      </FormField>
                      <FormField>
                        <Label>Priority</Label>
                        <Input
                          type="number"
                          value={selectedRule.priority}
                          onChange={(e) => setSelectedRule({ ...selectedRule, priority: parseInt(e.target.value) })}
                          disabled={!editMode}
                        />
                      </FormField>
                    </FormGrid>
                    <FormField style={{ marginTop: '16px' }}>
                      <Label>Description</Label>
                      <TextArea
                        value={selectedRule.description}
                        onChange={(e) => setSelectedRule({ ...selectedRule, description: e.target.value })}
                        disabled={!editMode}
                      />
                    </FormField>
                  </Section>
                  
                  <Section>
                    <SectionTitle>
                      <Filter size={18} />
                      Conditions
                    </SectionTitle>
                    <ConditionBuilder>
                      {selectedRule.conditions.map((condition) => (
                        <ConditionRow key={condition.id}>
                          <Input
                            type="text"
                            placeholder="Field"
                            value={condition.field}
                            disabled={!editMode}
                            style={{ flex: 2 }}
                          />
                          <Select
                            value={condition.operator}
                            disabled={!editMode}
                            style={{ flex: 1 }}
                          >
                            <option value="equals">Equals</option>
                            <option value="not_equals">Not Equals</option>
                            <option value="contains">Contains</option>
                            <option value="greater_than">Greater Than</option>
                            <option value="less_than">Less Than</option>
                          </Select>
                          <Input
                            type="text"
                            placeholder="Value"
                            value={condition.value}
                            disabled={!editMode}
                            style={{ flex: 2 }}
                          />
                        </ConditionRow>
                      ))}
                    </ConditionBuilder>
                  </Section>
                  
                  <Section>
                    <SectionTitle>
                      <Zap size={18} />
                      Actions
                    </SectionTitle>
                    <ActionBuilder>
                      {selectedRule.actions.map((action) => (
                        <ActionItem key={action.id}>
                          <Select
                            value={action.type}
                            disabled={!editMode}
                            style={{ width: '150px' }}
                          >
                            <option value="approve">Approve</option>
                            <option value="deny">Deny</option>
                            <option value="flag">Flag</option>
                            <option value="route">Route</option>
                            <option value="notify">Notify</option>
                          </Select>
                          <Input
                            type="text"
                            placeholder="Parameters (JSON)"
                            value={JSON.stringify(action.parameters)}
                            disabled={!editMode}
                            style={{ flex: 1 }}
                          />
                        </ActionItem>
                      ))}
                    </ActionBuilder>
                  </Section>
                </>
              )}
              
              {testResult && (
                <TestResult $success={testResult.success}>
                  {testResult.success ? (
                    <CheckCircle size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  {testResult.message}
                </TestResult>
              )}
            </EditorContent>
          </>
        ) : (
          <EmptyState>
            <Settings size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <h3>No Rule Selected</h3>
            <p>Select a rule from the sidebar to view and edit its configuration</p>
          </EmptyState>
        )}
      </MainContent>
    </Container>
  );
};