import React, { useState } from 'react';
import { X, FileText, Download, Eye, Award, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { showToast } from '../../ErrorHandling';

interface Activity {
  id: string;
  date: string;
  activity: string;
  category: string;
  aiAgent: string;
  status: 'completed' | 'in-progress' | 'pending';
  type: 'report' | 'review' | 'certificate' | 'audit' | 'training';
  details?: {
    description: string;
    findings?: string[];
    recommendations?: string[];
    attachments?: string[];
    completionTime?: string;
    score?: number;
  };
}

interface ActivityDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: Activity;
}

export const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({
  isOpen,
  onClose,
  activity
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'actions'>('overview');
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);

  if (!isOpen) return null;

  const getStatusIcon = () => {
    switch (activity.status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'in-progress':
        return <Clock className="w-6 h-6 text-yellow-600" />;
      default:
        return <AlertCircle className="w-6 h-6 text-gray-600" />;
    }
  };

  const getStatusColor = () => {
    switch (activity.status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActivityIcon = () => {
    switch (activity.type) {
      case 'report':
        return <FileText className="w-6 h-6 text-blue-600" />;
      case 'certificate':
        return <Award className="w-6 h-6 text-purple-600" />;
      default:
        return <CheckCircle className="w-6 h-6 text-gray-600" />;
    }
  };

  const handleViewDocument = (document: string) => {
    setSelectedDocument(document);
    setShowDocumentViewer(true);
    showToast({
      type: 'info',
      title: 'Opening Document',
      message: `Loading ${document}...`
    });
  };

  const handleDownloadReport = () => {
    showToast({
      type: 'success',
      title: 'Download Started',
      message: `Downloading ${activity.activity} report...`
    });
  };

  const handleApprove = () => {
    showToast({
      type: 'success',
      title: 'Activity Approved',
      message: `${activity.activity} has been approved and marked as complete.`
    });
    onClose();
  };

  const handleRequestChanges = () => {
    showToast({
      type: 'info',
      title: 'Changes Requested',
      message: 'A request for changes has been sent to the responsible team.'
    });
  };

  const mockDetails = activity.details || {
    description: `This ${activity.type} was conducted by ${activity.aiAgent} as part of regular ${activity.category} compliance monitoring.`,
    findings: [
      'All required documentation is up to date',
      'Staff training completion rate at 98%',
      'Minor procedural updates recommended',
      'No critical violations found'
    ],
    recommendations: [
      'Update training materials to reflect new regulations',
      'Schedule quarterly review meetings',
      'Implement automated compliance tracking',
      'Enhance documentation procedures'
    ],
    attachments: [
      `${activity.category}_Report_2024.pdf`,
      'Compliance_Checklist.xlsx',
      'Audit_Evidence.zip',
      'Training_Records.pdf'
    ],
    completionTime: '2 hours 15 minutes',
    score: 95
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
            <div className="flex justify-between items-start">
              <div className="flex items-start gap-4">
                <div className="bg-white bg-opacity-20 rounded-lg p-3">
                  {getActivityIcon()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">{activity.activity}</h2>
                  <div className="flex items-center gap-4 text-purple-100">
                    <span>{activity.category}</span>
                    <span>•</span>
                    <span>{new Date(activity.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>AI Agent: {activity.aiAgent}</span>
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

          {/* Status Bar */}
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getStatusIcon()}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
                  {activity.status.charAt(0).toUpperCase() + activity.status.slice(1).replace('-', ' ')}
                </span>
              </div>
              {mockDetails.score && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Compliance Score:</span>
                  <span className="text-2xl font-bold text-green-600">{mockDetails.score}%</span>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex">
              {(['overview', 'documents', 'actions'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 font-medium transition-colors ${
                    activeTab === tab
                      ? 'text-purple-600 border-b-2 border-purple-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 300px)' }}>
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Activity Description</h3>
                  <p className="text-gray-700">{mockDetails.description}</p>
                </div>

                {mockDetails.findings && mockDetails.findings.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Key Findings</h3>
                    <ul className="space-y-2">
                      {mockDetails.findings.map((finding, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {mockDetails.recommendations && mockDetails.recommendations.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Recommendations</h3>
                    <ul className="space-y-2">
                      {mockDetails.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-gray-700">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Completion Time</p>
                    <p className="font-semibold">{mockDetails.completionTime}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Next Review</p>
                    <p className="font-semibold">
                      {new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'documents' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Related Documents</h3>
                  <button
                    onClick={handleDownloadReport}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download All
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {mockDetails.attachments?.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-600" />
                        <div>
                          <p className="font-medium">{doc}</p>
                          <p className="text-sm text-gray-600">
                            {Math.floor(Math.random() * 500 + 100)} KB • {new Date(activity.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDocument(doc)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => showToast({
                            type: 'success',
                            title: 'Download Started',
                            message: `Downloading ${doc}...`
                          })}
                          className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {activity.type === 'certificate' && (
                  <div className="mt-6 p-6 bg-purple-50 rounded-lg text-center">
                    <Award className="w-12 h-12 text-purple-600 mx-auto mb-3" />
                    <h4 className="font-semibold mb-2">Compliance Certificate Available</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      This activity has been verified and a compliance certificate is ready for download.
                    </p>
                    <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                      Download Certificate
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'actions' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold mb-4">Available Actions</h3>
                
                {activity.status === 'in-progress' && (
                  <div className="space-y-4">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-yellow-800 mb-3">
                        This activity is currently in progress and requires your review before completion.
                      </p>
                      <div className="flex gap-3">
                        <button
                          onClick={handleApprove}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Approve & Complete
                        </button>
                        <button
                          onClick={handleRequestChanges}
                          className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          Request Changes
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <button
                    onClick={() => showToast({
                      type: 'info',
                      title: 'Scheduling',
                      message: 'Opening calendar to schedule follow-up...'
                    })}
                    className="w-full text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <h4 className="font-medium mb-1">Schedule Follow-up</h4>
                    <p className="text-sm text-gray-600">Set a reminder for the next review or audit</p>
                  </button>

                  <button
                    onClick={() => showToast({
                      type: 'info',
                      title: 'Sharing',
                      message: 'Opening share dialog...'
                    })}
                    className="w-full text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <h4 className="font-medium mb-1">Share with Team</h4>
                    <p className="text-sm text-gray-600">Send this report to relevant stakeholders</p>
                  </button>

                  <button
                    onClick={() => showToast({
                      type: 'info',
                      title: 'Archive',
                      message: 'Activity has been archived.'
                    })}
                    className="w-full text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <h4 className="font-medium mb-1">Archive Activity</h4>
                    <p className="text-sm text-gray-600">Move this activity to the archive</p>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-6 bg-gray-50">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Activity ID: {activity.id} • Last modified: {new Date().toLocaleString()}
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

      {/* Document Viewer Modal */}
      {showDocumentViewer && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full h-[80vh] overflow-hidden">
            <div className="bg-gray-100 p-4 flex justify-between items-center">
              <h3 className="font-semibold">{selectedDocument}</h3>
              <button
                onClick={() => {
                  setShowDocumentViewer(false);
                  setSelectedDocument(null);
                }}
                className="text-gray-600 hover:text-gray-800"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8 h-full overflow-auto">
              <div className="bg-gray-50 rounded-lg p-12 text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Document preview would appear here</p>
                <p className="text-sm text-gray-500 mt-2">
                  In a real implementation, this would display the actual document content
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};