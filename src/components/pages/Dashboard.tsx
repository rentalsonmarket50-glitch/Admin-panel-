import { useEffect, useState } from 'react';
import { Home, TrendingUp, Users, MessageSquare, ArrowUp, ArrowDown, Eye, Mail } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { dashboardApi } from '../../utils/dashboardApi';

type FilterType = 'last30days' | 'thismonth' | 'thisyear';

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [propertyStats, setPropertyStats] = useState<any>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [overviewStats, setOverviewStats] = useState<any>(null);
  
  const [trendFilter, setTrendFilter] = useState<FilterType>('thismonth');

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    loadTrendData();
  }, [trendFilter]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [propStats, overview] = await Promise.all([
        dashboardApi.getPropertyStats(),
        dashboardApi.getOverviewStats(),
      ]);
      
      setPropertyStats(propStats);
      setOverviewStats(overview);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTrendData = async () => {
    try {
      const data = await dashboardApi.getTrendData(trendFilter);
      setTrendData(data);
    } catch (error) {
      console.error('Error loading trend data:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <h1>Dashboard</h1>
        <SkeletonLoader type="card" />
      </div>
    );
  }

  const FilterButtons = ({ value, onChange }: { value: FilterType; onChange: (val: FilterType) => void }) => (
    <div className="flex gap-2">
      <button
        onClick={() => onChange('last30days')}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
          value === 'last30days'
            ? 'bg-indigo-600 text-white shadow-md'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        Last 30 Days
      </button>
      <button
        onClick={() => onChange('thismonth')}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
          value === 'thismonth'
            ? 'bg-indigo-600 text-white shadow-md'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        This Month
      </button>
      <button
        onClick={() => onChange('thisyear')}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
          value === 'thisyear'
            ? 'bg-indigo-600 text-white shadow-md'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        This Year
      </button>
    </div>
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with your properties.</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Properties */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform duration-200">
              <Home className="w-6 h-6 text-white" />
            </div>
            <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
              <ArrowUp className="w-4 h-4" />
              {overviewStats?.propertyGrowth}%
            </span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-1">{overviewStats?.totalProperties}</h3>
          <p className="text-sm text-gray-500">Total Properties</p>
        </div>

        {/* Active Listings */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/30 group-hover:scale-110 transition-transform duration-200">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full">
              Active
            </span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-1">{overviewStats?.activeListings}</h3>
          <p className="text-sm text-gray-500">Active Listings</p>
        </div>

        {/* Total Queries */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg shadow-orange-500/30 group-hover:scale-110 transition-transform duration-200">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
              <ArrowUp className="w-4 h-4" />
              {overviewStats?.queryGrowth}%
            </span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-1">{overviewStats?.totalQueries}</h3>
          <p className="text-sm text-gray-500">Total Queries</p>
        </div>

        {/* Total Brokers */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform duration-200">
              <Users className="w-6 h-6 text-white" />
            </div>
            <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
              <ArrowUp className="w-4 h-4" />
              {overviewStats?.brokerGrowth}%
            </span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-1">{overviewStats?.totalBrokers}</h3>
          <p className="text-sm text-gray-500">Active Brokers</p>
        </div>
      </div>

      {/* Property Statistics */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Property Listing Statistics</h2>
            <p className="text-sm text-gray-500 mt-1">Overview of all property listings</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Added */}
          <div className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Home className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-sm font-medium text-gray-600">Total Properties Added</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{propertyStats?.totalAdded}</p>
            <p className="text-xs text-gray-500 mt-2">All time</p>
          </div>

          {/* Published */}
          <div className="p-5 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-500 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-sm font-medium text-gray-600">Published Properties</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{propertyStats?.published}</p>
            <p className="text-xs text-green-600 mt-2 font-semibold">Active & Visible</p>
          </div>

          {/* Unpublished */}
          <div className="p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl border-2 border-orange-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-orange-500 rounded-lg">
                <Eye className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-sm font-medium text-gray-600">Unpublished Properties</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{propertyStats?.unpublished}</p>
            <p className="text-xs text-orange-600 mt-2 font-semibold">Draft & Inactive</p>
          </div>
        </div>
      </div>

      {/* Properties & Queries Trend Chart */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Properties & Queries Trend</h2>
            <p className="text-sm text-gray-500 mt-1">Monthly performance overview</p>
          </div>
          <FilterButtons value={trendFilter} onChange={setTrendFilter} />
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorProperties" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPropertyQueries" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorGeneralQueries" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Area 
                type="monotone" 
                dataKey="properties" 
                stroke="#4f46e5" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorProperties)"
                name="Properties"
              />
              <Area 
                type="monotone" 
                dataKey="propertyQueries" 
                stroke="#10b981" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorPropertyQueries)"
                name="Property Queries"
              />
              <Area 
                type="monotone" 
                dataKey="generalQueries" 
                stroke="#f59e0b" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorGeneralQueries)"
                name="General Queries"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}