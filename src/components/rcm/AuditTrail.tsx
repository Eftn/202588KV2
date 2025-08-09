import React from 'react';

interface AuditEntry {
  id: string;
  timestamp: Date;
  user: string;
  action: string;
  details: string;
  agentId?: string;
  agentName?: string;
  result?: 'success' | 'failure' | 'pending';
}

interface AuditTrailProps {
  entries: AuditEntry[];
  className?: string;
}

export const AuditTrail: React.FC<AuditTrailProps> = ({ entries, className = '' }) => {
  const getResultIcon = (result?: string) => {
    switch (result) {
      case 'success':
        return <span className="text-green-500">✓</span>;
      case 'failure':
        return <span className="text-red-500">✗</span>;
      case 'pending':
        return <span className="text-yellow-500">⏳</span>;
      default:
        return <span className="text-gray-400">•</span>;
    }
  };

  const formatTimestamp = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className={`bg-white rounded-lg shadow ${className}`}>
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Audit Trail</h3>
      </div>
      
      <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            No audit entries found
          </div>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="px-6 py-4 hover:bg-gray-50">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  {getResultIcon(entry.result)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {entry.action}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatTimestamp(entry.timestamp)}
                    </p>
                  </div>
                  
                  <p className="text-sm text-gray-600 mt-1">
                    {entry.details}
                  </p>
                  
                  <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                    <span>User: {entry.user}</span>
                    {entry.agentName && (
                      <span>Agent: {entry.agentName}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Export a default set of audit entries for demo purposes
export const demoAuditEntries: AuditEntry[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    user: 'system',
    action: 'Claim Denial Detected',
    details: 'Claim #12345 denied due to missing documentation',
    agentId: 'denial-detective',
    agentName: 'Denial Detective AI',
    result: 'success'
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 1000 * 60 * 4),
    user: 'system',
    action: 'Auto-Fix Initiated',
    details: 'Missing CPT modifier identified and corrected',
    agentId: 'code-corrector',
    agentName: 'Code Corrector AI',
    result: 'success'
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 1000 * 60 * 3),
    user: 'john.doe',
    action: 'Manual Review',
    details: 'Reviewed and approved AI-suggested corrections',
    result: 'success'
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 1000 * 60 * 2),
    user: 'system',
    action: 'Claim Resubmitted',
    details: 'Claim #12345 resubmitted with corrections',
    agentId: 'submission-agent',
    agentName: 'Submission Agent',
    result: 'pending'
  }
];