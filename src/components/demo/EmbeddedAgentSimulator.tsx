import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, 
  Send, 
  Mic, 
  MicOff,
  Minimize2,
  Maximize2,
  X,
  Sparkles,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  DollarSign,
  Activity
} from 'lucide-react';

// Animations
const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(0, 102, 204, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(0, 102, 204, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 102, 204, 0);
  }
`;

const typing = keyframes`
  0%, 60%, 100% {
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
`;

// Styled components
const SimulatorContainer = styled(motion.div)<{ $minimized: boolean; $position: { x: number; y: number } }>`
  position: fixed;
  ${({ $position }) => `
    right: ${$position.x}px;
    bottom: ${$position.y}px;
  `}
  width: ${({ $minimized }) => $minimized ? '60px' : '380px'};
  height: ${({ $minimized }) => $minimized ? '60px' : '600px'};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ $minimized }) => $minimized ? '30px' : '16px'};
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  z-index: 1000;
  transition: all 0.3s ease;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary} 0%, 
    ${({ theme }) => theme.colors.primaryDark} 100%
  );
  color: white;
`;

const AgentInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const AgentAvatar = styled.div`
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    right: -2px;
    width: 12px;
    height: 12px;
    background: #10b981;
    border: 2px solid white;
    border-radius: 50%;
  }
`;

const AgentDetails = styled.div``;

const AgentName = styled.div`
  font-weight: 600;
  font-size: 16px;
`;

const AgentStatus = styled.div`
  font-size: 12px;
  opacity: 0.9;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 8px;
`;

const HeaderButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 8px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const ChatContainer = styled.div`
  height: calc(100% - 140px);
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Message = styled(motion.div)<{ $isAgent: boolean }>`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  flex-direction: ${({ $isAgent }) => $isAgent ? 'row' : 'row-reverse'};
`;

const MessageAvatar = styled.div<{ $isAgent: boolean }>`
  width: 32px;
  height: 32px;
  background: ${({ theme, $isAgent }) => 
    $isAgent ? theme.colors.primary : theme.colors.backgroundLight};
  color: ${({ theme, $isAgent }) => 
    $isAgent ? 'white' : theme.colors.text};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const MessageContent = styled.div<{ $isAgent: boolean }>`
  max-width: 70%;
  background: ${({ theme, $isAgent }) => 
    $isAgent ? theme.colors.primary + '10' : theme.colors.backgroundLight};
  border: 1px solid ${({ theme, $isAgent }) => 
    $isAgent ? theme.colors.primary + '30' : theme.colors.border};
  border-radius: 12px;
  padding: 12px 16px;
`;

const MessageText = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.5;
`;

const MessageTime = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: 4px;
`;

const QuickAction = styled(motion.button)`
  background: ${({ theme }) => theme.colors.primary + '10'};
  border: 1px solid ${({ theme }) => theme.colors.primary + '30'};
  border-radius: 8px;
  padding: 8px 12px;
  margin-top: 8px;
  margin-right: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primary + '20'};
    transform: translateY(-1px);
  }
`;

const TypingIndicator = styled.div`
  display: flex;
  gap: 4px;
  padding: 8px 12px;
`;

const TypingDot = styled.div<{ $delay: number }>`
  width: 8px;
  height: 8px;
  background: ${({ theme }) => theme.colors.textSecondary};
  border-radius: 50%;
  animation: ${typing} 1.4s infinite;
  animation-delay: ${({ $delay }) => $delay}s;
`;

const InputContainer = styled.div`
  padding: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  gap: 8px;
`;

const Input = styled.input`
  flex: 1;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 10px 16px;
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

const SendButton = styled.button<{ $recording?: boolean }>`
  background: ${({ theme, $recording }) => 
    $recording ? theme.colors.error : theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  animation: ${({ $recording }) => $recording ? pulse : 'none'} 2s infinite;
  
  &:hover {
    transform: scale(1.05);
  }
  
  &:active {
    transform: scale(0.95);
  }
`;

const MinimizedView = styled.div`
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: -4px;
    right: -4px;
    width: 16px;
    height: 16px;
    background: ${({ theme }) => theme.colors.error};
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    color: white;
    font-weight: bold;
  }
`;

const InsightCard = styled(motion.div)`
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary}05 0%, 
    ${({ theme }) => theme.colors.primary}10 100%
  );
  border: 1px solid ${({ theme }) => theme.colors.primary}20;
  border-radius: 12px;
  padding: 16px;
  margin-top: 8px;
`;

const InsightHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const InsightContent = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.5;
`;

const MetricRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border}30;
  
  &:last-child {
    border-bottom: none;
  }
`;

const MetricLabel = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MetricValue = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

// Message types
interface ChatMessage {
  id: string;
  text: string;
  isAgent: boolean;
  timestamp: Date;
  quickActions?: string[];
  insight?: {
    type: 'claim' | 'denial' | 'appeal' | 'compliance';
    title: string;
    content: string;
    metrics?: { label: string; value: string }[];
  };
}

// Predefined agent responses
const agentResponses = {
  greeting: "Hi! I'm your AI Claims Assistant. I can help you process claims, check denial risks, generate appeals, and monitor compliance. What would you like to work on today?",
  claimStatus: "I've found the claim you're looking for. Claim #CLM-2024-0892 is currently in review. The AI predicts a 15% denial risk due to missing documentation. Would you like me to help gather the required documents?",
  denialPrevention: "Based on my analysis, implementing automated documentation checks could reduce your denial rate by 18%. I've identified 3 high-risk claim types that need immediate attention.",
  appealGeneration: "I can generate an appeal letter for this denied claim. The AI suggests emphasizing medical necessity and including the recent lab results. Should I draft the appeal now?",
  complianceCheck: "All systems are operating within compliance parameters. Your current compliance score is 98%. I've flagged 2 minor issues that need attention before the next audit.",
  agentPerformance: "Agent productivity has increased by 23% this month. Top performers are processing 45% more claims with 12% fewer errors. Would you like to see individual agent metrics?"
};

export const EmbeddedAgentSimulator: React.FC = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: agentResponses.greeting,
      isAgent: true,
      timestamp: new Date(),
      quickActions: ['Check Claim Status', 'Denial Prevention', 'Generate Appeal', 'Compliance Check']
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [position, setPosition] = useState({ x: 24, y: 24 });
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputValue,
      isAgent: false,
      timestamp: new Date()
    };

    setMessages([...messages, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate agent response
    setTimeout(() => {
      let response: ChatMessage;
      const lowerInput = inputValue.toLowerCase();

      if (lowerInput.includes('claim') && lowerInput.includes('status')) {
        response = {
          id: (Date.now() + 1).toString(),
          text: agentResponses.claimStatus,
          isAgent: true,
          timestamp: new Date(),
          quickActions: ['Gather Documents', 'View Denial Risk', 'Contact Provider'],
          insight: {
            type: 'claim',
            title: 'Claim Analysis',
            content: 'AI has analyzed similar claims and identified key risk factors.',
            metrics: [
              { label: 'Denial Risk', value: '15%' },
              { label: 'Processing Time', value: '2.3 days' },
              { label: 'Missing Items', value: '3 documents' }
            ]
          }
        };
      } else if (lowerInput.includes('denial')) {
        response = {
          id: (Date.now() + 1).toString(),
          text: agentResponses.denialPrevention,
          isAgent: true,
          timestamp: new Date(),
          quickActions: ['View High-Risk Claims', 'Implement Checks', 'See AI Recommendations']
        };
      } else if (lowerInput.includes('appeal')) {
        response = {
          id: (Date.now() + 1).toString(),
          text: agentResponses.appealGeneration,
          isAgent: true,
          timestamp: new Date(),
          quickActions: ['Draft Appeal', 'View Similar Appeals', 'Check Success Rate']
        };
      } else if (lowerInput.includes('compliance')) {
        response = {
          id: (Date.now() + 1).toString(),
          text: agentResponses.complianceCheck,
          isAgent: true,
          timestamp: new Date(),
          quickActions: ['View Issues', 'Schedule Audit', 'Generate Report']
        };
      } else {
        response = {
          id: (Date.now() + 1).toString(),
          text: "I understand you're asking about '" + inputValue + "'. Let me help you with that. What specific aspect would you like to explore?",
          isAgent: true,
          timestamp: new Date(),
          quickActions: ['Claims Processing', 'Analytics', 'AI Insights', 'Help']
        };
      }

      setIsTyping(false);
      setMessages(prev => [...prev, response]);
    }, 2000);
  };

  const handleQuickAction = (action: string) => {
    setInputValue(action);
    handleSend();
  };

  const handleVoiceToggle = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Start recording
      setTimeout(() => {
        setIsRecording(false);
        setInputValue("Check the status of claim CLM-2024-0892");
      }, 3000);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (isMinimized) {
    return (
      <SimulatorContainer
        $minimized={true}
        $position={position}
        onClick={() => setIsMinimized(false)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <MinimizedView>
          <Bot size={32} color="#0066cc" />
        </MinimizedView>
      </SimulatorContainer>
    );
  }

  return (
    <SimulatorContainer
      $minimized={false}
      $position={position}
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Header>
        <AgentInfo>
          <AgentAvatar>
            <Bot size={24} />
          </AgentAvatar>
          <AgentDetails>
            <AgentName>AI Claims Assistant</AgentName>
            <AgentStatus>
              <Activity size={12} />
              Active • Real-time Analysis
            </AgentStatus>
          </AgentDetails>
        </AgentInfo>
        <HeaderActions>
          <HeaderButton onClick={() => setIsMinimized(true)}>
            <Minimize2 size={16} />
          </HeaderButton>
          <HeaderButton onClick={() => setPosition({ x: 24, y: 24 })}>
            <Maximize2 size={16} />
          </HeaderButton>
          <HeaderButton onClick={() => {}}>
            <X size={16} />
          </HeaderButton>
        </HeaderActions>
      </Header>

      <ChatContainer>
        {messages.map((message) => (
          <Message
            key={message.id}
            $isAgent={message.isAgent}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <MessageAvatar $isAgent={message.isAgent}>
              {message.isAgent ? <Bot size={16} /> : 'U'}
            </MessageAvatar>
            <div style={{ maxWidth: '70%' }}>
              <MessageContent $isAgent={message.isAgent}>
                <MessageText>{message.text}</MessageText>
                <MessageTime>{formatTime(message.timestamp)}</MessageTime>
              </MessageContent>
              
              {message.quickActions && (
                <div>
                  {message.quickActions.map((action, index) => (
                    <QuickAction
                      key={index}
                      onClick={() => handleQuickAction(action)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {action}
                    </QuickAction>
                  ))}
                </div>
              )}
              
              {message.insight && (
                <InsightCard
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                >
                  <InsightHeader>
                    <Sparkles size={16} color="#0066cc" />
                    {message.insight.title}
                  </InsightHeader>
                  <InsightContent>
                    {message.insight.content}
                  </InsightContent>
                  {message.insight.metrics && (
                    <div style={{ marginTop: 12 }}>
                      {message.insight.metrics.map((metric, index) => (
                        <MetricRow key={index}>
                          <MetricLabel>{metric.label}</MetricLabel>
                          <MetricValue>{metric.value}</MetricValue>
                        </MetricRow>
                      ))}
                    </div>
                  )}
                </InsightCard>
              )}
            </div>
          </Message>
        ))}
        
        {isTyping && (
          <Message $isAgent={true}>
            <MessageAvatar $isAgent={true}>
              <Bot size={16} />
            </MessageAvatar>
            <MessageContent $isAgent={true}>
              <TypingIndicator>
                <TypingDot $delay={0} />
                <TypingDot $delay={0.2} />
                <TypingDot $delay={0.4} />
              </TypingIndicator>
            </MessageContent>
          </Message>
        )}
        
        <div ref={chatEndRef} />
      </ChatContainer>

      <InputContainer>
        <Input
          type="text"
          placeholder="Ask me anything about claims..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        />
        <SendButton onClick={handleVoiceToggle} $recording={isRecording}>
          {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
        </SendButton>
        <SendButton onClick={handleSend}>
          <Send size={20} />
        </SendButton>
      </InputContainer>
    </SimulatorContainer>
  );
};

// Agent simulator toggle
const ToggleButton = styled(motion.button)`
  position: fixed;
  bottom: 100px;
  right: 24px;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: 50%;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 102, 204, 0.3);
  z-index: 999;
  
  &:hover {
    transform: scale(1.1);
    box-shadow: 0 6px 20px rgba(0, 102, 204, 0.4);
  }
`;

export const AgentSimulatorToggle: React.FC = () => {
  const [showSimulator, setShowSimulator] = useState(false);

  return (
    <>
      {!showSimulator && (
        <ToggleButton
          onClick={() => setShowSimulator(true)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Bot size={28} />
        </ToggleButton>
      )}
      
      {showSimulator && <EmbeddedAgentSimulator />}
    </>
  );
};