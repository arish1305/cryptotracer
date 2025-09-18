import React, { createContext, useState, useRef, ReactNode } from 'react';
import { Transaction, WalletTrace, TraceContextType } from './types';

export const TraceContext = createContext<TraceContextType | undefined>(undefined);

export const TraceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTrace, setCurrentTrace] = useState<WalletTrace | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const generateMockTransaction = (): Transaction => {
    const riskFactors = [
      'High-frequency trading',
      'Mixer service interaction',
      'Dark web marketplace',
      'Unusual transaction pattern',
      'Large amount transfer',
      'Multiple small transactions',
      'Cross-border transfer',
      'Suspicious timing pattern'
    ];

    const addresses = [
      '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      '0x8ba1f109551bD432803012645261713c1A61CB616',
      '0x1f9090aaE28b8a3dCeaDf281B0F12828e676c326',
      '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      '0x8ba1f109551bD432803012645261713c1A61CB616'
    ];

    const riskScore = Math.random() * 100;
    const selectedFactors = riskFactors
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.floor(Math.random() * 3) + 1);

    return {
      hash: `0x${Math.random().toString(16).substring(2, 66)}`,
      amount: (Math.random() * 10).toFixed(6),
      timestamp: Date.now() - (Math.random() * 30 * 24 * 60 * 60 * 1000),
      from: addresses[Math.floor(Math.random() * addresses.length)],
      to: addresses[Math.floor(Math.random() * addresses.length)],
      riskScore: parseFloat(riskScore.toFixed(2)),
      riskFactors: selectedFactors
    };
  };

  const traceWallet = async (address: string): Promise<void> => {
    setIsLoading(true);

    let apiSuccess = false;

    try {
      const response = await fetch(`http://localhost:8000/api/track/${address}`);
      if (!response.ok) {
        throw new Error('Failed to fetch wallet data');
      }
      const data = await response.json();

      const walletTrace: WalletTrace = {
        address: data.address,
        balance: data.balance,
        totalTransactions: data.totalTransactions,
        riskScore: data.riskScore,
        riskLevel: data.riskLevel,
        transactions: data.transactions || [],
        analysisDate: Date.now(),
        flags: data.riskFlags
      };

      setCurrentTrace(walletTrace);
      apiSuccess = true;
    } catch (error) {
      console.error('Error tracing wallet:', error);
      // Fallback to mock data for development
      const transactions = Array.from({ length: 15 }, () => generateMockTransaction());
      const avgRiskScore = transactions.reduce((sum, tx) => sum + tx.riskScore, 0) / transactions.length;

      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
      if (avgRiskScore < 25) riskLevel = 'Low';
      else if (avgRiskScore < 50) riskLevel = 'Medium';
      else if (avgRiskScore < 75) riskLevel = 'High';
      else riskLevel = 'Critical';

      const flags = [];
      if (avgRiskScore > 60) flags.push('Suspicious transaction patterns detected');
      if (transactions.some(tx => tx.riskFactors.includes('Mixer service interaction'))) {
        flags.push('Interaction with mixing services');
      }
      if (transactions.some(tx => parseFloat(tx.amount) > 5)) {
        flags.push('Large value transactions');
      }

      const mockTrace: WalletTrace = {
        address,
        balance: `${(Math.random() * 50).toFixed(6)} ETH`,
        totalTransactions: transactions.length + Math.floor(Math.random() * 100),
        riskScore: parseFloat(avgRiskScore.toFixed(2)),
        riskLevel,
        transactions,
        analysisDate: Date.now(),
        flags
      };

      setCurrentTrace(mockTrace);
    } finally {
      setIsLoading(false);
    }

    // Establish WebSocket connection for real-time updates (always attempt, regardless of API success)
    if (wsRef.current) {
      wsRef.current.close();
    }
    wsRef.current = new WebSocket(`ws://localhost:8000/ws/track/${address}`);
    wsRef.current.onopen = () => console.log('WebSocket connected for real-time updates');
    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.error) {
          console.error('WebSocket error:', data.error);
          return;
        }

        // Handle real-time updates
        if (data.realTimeUpdate) {
          console.log('Real-time update received:', data);
          setCurrentTrace(prevTrace => {
            if (!prevTrace) return null;

            // Merge new transactions with existing ones, keeping the most recent
            let updatedTransactions = [...prevTrace.transactions];
            if (data.transactions && data.transactions.length > 0) {
              // Create a map of existing transactions by hash to avoid duplicates
              const existingTxMap = new Map(prevTrace.transactions.map(tx => [tx.hash, tx]));

              // Add new transactions, avoiding duplicates
              data.transactions.forEach((newTx: Transaction) => {
                if (!existingTxMap.has(newTx.hash)) {
                  updatedTransactions.push(newTx);
                }
              });

              // Sort by timestamp (most recent first) and keep only the latest 20
              updatedTransactions.sort((a, b) => b.timestamp - a.timestamp);
              updatedTransactions = updatedTransactions.slice(0, 20);
            }

            return {
              ...prevTrace,
              balance: data.balance,
              totalTransactions: data.totalTransactions,
              transactions: updatedTransactions,
              analysisDate: Date.now(),
              // Keep other data from initial analysis
            };
          });
        } else {
          // Handle full data updates
          setCurrentTrace({
            address: data.address,
            balance: data.balance,
            totalTransactions: data.totalTransactions,
            riskScore: data.riskScore,
            riskLevel: data.riskLevel,
            transactions: data.transactions || [],
            analysisDate: Date.now(),
            flags: data.riskFlags
          });
        }
      } catch (e) {
        console.error('Error parsing WebSocket message:', e);
      }
    };
    wsRef.current.onerror = (event) => console.error('WebSocket error:', event);
    wsRef.current.onclose = () => console.log('WebSocket closed');
  };

  const clearTrace = () => {
    setCurrentTrace(null);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  return (
    <TraceContext.Provider value={{ currentTrace, isLoading, traceWallet, clearTrace }}>
      {children}
    </TraceContext.Provider>
  );
};

