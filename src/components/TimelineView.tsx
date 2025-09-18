import React, { useMemo, useState } from 'react';
import { Transaction } from '../context/types';
import {
  Clock,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  DollarSign
} from 'lucide-react';

interface TimelineViewProps {
  transactions: Transaction[];
  walletAddress: string;
}

interface TimelineEvent {
  id: string;
  timestamp: number;
  type: 'transaction';
  data: Transaction;
  direction: 'in' | 'out';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

const TimelineView: React.FC<TimelineViewProps> = ({ transactions, walletAddress }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1h' | '24h' | '7d' | '30d' | 'all'>('7d');
  const [selectedDirection, setSelectedDirection] = useState<'all' | 'in' | 'out'>('all');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<'all' | 'Low' | 'Medium' | 'High' | 'Critical'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const timelineEvents = useMemo(() => {
    const events: TimelineEvent[] = transactions.map(tx => {
      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
      if (tx.riskScore < 25) riskLevel = 'Low';
      else if (tx.riskScore < 50) riskLevel = 'Medium';
      else if (tx.riskScore < 75) riskLevel = 'High';
      else riskLevel = 'Critical';

      return {
        id: tx.hash,
        timestamp: tx.timestamp,
        type: 'transaction',
        data: tx,
        direction: tx.from.toLowerCase() === walletAddress.toLowerCase() ? 'out' : 'in',
        riskLevel
      };
    });

    return events.sort((a, b) => b.timestamp - a.timestamp);
  }, [transactions, walletAddress]);

  const filteredEvents = useMemo(() => {
    let filtered = timelineEvents;

    // Timeframe filter
    const now = Date.now();
    const timeframeMs = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
      'all': Infinity
    };

    if (selectedTimeframe !== 'all') {
      const cutoff = now - timeframeMs[selectedTimeframe];
      filtered = filtered.filter(event => event.timestamp >= cutoff);
    }

    // Direction filter
    if (selectedDirection !== 'all') {
      filtered = filtered.filter(event => event.direction === selectedDirection);
    }

    // Risk level filter
    if (selectedRiskLevel !== 'all') {
      filtered = filtered.filter(event => event.riskLevel === selectedRiskLevel);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.data.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.data.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.data.to.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.data.riskFactors.some(factor =>
          factor.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    return filtered;
  }, [timelineEvents, selectedTimeframe, selectedDirection, selectedRiskLevel, searchTerm]);

  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredEvents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredEvents, currentPage]);

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20';
      case 'Medium': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20';
      case 'High': return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20';
      case 'Critical': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getDirectionIcon = (direction: 'in' | 'out') => {
    return direction === 'in' ? (
      <TrendingDown className="h-4 w-4 text-green-500" />
    ) : (
      <TrendingUp className="h-4 w-4 text-red-500" />
    );
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffHours < 1) {
      return `${Math.floor(diffMs / (1000 * 60))} minutes ago`;
    } else if (diffHours < 24) {
      return `${Math.floor(diffHours)} hours ago`;
    } else if (diffDays < 7) {
      return `${Math.floor(diffDays)} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const shortenHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  if (!transactions.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm text-center">
        <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No Timeline Data Available
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Timeline view will appear here once transaction analysis is complete.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <div className="flex items-center space-x-4 mb-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <span className="text-sm font-medium text-gray-900 dark:text-white">Filters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Timeframe Filter */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Timeframe</label>
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
          </div>

          {/* Direction Filter */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Direction</label>
            <select
              value={selectedDirection}
              onChange={(e) => setSelectedDirection(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Transactions</option>
              <option value="in">Incoming</option>
              <option value="out">Outgoing</option>
            </select>
          </div>

          {/* Risk Level Filter */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Risk Level</label>
            <select
              value={selectedRiskLevel}
              onChange={(e) => setSelectedRiskLevel(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Risk Levels</option>
              <option value="Low">Low Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="High">High Risk</option>
              <option value="Critical">Critical Risk</option>
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Search</label>
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search hash, address..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
              />
            </div>
          </div>
        </div>

        {/* Filter Summary */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>
              Showing {filteredEvents.length} of {timelineEvents.length} transactions
            </span>
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Incoming: {filteredEvents.filter(e => e.direction === 'in').length}</span>
              </span>
              <span className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Outgoing: {filteredEvents.filter(e => e.direction === 'out').length}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <Clock className="h-5 w-5 mr-2 text-blue-500" />
            Transaction Timeline
          </h3>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {paginatedEvents.map((event, index) => (
            <div key={event.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div className="flex items-start space-x-4">
                {/* Timeline indicator */}
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${
                    event.direction === 'in' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  {index < paginatedEvents.length - 1 && (
                    <div className="w-px h-16 bg-gray-300 dark:bg-gray-600 mt-2" />
                  )}
                </div>

                {/* Transaction details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      {getDirectionIcon(event.direction)}
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {event.direction === 'in' ? 'Received' : 'Sent'} ETH
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(event.riskLevel)}`}>
                        {event.riskLevel} Risk
                      </span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {formatTime(event.timestamp)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4 mb-3">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {parseFloat(event.data.amount).toFixed(6)}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">ETH</span>
                    </div>

                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Risk Score: {event.data.riskScore}/100
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Transaction Hash</div>
                      <div className="font-mono text-sm text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {shortenHash(event.data.hash)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        {event.direction === 'in' ? 'From' : 'To'}
                      </div>
                      <div className="font-mono text-sm text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {shortenHash(event.direction === 'in' ? event.data.from : event.data.to)}
                      </div>
                    </div>
                  </div>

                  {event.data.riskFactors.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Risk Factors:</div>
                      <div className="flex flex-wrap gap-2">
                        {event.data.riskFactors.map((factor, factorIndex) => (
                          <span
                            key={factorIndex}
                            className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 text-xs rounded-full"
                          >
                            {factor}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {filteredEvents.length === 0 && (
          <div className="p-8 text-center">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Transactions Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try adjusting your filters to see more transactions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineView;