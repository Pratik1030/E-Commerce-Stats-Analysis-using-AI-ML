import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import EventTracker from './components/EventTracker';
import NotificationSidebar from './components/NotificationSidebar';
import { NotificationProvider } from './hooks/useNotifications';
import { ChartBarIcon, PlusCircleIcon } from '@heroicons/react/24/outline';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <ChartBarIcon className="h-8 w-8 text-blue-600 mr-3" />
                <h1 className="text-2xl font-bold text-gray-900">
                  E-Commerce Analytics
                </h1>
              </div>
              
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'dashboard'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <ChartBarIcon className="w-5 h-5 inline mr-2" />
                  Analytics Dashboard
                </button>
                
                <button
                  onClick={() => setActiveTab('tracker')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'tracker'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <PlusCircleIcon className="w-5 h-5 inline mr-2" />
                  Event Tracker
                </button>
              </nav>

              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {sidebarOpen ? 'Hide' : 'Show'} Notifications
              </button>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Main Content */}
          <main className={`flex-1 transition-all duration-300 ${
            sidebarOpen ? 'mr-80' : 'mr-0'
          }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'tracker' && <EventTracker />}
            </div>
          </main>

          {/* Notification Sidebar */}
          <NotificationSidebar isOpen={sidebarOpen} />
        </div>
      </div>
    </NotificationProvider>
  );
}

export default App;
