import React, { useState } from 'react';
import { X, Shield, AlertTriangle, CheckCircle, FileText, Clock, TrendingUp } from 'lucide-react';
import { showToast } from '../../ErrorHandling';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface Violation {
  id: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  dateIdentified: string;
  status: 'open' | 'in-progress' | 'resolved';
  remediationSteps: string[];
  assignedTo: string;
}

interface CategoryDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: string;
  complianceScore: number;
}

export const CategoryDetailModal: React.FC<CategoryDetailModalProps> = ({
  isOpen,
  onClose,
  category,
  complianceScore
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'violations' | 'timeline' | 'remediation'>('overview');
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);

  if (!isOpen) return null;

  // Mock violations data
  const violations: Violation[] = [
    {
      id: 'V-001',
      description: 'Missing patient consent forms for data sharing',
      severity: 'high',
      dateIdentified: '2024-01-10',
      status: 'in-progress',
      remediationSteps: [
        'Identify all affected patient records',
        'Generate consent forms for missing records',
        'Contact patients for signature collection',
        'Update database with consent status'
      ],
      assignedTo: 'Compliance Team'
    },
    {
      id: 'V-002',
      description: 'Outdated privacy policy on website',
      severity: 'medium',
      dateIdentified: '2024-01-12',
      status: 'resolved',
      remediationSteps: [
        'Review current privacy regulations',
        'Update policy document',
        'Legal review and approval',
        'Publish updated policy'
      ],
      assignedTo: 'Legal Department'
    },
    {
      id: 'V-003',
      description: 'Incomplete audit trail for system access',
      severity: 'low',
      dateIdentified: '2024-01-15',
      status: 'open',
      remediationSteps: [
        'Configure audit logging',
        'Test logging functionality',
        'Document audit procedures',
        'Train IT staff'
      ],
      assignedTo: 'IT Security'
    }
  ];

  const chartData = {
    labels: ['Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023', 'Q1 2024'],
    datasets: [
      {
        label: 'Compliance Score',
        data: [94, 95, 96, 97, complianceScore],
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgb(34, 197, 94)',
        borderWidth: 1
      },
      {
        label: 'Violations',
        data: [8, 6, 4, 3, violations.filter(v => v.status !== 'resolved').length],
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `${category} Compliance Trends`
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  const timelineEvents = [
    { date: '2024-01-15', event: 'Quarterly audit completed', type: 'audit' },
    { date: '2024-01-12', event: 'Policy update implemented', type: 'update' },
    { date: '2024-01-10', event: 'New violation identified', type: 'violation' },
    { date: '2024-01-05', event: 'Staff training completed', type: 'training' },
    { date: '2023-12-20', event: 'Regulatory review passed', type: 'success' },
    { date: '2023-12-15', event: 'Corrective action plan submitted', type: 'action' }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in-progress':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'audit': return '📋';
      case 'update': return '🔄';
      case 'violation': return '⚠️';
      case 'training': return '🎓';
      case 'success': return '✅';
      case 'action': return '📝';
      default: return '📌';
    }
  };

  const handleRemediationAction = (violationId: string, action: string) => {
    showToast({
      type: 'success',
      title: 'Action Initiated',
      message: `${action} for violation ${violationId} has been started.`
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">{category} Compliance Details</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  <span>Score: {complianceScore}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  <span>{violations.filter(v => v.status !== 'resolved').length} Active Violations</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex">
            {(['overview', 'violations', 'timeline', 'remediation'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 250px)' }}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Category Overview</h3>
                <p className="text-gray-700 mb-4">
                  {category} compliance is currently at {complianceScore}% with {violations.filter(v => v.status !== 'resolved').length} active 
                  violations requiring attention. Regular audits and proactive monitoring have helped maintain high compliance standards.
                </p>
                <Bar data={chartData} options={chartOptions} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Last Audit</h4>
                  <p className="text-2xl font-bold text-blue-600">Jan 15, 2024</p>
                  <p className="text-sm text-gray-600">Passed with minor findings</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Next Audit</h4>
                  <p className="text-2xl font-bold text-yellow-600">Apr 15, 2024</p>
                  <p className="text-sm text-gray-600">Scheduled quarterly review</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Compliance Trend</h4>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                    <span className="text-2xl font-bold text-green-600">+3%</span>
                  </div>
                  <p className="text-sm text-gray-600">Improvement over last quarter</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'violations' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Current Violations</h3>
                <button className="text-sm text-blue-600 hover:text-blue-800">Export Violations Report</button>
              </div>
              
              {violations.map((violation) => (
                <div key={violation.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(violation.status)}
                      <div>
                        <h4 className="font-semibold">{violation.id}</h4>
                        <p className="text-sm text-gray-600">Identified: {violation.dateIdentified}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(violation.severity)}`}>
                      {violation.severity.toUpperCase()}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 mb-3">{violation.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Assigned to: {violation.assignedTo}</span>
                    <button
                      onClick={() => setSelectedViolation(violation)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Compliance Timeline</h3>
              <div className="space-y-3">
                {timelineEvents.map((event, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-lg">{getEventIcon(event.type)}</span>
                      </div>
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{event.event}</h4>
                          <p className="text-sm text-gray-600">{new Date(event.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'remediation' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold mb-4">Remediation Plans</h3>
              {selectedViolation ? (
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold">{selectedViolation.id}: {selectedViolation.description}</h4>
                    <button
                      onClick={() => setSelectedViolation(null)}
                      className="text-gray-600 hover:text-gray-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-medium mb-2">Remediation Steps:</h5>
                      <ol className="list-decimal list-inside space-y-2">
                        {selectedViolation.remediationSteps.map((step, index) => (
                          <li key={index} className="text-gray-700">{step}</li>
                        ))}
                      </ol>
                    </div>
                    
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => handleRemediationAction(selectedViolation.id, 'Started remediation')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Start Remediation
                      </button>
                      <button
                        onClick={() => handleRemediationAction(selectedViolation.id, 'Requested assistance')}
                        className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        Request Assistance
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-600 text-center py-8">
                  Select a violation from the Violations tab to view remediation details.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Category compliance last updated: {new Date().toLocaleString()}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};