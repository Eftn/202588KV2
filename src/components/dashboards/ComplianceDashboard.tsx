import React, { useState, useEffect } from 'react';
import { kokaviyahsGuardDataService } from '../../services/KokaviyahsGuardDataService';
import { ComplianceDetailModal } from './compliance/ComplianceDetailModal';
import { CategoryDetailModal } from './compliance/CategoryDetailModal';
import { ActivityDetailModal } from './compliance/ActivityDetailModal';
import { showToast } from '../ErrorHandling';
import { Shield, AlertTriangle, FileText, TrendingUp, ChevronRight, Download, Bell } from 'lucide-react';
import { useMonitoring } from '../../contexts/MonitoringContext';

interface Activity {
  id: string;
  date: string;
  activity: string;
  category: string;
  aiAgent: string;
  status: 'completed' | 'in-progress' | 'pending';
  type: 'report' | 'review' | 'certificate' | 'audit' | 'training';
}

interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info';
  agent: string;
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  timestamp: string;
  acknowledged: boolean;
}

export const ComplianceDashboard: React.FC = () => {
  const [complianceData, setComplianceData] = useState<any>({});
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  
  // Use monitoring context for real-time updates
  const { latestResults, isRunning, activeAgents } = useMonitoring();
  const [showComplianceDetail, setShowComplianceDetail] = useState(false);
  const [showCategoryDetail, setShowCategoryDetail] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedCategoryScore, setSelectedCategoryScore] = useState<number>(0);
  const [showActivityDetail, setShowActivityDetail] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      type: 'error',
      agent: 'Rule Ranger',
      title: 'Rule Ranger Alert',
      message: 'New CMS regulation update requires policy revision',
      priority: 'high',
      timestamp: new Date().toISOString(),
      acknowledged: false
    },
    {
      id: '2',
      type: 'warning',
      agent: 'Audit Ace',
      title: 'Audit Ace Notice',
      message: 'Upcoming HIPAA audit scheduled for next week',
      priority: 'medium',
      timestamp: new Date().toISOString(),
      acknowledged: false
    },
    {
      id: '3',
      type: 'info',
      agent: 'Policy Pro',
      title: 'Policy Pro Update',
      message: '3 policies updated to reflect new guidelines',
      priority: 'low',
      timestamp: new Date().toISOString(),
      acknowledged: false
    }
  ]);
  const [sortedAlerts, setSortedAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    // Get initial data instantly
    const initialData = kokaviyahsGuardDataService.getComplianceData();
    setComplianceData(initialData);
    
    // Subscribe to real-time updates
    const unsubscribe = kokaviyahsGuardDataService.subscribeToComplianceData((data) => {
      setComplianceData(data);
      setLastUpdate(new Date());
    });

    return () => unsubscribe();
  }, []);

  // React to monitoring system updates
  useEffect(() => {
    if (latestResults.size > 0) {
      console.log('[ComplianceDashboard] Monitoring system detected updates');
      
      // Check if compliance dashboard monitoring found issues
      const complianceResult = latestResults.get('compliance');
      if (complianceResult) {
        console.log('[ComplianceDashboard] Compliance monitoring result:', complianceResult);
        
        // If monitoring found static data issues, refresh the data
        if (complianceResult.issuesFound.some(issue => issue.type === 'static_data')) {
          console.log('[ComplianceDashboard] Static data issues detected, refreshing...');
          const freshData = kokaviyahsGuardDataService.getComplianceData();
          setComplianceData(freshData);
          setLastUpdate(new Date());
        }
      }
    }
  }, [latestResults]);

  useEffect(() => {
    // Sort alerts by priority
    const sorted = [...alerts].sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    setSortedAlerts(sorted);
  }, [alerts]);

  const handleComplianceScoreClick = () => {
    setShowComplianceDetail(true);
  };

  const handleCategoryClick = (category: string, score: number) => {
    setSelectedCategory(category);
    setSelectedCategoryScore(score);
    setShowCategoryDetail(true);
  };

  const handleAlertClick = (alert: Alert) => {
    // Mark alert as acknowledged
    setAlerts(prev => prev.map(a => 
      a.id === alert.id ? { ...a, acknowledged: true } : a
    ));

    showToast({
      type: 'info',
      title: 'Alert Details',
      message: `${alert.title}: ${alert.message}`
    });
  };

  const handleAlertAction = (alert: Alert, action: string) => {
    switch (action) {
      case 'acknowledge':
        setAlerts(prev => prev.map(a => 
          a.id === alert.id ? { ...a, acknowledged: true } : a
        ));
        showToast({
          type: 'success',
          title: 'Alert Acknowledged',
          message: `${alert.title} has been acknowledged.`
        });
        break;
      case 'dismiss':
        setAlerts(prev => prev.filter(a => a.id !== alert.id));
        showToast({
          type: 'info',
          title: 'Alert Dismissed',
          message: `${alert.title} has been dismissed.`
        });
        break;
      case 'action':
        showToast({
          type: 'info',
          title: 'Action Initiated',
          message: `Taking action on ${alert.title}...`
        });
        break;
    }
  };

  const handleActivityAction = (action: string, activity: any) => {
    const activityData: Activity = {
      id: `ACT-${Date.now()}`,
      date: activity.date || '2024-01-15',
      activity: activity.activity || 'Policy Review',
      category: activity.category || 'HIPAA',
      aiAgent: activity.aiAgent || 'Policy Pro',
      status: activity.status === 'Completed' ? 'completed' : 
              activity.status === 'In Progress' ? 'in-progress' : 'pending',
      type: action === 'View Report' ? 'report' : 
            action === 'Certificate' ? 'certificate' : 'review'
    };

    setSelectedActivity(activityData);
    setShowActivityDetail(true);
  };

  const handleExportData = () => {
    const exportData = {
      overallCompliance: complianceData.overallCompliance || 98.5,
      activeViolations: complianceData.activeViolations || 3,
      pendingAudits: complianceData.pendingAudits || 7,
      riskLevel: complianceData.riskLevel || 'Low',
      categoryCompliance: complianceData.categoryCompliance || {},
      exportDate: new Date().toISOString()
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compliance_dashboard_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      title: 'Export Successful',
      message: 'Compliance dashboard data exported successfully.'
    });
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error':
        return '⚠️';
      case 'warning':
        return '⚡';
      case 'info':
        return 'ℹ️';
      default:
        return '📌';
    }
  };

  const getAlertBgColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'bg-red-50 hover:bg-red-100';
      case 'warning':
        return 'bg-yellow-50 hover:bg-yellow-100';
      case 'info':
        return 'bg-blue-50 hover:bg-blue-100';
      default:
        return 'bg-gray-50 hover:bg-gray-100';
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Compliance Dashboard</h1>
        <button
          onClick={handleExportData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export Data
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Compliance Score - Clickable */}
        <div 
          className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={handleComplianceScoreClick}
        >
          <h2 className="text-lg font-semibold mb-2">Overall Compliance</h2>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600">{complianceData.overallCompliance || 98.5}%</div>
            <p className="text-gray-600 mt-1">Compliant</p>
            <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-600">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span>Click for details</span>
            </div>
          </div>
        </div>

        {/* Active Violations */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-2">Active Violations</h2>
          <div className="text-center">
            <div className="text-4xl font-bold text-red-600">{complianceData.activeViolations || 3}</div>
            <p className="text-gray-600 mt-1">Requires Action</p>
          </div>
        </div>

        {/* Pending Audits */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-2">Pending Audits</h2>
          <div className="text-center">
            <div className="text-4xl font-bold text-yellow-600">{complianceData.pendingAudits || 7}</div>
            <p className="text-gray-600 mt-1">In Progress</p>
          </div>
        </div>

        {/* Risk Level */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-2">Risk Level</h2>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600">{complianceData.riskLevel || 'Low'}</div>
            <p className="text-gray-600 mt-1">Well Managed</p>
          </div>
        </div>

        {/* Compliance by Category - Clickable */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Compliance by Category</h2>
          <div className="space-y-3">
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => handleCategoryClick('HIPAA', complianceData.categoryCompliance?.hipaa || 100)}
            >
              <div className="flex justify-between mb-1">
                <span className="font-medium">HIPAA</span>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">{complianceData.categoryCompliance?.hipaa || 100}%</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full transition-all duration-500" style={{ width: `${complianceData.categoryCompliance?.hipaa || 100}%` }}></div>
              </div>
            </div>
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => handleCategoryClick('Medicare/Medicaid', complianceData.categoryCompliance?.medicare || 98)}
            >
              <div className="flex justify-between mb-1">
                <span className="font-medium">Medicare/Medicaid</span>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">{complianceData.categoryCompliance?.medicare || 98}%</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full transition-all duration-500" style={{ width: `${complianceData.categoryCompliance?.medicare || 98}%` }}></div>
              </div>
            </div>
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => handleCategoryClick('State Regulations', complianceData.categoryCompliance?.stateRegulations || 95)}
            >
              <div className="flex justify-between mb-1">
                <span className="font-medium">State Regulations</span>
                <div className="flex items-center gap-2">
                  <span className="text-yellow-600">{complianceData.categoryCompliance?.stateRegulations || 95}%</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-yellow-600 h-2 rounded-full transition-all duration-500" style={{ width: `${complianceData.categoryCompliance?.stateRegulations || 95}%` }}></div>
              </div>
            </div>
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => handleCategoryClick('Coding Standards', complianceData.categoryCompliance?.codingStandards || 99)}
            >
              <div className="flex justify-between mb-1">
                <span className="font-medium">Coding Standards</span>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">{complianceData.categoryCompliance?.codingStandards || 99}%</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full transition-all duration-500" style={{ width: `${complianceData.categoryCompliance?.codingStandards || 99}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Agent Alerts - Interactive */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">AI Agent Alerts</h2>
            <button
              onClick={() => {
                const sorted = [...sortedAlerts].reverse();
                setSortedAlerts(sorted);
              }}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Sort by Priority
            </button>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {sortedAlerts.map((alert) => (
              <div 
                key={alert.id}
                className={`flex items-start space-x-3 p-3 rounded cursor-pointer transition-all ${getAlertBgColor(alert.type)} ${
                  alert.acknowledged ? 'opacity-60' : ''
                }`}
                onClick={() => handleAlertClick(alert)}
              >
                <span className="text-xl">{getAlertIcon(alert.type)}</span>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{alert.title}</p>
                      <p className="text-sm text-gray-600">{alert.message}</p>
                    </div>
                    <div className="flex gap-1">
                      {!alert.acknowledged && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAlertAction(alert, 'acknowledge');
                          }}
                          className="p-1 hover:bg-white hover:bg-opacity-50 rounded"
                          title="Acknowledge"
                        >
                          <Bell className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAlertAction(alert, 'dismiss');
                        }}
                        className="p-1 hover:bg-white hover:bg-opacity-50 rounded"
                        title="Dismiss"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Compliance Activities - Enhanced */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-4">
          <h2 className="text-xl font-semibold mb-4">Recent Compliance Activities</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Date</th>
                  <th className="text-left py-2">Activity</th>
                  <th className="text-left py-2">Category</th>
                  <th className="text-left py-2">AI Agent</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b hover:bg-gray-50">
                  <td className="py-2">2024-01-15</td>
                  <td className="py-2">Policy Review</td>
                  <td className="py-2">HIPAA</td>
                  <td className="py-2">Policy Pro</td>
                  <td className="py-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">Completed</span>
                  </td>
                  <td className="py-2">
                    <button 
                      onClick={() => handleActivityAction('View Report', {
                        date: '2024-01-15',
                        activity: 'Policy Review',
                        category: 'HIPAA',
                        aiAgent: 'Policy Pro',
                        status: 'Completed'
                      })}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Report
                    </button>
                  </td>
                </tr>
                <tr className="border-b hover:bg-gray-50">
                  <td className="py-2">2024-01-14</td>
                  <td className="py-2">Risk Assessment</td>
                  <td className="py-2">Medicare</td>
                  <td className="py-2">Risk Radar</td>
                  <td className="py-2">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">In Progress</span>
                  </td>
                  <td className="py-2">
                    <button 
                      onClick={() => handleActivityAction('Review', {
                        date: '2024-01-14',
                        activity: 'Risk Assessment',
                        category: 'Medicare',
                        aiAgent: 'Risk Radar',
                        status: 'In Progress'
                      })}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Review
                    </button>
                  </td>
                </tr>
                <tr className="border-b hover:bg-gray-50">
                  <td className="py-2">2024-01-13</td>
                  <td className="py-2">Compliance Training</td>
                  <td className="py-2">General</td>
                  <td className="py-2">Compliance Cop</td>
                  <td className="py-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">Completed</span>
                  </td>
                  <td className="py-2">
                    <button 
                      onClick={() => handleActivityAction('Certificate', {
                        date: '2024-01-13',
                        activity: 'Compliance Training',
                        category: 'General',
                        aiAgent: 'Compliance Cop',
                        status: 'Completed'
                      })}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Certificate
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ComplianceDetailModal
        isOpen={showComplianceDetail}
        onClose={() => setShowComplianceDetail(false)}
        complianceScore={complianceData.overallCompliance || 98.5}
        violations={complianceData.activeViolations || 3}
        audits={complianceData.pendingAudits || 7}
        riskLevel={complianceData.riskLevel || 'Low'}
      />

      <CategoryDetailModal
        isOpen={showCategoryDetail}
        onClose={() => setShowCategoryDetail(false)}
        category={selectedCategory}
        complianceScore={selectedCategoryScore}
      />

      {selectedActivity && (
        <ActivityDetailModal
          isOpen={showActivityDetail}
          onClose={() => {
            setShowActivityDetail(false);
            setSelectedActivity(null);
          }}
          activity={selectedActivity}
        />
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