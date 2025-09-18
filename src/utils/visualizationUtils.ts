import { Transaction } from '../context/types';

export interface ProcessedTransactionData {
  timestamp: number;
  amount: number;
  riskScore: number;
  direction: 'in' | 'out';
  cumulativeAmount: number;
  date: string;
  hour: number;
  dayOfWeek: number;
  weekOfYear: number;
  month: number;
  year: number;
}

export interface RiskMetrics {
  averageRisk: number;
  maxRisk: number;
  minRisk: number;
  riskDistribution: { [key: string]: number };
  highRiskCount: number;
  totalVolume: number;
  transactionCount: number;
}

export interface NetworkNode {
  id: string;
  label: string;
  type: 'main' | 'connected';
  riskScore: number;
  totalVolume: number;
  transactionCount: number;
  x: number;
  y: number;
  connections: string[];
}

export interface NetworkLink {
  source: string;
  target: string;
  value: number;
  transactionCount: number;
  direction: 'incoming' | 'outgoing';
  riskScore: number;
  strength: number;
}

/**
 * Process raw transactions into structured data for visualizations
 */
export function processTransactionsForVisualization(
  transactions: Transaction[],
  walletAddress: string
): ProcessedTransactionData[] {
  if (!transactions.length) return [];

  // Sort transactions by timestamp
  const sorted = [...transactions].sort((a, b) => a.timestamp - b.timestamp);

  let cumulativeAmount = 0;
  const processed: ProcessedTransactionData[] = [];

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
      hour: date.getHours(),
      dayOfWeek: date.getDay(),
      weekOfYear: getWeekOfYear(date),
      month: date.getMonth(),
      year: date.getFullYear()
    });
  });

  return processed;
}

/**
 * Calculate risk metrics from transaction data
 */
export function calculateRiskMetrics(transactions: Transaction[]): RiskMetrics {
  if (!transactions.length) {
    return {
      averageRisk: 0,
      maxRisk: 0,
      minRisk: 0,
      riskDistribution: {},
      highRiskCount: 0,
      totalVolume: 0,
      transactionCount: 0
    };
  }

  const riskScores = transactions.map(tx => tx.riskScore);
  const totalVolume = transactions.reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

  const riskDistribution = {
    'Low': riskScores.filter(score => score < 25).length,
    'Medium': riskScores.filter(score => score >= 25 && score < 50).length,
    'High': riskScores.filter(score => score >= 50 && score < 75).length,
    'Critical': riskScores.filter(score => score >= 75).length
  };

  return {
    averageRisk: riskScores.reduce((sum, score) => sum + score, 0) / riskScores.length,
    maxRisk: Math.max(...riskScores),
    minRisk: Math.min(...riskScores),
    riskDistribution,
    highRiskCount: riskScores.filter(score => score >= 75).length,
    totalVolume,
    transactionCount: transactions.length
  };
}

/**
 * Group transactions by time periods for timeline visualizations
 */
export function groupTransactionsByTime(
  processedData: ProcessedTransactionData[],
  groupBy: 'hour' | 'day' | 'week' | 'month' = 'day'
) {
  const grouped: { [key: string]: ProcessedTransactionData[] } = {};

  processedData.forEach((tx) => {
    let key: string;

    switch (groupBy) {
      case 'hour':
        key = `${tx.date} ${tx.hour}:00`;
        break;
      case 'day':
        key = tx.date;
        break;
      case 'week':
        key = `Week ${tx.weekOfYear}, ${tx.year}`;
        break;
      case 'month':
        key = `${tx.month + 1}/${tx.year}`;
        break;
      default:
        key = tx.date;
    }

    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(tx);
  });

  return grouped;
}

/**
 * Calculate transaction flow statistics
 */
export function calculateTransactionFlow(processedData: ProcessedTransactionData[]) {
  const incoming = processedData.filter(tx => tx.direction === 'in');
  const outgoing = processedData.filter(tx => tx.direction === 'out');

  return {
    incoming: {
      count: incoming.length,
      volume: incoming.reduce((sum, tx) => sum + tx.amount, 0),
      averageAmount: incoming.length > 0 ? incoming.reduce((sum, tx) => sum + tx.amount, 0) / incoming.length : 0,
      averageRisk: incoming.length > 0 ? incoming.reduce((sum, tx) => sum + tx.riskScore, 0) / incoming.length : 0
    },
    outgoing: {
      count: outgoing.length,
      volume: outgoing.reduce((sum, tx) => sum + tx.amount, 0),
      averageAmount: outgoing.length > 0 ? outgoing.reduce((sum, tx) => sum + tx.amount, 0) / outgoing.length : 0,
      averageRisk: outgoing.length > 0 ? outgoing.reduce((sum, tx) => sum + tx.riskScore, 0) / outgoing.length : 0
    },
    netFlow: incoming.reduce((sum, tx) => sum + tx.amount, 0) - outgoing.reduce((sum, tx) => sum + tx.amount, 0)
  };
}

/**
 * Build network graph data from transactions
 */
export function buildNetworkGraph(
  transactions: Transaction[],
  walletAddress: string
): { nodes: NetworkNode[], links: NetworkLink[] } {
  if (!transactions.length) return { nodes: [], links: [] };

  const nodeMap = new Map<string, NetworkNode>();
  const linkMap = new Map<string, NetworkLink>();

  // Create main wallet node
  nodeMap.set(walletAddress, {
    id: walletAddress,
    label: `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`,
    type: 'main',
    riskScore: 0,
    totalVolume: 0,
    transactionCount: 0,
    x: 400,
    y: 300,
    connections: []
  });

  // Process transactions to build network
  transactions.forEach((tx) => {
    const fromAddress = tx.from.toLowerCase();
    const toAddress = tx.to.toLowerCase();
    const amount = parseFloat(tx.amount);

    // Add connected wallet nodes
    if (fromAddress !== walletAddress.toLowerCase() && !nodeMap.has(fromAddress)) {
      nodeMap.set(fromAddress, {
        id: fromAddress,
        label: `${tx.from.slice(0, 6)}...${tx.from.slice(-4)}`,
        type: 'connected',
        riskScore: tx.riskScore,
        totalVolume: 0,
        transactionCount: 0,
        x: Math.random() * 600 + 100,
        y: Math.random() * 400 + 100,
        connections: []
      });
    }

    if (toAddress !== walletAddress.toLowerCase() && !nodeMap.has(toAddress)) {
      nodeMap.set(toAddress, {
        id: toAddress,
        label: `${tx.to.slice(0, 6)}...${tx.to.slice(-4)}`,
        type: 'connected',
        riskScore: tx.riskScore,
        totalVolume: 0,
        transactionCount: 0,
        x: Math.random() * 600 + 100,
        y: Math.random() * 400 + 100,
        connections: []
      });
    }

    // Update node statistics
    if (nodeMap.has(fromAddress)) {
      const fromNode = nodeMap.get(fromAddress)!;
      fromNode.totalVolume += amount;
      fromNode.transactionCount += 1;
      fromNode.riskScore = Math.max(fromNode.riskScore, tx.riskScore);
    }

    if (nodeMap.has(toAddress)) {
      const toNode = nodeMap.get(toAddress)!;
      toNode.totalVolume += amount;
      toNode.transactionCount += 1;
      toNode.riskScore = Math.max(toNode.riskScore, tx.riskScore);
    }

    // Create or update links
    const linkKey = fromAddress < toAddress ? `${fromAddress}-${toAddress}` : `${toAddress}-${fromAddress}`;
    const isOutgoing = fromAddress === walletAddress.toLowerCase();

    if (!linkMap.has(linkKey)) {
      linkMap.set(linkKey, {
        source: fromAddress,
        target: toAddress,
        value: 0,
        transactionCount: 0,
        direction: isOutgoing ? 'outgoing' : 'incoming',
        riskScore: 0,
        strength: 0
      });
    }

    const link = linkMap.get(linkKey)!;
    link.value += amount;
    link.transactionCount += 1;
    link.riskScore = Math.max(link.riskScore, tx.riskScore);
    link.strength = link.transactionCount * (link.riskScore / 100 + 1);
  });

  // Position nodes in a circle around the main wallet
  const connectedNodes = Array.from(nodeMap.values()).filter(node => node.type === 'connected');
  const angleStep = (2 * Math.PI) / connectedNodes.length;

  connectedNodes.forEach((node, index) => {
    const angle = index * angleStep;
    const radius = 200;
    node.x = 400 + Math.cos(angle) * radius;
    node.y = 300 + Math.sin(angle) * radius;
  });

  return {
    nodes: Array.from(nodeMap.values()),
    links: Array.from(linkMap.values())
  };
}

/**
 * Generate heatmap data for risk analysis
 */
export function generateHeatmapData(
  processedData: ProcessedTransactionData[],
  dimension: 'time-amount' | 'time-frequency' | 'amount-frequency' = 'time-amount'
) {
  const cells: Array<{
    x: number;
    y: number;
    value: number;
    intensity: number;
    label: string;
    transactions: ProcessedTransactionData[];
  }> = [];

  let maxIntensity = 0;

  if (dimension === 'time-amount') {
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

        const cellTransactions = processedData.filter(tx => {
          const txTime = tx.timestamp;
          return txTime >= dayStart && txTime < dayEnd && tx.amount >= amountMin && tx.amount < amountMax;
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
  }

  return { cells, maxIntensity };
}

/**
 * Utility function to get week of year
 */
function getWeekOfYear(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

/**
 * Format large numbers for display
 */
export function formatNumber(num: number, decimals: number = 2): string {
  if (num >= 1e9) return (num / 1e9).toFixed(decimals) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(decimals) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(decimals) + 'K';
  return num.toFixed(decimals);
}

/**
 * Get risk level color
 */
export function getRiskColor(riskScore: number): string {
  if (riskScore >= 75) return '#EF4444'; // red-500
  if (riskScore >= 50) return '#F97316'; // orange-500
  if (riskScore >= 25) return '#F59E0B'; // yellow-500
  return '#10B981'; // green-500
}

/**
 * Get risk level label
 */
export function getRiskLevel(riskScore: number): 'Low' | 'Medium' | 'High' | 'Critical' {
  if (riskScore >= 75) return 'Critical';
  if (riskScore >= 50) return 'High';
  if (riskScore >= 25) return 'Medium';
  return 'Low';
}