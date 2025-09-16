import React, { useState } from 'react';
import { Search, AlertTriangle, Clock, Download, ExternalLink, Copy } from 'lucide-react';
import { useTrace } from '../context/useTrace';

const WalletTrace: React.FC = () => {
  const [walletAddress, setWalletAddress] = useState('');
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
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Recent Transactions
                </h3>
                <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {currentTrace.transactions.slice(0, 5).map((tx, index) => (
                  <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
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
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {tx.amount} ETH
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(tx.timestamp).toLocaleDateString()}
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
                          Risk: {tx.riskScore}
                        </div>
                        {tx.riskFactors.length > 0 && (
                          <div className="text-xs text-gray-500">
                            +{tx.riskFactors.length} factors
                          </div>
                        )}
                      </div>
                      <Clock className="h-4 w-4 text-gray-400" />
                    </div>
                    {tx.riskFactors.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex flex-wrap gap-2">
                          {tx.riskFactors.map((factor, factorIndex) => (
                            <span
                              key={factorIndex}
                              className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs text-gray-700 dark:text-gray-300 rounded"
                            >
                              {factor}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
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