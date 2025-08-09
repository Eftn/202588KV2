import React, { useState } from 'react';
import { AppealsDashboard } from './AppealsDashboard';
import { ComplianceDashboard } from './ComplianceDashboard';

export const DashboardTest: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'appeals' | 'compliance'>('appeals');

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Tab Navigation */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('appeals')}
              className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'appeals'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Appeals Dashboard
            </button>
            <button
              onClick={() => setActiveTab('compliance')}
              className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'compliance'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Compliance Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto">
        {activeTab === 'appeals' ? <AppealsDashboard /> : <ComplianceDashboard />}
      </div>

      {/* Test Instructions */}
      <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm">
        <h3 className="font-semibold mb-2">Interactive Features to Test:</h3>
        <ul className="text-sm space-y-1 text-gray-600">
          <li>✓ Click on overview cards to see detailed views</li>
          <li>✓ Click table action buttons (Review, View, Re-appeal)</li>
          <li>✓ Click on AI agent performance bars</li>
          <li>✓ Test export functionality</li>
          <li>✓ Interact with compliance categories</li>
          <li>✓ Click and manage AI agent alerts</li>
          <li>✓ View activity reports and certificates</li>
          <li>✓ Check real-time update indicators</li>
        </ul>
      </div>
    </div>
  );
};