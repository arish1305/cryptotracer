export interface Transaction {
  hash: string;
  amount: string;
  timestamp: number;
  from: string;
  to: string;
  riskScore: number;
  riskFactors: string[];
}

export interface WalletTrace {
  address: string;
  balance: string;
  totalTransactions: number | string;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  transactions: Transaction[];
  analysisDate: number;
  flags: string[];
}

export interface TraceContextType {
  currentTrace: WalletTrace | null;
  isLoading: boolean;
  traceWallet: (address: string) => Promise<void>;
  clearTrace: () => void;
}

export type Theme = 'light' | 'dark';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}
