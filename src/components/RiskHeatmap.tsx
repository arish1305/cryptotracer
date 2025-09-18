import React, { useMemo, useState } from 'react';
import { Transaction } from '../context/types';
import { AlertTriangle, Clock, DollarSign, Activity } from 'lucide-react';

interface RiskHeatmapProps {
  transactions: Transaction[];
  walletAddress: string;
}

interface HeatmapCell {
  x: number;
  y: number;
  value: number;
  intensity: number;
  label: string;
  transactions: Transaction[];
}

const RiskHeatmap: React.FC<RiskHeatmapProps> = ({ transactions, walletAddress }) => {
  const [selectedDimension, setSelectedDimension] = useState<'time-amount' | 'time-frequency' | 'amount-frequency'>('time-amount');
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null);

  const heatmapData = useMemo(() => {
    if (!transactions.length) return { cells: [], maxIntensity: 0 };

    const cells: HeatmapCell[] = [];
    let maxIntensity = 0;

    if (selectedDimension === 'time-amount') {
      // Time vs Amount heatmap
      const timeBuckets = 7; // 7 days
      const amountBuckets = 6; // 6 amount ranges

      const now = Date.now();
      const weekAgo = now - (7 * 24 * 60 * 60 * 1000);

      for (let day = 0; day < timeBuckets; day++) {
        for (let amt = 0; amt < amountBuckets; amt++) {
          const dayStart = weekAgo + (day * 24 * 60 * 60 * 1000);
          const dayEnd = dayStart + (24 * 60 * 60 * 1000);

          const amountMin = amt * 0.5; // 0, 0.5, 1.0, 1.5, 2.0, 2.5 ETH
          const amountMax = (amt + 1) * 0.5;

          const cellTransactions = transactions.filter(tx => {
            const txTime = tx.timestamp;
            const txAmount = parseFloat(tx.amount);
            return txTime >= dayStart && txTime < dayEnd && txAmount >= amountMin && txAmount < amountMax;
          });

          const avgRisk = cellTransactions.length > 0
            ? cellTransactions.reduce((sum, tx) => sum + tx.riskScore, 0) / cellTransactions.length
            : 0;

          const intensity = cellTransactions.length * (avgRisk / 100);

          cells.push({
            x: day,
            y: amt,
            value: avgRisk,
            intensity,
            label: `${day} days ago, ${amountMin}-${amountMax} ETH`,
            transactions: cellTransactions
          });

          maxIntensity = Math.max(maxIntensity, intensity);
        }
      }
    } else if (selectedDimension === 'time-frequency') {
      // Time vs Transaction Frequency heatmap
      const timeBuckets = 7;
      const freqBuckets = 5; // 0-1, 1-2, 2-3, 3-5, 5+ transactions per day

      const now = Date.now();
      const weekAgo = now - (7 * 24 * 60 * 60 * 1000);

      // Group transactions by day
      const dailyTransactions = transactions.reduce((acc, tx) => {
        const day = Math.floor((now - tx.timestamp) / (24 * 60 * 60 * 1000));
        if (day >= 0 && day < 7) {
          if (!acc[day]) acc[day] = [];
          acc[day].push(tx);
        }
        return acc;
      }, {} as Record<number, Transaction[]>);

      for (let day = 0; day < timeBuckets; day++) {
        const dayTransactions = dailyTransactions[day] || [];
        const txCount = dayTransactions.length;

        for (let freq = 0; freq < freqBuckets; freq++) {
          const freqMin = freq === 0 ? 0 : freq === 1 ? 1 : freq === 2 ? 2 : freq === 3 ? 3 : 5;
          const freqMax = freq === 0 ? 1 : freq === 1 ? 2 : freq === 2 ? 3 : freq === 3 ? 5 : 100;

          const matchesFrequency = txCount >= freqMin && txCount < freqMax;
          const avgRisk = matchesFrequency && txCount > 0
            ? dayTransactions.reduce((sum, tx) => sum + tx.riskScore, 0) / txCount
            : 0;

          const intensity = matchesFrequency ? txCount * (avgRisk / 100) : 0;

          cells.push({
            x: day,
            y: freq,
            value: avgRisk,
            intensity,
            label: `${day} days ago, ${freqMin}-${freqMax === 100 ? '+' : freqMax} tx`,
            transactions: matchesFrequency ? dayTransactions : []
          });

          maxIntensity = Math.max(maxIntensity, intensity);
        }
      }
    } else if (selectedDimension === 'amount-frequency') {
      // Amount vs Frequency heatmap
      const amountBuckets = 5;
      const freqBuckets = 5;

      const amountRanges = [
        { min: 0, max: 0.1, label: '0-0.1 ETH' },
        { min: 0.1, max: 1, label: '0.1-1 ETH' },
        { min: 1, max: 5, label: '1-5 ETH' },
        { min: 5, max: 10, label: '5-10 ETH' },
        { min: 10, max: 100, label: '10+ ETH' }
      ];

      for (let amt = 0; amt < amountBuckets; amt++) {
        for (let freq = 0; freq < freqBuckets; freq++) {
          const amountRange = amountRanges[amt];
          const freqMin = freq * 2; // 0, 2, 4, 6, 8 transactions
          const freqMax = (freq + 1) * 2;

          const cellTransactions = transactions.filter(tx => {
            const txAmount = parseFloat(tx.amount);
            return txAmount >= amountRange.min && txAmount < amountRange.max;
          });

          // Count unique days for frequency
          const uniqueDays = new Set(cellTransactions.map(tx =>
            Math.floor(tx.timestamp / (24 * 60 * 60 * 1000))
          )).size;

          const matchesFrequency = uniqueDays >= freqMin && uniqueDays < freqMax;
          const avgRisk = cellTransactions.length > 0
            ? cellTransactions.reduce((sum, tx) => sum + tx.riskScore, 0) / cellTransactions.length
            : 0;

          const intensity = matchesFrequency ? cellTransactions.length * (avgRisk / 100) : 0;

          cells.push({
            x: amt,
            y: freq,
            value: avgRisk,
            intensity,
            label: `${amountRange.label}, ${freqMin}-${freqMax} days`,
            transactions: cellTransactions
          });

          maxIntensity = Math.max(maxIntensity, intensity);
        }
      }
    }

    return { cells, maxIntensity };
  }, [transactions, selectedDimension]);

  const getHeatmapColor = (intensity: number, maxIntensity: number) => {
    if (maxIntensity === 0) return '#F3F4F6'; // gray-100

    const normalized = intensity / maxIntensity;

    if (normalized === 0) return '#F3F4F6'; // gray-100
    if (normalized < 0.25) return '#DCFCE7'; // green-100
    if (normalized < 0.5) return '#FEF3C7'; // yellow-100
    if (normalized < 0.75) return '#FED7AA'; // orange-100
    return '#FECACA'; // red-100
  };

  const getTextColor = (intensity: number, maxIntensity: number) => {
    if (maxIntensity === 0) return '#6B7280'; // gray-500

    const normalized = intensity / maxIntensity;
    return normalized > 0.5 ? '#1F2937' : '#6B7280'; // gray-800 or gray-500
  };

  const getDimensionLabels = () => {
    switch (selectedDimension) {
      case 'time-amount':
        return {
          xLabels: ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', '1d ago', 'Today'],
          yLabels: ['0-0.5', '0.5-1', '1-1.5', '1.5-2', '2-2.5', '2.5+'],
          xAxis: 'Time (Days)',
          yAxis: 'Amount (ETH)'
        };
      case 'time-frequency':
        return {
          xLabels: ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', '1d ago', 'Today'],
          yLabels: ['0-1', '1-2', '2-3', '3-5', '5+'],
          xAxis: 'Time (Days)',
          yAxis: 'Daily Transactions'
        };
      case 'amount-frequency':
        return {
          xLabels: ['0-0.1', '0.1-1', '1-5', '5-10', '10+'],
          yLabels: ['0-2', '2-4', '4-6', '6-8', '8+'],
          xAxis: 'Amount (ETH)',
          yAxis: 'Active Days'
        };
      default:
        return { xLabels: [], yLabels: [], xAxis: '', yAxis: '' };
    }
  };

  const { cells, maxIntensity } = heatmapData;
  const { xLabels, yLabels, xAxis, yAxis } = getDimensionLabels();

  if (!transactions.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm text-center">
        <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No Risk Data Available
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Risk heatmap will appear here once transaction analysis is complete.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dimension Selector */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'time-amount', label: 'Time vs Amount', icon: Clock },
            { key: 'time-frequency', label: 'Time vs Frequency', icon: Activity },
            { key: 'amount-frequency', label: 'Amount vs Frequency', icon: DollarSign }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSelectedDimension(key as any)}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedDimension === key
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

      {/* Heatmap */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2 text-red-500" />
          Risk Heatmap - {xAxis} vs {yAxis}
        </h3>

        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            {/* Y-axis labels */}
            <div className="flex">
              <div className="w-16 flex flex-col justify-around pr-2">
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium text-right">
                  {yAxis}
                </div>
                {yLabels.map((label, index) => (
                  <div key={index} className="h-12 flex items-center justify-end">
                    <span className="text-xs text-gray-600 dark:text-gray-400 transform -rotate-90 whitespace-nowrap">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Heatmap grid */}
              <div className="flex-1">
                {/* X-axis labels */}
                <div className="flex mb-2">
                  {xLabels.map((label, index) => (
                    <div key={index} className="flex-1 text-center">
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Grid cells */}
                <div className="grid grid-cols-7 gap-1">
                  {cells.map((cell, index) => (
                    <div
                      key={index}
                      className="h-12 w-full rounded cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-blue-500 hover:ring-opacity-50 flex items-center justify-center text-xs font-medium"
                      style={{
                        backgroundColor: getHeatmapColor(cell.intensity, maxIntensity),
                        color: getTextColor(cell.intensity, maxIntensity)
                      }}
                      onMouseEnter={() => setHoveredCell(cell)}
                      onMouseLeave={() => setHoveredCell(null)}
                      title={`${cell.label}: ${cell.value.toFixed(1)} avg risk, ${cell.transactions.length} transactions`}
                    >
                      {cell.transactions.length > 0 ? cell.transactions.length : ''}
                    </div>
                  ))}
                </div>

                {/* X-axis title */}
                <div className="text-center mt-4">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {xAxis}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center mt-6 space-x-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">Risk Intensity:</span>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#F3F4F6' }}></div>
            <span className="text-xs text-gray-500 dark:text-gray-400">None</span>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#DCFCE7' }}></div>
            <span className="text-xs text-gray-500 dark:text-gray-400">Low</span>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FEF3C7' }}></div>
            <span className="text-xs text-gray-500 dark:text-gray-400">Medium</span>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FED7AA' }}></div>
            <span className="text-xs text-gray-500 dark:text-gray-400">High</span>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FECACA' }}></div>
            <span className="text-xs text-gray-500 dark:text-gray-400">Critical</span>
          </div>
        </div>
      </div>

      {/* Hover Details */}
      {hoveredCell && hoveredCell.transactions.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            {hoveredCell.label}
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Transactions:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {hoveredCell.transactions.length}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Avg Risk:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {hoveredCell.value.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Risk Intensity:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {(hoveredCell.intensity * 100).toFixed(0)}%
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Total Volume:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {hoveredCell.transactions.reduce((sum, tx) => sum + parseFloat(tx.amount), 0).toFixed(4)} ETH
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskHeatmap;