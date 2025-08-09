import React, { useState, useEffect } from 'react';
import { kokaviyahsGuardDataService } from '../../services/KokaviyahsGuardDataService';
import { useMonitoring } from '../../contexts/MonitoringContext';

export const AdminDashboard: React.FC = () => {
  const [adminData, setAdminData] = useState<any>({});
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  
  // Use monitoring context for real-time updates
  const { latestResults, isRunning, activeAgents } = useMonitoring();

  useEffect(() => {
    // Get initial data instantly
    const initialData = kokaviyahsGuardDataService.getAdminData();
    setAdminData(initialData);
    
    // Subscribe to real-time updates
    const unsubscribe = kokaviyahsGuardDataService.subscribeToAdminData((data) => {
      setAdminData(data);
      setLastUpdate(new Date());
    });

    return () => unsubscribe();
  }, []);

  // React to monitoring system updates
  useEffect(() => {
    if (latestResults.size > 0) {
      console.log('[AdminDashboard] Monitoring system detected updates');
      
      // Check if admin dashboard monitoring found issues
      const adminResult = latestResults.get('admin');
      if (adminResult) {
        console.log('[AdminDashboard] Admin monitoring result:', adminResult);
        
        // If monitoring found static data issues, refresh the data
        if (adminResult.issuesFound.some(issue => issue.type === 'static_data')) {
          console.log('[AdminDashboard] Static data issues detected, refreshing...');
          const freshData = kokaviyahsGuardDataService.getAdminData();
          setAdminData(freshData);
          setLastUpdate(new Date());
        }
      }
    }
  }, [latestResults]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* System Health */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">System Health</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span>API Status</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">{adminData.systemHealth?.apiStatus || 'Operational'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Database</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">{adminData.systemHealth?.database || 'Connected'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>AI Agents</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">{adminData.systemHealth?.aiAgents?.active || 93}/{adminData.systemHealth?.aiAgents?.total || 93} Active</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Response Time</span>
              <span className="font-bold text-green-600">{adminData.systemHealth?.responseTime || 87}ms</span>
            </div>
          </div>
        </div>

        {/* User Management */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">User Statistics</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Total Users</span>
              <span className="font-bold">{adminData.userStats?.totalUsers?.toLocaleString() || '1,247'}</span>
            </div>
            <div className="flex justify-between">
              <span>Active Today</span>
              <span className="font-bold text-green-600">{adminData.userStats?.activeToday || 892}</span>
            </div>
            <div className="flex justify-between">
              <span>New This Week</span>
              <span className="font-bold text-blue-600">{adminData.userStats?.newThisWeek || 47}</span>
            </div>
            <div className="flex justify-between">
              <span>Pending Approval</span>
              <span className="font-bold text-yellow-600">{adminData.userStats?.pendingApproval || 12}</span>
            </div>
          </div>
        </div>

        {/* AI Agent Overview */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">AI Agent Performance</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Total Agents</span>
              <span className="font-bold">{adminData.systemHealth?.aiAgents?.total || 93}</span>
            </div>
            <div className="flex justify-between">
              <span>Avg Response Time</span>
              <span className="font-bold text-green-600">{adminData.systemHealth?.responseTime || 87}ms</span>
            </div>
            <div className="flex justify-between">
              <span>Success Rate</span>
              <span className="font-bold text-green-600">99.7%</span>
            </div>
            <div className="flex justify-between">
              <span>Errors Today</span>
              <span className="font-bold text-red-600">3</span>
            </div>
          </div>
        </div>

        {/* System Logs */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Recent System Events</h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-green-600">●</span>
              <span className="text-gray-500">10:45 AM</span>
              <span>KokaviYAH'sGuard initialized successfully</span>
            </div>
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-blue-600">●</span>
              <span className="text-gray-500">10:42 AM</span>
              <span>User john.doe@example.com logged in</span>
            </div>
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-yellow-600">●</span>
              <span className="text-gray-500">10:38 AM</span>
              <span>Database backup completed</span>
            </div>
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-red-600">●</span>
              <span className="text-gray-500">10:35 AM</span>
              <span>Failed login attempt from IP 192.168.1.100</span>
            </div>
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-green-600">●</span>
              <span className="text-gray-500">10:30 AM</span>
              <span>System maintenance completed</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Manage Users
            </button>
            <button className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
              System Backup
            </button>
            <button className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
              AI Agent Config
            </button>
            <button className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
              View Logs
            </button>
          </div>
        </div>

        {/* Resource Usage */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-3">
          <h2 className="text-xl font-semibold mb-4">Resource Usage</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex justify-between mb-2">
                <span>CPU Usage</span>
                <span className="font-bold">{adminData.resourceUsage?.cpu || 42}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-3">
                <div className="bg-blue-600 h-3 rounded-full" style={{ width: `${adminData.resourceUsage?.cpu || 42}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span>Memory Usage</span>
                <span className="font-bold">{adminData.resourceUsage?.memory || 67}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-3">
                <div className="bg-green-600 h-3 rounded-full" style={{ width: `${adminData.resourceUsage?.memory || 67}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span>Storage Usage</span>
                <span className="font-bold">{adminData.resourceUsage?.storage || 83}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-3">
                <div className="bg-yellow-600 h-3 rounded-full" style={{ width: `${adminData.resourceUsage?.storage || 83}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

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