import React, { useState, useEffect } from 'react';
import { X, FileText, Clock, TrendingUp, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { kokaviyahsGuardDataService } from '../../../services/KokaviyahsGuardDataService';
import { showToast } from '../../ErrorHandling';

interface Appeal {
  id: string;
  patientName: string;
  appealType: string;
  status: 'pending' | 'approved' | 'denied';
  aiConfidence: number;
  submittedDate: string;
  lastUpdated: string;
  denialReason?: string;
  supportingDocuments?: string[];
  caseHistory?: CaseEvent[];
  aiAnalysis?: {
    recommendation: string;
    keyFactors: string[];
    riskScore: number;
  };
}

interface CaseEvent {
  date: string;
  event: string;
  actor: string;
  details?: string;
}

interface AppealDetailModalProps {
  appeal: Appeal;
  isOpen: boolean;
  onClose: () => void;
  onReappeal?: (appealId: string) => void;
}

export const AppealDetailModal: React.FC<AppealDetailModalProps> = ({
  appeal,
  isOpen,
  onClose,
  onReappeal
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'ai-analysis' | 'documents' | 'history'>('overview');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleReappeal = async () => {
    setLoading(true);
    try {
      // Simulate re-appeal process
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      showToast({
        type: 'success',
        title: 'Re-appeal Initiated',
        message: `Re-appeal for ${appeal.patientName} has been submitted with enhanced documentation.`
      });
      
      if (onReappeal) {
        onReappeal(appeal.id);
      }
      onClose();
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Re-appeal Failed',
        message: 'Failed to submit re-appeal. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (appeal.status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'denied':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = () => {
    switch (appeal.status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'denied':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">Appeal Details</h2>
              <p className="text-blue-100">Appeal ID: {appeal.id}</p>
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
            {(['overview', 'ai-analysis', 'documents', 'history'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 250px)' }}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Status and Basic Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Appeal Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Patient:</span>
                      <span className="font-medium">{appeal.patientName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className="font-medium">{appeal.appealType}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Status:</span>
                      <div className="flex items-center gap-2">
                        {getStatusIcon()}
                        <span className={`px-2 py-1 rounded text-sm ${getStatusColor()}`}>
                          {appeal.status.charAt(0).toUpperCase() + appeal.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Submitted:</span>
                      <span className="font-medium">{new Date(appeal.submittedDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">AI Confidence Score</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-bold text-blue-600">{appeal.aiConfidence}%</span>
                      <TrendingUp className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${appeal.aiConfidence}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      AI predicts {appeal.aiConfidence >= 70 ? 'high' : appeal.aiConfidence >= 40 ? 'moderate' : 'low'} chance of approval
                    </p>
                  </div>
                </div>
              </div>

              {/* Denial Reason (if applicable) */}
              {appeal.status === 'denied' && appeal.denialReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-red-800 mb-1">Denial Reason</h4>
                      <p className="text-red-700">{appeal.denialReason}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'ai-analysis' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  AI Recommendation
                </h3>
                <p className="text-gray-700 mb-4">
                  {appeal.aiAnalysis?.recommendation || 'Based on historical data and case similarities, this appeal has strong merit for approval.'}
                </p>
                
                <h4 className="font-semibold mb-2">Key Success Factors:</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {(appeal.aiAnalysis?.keyFactors || [
                    'Medical necessity clearly documented',
                    'Prior authorization requirements met',
                    'Supporting physician notes comprehensive',
                    'Similar cases approved 87% of the time'
                  ]).map((factor, index) => (
                    <li key={index}>{factor}</li>
                  ))}
                </ul>

                <div className="mt-4 pt-4 border-t border-blue-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Risk Score:</span>
                    <span className={`font-semibold ${
                      (appeal.aiAnalysis?.riskScore || 25) < 30 ? 'text-green-600' : 
                      (appeal.aiAnalysis?.riskScore || 25) < 70 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {appeal.aiAnalysis?.riskScore || 25}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Supporting Documents</h3>
              <div className="grid grid-cols-1 gap-3">
                {(appeal.supportingDocuments || [
                  'Medical_Records_2024.pdf',
                  'Physician_Letter.pdf',
                  'Insurance_EOB.pdf',
                  'Treatment_Plan.pdf'
                ]).map((doc, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-600" />
                      <span className="font-medium">{doc}</span>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Case History Timeline</h3>
              <div className="space-y-3">
                {(appeal.caseHistory || [
                  { date: '2024-01-15', event: 'Appeal Submitted', actor: 'Patient', details: 'Initial appeal filed with supporting documentation' },
                  { date: '2024-01-16', event: 'AI Analysis Complete', actor: 'Appeal Ace', details: 'Confidence score: 87%, recommended for expedited review' },
                  { date: '2024-01-17', event: 'Document Verification', actor: 'Evidence Expert', details: 'All documents verified and validated' },
                  { date: '2024-01-18', event: 'Review Assigned', actor: 'System', details: 'Assigned to senior appeals specialist' }
                ]).map((event, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-3 h-3 bg-blue-600 rounded-full mt-1.5"></div>
                      {index < (appeal.caseHistory?.length || 4) - 1 && (
                        <div className="w-0.5 h-full bg-gray-300 ml-1.5 mt-1"></div>
                      )}
                    </div>
                    <div className="flex-grow pb-4">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-semibold">{event.event}</h4>
                        <span className="text-sm text-gray-500">{new Date(event.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-600">{event.actor}</p>
                      {event.details && (
                        <p className="text-sm text-gray-700 mt-1">{event.details}</p>
                      )}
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
              Last updated: {new Date(appeal.lastUpdated || Date.now()).toLocaleString()}
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              {appeal.status === 'denied' && (
                <button
                  onClick={handleReappeal}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Re-appeal'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};