import { useEffect, useState } from 'react';

export interface Signal {
  id: string;
  source: string;
  symbol: string;
  direction: 'LONG' | 'SHORT';
  confidence: number;
  timestamp: string;
}

export function useRealtimeSignals() {
  const [signals, setSignals] = useState<Signal[]>([]);

  useEffect(() => {
    // Initial fetch from backend REST API
    const fetchInitial = async () => {
      try {
        const response = await fetch('/api/signals/recent');
        if (response.ok) {
          const data = await response.json();
          setSignals(data as Signal[]);
        }
      } catch (error) {
        console.error("Fetch initial signals failed:", error);
      }
    };
    
    fetchInitial();

    // Direct Server-Sent Events (SSE) bridge for 0-latency simulation and real events
    const sse = new EventSource('/api/stream');
    sse.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'signal') {
          setSignals((current) => [{
            id: payload.id || `sse-${Date.now()}`,
            source: payload.source,
            symbol: payload.symbol || 'BTC/USDT',
            direction: payload.direction,
            confidence: payload.confidence,
            timestamp: payload.timestamp
          }, ...current].slice(0, 50));
        }
      } catch (e) {
        console.error("SSE parsing error", e);
      }
    };

    return () => {
      sse.close();
    };
  }, []);

  return signals;
}
