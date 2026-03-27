import React, { useState, useEffect } from 'react';
import AIInsights from './AIInsights';  
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { 
  getDashboardAnalytics,
  getTotalRevenue,
  getTopCartProducts,
  getTopPurchasedProducts,
  testBackendConnection
} from '../services/api';
import { 
  CurrencyDollarIcon,
  ShoppingCartIcon,
  UserGroupIcon,
  ArrowTrendingUpIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  ArrowPathIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [topPurchased, setTopPurchased] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState(null);
  
  // Date filter states
  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: ''
  });
  const [showDateFilter, setShowDateFilter] = useState(false);
  
  // Table limit states
  const [cartProductsLimit, setCartProductsLimit] = useState(5);
  const [purchasedProductsLimit, setPurchasedProductsLimit] = useState(5);
  
  // Debug logging
  console.log('Dashboard render - showDateFilter:', showDateFilter);
  console.log('Dashboard render - dateFilter:', dateFilter);

  const fetchDashboardData = async (customDateFilter = null) => {
    try {
      setLoading(true);
      setError(null);
      
      // First test backend connection
      console.log('Testing backend connection...');
      await testBackendConnection();
      console.log('Backend connection successful!');
      
      // Use custom date filter or current state
      const filterToUse = customDateFilter || dateFilter;
      const dateParams = {};
      
      if (filterToUse.startDate) {
        dateParams.startDate = filterToUse.startDate;
      }
      if (filterToUse.endDate) {
        dateParams.endDate = filterToUse.endDate;
      }
      
      const [dashboardResponse, topCartResponse, topPurchasedResponse] = await Promise.all([
        getDashboardAnalytics(dateParams),
        getTopCartProducts({ limit: 8, ...dateParams }),
        getTopPurchasedProducts({ limit: 8, ...dateParams })
      ]);

      setDashboardData(dashboardResponse.data);
      setTopProducts(topCartResponse.data);
      setTopPurchased(topPurchasedResponse.data);
      setLastUpdated(new Date());
      console.log('Dashboard data loaded successfully!');
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError({
        message: error.message || 'Failed to connect to backend',
        details: error.response?.data?.message || 'Please ensure the backend server is running on http://localhost:3000'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  // Date filter handlers
  const handleDateFilterChange = (field, value) => {
    setDateFilter(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const applyDateFilter = () => {
    fetchDashboardData(dateFilter);
  };

  const clearDateFilter = () => {
    const emptyFilter = { startDate: '', endDate: '' };
    setDateFilter(emptyFilter);
    fetchDashboardData(emptyFilter);
  };

  const getPresetDateRange = (preset) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (preset) {
      case 'today':
        return {
          startDate: today.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        };
      case 'week':
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        return {
          startDate: weekAgo.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        };
      case 'month':
        const monthAgo = new Date(today);
        monthAgo.setMonth(today.getMonth() - 1);
        return {
          startDate: monthAgo.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        };
      case 'quarter':
        const quarterAgo = new Date(today);
        quarterAgo.setMonth(today.getMonth() - 3);
        return {
          startDate: quarterAgo.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        };
      default:
        return { startDate: '', endDate: '' };
    }
  };

  const applyPresetFilter = (preset) => {
    const presetFilter = getPresetDateRange(preset);
    setDateFilter(presetFilter);
    fetchDashboardData(presetFilter);
  };

  // Functions to fetch individual table data with custom limits
  const fetchCartProductsData = async (customLimit = null) => {
    try {
      const filterToUse = dateFilter;
      const dateParams = {};
      
      if (filterToUse.startDate) {
        dateParams.startDate = filterToUse.startDate;
      }
      if (filterToUse.endDate) {
        dateParams.endDate = filterToUse.endDate;
      }
      
      const limit = customLimit || cartProductsLimit;
      const response = await getTopCartProducts({ limit, ...dateParams });
      setTopProducts(response.data);
    } catch (error) {
      console.error('Error fetching cart products:', error);
    }
  };

  const fetchPurchasedProductsData = async (customLimit = null) => {
    try {
      const filterToUse = dateFilter;
      const dateParams = {};
      
      if (filterToUse.startDate) {
        dateParams.startDate = filterToUse.startDate;
      }
      if (filterToUse.endDate) {
        dateParams.endDate = filterToUse.endDate;
      }
      
      const limit = customLimit || purchasedProductsLimit;
      const response = await getTopPurchasedProducts({ limit, ...dateParams });
      setTopPurchased(response.data);
    } catch (error) {
      console.error('Error fetching purchased products:', error);
    }
  };

  // Chart configurations
  const revenueChartData = topPurchased.length > 0 ? {
    labels: topPurchased.map(product => product.productName.substring(0, 20) + '...'),
    datasets: [
      {
        label: 'Revenue ($)',
        data: topPurchased.map(product => product.totalRevenue),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  } : null;

  const conversionChartData = dashboardData ? {
    labels: ['Converted Users', 'Active Cart Users (No Purchase)', 'Abandoned Cart Users'],
    datasets: [
      {
        data: [
          dashboardData.summary.usersWithPurchases,
          (dashboardData.summary.usersWithActiveCartItems || dashboardData.summary.usersWithCartAdds) - dashboardData.summary.usersWithPurchases,
          dashboardData.summary.usersWithCartAdds - (dashboardData.summary.usersWithActiveCartItems || dashboardData.summary.usersWithCartAdds)
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  } : null;

  const productPopularityData = topProducts.length > 0 ? {
    labels: topProducts.map(product => product.productName.substring(0, 15) + '...'),
    datasets: [
      {
        label: 'Cart Additions',
        data: topProducts.map(product => product.addToCartCount),
        borderColor: 'rgba(99, 102, 241, 1)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = dashboardData?.summary.usersWithCartAdds || 0;
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} users (${percentage}%)`;
          }
        }
      },
    },
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md">
          <strong className="font-bold">Connection Error!</strong>
          <p className="block">{error.message}</p>
          <p className="text-sm mt-2">{error.details}</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Retry Connection
        </button>
        <div className="text-center text-gray-600">
          <p className="text-sm">Make sure:</p>
          <p className="text-xs">1. Backend server is running: <code>cd backend && npm run dev</code></p>
          <p className="text-xs">2. MongoDB is running</p>
          <p className="text-xs">3. Check browser console for more details</p>
        </div>
      </div>
    );
  }

  if (loading && !dashboardData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-lg text-gray-600">Loading analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Real-time insights into your e-commerce performance
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Last updated</p>
            <p className="text-sm font-medium text-gray-900">
              {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                console.log('Date Filter button clicked! Current showDateFilter:', showDateFilter);
                setShowDateFilter(!showDateFilter);
              }}
              className={`px-3 py-1 rounded-md text-sm font-medium flex items-center ${
                showDateFilter || dateFilter.startDate || dateFilter.endDate
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              <CalendarDaysIcon className="w-4 h-4 mr-1" />
              Date Filter
            </button>
            
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-3 py-1 rounded-md text-sm font-medium ${
                autoRefresh 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            </button>
            
            <button
              onClick={() => fetchDashboardData()}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              <ArrowPathIcon className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Date Filter Panel */}
      {showDateFilter && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Filter by Date Range</h3>
              <div className="flex items-center space-x-2">
                {(dateFilter.startDate || dateFilter.endDate) && (
                  <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    Active Filter
                  </span>
                )}
              </div>
            </div>
            
            {/* Quick Preset Buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => applyPresetFilter('today')}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Today
              </button>
              <button
                onClick={() => applyPresetFilter('week')}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Last 7 Days
              </button>
              <button
                onClick={() => applyPresetFilter('month')}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Last 30 Days
              </button>
              <button
                onClick={() => applyPresetFilter('quarter')}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Last 90 Days
              </button>
            </div>
            
            {/* Custom Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={dateFilter.startDate}
                  onChange={(e) => handleDateFilterChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={dateFilter.endDate}
                  onChange={(e) => handleDateFilterChange('endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={applyDateFilter}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Apply Filter
                </button>
                <button
                  onClick={clearDateFilter}
                  className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics Cards */}
      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CurrencyDollarIcon className="h-6 w-6 text-green-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Revenue
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(dashboardData.summary.totalRevenue)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <div className="font-medium text-green-600">
                  ${formatNumber(dashboardData.summary.averageOrderValue)} avg order
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShoppingCartIcon className="h-6 w-6 text-blue-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Orders
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatNumber(dashboardData.summary.totalOrders)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <div className="font-medium text-blue-600">
                  {formatNumber(dashboardData.summary.totalItems)} items sold
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UserGroupIcon className="h-6 w-6 text-purple-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Active Cart Users
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatNumber(dashboardData.summary.usersWithActiveCartItems || dashboardData.summary.usersWithCartAdds)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <div className="font-medium text-purple-600">
                  {dashboardData.summary.usersWithPurchases} converted
                </div>
                {dashboardData.summary.usersWithActiveCartItems !== undefined && (
                  <div className="text-xs text-gray-500 mt-1">
                    {dashboardData.summary.usersWithCartAdds - (dashboardData.summary.usersWithActiveCartItems || 0)} abandoned cart
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ArrowTrendingUpIcon className="h-6 w-6 text-indigo-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Conversion Rate
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {dashboardData.summary.conversionRate}%
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <div className={`font-medium flex items-center ${
                  dashboardData.summary.conversionRate > 25 ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {dashboardData.summary.conversionRate > 25 ? (
                    <ArrowUpIcon className="w-4 h-4 mr-1" />
                  ) : (
                    <ArrowDownIcon className="w-4 h-4 mr-1" />
                  )}
                  {dashboardData.summary.conversionRate > 25 ? 'Excellent' : 'Good'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue by Product Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Revenue by Top Products
          </h3>
          <div className="h-80">
            {revenueChartData ? (
              <Bar data={revenueChartData} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No revenue data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Conversion Rate Doughnut Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            User Conversion Analysis
          </h3>
          <div className="h-80">
            {conversionChartData ? (
              <Doughnut data={conversionChartData} options={doughnutOptions} />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No conversion data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Product Popularity Trend */}
        <div className="bg-white p-6 rounded-lg shadow lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Product Popularity Trend
          </h3>
          <div className="h-80">
            {productPopularityData ? (
              <Line data={productPopularityData} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No popularity data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Products Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Most Added to Cart */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Most Added to Cart
              </h3>
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Show:</label>
                <select
                  value={cartProductsLimit}
                  onChange={(e) => {
                    const newLimit = parseInt(e.target.value);
                    setCartProductsLimit(newLimit);
                    fetchCartProductsData(newLimit);
                  }}
                  className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                  <option value={25}>25</option>
                </select>
              </div>
            </div>
          </div>
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Additions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Price
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topProducts.slice(0, cartProductsLimit).map((product, index) => (
                  <tr key={product.productId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {product.productName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {product.addToCartCount}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        ${product.averagePrice}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Best Selling Products
              </h3>
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Show:</label>
                <select
                  value={purchasedProductsLimit}
                  onChange={(e) => {
                    const newLimit = parseInt(e.target.value);
                    setPurchasedProductsLimit(newLimit);
                    fetchPurchasedProductsData(newLimit);
                  }}
                  className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                  <option value={25}>25</option>
                </select>
              </div>
            </div>
          </div>
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sales
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topPurchased.slice(0, purchasedProductsLimit).map((product, index) => (
                  <tr key={product.productId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {product.productName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {product.purchaseCount}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        ${formatNumber(product.totalRevenue)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    {/* ── AI ENGINE DASHBOARD GOES HERE ── */}
        <div className="mt-12">
          <AIInsights />
        </div>
      </div>
    );
};

export default Dashboard;
