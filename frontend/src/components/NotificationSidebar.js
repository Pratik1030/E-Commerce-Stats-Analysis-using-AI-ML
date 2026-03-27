import React from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { 
  BellIcon, 
  ShoppingCartIcon, 
  TrashIcon, 
  CreditCardIcon,
  XMarkIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const NotificationSidebar = ({ isOpen }) => {
  const { notifications, removeNotification, clearAllNotifications } = useNotifications();

  const getNotificationIcon = (type, icon) => {
    const iconClass = "w-6 h-6";
    
    if (icon === 'cart-add') {
      return <ShoppingCartIcon className={`${iconClass} text-green-600`} />;
    }
    if (icon === 'cart-remove') {
      return <TrashIcon className={`${iconClass} text-red-600`} />;
    }
    if (icon === 'purchase') {
      return <CreditCardIcon className={`${iconClass} text-blue-600`} />;
    }
    if (icon === 'error') {
      return <ExclamationTriangleIcon className={`${iconClass} text-red-600`} />;
    }
    
    return <BellIcon className={`${iconClass} text-gray-600`} />;
  };

  const getNotificationBackground = (type, alert) => {
    if (alert) {
      return 'bg-red-50 border-l-4 border-red-400';
    }
    
    switch (type) {
      case 'success':
        return 'bg-green-50 border-l-4 border-green-400';
      case 'warning':
        return 'bg-yellow-50 border-l-4 border-yellow-400';
      case 'error':
        return 'bg-red-50 border-l-4 border-red-400';
      default:
        return 'bg-blue-50 border-l-4 border-blue-400';
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now - time;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins === 1) return '1 minute ago';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    return time.toLocaleDateString();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-16 h-full w-80 bg-white shadow-xl border-l border-gray-200 z-40">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <BellIcon className="w-5 h-5 text-gray-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">
                Real-time Notifications
              </h3>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {notifications.length}
            </span>
          </div>
          
          {notifications.length > 0 && (
            <button
              onClick={clearAllNotifications}
              className="mt-2 text-sm text-red-600 hover:text-red-800"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <BellIcon className="w-12 h-12 mb-4 text-gray-300" />
              <p className="text-center">No notifications yet</p>
              <p className="text-sm text-center mt-1">
                Track events to see real-time updates
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-slide-in p-4 rounded-lg shadow-sm ${getNotificationBackground(
                    notification.type,
                    notification.alert
                  )}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-3">
                        {getNotificationIcon(notification.type, notification.icon)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className={`text-sm font-semibold ${
                            notification.alert 
                              ? 'text-red-800 animate-pulse-once' 
                              : notification.type === 'success' 
                                ? 'text-green-800'
                                : notification.type === 'warning'
                                  ? 'text-yellow-800'
                                  : notification.type === 'error'
                                    ? 'text-red-800'
                                    : 'text-blue-800'
                          }`}>
                            {notification.title}
                          </h4>
                        </div>
                        
                        <p className={`text-xs mt-1 ${
                          notification.alert 
                            ? 'text-red-700' 
                            : notification.type === 'success'
                              ? 'text-green-700'
                              : notification.type === 'warning'
                                ? 'text-yellow-700'
                                : notification.type === 'error'
                                  ? 'text-red-700'
                                  : 'text-blue-700'
                        }`}>
                          {notification.message}
                        </p>
                        
                        <p className="text-xs text-gray-500 mt-2">
                          {formatTimestamp(notification.timestamp)}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => removeNotification(notification.id)}
                      className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-600"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Special alert styling for cart removals */}
                  {notification.alert && (
                    <div className="mt-3 p-2 bg-red-100 rounded-md border border-red-200">
                      <div className="flex items-center">
                        <ExclamationTriangleIcon className="w-4 h-4 text-red-600 mr-2" />
                        <p className="text-xs text-red-700 font-medium">
                          Cart Abandonment Alert - Consider follow-up action!
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with stats */}
        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-semibold text-green-600">
                {notifications.filter(n => n.icon === 'cart-add').length}
              </div>
              <div className="text-xs text-gray-500">Cart Adds</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-red-600">
                {notifications.filter(n => n.icon === 'cart-remove').length}
              </div>
              <div className="text-xs text-gray-500">Cart Removals</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-blue-600">
                {notifications.filter(n => n.icon === 'purchase').length}
              </div>
              <div className="text-xs text-gray-500">Purchases</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSidebar;
