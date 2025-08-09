import React, { useState } from 'react';
import { X, Shield, AlertTriangle, CheckCircle, FileText, TrendingUp, Calendar } from 'lucide-react';
import { showToast } from '../../ErrorHandling';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ComplianceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  complianceScore: number;
  violations: number;
  audits: number;
  riskLevel: string;
}

export const ComplianceDetailModal: React.FC<ComplianceDetailModalProps> = ({
  isOpen,
  onClose,
  complianceScore,
  violations,
  audits,
  riskLevel
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'requirements' | 'actions'>('overview');

  if (!isOpen) return null;

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Compliance Score',
        data: [96.5, 97.2, 96.8, 97.5, 98.1, complianceScore],
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Industry Average',
        data: [94.0, 94.2, 94.5, 94.3, 94.8, 95.0],
        borderColor: 'rgb(156, 163, 175)',
        backgroundColor: 'rgba(156, 163, 175, 0.1)',
        fill: true,
        tension: 0.4,
        borderDash: [5, 5]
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
        text: 'Compliance Score Trend (6 Months)'
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 90,
        max: 100
      }
    }
  };

  const requirements = [
    { category: 'HIPAA', status: 'compliant', lastAudit: '2024-01-10', nextAudit: '2024-04-10' },
    { category: 'Medicare/Medicaid', status: 'compliant', lastAudit: '2024-01-05', nextAudit: '2024-03-05' },
    { category: 'State Regulations', status: 'warning', lastAudit: '2023-12-15', nextAudit: '2024-02-15' },
    { category: 'Coding Standards', status: 'compliant', lastAudit: '2024-01-12', nextAudit: '2024-04-12' },
    { category: 'Privacy Laws', status: 'compliant', lastAudit: '2024-01-08', nextAudit: '2024-04-08' }
  ];

  const actionItems = [
    { priority: 'high', task: 'Update privacy policy for new state regulations', dueDate: '2024-02-01', assignee: 'Compliance Team' },
    { priority: 'medium', task: 'Complete annual HIPAA training for new staff', dueDate: '2024-02-15', assignee: 'HR Department' },
    { priority: 'low', task: 'Review and update coding guidelines documentation', dueDate: '2024-03-01', assignee: 'Medical Coding Team' },
    { priority: 'high', task: 'Address Medicare billing compliance findings', dueDate: '2024-01-25', assignee: 'Billing Department' }
  ];

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default:
        return <X className="w-5 h-5 text-red-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleExportCompliance = () => {
    showToast({
      type: 'success',
      title: 'Export Started',
      message: 'Compliance report is being generated...'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Shield className="w-8 h-8" />
                Compliance Overview
              </h2>
              <p className="text-green-100">Comprehensive compliance status and analytics</p>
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
            {(['overview', 'trends', 'requirements', 'actions'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === tab
                    ? 'text-green-600 border-b-2 border-green-600'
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
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Compliance Score</span>
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-3xl font-bold text-green-600">{complianceScore}%</p>
                  <p className="text-sm text-gray-600 mt-1">Excellent</p>
                </div>

                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Active Violations</span>
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <p className="text-3xl font-bold text-red-600">{violations}</p>
                  <p className="text-sm text-gray-600 mt-1">Requires Action</p>
                </div>

                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Pending Audits</span>
                    <FileText className="w-5 h-5 text-yellow-600" />
                  </div>
                  <p className="text-3xl font-bold text-yellow-600">{audits}</p>
                  <p className="text-sm text-gray-600 mt-1">In Progress</p>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Risk Level</span>
                    <Shield className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className={`text-3xl font-bold ${getRiskColor(riskLevel)}`}>{riskLevel}</p>
                  <p className="text-sm text-gray-600 mt-1">Well Managed</p>
                </div>
              </div>

              {/* Compliance Summary */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Executive Summary</h3>
                <div className="space-y-3 text-gray-700">
                  <p>
                    Your organization maintains a strong compliance posture with a {complianceScore}% overall compliance rate, 
                    exceeding industry standards by 3.5 percentage points.
                  </p>
                  <p>
                    Current focus areas include addressing {violations} active violations, primarily related to documentation 
                    requirements and procedural updates. The compliance team is actively working on remediation plans.
                  </p>
                  <p>
                    With {audits} audits currently in progress, we anticipate maintaining or improving our compliance 
                    score in the coming quarter. Risk levels remain low due to proactive monitoring and quick response times.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trends' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg">
                <Line data={chartData} options={chartOptions} />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Improvement Areas</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Documentation Accuracy</span>
                      <span className="text-green-600 font-medium">+2.3%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Audit Response Time</span>
                      <span className="text-green-600 font-medium">-15%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Policy Adherence</span>
                      <span className="text-green-600 font-medium">+1.8%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Risk Indicators</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>New Regulations</span>
                      <span className="text-yellow-600 font-medium">3 pending</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Staff Training</span>
                      <span className="text-green-600 font-medium">95% complete</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>System Updates</span>
                      <span className="text-green-600 font-medium">Current</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'requirements' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Regulatory Requirements Mapping</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4">Category</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Last Audit</th>
                      <th className="text-left py-3 px-4">Next Audit</th>
                      <th className="text-left py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requirements.map((req, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium">{req.category}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(req.status)}
                            <span className="capitalize">{req.status}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">{req.lastAudit}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{req.nextAudit}</td>
                        <td className="py-3 px-4">
                          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'actions' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Action Items</h3>
                <button
                  onClick={() => showToast({
                    type: 'info',
                    title: 'Action Added',
                    message: 'New compliance action item has been created.'
                  })}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                >
                  Add Action
                </button>
              </div>
              
              <div className="space-y-3">
                {actionItems.map((item, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(item.priority)}`}>
                            {item.priority.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-600">Due: {item.dueDate}</span>
                        </div>
                        <p className="font-medium text-gray-900">{item.task}</p>
                        <p className="text-sm text-gray-600 mt-1">Assigned to: {item.assignee}</p>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium ml-4">
                        Update
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Last updated: {new Date().toLocaleString()}
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleExportCompliance}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Export Report
              </button>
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
    </div>
  );
};