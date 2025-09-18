import React, { useState } from 'react';
import { Search, AlertTriangle, Clock, Download, ExternalLink, Copy, BarChart3, Network, Calendar } from 'lucide-react';
import { useTrace } from '../context/useTrace';
import TransactionGraph from '../components/TransactionGraph';
import RiskHeatmap from '../components/RiskHeatmap';
import NetworkAnalysis from '../components/NetworkAnalysis';
import TimelineView from '../components/TimelineView';

const WalletTrace: React.FC = () => {
  const [walletAddress, setWalletAddress] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'graphs' | 'heatmap' | 'network' | 'timeline'>('overview');
  const { currentTrace, isLoading, traceWallet } = useTrace();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (walletAddress.trim()) {
      await traceWallet(walletAddress.trim());
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600 dark:text-green-400';
      case 'Medium': return 'text-yellow-600 dark:text-yellow-400';
      case 'High': return 'text-orange-600 dark:text-orange-400';
      case 'Critical': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getRiskBg = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'Medium': return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'High': return 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
      case 'Critical': return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      default: return 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const shortenHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Ethereum Wallet Tracer
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Enter an Ethereum wallet address to analyze its transaction history, risk factors, and suspicious activities.
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 mb-8">
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="wallet-address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ethereum Wallet Address
              </label>
              <input
                id="wallet-address"
                type="text"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="Enter Ethereum address (e.g., 0x742d35Cc6634C0532925a3b844Bc454e4438f44e)"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                disabled={isLoading}
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={isLoading || !walletAddress.trim()}
                className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="h-5 w-5 mr-2" />
                    Trace Wallet
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {currentTrace && (
          <div className="space-y-8">
            {/* Visualization Tabs */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex flex-wrap gap-2 mb-6">
                {[
                  { key: 'overview', label: 'Overview', icon: AlertTriangle },
                  { key: 'graphs', label: 'Transaction Graphs', icon: BarChart3 },
                  { key: 'heatmap', label: 'Risk Heatmap', icon: AlertTriangle },
                  { key: 'network', label: 'Network Analysis', icon: Network },
                  { key: 'timeline', label: 'Timeline View', icon: Calendar }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key as any)}
                    className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                      activeTab === key
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-blue-500" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Wallet Overview
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Select a visualization tab above to explore detailed transaction analysis.
                  </p>
                </div>
              )}

              {activeTab === 'graphs' && (
                <TransactionGraph
                  transactions={currentTrace.transactions}
                  walletAddress={currentTrace.address}
                />
              )}

              {activeTab === 'heatmap' && (
                <RiskHeatmap
                  transactions={currentTrace.transactions}
                  walletAddress={currentTrace.address}
                />
              )}

              {activeTab === 'network' && (
                <NetworkAnalysis
                  transactions={currentTrace.transactions}
                  walletAddress={currentTrace.address}
                />
              )}

              {activeTab === 'timeline' && (
                <TimelineView
                  transactions={currentTrace.transactions}
                  walletAddress={currentTrace.address}
                />
              )}
            </div>
            {/* Wallet Overview */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Wallet Analysis Results
                </h2>
                <div className={`px-4 py-2 rounded-full border ${getRiskBg(currentTrace.riskLevel)}`}>
                  <span className={`font-semibold ${getRiskColor(currentTrace.riskLevel)}`}>
                    {currentTrace.riskLevel} Risk
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Balance</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {currentTrace.balance}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-center">
                    Total Transactions
                    <div className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Real-time updates active"></div>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {typeof currentTrace.totalTransactions === 'string'
                      ? currentTrace.totalTransactions
                      : currentTrace.totalTransactions.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Last updated: {new Date(currentTrace.analysisDate).toLocaleTimeString()}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Risk Score</div>
                  <div className={`text-2xl font-bold ${getRiskColor(currentTrace.riskLevel)}`}>
                    {currentTrace.riskScore}/100
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Wallet Address</div>
                <div className="flex items-center space-x-2">
                  <code className="bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded font-mono text-sm text-gray-900 dark:text-white flex-1">
                    {currentTrace.address}
                  </code>
                  <button
                    onClick={() => copyToClipboard(currentTrace.address)}
                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    title="Copy address"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Risk Flags */}
            {currentTrace.flags.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                  Risk Flags
                </h3>
                <div className="space-y-4">
                  {currentTrace.flags.map((flag, index) => (
                    <div key={index} className="flex items-start space-x-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                      <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                      <span className="text-red-700 dark:text-red-300">{flag}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Transactions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Recent Transactions
                  </h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Real-time updates active"></div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Live</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Showing {Math.min(currentTrace.transactions.length, 15)} of {currentTrace.transactions.length} transactions
                  </div>
                  <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                    View All
                  </button>
                </div>
              </div>
              <div className="space-y-4">
                {currentTrace.transactions.slice(0, 15).map((tx, index) => {
                  // Debug logging
                  console.log('Transaction data:', {
                    hash: tx.hash,
                    amount: tx.amount,
                    from: tx.from,
                    to: tx.to,
                    timestamp: tx.timestamp,
                    riskScore: tx.riskScore
                  });

                  return (
                    <div key={tx.hash} className={`border border-gray-200 dark:border-gray-700 rounded-lg p-6 transition-all duration-300 ${
                      index === 0 ? 'ring-2 ring-blue-500 ring-opacity-50 bg-blue-50 dark:bg-blue-900/10' : ''
                    }`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm font-mono">
                          {shortenHash(tx.hash)}
                        </code>
                        <button
                          onClick={() => copyToClipboard(tx.hash)}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <ExternalLink className="h-4 w-4 text-gray-400" />
                        {index === 0 && (
                          <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 text-xs font-medium rounded-full">
                            Latest
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="flex flex-col items-end space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              tx.from.toLowerCase() === currentTrace.address.toLowerCase()
                                ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            }`}>
                              {tx.from.toLowerCase() === currentTrace.address.toLowerCase() ? 'OUT' : 'IN'}
                            </span>
                            <div className="text-right">
                              <div>
                                <div className={`text-lg font-bold ${
                                  parseFloat(tx.amount) > 0
                                    ? 'text-gray-900 dark:text-white'
                                    : 'text-gray-500 dark:text-gray-400'
                                }`}>
                                  {(() => {
                                    const amount = parseFloat(tx.amount);
                                    console.log('Displaying amount:', amount, 'from tx.amount:', tx.amount);
                                    if (amount >= 1) return amount.toFixed(4);
                                    if (amount >= 0.01) return amount.toFixed(6);
                                    return amount.toFixed(8);
                                  })()}
                                </div>
                                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                  ETH
                                </div>
                                {parseFloat(tx.amount) === 0 && (
                                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Contract Call
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(tx.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Transaction Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">From</div>
                        <div className="flex items-center space-x-2">
                          <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs font-mono flex-1">
                            {shortenHash(tx.from)}
                          </code>
                          <button
                            onClick={() => copyToClipboard(tx.from)}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            title="Copy from address"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">To</div>
                        <div className="flex items-center space-x-2">
                          <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs font-mono flex-1">
                            {shortenHash(tx.to)}
                          </code>
                          <button
                            onClick={() => copyToClipboard(tx.to)}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            title="Copy to address"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          tx.riskScore < 25 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                          tx.riskScore < 50 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                          tx.riskScore < 75 ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                          'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          Risk Score: {tx.riskScore}/100
                        </div>
                        {tx.riskFactors.length > 0 && (
                          <div className="text-xs text-gray-500">
                            {tx.riskFactors.length} risk factor{tx.riskFactors.length !== 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {Math.floor((Date.now() - tx.timestamp) / 1000 / 60)} minutes ago
                        </span>
                      </div>
                    </div>
                    {tx.riskFactors.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Risk Factors:</div>
                        <div className="flex flex-wrap gap-2">
                          {tx.riskFactors.map((factor, factorIndex) => (
                            <span
                              key={factorIndex}
                              className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 text-xs rounded"
                            >
                              {factor}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    </div>
                  );
                })}
                {currentTrace.transactions.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No transactions found yet. Real-time updates will appear here as new transactions occur.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Generate Report */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Generate Detailed Report
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Create a comprehensive PDF report with all analysis results and risk assessments.
                </p>
                <button className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200">
                  <Download className="h-5 w-5 mr-2" />
                  Download PDF Report
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletTrace;