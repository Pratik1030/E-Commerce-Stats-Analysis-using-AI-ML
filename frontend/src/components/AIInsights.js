import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LineChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart,
  BarChart, Bar, PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { TrendingUp, Users, DollarSign, Target, Activity } from 'lucide-react';

const AIInsights = () => {
  const [data, setData] = useState({
    forecast: null,
    churn: null,
    clustering: null,
    pricing: null,
    marketing: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllInsights = async () => {
      try {
        setLoading(true);
        const baseUrl = 'http://localhost:3000/api/ai';
        
        // Fetch all 5 ML models simultaneously
        const [forecastRes, churnRes, clusterRes, pricingRes, marketingRes] = await Promise.all([
          axios.get(`${baseUrl}/forecast`),
          axios.get(`${baseUrl}/churn`),
          axios.get(`${baseUrl}/clustering`),
          axios.get(`${baseUrl}/pricing`),
          axios.get(`${baseUrl}/marketing`)
        ]);

        setData({
          forecast: forecastRes.data,
          churn: churnRes.data,
          clustering: clusterRes.data,
          pricing: pricingRes.data,
          marketing: marketingRes.data
        });
        setLoading(false);
      } catch (err) {
        console.error("Error fetching AI data:", err);
        setError("Failed to load AI insights. Ensure both Node and Python servers are running.");
        setLoading(false);
      }
    };

    fetchAllInsights();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 bg-[#151521] rounded-xl border border-gray-800">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-gray-400 animate-pulse">Running Machine Learning Models...</p>
    </div>
  );
  
  if (error) return <div className="p-8 text-center text-red-500 bg-[#1e1e2d] rounded-xl">{error}</div>;

  // ── Data Formatting ──────────────────────────────────────────────
  const forecastChart = [
    ...(data.forecast?.historical || []).map(d => ({ ...d, type: 'Historical' })),
    ...(data.forecast?.predicted || []).map(d => ({ ...d, type: 'Predicted' }))
  ];

  const churnPieData = data.churn ? [
    { name: 'Active', value: data.churn.segments.active, color: '#2ecc71' },
    { name: 'At Risk', value: data.churn.segments.at_risk, color: '#f39c12' },
    { name: 'Churned', value: data.churn.segments.churned, color: '#e74c3c' }
  ] : [];

  return (
    <div className="bg-[#151521] text-gray-100 p-6 rounded-xl font-sans mt-8 shadow-2xl">
      
      {/* Header */}
      <div className="mb-8 border-b border-gray-800 pb-6">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Activity className="text-blue-500" size={32} />
          AI & Machine Learning Engine
        </h1>
        <p className="text-gray-400 mt-2">Real-time predictive analytics powered by custom ML models.</p>
      </div>

      {/* ── 1. Sales Forecasting (Linear Regression) ── */}
      <div className="bg-[#1e1e2d] p-6 rounded-xl border border-gray-800 shadow-lg mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2"><TrendingUp size={20}/> 6-Month Revenue Forecast</h2>
            <p className="text-gray-400 text-sm mt-1">Linear Regression with Seasonal Decomposition | R² Score: {data.forecast?.r2_score}</p>
          </div>
        </div>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={forecastChart} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2b2b40" vertical={false} />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" tickFormatter={(val) => `$${val/1000}k`} />
              <Tooltip contentStyle={{ backgroundColor: '#151521', borderColor: '#2b2b40', color: '#fff' }} />
              <Legend />
              <Area type="monotone" dataKey="upper" stroke="none" fill="#ef4444" fillOpacity={0.1} name="Confidence Band" />
              <Area type="monotone" dataKey="lower" stroke="none" fill="#151521" fillOpacity={1} />
              <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} name="Actual Revenue" />
              <Line type="monotone" dataKey="predicted" stroke="#ef4444" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} name="Predicted Forecast" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* ── 2. Customer Churn (Random Forest) ── */}
        <div className="bg-[#1e1e2d] p-6 rounded-xl border border-gray-800 shadow-lg">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2"><Users size={20}/> Customer Churn Risk</h2>
          <p className="text-gray-400 text-sm mb-6">Random Forest Classifier | Accuracy: {data.churn?.model_accuracy}%</p>
          
          <div className="h-[250px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={churnPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                  {churnPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#151521', borderColor: '#2b2b40' }} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── 3. Customer Segmentation (K-Means) ── */}
        <div className="bg-[#1e1e2d] p-6 rounded-xl border border-gray-800 shadow-lg">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2"><Target size={20}/> User Segmentation</h2>
          <p className="text-gray-400 text-sm mb-6">K-Means Clustering | Silhouette Score: {data.clustering?.silhouette_score}</p>
          
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2b2b40" />
                <XAxis type="number" dataKey="x" name="Recency (Days)" stroke="#6b7280" />
                <YAxis type="number" dataKey="y" name="Spent ($)" stroke="#6b7280" />
                <ZAxis type="number" range={[100, 100]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#151521', borderColor: '#2b2b40' }} />
                <Scatter name="VIP" data={data.clustering?.scatter_data?.filter(d => d.cluster === 0)} fill="#2ecc71" />
                <Scatter name="At Risk" data={data.clustering?.scatter_data?.filter(d => d.cluster === 1)} fill="#f39c12" />
                <Scatter name="Lost" data={data.clustering?.scatter_data?.filter(d => d.cluster === 2)} fill="#e74c3c" />
                <Legend />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── 4. Pricing Strategy (Elasticity) ── */}
        <div className="bg-[#1e1e2d] p-6 rounded-xl border border-gray-800 shadow-lg">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2"><DollarSign size={20}/> Price Elasticity</h2>
          <p className="text-gray-400 text-sm mb-6">Market Correlation: {data.pricing?.correlation}</p>
          
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2b2b40" />
                <XAxis type="number" dataKey="x" name="Price ($)" stroke="#6b7280" />
                <YAxis type="number" dataKey="y" name="Units Sold" stroke="#6b7280" />
                <ZAxis type="number" range={[60, 60]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#151521', borderColor: '#2b2b40' }} />
                <Scatter name="Products" data={data.pricing?.scatter_data} fill="#8b5cf6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── 5. Marketing ROI (Z-Score) ── */}
        <div className="bg-[#1e1e2d] p-6 rounded-xl border border-gray-800 shadow-lg">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2"><Activity size={20}/> Campaign Spike Detection</h2>
          <p className="text-gray-400 text-sm mb-6">Z-Score Anomaly Detection | Total Spikes: {data.marketing?.total_spikes_detected}</p>
          
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.marketing?.chart_data} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2b2b40" vertical={false} />
                <XAxis dataKey="period" stroke="#6b7280" tick={{fontSize: 12}} />
                <YAxis stroke="#6b7280" tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: '#151521', borderColor: '#2b2b40' }} />
                <Bar dataKey="revenue" name="Revenue">
                  {data.marketing?.chart_data?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.is_spike ? '#10b981' : '#3b82f6'} fillOpacity={entry.is_spike ? 1 : 0.4} />
                  ))}
                </Bar>
                <Line type="monotone" dataKey="baseline" stroke="#a855f7" strokeWidth={2} dot={false} name="4-Week Average" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AIInsights;