import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { TrendingUp, AlertTriangle, Shield, Target, Activity, DollarSign, BarChart3, Map } from 'lucide-react';
import { useTrace } from '../context/useTrace';
import TransactionGraph from '../components/TransactionGraph';
import RiskHeatmap from '../components/RiskHeatmap';

const RiskAnalytics: React.FC = () => {
  const { currentTrace } = useTrace();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'graphs' | 'heatmap'>('dashboard');

  const riskDistributionData = [
    { name: 'Low Risk', value: 42, color: '#10B981' },
    { name: 'Medium Risk', value: 28, color: '#F59E0B' },
    { name: 'High Risk', value: 20, color: '#EF4444' },
    { name: 'Critical Risk', value: 10, color: '#DC2626' }
  ];

  const transactionVolumeData = [
    { month: 'Jan', volume: 2.4, suspicious: 0.3 },
    { month: 'Feb', volume: 3.1, suspicious: 0.5 },
    { month: 'Mar', volume: 2.8, suspicious: 0.4 },
    { month: 'Apr', volume: 3.5, suspicious: 0.7 },
    { month: 'May', volume: 4.2, suspicious: 0.9 },
    { month: 'Jun', volume: 3.8, suspicious: 0.6 }
  ];

  const riskFactorData = [
    { factor: 'Mixer Usage', count: 15, severity: 85 },
    { factor: 'Dark Web', count: 8, severity: 95 },
    { factor: 'High Frequency', count: 23, severity: 60 },
    { factor: 'Large Amounts', count: 12, severity: 70 },
    { factor: 'Suspicious Timing', count: 18, severity: 55 }
  ];

  const weeklyRiskData = [
    { day: 'Mon', risk: 35 },
    { day: 'Tue', risk: 42 },
    { day: 'Wed', risk: 28 },
    { day: 'Thu', risk: 55 },
    { day: 'Fri', risk: 68 },
    { day: 'Sat', risk: 45 },
    { day: 'Sun', risk: 38 }
  ];

  const metrics = [
    {
      title: 'Total Analyzed',
      value: '2.5M',
      change: '+12.5%',
      trend: 'up',
      icon: Activity,
      color: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'High Risk Detected',
      value: '45.2K',
      change: '+8.2%',
      trend: 'up',
      icon: AlertTriangle,
      color: 'text-red-600 dark:text-red-400'
    },
    {
      title: 'Clean Wallets',
      value: '2.1M',
      change: '+15.1%',
      trend: 'up',
      icon: Shield,
      color: 'text-green-600 dark:text-green-400'
    },
    {
      title: 'Avg Risk Score',
      value: '34.7',
      change: '-2.3%',
      trend: 'down',
      icon: Target,
      color: 'text-purple-600 dark:text-purple-400'
    },
    {
      title: 'Volume Analyzed',
      value: 'Ξ847K',
      change: '+22.8%',
      trend: 'up',
      icon: DollarSign,
      color: 'text-orange-600 dark:text-orange-400'
    },
    {
      title: 'Detection Rate',
      value: '98.7%',
      change: '+0.3%',
      trend: 'up',
      icon: TrendingUp,
      color: 'text-indigo-600 dark:text-indigo-400'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Risk Analytics Dashboard
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Comprehensive analysis of Ethereum transaction patterns, risk distributions, and security metrics.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'dashboard', label: 'Dashboard', icon: Activity },
              { key: 'graphs', label: 'Transaction Graphs', icon: BarChart3 },
              { key: 'heatmap', label: 'Risk Heatmap', icon: Map }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === key
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
              {metrics.map((metric, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2 rounded-lg bg-gray-50 dark:bg-gray-700`}>
                      <metric.icon className={`h-5 w-5 ${metric.color}`} />
                    </div>
                    <div className={`text-sm font-medium ${
                      metric.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {metric.change}
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    {metric.value}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {metric.title}
                  </div>
                </div>
              ))}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Risk Distribution */}
              <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Risk Level Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={riskDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {riskDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Transaction Volume */}
              <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Transaction Volume Trends
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={transactionVolumeData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" className="text-gray-600 dark:text-gray-400" />
                    <YAxis className="text-gray-600 dark:text-gray-400" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgb(31 41 55)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="volume"
                      stackId="1"
                      stroke="#3B82F6"
                      fill="#3B82F6"
                      fillOpacity={0.6}
                      name="Total Volume (ETH)"
                    />
                    <Area
                      type="monotone"
                      dataKey="suspicious"
                      stackId="2"
                      stroke="#EF4444"
                      fill="#EF4444"
                      fillOpacity={0.8}
                      name="Suspicious Volume (ETH)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Risk Factors Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Risk Factors Analysis
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={riskFactorData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis type="number" className="text-gray-600 dark:text-gray-400" />
                    <YAxis dataKey="factor" type="category" width={100} className="text-gray-600 dark:text-gray-400" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgb(31 41 55)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white'
                      }}
                    />
                    <Bar dataKey="count" fill="#F59E0B" name="Occurrences" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Weekly Risk Trends */}
              <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Weekly Risk Score Trends
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyRiskData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="day" className="text-gray-600 dark:text-gray-400" />
                    <YAxis className="text-gray-600 dark:text-gray-400" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgb(31 41 55)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="risk"
                      stroke="#EF4444"
                      strokeWidth={3}
                      dot={{ fill: '#EF4444', strokeWidth: 2, r: 6 }}
                      name="Risk Score"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Current Analysis Results */}
            {currentTrace && (
              <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Current Wallet Analysis
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                      {currentTrace.riskScore}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">Risk Score</div>
                  </div>
                  <div className="text-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className={`text-3xl font-bold mb-2 ${
                      currentTrace.riskLevel === 'Low' ? 'text-green-600 dark:text-green-400' :
                      currentTrace.riskLevel === 'Medium' ? 'text-yellow-600 dark:text-yellow-400' :
                      currentTrace.riskLevel === 'High' ? 'text-orange-600 dark:text-orange-400' :
                      'text-red-600 dark:text-red-400'
                    }`}>
                      {currentTrace.riskLevel}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">Risk Level</div>
                  </div>
                  <div className="text-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                      {currentTrace.transactions.length}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">Analyzed Transactions</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'graphs' && currentTrace && (
          <TransactionGraph
            transactions={currentTrace.transactions}
            walletAddress={currentTrace.address}
          />
        )}

        {activeTab === 'graphs' && !currentTrace && (
          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm text-center">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Transaction Data
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Please trace a wallet first to view transaction graphs.
            </p>
          </div>
        )}

        {activeTab === 'heatmap' && currentTrace && (
          <RiskHeatmap
            transactions={currentTrace.transactions}
            walletAddress={currentTrace.address}
          />
        )}

        {activeTab === 'heatmap' && !currentTrace && (
          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm text-center">
            <Map className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Transaction Data
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Please trace a wallet first to view risk heatmap.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiskAnalytics;
