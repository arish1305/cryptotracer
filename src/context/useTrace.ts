import { useContext } from 'react';
import { TraceContext } from './TraceContext';

export const useTrace = () => {
  const context = useContext(TraceContext);
  if (context === undefined) {
    throw new Error('useTrace must be used within a TraceProvider');
  }
  return context;
};
