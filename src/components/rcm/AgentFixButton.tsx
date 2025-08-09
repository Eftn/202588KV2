import React, { useState } from 'react';
import { useKokaviyahsGuard } from '../../hooks/useKokaviyahsGuard';

interface AgentFixButtonProps {
  agentId: string;
  agentName: string;
  issue: string;
  onFix?: () => void;
  className?: string;
  showPreview?: boolean;
}

export const AgentFixButton: React.FC<AgentFixButtonProps> = ({
  agentId,
  agentName,
  issue,
  onFix,
  className = '',
  showPreview = true
}) => {
  const [isFixing, setIsFixing] = useState(false);
  const [fixStatus, setFixStatus] = useState<'idle' | 'fixing' | 'success' | 'error'>('idle');
  const [isHovered, setIsHovered] = useState(false);
  const { callAgent } = useKokaviyahsGuard();

  const handleFix = async () => {
    if (onFix) {
      onFix();
    } else {
      setIsFixing(true);
      setFixStatus('fixing');
      
      try {
        // Call the actual agent
        const response = await callAgent(agentId, 'fix_issue', {
          issue: issue
        });
        
        if (response.success) {
          setFixStatus('success');
        } else {
          setFixStatus('error');
        }
        
        // Reset status after 3 seconds
        setTimeout(() => {
          setFixStatus('idle');
        }, 3000);
      } catch (error) {
        setFixStatus('error');
        console.error('Fix failed:', error);
        
        // Reset status after 3 seconds
        setTimeout(() => {
          setFixStatus('idle');
        }, 3000);
      } finally {
        setIsFixing(false);
      }
    }
  };

  const getButtonContent = () => {
    switch (fixStatus) {
      case 'fixing':
        return (
          <>
            <span className="animate-spin mr-2">⚙️</span>
            Fixing...
          </>
        );
      case 'success':
        return (
          <>
            <span className="mr-2">✅</span>
            Fixed!
          </>
        );
      case 'error':
        return (
          <>
            <span className="mr-2">❌</span>
            Fix Failed
          </>
        );
      default:
        return (
          <>
            <span className="mr-2">🔧</span>
            Fix with {agentName}
          </>
        );
    }
  };

  const getButtonClass = () => {
    const baseClass = "px-4 py-2 rounded font-medium transition-colors duration-200 flex items-center";
    
    switch (fixStatus) {
      case 'fixing':
        return `${baseClass} bg-blue-500 text-white cursor-not-allowed`;
      case 'success':
        return `${baseClass} bg-green-500 text-white`;
      case 'error':
        return `${baseClass} bg-red-500 text-white`;
      default:
        return `${baseClass} bg-indigo-600 text-white hover:bg-indigo-700`;
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={handleFix}
        disabled={isFixing}
        className={`${getButtonClass()} shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200`}
        title={`Use ${agentName} to fix: ${issue}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {getButtonContent()}
      </button>
      
      {/* Hover Preview */}
      {showPreview && isHovered && fixStatus === 'idle' && (
        <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-gray-900 text-white text-sm rounded-lg shadow-xl z-50">
          <div className="font-semibold mb-1">{agentName}</div>
          <div className="text-gray-300 text-xs mb-2">Agent ID: {agentId}</div>
          <div className="text-gray-100">{issue}</div>
          <div className="absolute bottom-0 right-6 transform translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900"></div>
        </div>
      )}
      
      {/* Success Animation */}
      {fixStatus === 'success' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-green-500 text-white rounded-full p-3 animate-ping absolute"></div>
          <div className="bg-green-500 text-white rounded-full p-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};