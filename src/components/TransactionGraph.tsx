import React, { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Cell,
  BarChart,
  Bar,
  Area,
  AreaChart
} from 'recharts';
import { Transaction } from '../context/types';
import { TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';

interface TransactionGraphProps {
  transactions: Transaction[];
  walletAddress: string;
}

interface ProcessedTransaction {
  timestamp: number;
  amount: number;
  riskScore: number;
  direction: 'in' | 'out';
  cumulativeAmount: number;
  date: string;
  hour: number;
}

const TransactionGraph: React.FC<TransactionGraphProps> = ({ transactions, walletAddress }) => {
  const [selectedView, setSelectedView] = useState<'timeline' | 'amount' | 'risk' | 'flow'>('timeline');

  const processedData = useMemo(() => {
    if (!transactions.length) return [];

    // Sort transactions by timestamp
    const sorted = [...transactions].sort((a, b) => a.timestamp - b.timestamp);

    let cumulativeAmount = 0;
    const processed: ProcessedTransaction[] = [];

    sorted.forEach((tx) => {
      const amount = parseFloat(tx.amount);
      const direction = tx.from.toLowerCase() === walletAddress.toLowerCase() ? 'out' : 'in';

      if (direction === 'in') {
        cumulativeAmount += amount;
      } else {
        cumulativeAmount -= amount;
      }

      const date = new Date(tx.timestamp);
      processed.push({
        timestamp: tx.timestamp,
        amount,
        riskScore: tx.riskScore,
        direction,
        cumulativeAmount,
        date: date.toLocaleDateString(),
        hour: date.getHours()
      });
    });

    return processed;
  }, [transactions, walletAddress]);

  const timelineData = useMemo(() => {
    const groupedByDate = processedData.reduce((acc, tx) => {
      const date = tx.date;
      if (!acc[date]) {
        acc[date] = {
          date,
          incoming: 0,
          outgoing: 0,
          totalVolume: 0,
          avgRisk: 0,
          transactionCount: 0
        };
      }

      if (tx.direction === 'in') {
        acc[date].incoming += tx.amount;
      } else {
        acc[date].outgoing += tx.amount;
      }

      acc[date].totalVolume += tx.amount;
      acc[date].avgRisk = (acc[date].avgRisk * acc[date].transactionCount + tx.riskScore) / (acc[date].transactionCount + 1);
      acc[date].transactionCount += 1;

      return acc;
    }, {} as Record<string, any>);

    return Object.values(groupedByDate);
  }, [processedData]);

  const hourlyData = useMemo(() => {
    const groupedByHour = processedData.reduce((acc, tx) => {
      const hour = tx.hour;
      if (!acc[hour]) {
        acc[hour] = {
          hour: `${hour}:00`,
          volume: 0,
          transactionCount: 0,
          avgRisk: 0
        };
      }

      acc[hour].volume += tx.amount;
      acc[hour].avgRisk = (acc[hour].avgRisk * acc[hour].transactionCount + tx.riskScore) / (acc[hour].transactionCount + 1);
      acc[hour].transactionCount += 1;

      return acc;
    }, {} as Record<number, any>);

    return Object.values(groupedByHour);
  }, [processedData]);

  const riskDistributionData = useMemo(() => {
    const riskRanges = [
      { range: '0-25', min: 0, max: 25, count: 0, color: '#10B981' },
      { range: '26-50', min: 26, max: 50, count: 0, color: '#F59E0B' },
      { range: '51-75', min: 51, max: 75, count: 0, color: '#F97316' },
      { range: '76-100', min: 76, max: 100, count: 0, color: '#EF4444' }
    ];

    processedData.forEach((tx) => {
      const range = riskRanges.find(r => tx.riskScore >= r.min && tx.riskScore <= r.max);
      if (range) range.count += 1;
    });

    return riskRanges;
  }, [processedData]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          <p className="text-gray-900 dark:text-white font-medium">{`Date: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey === 'incoming' ? 'Incoming' : entry.dataKey === 'outgoing' ? 'Outgoing' : entry.name}: ${entry.value?.toFixed ? entry.value.toFixed(4) : entry.value} ETH`}
            </p>
          ))}
          {data && data.avgRisk && (
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {`Avg Risk: ${data.avgRisk.toFixed(1)}`}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const renderTimelineView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Activity className="h-5 w-5 mr-2 text-blue-500" />
            Transaction Flow Over Time
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="date"
                className="text-gray-600 dark:text-gray-400"
                tick={{ fontSize: 12 }}
              />
              <YAxis className="text-gray-600 dark:text-gray-400" />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="incoming"
                stackId="1"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.6}
                name="Incoming"
              />
              <Area
                type="monotone"
                dataKey="outgoing"
                stackId="2"
                stroke="#EF4444"
                fill="#EF4444"
                fillOpacity={0.8}
                name="Outgoing"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-purple-500" />
            Risk Score Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="date"
                className="text-gray-600 dark:text-gray-400"
                tick={{ fontSize: 12 }}
              />
              <YAxis
                domain={[0, 100]}
                className="text-gray-600 dark:text-gray-400"
              />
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
                dataKey="avgRisk"
                stroke="#F59E0B"
                strokeWidth={3}
                dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                name="Average Risk Score"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <DollarSign className="h-5 w-5 mr-2 text-green-500" />
          Hourly Transaction Volume
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis
              dataKey="hour"
              className="text-gray-600 dark:text-gray-400"
              tick={{ fontSize: 12 }}
            />
            <YAxis className="text-gray-600 dark:text-gray-400" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgb(31 41 55)',
                border: 'none',
                borderRadius: '8px',
                color: 'white'
              }}
            />
            <Bar dataKey="volume" fill="#3B82F6" name="Volume (ETH)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderRiskView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Risk Score Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={riskDistributionData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis type="number" className="text-gray-600 dark:text-gray-400" />
              <YAxis dataKey="range" type="category" width={80} className="text-gray-600 dark:text-gray-400" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgb(31 41 55)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Bar dataKey="count" name="Transactions">
                {riskDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Risk vs Amount Scatter Plot
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                type="number"
                dataKey="amount"
                name="Amount (ETH)"
                className="text-gray-600 dark:text-gray-400"
              />
              <YAxis
                type="number"
                dataKey="riskScore"
                name="Risk Score"
                domain={[0, 100]}
                className="text-gray-600 dark:text-gray-400"
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: 'rgb(31 41 55)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white'
                }}
                formatter={(value: any, name: string) => [
                  name === 'Amount (ETH)' ? `${value.toFixed(6)} ETH` : value,
                  name
                ]}
              />
              <Scatter
                name="Transactions"
                data={processedData}
                fill="#F59E0B"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  if (!transactions.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm text-center">
        <Activity className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No Transaction Data Available
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Transaction data will appear here once analysis is complete.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* View Selector */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'timeline', label: 'Timeline View', icon: Activity },
            { key: 'risk', label: 'Risk Analysis', icon: TrendingUp }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSelectedView(key as any)}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedView === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <Icon className="h-4 w-4 mr-2" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Render selected view */}
      {selectedView === 'timeline' && renderTimelineView()}
      {selectedView === 'risk' && renderRiskView()}
    </div>
  );
};

export default TransactionGraph;