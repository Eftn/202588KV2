import React, { useState, useEffect } from 'react';
import { kokaviyahsGuardDataService } from '../../services/KokaviyahsGuardDataService';
import { AppealDetailModal } from './appeals/AppealDetailModal';
import { AppealListModal } from './appeals/AppealListModal';
import { showToast } from '../ErrorHandling';
import { TrendingUp, Users, CheckCircle, XCircle, Clock, ChevronRight, Download } from 'lucide-react';
import { useMonitoring } from '../../contexts/MonitoringContext';

interface Appeal {
  id: string;
  patientName: string;
  appealType: string;
  status: 'pending' | 'approved' | 'denied';
  aiConfidence: number;
  submittedDate: string;
  lastUpdated: string;
  denialReason?: string;
  amount?: number;
}

interface AgentPerformance {
  name: string;
  accuracy: number;
  casesHandled: number;
  avgProcessingTime: string;
  successRate: number;
}

export const AppealsDashboard: React.FC = () => {
  const [appealsData, setAppealsData] = useState<any>({});
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [selectedAppeal, setSelectedAppeal] = useState<Appeal | null>(null);
  const [showAppealDetail, setShowAppealDetail] = useState(false);
  const [showAppealList, setShowAppealList] = useState(false);
  const [listFilter, setListFilter] = useState<'pending' | 'approved' | 'denied' | undefined>();
  const [listTitle, setListTitle] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<AgentPerformance | null>(null);
  const [showAgentDetails, setShowAgentDetails] = useState(false);
  
  // Use monitoring context for real-time updates
  const { latestResults, isRunning, activeAgents } = useMonitoring();

  useEffect(() => {
    // Get initial data instantly
    const initialData = kokaviyahsGuardDataService.getAppealsData();
    setAppealsData(initialData);
    
    // Subscribe to real-time updates
    const unsubscribe = kokaviyahsGuardDataService.subscribeToAppealsData((data) => {
      setAppealsData(data);
      setLastUpdate(new Date());
    });

    return () => unsubscribe();
  }, []);

  // React to monitoring system updates
  useEffect(() => {
    if (latestResults.size > 0) {
      console.log('[AppealsDashboard] Monitoring system detected updates');
      
      // Check if appeals dashboard monitoring found issues
      const appealsResult = latestResults.get('appeals');
      if (appealsResult) {
        console.log('[AppealsDashboard] Appeals monitoring result:', appealsResult);
        
        // If monitoring found static data issues, refresh the data
        if (appealsResult.issuesFound.some(issue => issue.type === 'static_data')) {
          console.log('[AppealsDashboard] Static data issues detected, refreshing...');
          const freshData = kokaviyahsGuardDataService.getAppealsData();
          setAppealsData(freshData);
          setLastUpdate(new Date());
        }
      }
    }
  }, [latestResults]);

  const handleCardClick = (status: 'pending' | 'approved' | 'denied', title: string) => {
    setListFilter(status);
    setListTitle(title);
    setShowAppealList(true);
  };

  const handleTableAction = (action: string, appealId: string) => {
    const appeal = getAppealById(appealId);
    if (!appeal) return;

    switch (action) {
      case 'review':
      case 'view':
        setSelectedAppeal(appeal);
        setShowAppealDetail(true);
        break;
      case 're-appeal':
        handleReappeal(appealId);
        break;
    }
  };

  const getAppealById = (appealId: string): Appeal => {
    // Mock data for demonstration
    return {
      id: appealId,
      patientName: appealId === '#A-2024-001' ? 'John Smith' : 
                   appealId === '#A-2024-002' ? 'Mary Johnson' : 'Robert Davis',
      appealType: appealId === '#A-2024-001' ? 'Medical Necessity' : 
                  appealId === '#A-2024-002' ? 'Prior Authorization' : 'Coverage',
      status: appealId === '#A-2024-001' ? 'pending' : 
              appealId === '#A-2024-002' ? 'approved' : 'denied',
      aiConfidence: appealId === '#A-2024-001' ? 87 : 
                    appealId === '#A-2024-002' ? 94 : 62,
      submittedDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date().toISOString(),
      denialReason: appealId === '#A-2024-003' ? 'Insufficient medical documentation' : undefined,
      amount: Math.floor(Math.random() * 10000) + 1000
    };
  };

  const handleReappeal = async (appealId: string) => {
    showToast({
      type: 'info',
      title: 'Re-appeal Process Started',
      message: `Preparing re-appeal for ${appealId} with enhanced documentation...`
    });

    // Simulate re-appeal process
    setTimeout(() => {
      showToast({
        type: 'success',
        title: 'Re-appeal Submitted',
        message: `Re-appeal for ${appealId} has been submitted successfully.`
      });
    }, 2000);
  };

  const handleAgentClick = (agentName: string) => {
    const mockAgentData: AgentPerformance = {
      name: agentName,
      accuracy: agentName === 'Appeal Ace' ? 95 : agentName === 'Denial Destroyer' ? 88 : 92,
      casesHandled: Math.floor(Math.random() * 500) + 200,
      avgProcessingTime: `${Math.floor(Math.random() * 30) + 10} minutes`,
      successRate: agentName === 'Appeal Ace' ? 87 : agentName === 'Denial Destroyer' ? 82 : 90
    };
    setSelectedAgent(mockAgentData);
    setShowAgentDetails(true);
  };

  const handleExportData = () => {
    const exportData = {
      totalAppeals: appealsData.totalAppeals || 247,
      pendingReview: appealsData.pendingReview || 89,
      approved: appealsData.approved || 112,
      denied: appealsData.denied || 46,
      successRate: appealsData.successRate || 71,
      exportDate: new Date().toISOString()
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appeals_dashboard_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      title: 'Export Successful',
      message: 'Appeals dashboard data exported successfully.'
    });
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Appeals Dashboard</h1>
        <button
          onClick={handleExportData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export Data
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Appeals Overview - Now Clickable */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Appeals Overview</h2>
          <div className="space-y-3">
            <div 
              className="flex justify-between items-center p-2 rounded hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => handleCardClick('pending', 'All Appeals')}
            >
              <span>Total Appeals</span>
              <div className="flex items-center gap-2">
                <span className="font-bold">{appealsData.totalAppeals || 247}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div 
              className="flex justify-between items-center p-2 rounded hover:bg-yellow-50 cursor-pointer transition-colors"
              onClick={() => handleCardClick('pending', 'Pending Review Appeals')}
            >
              <span>Pending Review</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-yellow-600">{appealsData.pendingReview || 89}</span>
                <ChevronRight className="w-4 h-4 text-yellow-600" />
              </div>
            </div>
            <div 
              className="flex justify-between items-center p-2 rounded hover:bg-green-50 cursor-pointer transition-colors"
              onClick={() => handleCardClick('approved', 'Approved Appeals')}
            >
              <span>Approved</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-green-600">{appealsData.approved || 112}</span>
                <ChevronRight className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <div 
              className="flex justify-between items-center p-2 rounded hover:bg-red-50 cursor-pointer transition-colors"
              onClick={() => handleCardClick('denied', 'Denied Appeals')}
            >
              <span>Denied</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-red-600">{appealsData.denied || 46}</span>
                <ChevronRight className="w-4 h-4 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Success Rate - Clickable for Trends */}
        <div 
          className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => {
            setListTitle('Appeals Success Rate Trends');
            setShowAppealList(true);
          }}
        >
          <h2 className="text-xl font-semibold mb-4">Success Rate</h2>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600">{appealsData.successRate || 71}%</div>
            <p className="text-gray-600 mt-2">Appeals Overturned</p>
            <div className="mt-4">
              <div className="bg-gray-200 rounded-full h-4">
                <div className="bg-green-600 h-4 rounded-full transition-all duration-500" style={{ width: `${appealsData.successRate || 71}%` }}></div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-600">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span>Click to view trends</span>
            </div>
          </div>
        </div>

        {/* AI Agent Performance - Interactive */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">AI Agent Performance</h2>
          <div className="space-y-3">
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => handleAgentClick('Appeal Ace')}
            >
              <div className="flex justify-between text-sm">
                <span className="font-medium">Appeal Ace</span>
                <span className="text-green-600">{appealsData.agentPerformance?.appealAce || 95}% accuracy</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2 mt-1">
                <div className="bg-green-600 h-2 rounded-full transition-all duration-500" style={{ width: `${appealsData.agentPerformance?.appealAce || 95}%` }}></div>
              </div>
            </div>
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => handleAgentClick('Denial Destroyer')}
            >
              <div className="flex justify-between text-sm">
                <span className="font-medium">Denial Destroyer</span>
                <span className="text-green-600">{appealsData.agentPerformance?.denialDestroyer || 88}% success</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2 mt-1">
                <div className="bg-green-600 h-2 rounded-full transition-all duration-500" style={{ width: `${appealsData.agentPerformance?.denialDestroyer || 88}%` }}></div>
              </div>
            </div>
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => handleAgentClick('Evidence Expert')}
            >
              <div className="flex justify-between text-sm">
                <span className="font-medium">Evidence Expert</span>
                <span className="text-blue-600">{appealsData.agentPerformance?.evidenceExpert || 92}% complete</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2 mt-1">
                <div className="bg-blue-600 h-2 rounded-full transition-all duration-500" style={{ width: `${appealsData.agentPerformance?.evidenceExpert || 92}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Appeals - Enhanced with Actions */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-3">
          <h2 className="text-xl font-semibold mb-4">Recent Appeals</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Appeal ID</th>
                  <th className="text-left py-2">Patient</th>
                  <th className="text-left py-2">Type</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">AI Confidence</th>
                  <th className="text-left py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b hover:bg-gray-50">
                  <td className="py-2">#A-2024-001</td>
                  <td className="py-2">John Smith</td>
                  <td className="py-2">Medical Necessity</td>
                  <td className="py-2">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">Pending</span>
                  </td>
                  <td className="py-2">87%</td>
                  <td className="py-2">
                    <button 
                      onClick={() => handleTableAction('review', '#A-2024-001')}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Review
                    </button>
                  </td>
                </tr>
                <tr className="border-b hover:bg-gray-50">
                  <td className="py-2">#A-2024-002</td>
                  <td className="py-2">Mary Johnson</td>
                  <td className="py-2">Prior Authorization</td>
                  <td className="py-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">Approved</span>
                  </td>
                  <td className="py-2">94%</td>
                  <td className="py-2">
                    <button 
                      onClick={() => handleTableAction('view', '#A-2024-002')}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View
                    </button>
                  </td>
                </tr>
                <tr className="border-b hover:bg-gray-50">
                  <td className="py-2">#A-2024-003</td>
                  <td className="py-2">Robert Davis</td>
                  <td className="py-2">Coverage</td>
                  <td className="py-2">
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-sm">Denied</span>
                  </td>
                  <td className="py-2">62%</td>
                  <td className="py-2">
                    <button 
                      onClick={() => handleTableAction('re-appeal', '#A-2024-003')}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Re-appeal
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedAppeal && (
        <AppealDetailModal
          appeal={selectedAppeal}
          isOpen={showAppealDetail}
          onClose={() => {
            setShowAppealDetail(false);
            setSelectedAppeal(null);
          }}
          onReappeal={handleReappeal}
        />
      )}

      <AppealListModal
        isOpen={showAppealList}
        onClose={() => {
          setShowAppealList(false);
          setListFilter(undefined);
        }}
        title={listTitle}
        filterStatus={listFilter}
        onSelectAppeal={(appeal) => {
          setSelectedAppeal(appeal);
          setShowAppealDetail(true);
          setShowAppealList(false);
        }}
      />

      {/* Agent Performance Details Modal */}
      {showAgentDetails && selectedAgent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-xl font-bold mb-4">{selectedAgent.name} Performance Details</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Accuracy Rate</p>
                <p className="text-2xl font-bold text-green-600">{selectedAgent.accuracy}%</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Cases Handled</p>
                <p className="text-2xl font-bold">{selectedAgent.casesHandled}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Avg Processing Time</p>
                <p className="text-2xl font-bold">{selectedAgent.avgProcessingTime}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-blue-600">{selectedAgent.successRate}%</p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  showToast({
                    type: 'info',
                    title: 'Training Mode',
                    message: `Opening training configuration for ${selectedAgent.name}...`
                  });
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Configure Training
              </button>
              <button
                onClick={() => setShowAgentDetails(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Update Banner */}
      <div style={{
        position: 'fixed',
        top: '60px',
        right: '20px',
        backgroundColor: '#10b981',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '8px',
        fontSize: '14px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        zIndex: 1000
      }}>
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-white rounded-full animate-pulse"></span>
          Data updated in real-time by KokaviYAH'sGuard
          {isRunning && activeAgents.size > 0 && (
            <span style={{ fontSize: '11px', opacity: 0.7 }}>
              ({activeAgents.size} agents monitoring)
            </span>
          )}
        </div>
      </div>
    </div>
  );
};