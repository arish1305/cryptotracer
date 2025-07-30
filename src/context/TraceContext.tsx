import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Transaction {
  hash: string;
  amount: number;
  timestamp: number;
  from: string[];
  to: string[];
  riskScore: number;
  riskFactors: string[];
}

export interface WalletTrace {
  address: string;
  balance: number;
  totalTransactions: number;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  transactions: Transaction[];
  analysisDate: number;
  flags: string[];
}

interface TraceContextType {
  currentTrace: WalletTrace | null;
  isLoading: boolean;
  traceWallet: (address: string) => Promise<void>;
  clearTrace: () => void;
}

const TraceContext = createContext<TraceContextType | undefined>(undefined);

export const TraceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTrace, setCurrentTrace] = useState<WalletTrace | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const generateMockTransaction = (index: number): Transaction => {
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
      '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
      '3Cbq7aT1tY8kMxWLbitaG7yT6bPbKChq64',
      'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
      '1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2',
      '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy'
    ];

    const riskScore = Math.random() * 100;
    const selectedFactors = riskFactors
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.floor(Math.random() * 3) + 1);

    return {
      hash: `${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
      amount: parseFloat((Math.random() * 10).toFixed(8)),
      timestamp: Date.now() - (Math.random() * 30 * 24 * 60 * 60 * 1000),
      from: [addresses[Math.floor(Math.random() * addresses.length)]],
      to: [addresses[Math.floor(Math.random() * addresses.length)]],
      riskScore: parseFloat(riskScore.toFixed(2)),
      riskFactors: selectedFactors
    };
  };

  const traceWallet = async (address: string): Promise<void> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const transactions = Array.from({ length: 15 }, (_, i) => generateMockTransaction(i));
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
    if (transactions.some(tx => tx.amount > 5)) {
      flags.push('Large value transactions');
    }

    const mockTrace: WalletTrace = {
      address,
      balance: parseFloat((Math.random() * 50).toFixed(8)),
      totalTransactions: transactions.length + Math.floor(Math.random() * 100),
      riskScore: parseFloat(avgRiskScore.toFixed(2)),
      riskLevel,
      transactions,
      analysisDate: Date.now(),
      flags
    };

    setCurrentTrace(mockTrace);
    setIsLoading(false);
  };

  const clearTrace = () => {
    setCurrentTrace(null);
  };

  return (
    <TraceContext.Provider value={{ currentTrace, isLoading, traceWallet, clearTrace }}>
      {children}
    </TraceContext.Provider>
  );
};

export const useTrace = () => {
  const context = useContext(TraceContext);
  if (context === undefined) {
    throw new Error('useTrace must be used within a TraceProvider');
  }
  return context;
};