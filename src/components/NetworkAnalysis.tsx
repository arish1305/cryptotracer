import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Transaction } from '../context/types';
import { Network, Users, ArrowRight, DollarSign, AlertTriangle } from 'lucide-react';

interface NetworkAnalysisProps {
  transactions: Transaction[];
  walletAddress: string;
}

interface NetworkNode {
  id: string;
  label: string;
  type: 'main' | 'connected';
  riskScore: number;
  totalVolume: number;
  transactionCount: number;
  x: number;
  y: number;
}

interface NetworkLink {
  source: string;
  target: string;
  value: number;
  transactionCount: number;
  direction: 'incoming' | 'outgoing';
  riskScore: number;
}

const NetworkAnalysis: React.FC<NetworkAnalysisProps> = ({ transactions, walletAddress }) => {
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [hoveredLink, setHoveredLink] = useState<NetworkLink | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const networkData = useMemo(() => {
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
      y: 300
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
          y: Math.random() * 400 + 100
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
          y: Math.random() * 400 + 100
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
          riskScore: 0
        });
      }

      const link = linkMap.get(linkKey)!;
      link.value += amount;
      link.transactionCount += 1;
      link.riskScore = Math.max(link.riskScore, tx.riskScore);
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
  }, [transactions, walletAddress]);

  const getNodeColor = (node: NetworkNode) => {
    if (node.type === 'main') return '#3B82F6'; // blue-500

    if (node.riskScore >= 75) return '#EF4444'; // red-500
    if (node.riskScore >= 50) return '#F97316'; // orange-500
    if (node.riskScore >= 25) return '#F59E0B'; // yellow-500
    return '#10B981'; // green-500
  };

  const getNodeSize = (node: NetworkNode) => {
    const baseSize = node.type === 'main' ? 20 : 12;
    const volumeScale = Math.min(Math.log(node.totalVolume + 1) * 2, 10);
    return baseSize + volumeScale;
  };

  const getLinkColor = (link: NetworkLink) => {
    if (link.riskScore >= 75) return '#EF4444';
    if (link.riskScore >= 50) return '#F97316';
    if (link.riskScore >= 25) return '#F59E0B';
    return '#10B981';
  };

  const getLinkWidth = (link: NetworkLink) => {
    return Math.max(1, Math.min(Math.log(link.value + 1) * 2, 8));
  };

  if (!transactions.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm text-center">
        <Network className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No Network Data Available
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Network analysis will appear here once transaction analysis is complete.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Network Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Connected Wallets</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {networkData.nodes.filter(n => n.type === 'connected').length}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center space-x-2">
            <Network className="h-5 w-5 text-green-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Active Connections</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {networkData.links.length}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-purple-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Volume</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {networkData.links.reduce((sum, link) => sum + link.value, 0).toFixed(2)} ETH
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">High Risk Links</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {networkData.links.filter(link => link.riskScore >= 75).length}
          </div>
        </div>
      </div>

      {/* Network Visualization */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <Network className="h-5 w-5 mr-2 text-blue-500" />
          Wallet Network Analysis
        </h3>

        <div className="relative">
          <svg
            ref={svgRef}
            width="800"
            height="600"
            viewBox="0 0 800 600"
            className="w-full h-auto border border-gray-200 dark:border-gray-700 rounded-lg"
          >
            {/* Links */}
            {networkData.links.map((link, index) => {
              const sourceNode = networkData.nodes.find(n => n.id === link.source);
              const targetNode = networkData.nodes.find(n => n.id === link.target);

              if (!sourceNode || !targetNode) return null;

              const isHovered = hoveredLink === link;
              const width = getLinkWidth(link);
              const color = getLinkColor(link);

              return (
                <g key={index}>
                  <line
                    x1={sourceNode.x}
                    y1={sourceNode.y}
                    x2={targetNode.x}
                    y2={targetNode.y}
                    stroke={color}
                    strokeWidth={isHovered ? width * 1.5 : width}
                    strokeOpacity={isHovered ? 1 : 0.6}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredLink(link)}
                    onMouseLeave={() => setHoveredLink(null)}
                  />

                  {/* Arrow marker for direction */}
                  {link.direction === 'outgoing' && (
                    <polygon
                      points={`${targetNode.x - 8},${targetNode.y} ${targetNode.x - 16},${targetNode.y - 4} ${targetNode.x - 16},${targetNode.y + 4}`}
                      fill={color}
                      opacity={0.8}
                    />
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {networkData.nodes.map((node, index) => {
              const size = getNodeSize(node);
              const color = getNodeColor(node);
              const isSelected = selectedNode === node;

              return (
                <g key={index}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? size * 1.2 : size}
                    fill={color}
                    stroke={isSelected ? '#1F2937' : '#FFFFFF'}
                    strokeWidth={isSelected ? 3 : 2}
                    className="cursor-pointer transition-all duration-200"
                    onClick={() => setSelectedNode(isSelected ? null : node)}
                  />

                  {/* Node label */}
                  <text
                    x={node.x}
                    y={node.y + size + 15}
                    textAnchor="middle"
                    className="text-xs fill-gray-700 dark:fill-gray-300 font-medium pointer-events-none"
                  >
                    {node.label}
                  </text>

                  {/* Risk indicator */}
                  {node.riskScore > 50 && (
                    <circle
                      cx={node.x + size - 3}
                      cy={node.y - size + 3}
                      r={4}
                      fill="#EF4444"
                      className="animate-pulse"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="absolute top-4 right-4 bg-white dark:bg-gray-700 p-3 rounded-lg shadow-lg">
            <div className="text-sm font-medium text-gray-900 dark:text-white mb-2">Legend</div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">Main Wallet</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">Low Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">Medium Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">High Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">Critical Risk</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Node Details */}
      {selectedNode && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Wallet Details: {selectedNode.label}
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Type</span>
              <div className="font-medium text-gray-900 dark:text-white capitalize">
                {selectedNode.type}
              </div>
            </div>
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Risk Score</span>
              <div className={`font-medium ${
                selectedNode.riskScore >= 75 ? 'text-red-600' :
                selectedNode.riskScore >= 50 ? 'text-orange-600' :
                selectedNode.riskScore >= 25 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {selectedNode.riskScore}/100
              </div>
            </div>
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Volume</span>
              <div className="font-medium text-gray-900 dark:text-white">
                {selectedNode.totalVolume.toFixed(4)} ETH
              </div>
            </div>
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Transactions</span>
              <div className="font-medium text-gray-900 dark:text-white">
                {selectedNode.transactionCount}
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">Full Address</span>
            <div className="font-mono text-sm text-gray-900 dark:text-white mt-1">
              {selectedNode.id}
            </div>
          </div>
        </div>
      )}

      {/* Hovered Link Details */}
      {hoveredLink && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            Connection Details
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Direction:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white capitalize">
                {hoveredLink.direction}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Total Value:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {hoveredLink.value.toFixed(4)} ETH
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Transactions:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {hoveredLink.transactionCount}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Risk Score:</span>
              <span className={`ml-2 font-medium ${
                hoveredLink.riskScore >= 75 ? 'text-red-600' :
                hoveredLink.riskScore >= 50 ? 'text-orange-600' :
                hoveredLink.riskScore >= 25 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {hoveredLink.riskScore}/100
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkAnalysis;