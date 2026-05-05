import React, { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Activity, Zap, TrendingUp, TrendingDown, Clock, ShieldAlert, Cpu, Maximize2, Shield, TerminalSquare } from 'lucide-react';
import { useRealtimeMarket } from '../hooks/useRealtimeMarket';
import { usePersistentStore } from '../state/persistentStore';
import { useSimEngine } from '../state/simEngine';
import { clsx } from "clsx";

export default function QuantDashboard() {
  const symbol = 'btcusdt';
  const market = useRealtimeMarket(symbol);
  const { executionMode, killSwitchEngaged } = usePersistentStore();
  const { positions } = useSimEngine();

  const [chartData, setChartData] = useState<{t: number, p: number}[]>([]);

  useEffect(() => {
    if (market.price > 0) {
      setChartData(prev => {
        const newData = [...prev, { t: Date.now(), p: market.price }].slice(-60);
        return newData;
      });
    }
  }, [market.price]);

  const livePrice = market.price || 94331.34;
  const isUp = market.change >= 0;

  return (
    <div className="flex-1 bg-[#020202] text-neutral-300 font-mono text-xs overflow-y-auto w-full max-w-7xl mx-auto h-full flex flex-col hide-scrollbar pb-20">
      
      {/* Ticker Header - Sticky */}
      <div className="sticky top-0 z-50 bg-[#06080A]/90 backdrop-blur-md border-b border-neutral-800/80 p-3 flex justify-between items-center shadow-lg shadow-emerald-900/5">
        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white tracking-wider flex items-center">
              BTC/USDT <span className="ml-2 text-[9px] bg-neutral-800 text-neutral-400 px-1 py-0.5 rounded">PERP</span>
            </h1>
          </div>
          <div className={`text-xl font-bold flex items-center mt-1 transition-colors ${isUp ? 'text-[#00FFB2]' : 'text-rose-500'}`}>
            ${livePrice.toFixed(2)}
            <span className="text-xs ml-2 bg-black/30 px-1.5 py-0.5 rounded">
               {isUp ? '+' : ''}{market.changePercent.toFixed(2)}%
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end text-[10px] space-y-1">
          <div className="flex justify-between w-24"><span className="text-neutral-500">24h Vol</span><span className="text-white">{market.volume > 0 ? (market.volume * livePrice / 1e9).toFixed(1) + 'B' : '...'}</span></div>
          <div className="flex justify-between w-24"><span className="text-neutral-500">Funding</span><span className="text-amber-400">0.01%</span></div>
          <div className="flex justify-between w-24"><span className="text-neutral-500">Signals</span><span className="text-[#00FFB2]">STRONG</span></div>
        </div>
      </div>

      {/* Main Trading Area Layout */}
      <div className="flex flex-col lg:flex-row flex-1 p-2 gap-2">
        
        {/* CHART SECTION */}
        <div className="flex-1 flex flex-col gap-2 min-h-[300px]">
          <Card className="flex-1 bg-[#0B0D11] border-neutral-800/60 overflow-hidden relative group">
            {/* Chart overlay actions */}
            <div className="absolute top-2 right-2 flex space-x-1 z-10 opacity-50 group-hover:opacity-100 transition-opacity">
              <button className="bg-neutral-800/80 p-1.5 rounded hover:bg-neutral-700 hover:text-white"><Activity size={14}/></button>
              <button className="bg-neutral-800/80 p-1.5 rounded hover:bg-neutral-700 hover:text-white"><Maximize2 size={14}/></button>
            </div>
            
            <CardContent className="p-0 h-full w-full absolute inset-0 pt-8">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.length > 0 ? chartData : Array.from({length:2}).map((_, i) => ({ t: i, p: livePrice }))}>
                  <defs>
                    <linearGradient id="gradientUp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00FFB2" stopOpacity={0.3}/>
                      <stop offset="100%" stopColor="#00FFB2" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#11141A', border: '1px solid #222', borderRadius: '4px', fontSize: '11px' }}
                    itemStyle={{ color: '#00FFB2' }}
                    labelFormatter={() => ''}
                  />
                  <Area type="stepBefore" dataKey="p" stroke="#00FFB2" strokeWidth={1.5} fill="url(#gradientUp)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* AGENT SWARM METRICS (Mobile: Below Chart, Desktop: Bottom of Left Col) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { id: 'Mirofish', role: 'VSA', conf: 88, stat: 'A-Grade' },
              { id: 'Betafish', role: 'ARB', conf: 45, stat: 'Wait' },
              { id: 'Onyx', role: 'RSH', conf: 92, stat: 'Alpha' },
              { id: 'OpenClaw', role: 'EXE', conf: 75, stat: 'Armed' }
            ].map(agent => (
              <div key={agent.id} className="bg-[#0B0D11]/80 border border-neutral-800/50 p-2 rounded-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-8 h-8 bg-[#00FFB2]/5 rounded-bl-full shadow-[inset_0_0_10px_rgba(0,255,178,0.2)]" />
                <div className="flex justify-between items-center mb-1">
                  <span className="text-white font-bold tracking-wide">{agent.id}</span>
                  <Cpu size={12} className={agent.conf >= 70 ? 'text-[#00FFB2]' : 'text-neutral-500'} />
                </div>
                <div className="text-[9px] text-neutral-500 mb-2">{agent.role} &middot; {agent.stat}</div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-400">Conf.</span>
                  <span className={agent.conf >= 70 ? 'text-[#00FFB2]' : 'text-rose-400'}>{agent.conf}%</span>
                </div>
                <div className="w-full bg-[#1A1D24] h-1 mt-1 rounded-full overflow-hidden">
                  <div className={`h-full ${agent.conf >= 70 ? 'bg-[#00FFB2]' : 'bg-rose-500'}`} style={{width: `${agent.conf}%`}} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN / MOBILE BOTTOM: Orderbook & Execution */}
        <div className="flex flex-col gap-2 w-full lg:w-80 shrink-0">
          
          {/* Orderbook Depth View */}
          <Card className="bg-[#0B0D11] border-neutral-800/60 overflow-hidden flex-1 lg:h-auto min-h-[400px] flex flex-col">
            <div className="flex justify-between px-3 py-2 bg-[#12151C] border-b border-neutral-800/50 text-[10px] text-neutral-400">
              <span className="flex-1 w-1/3">Price (USDT)</span>
              <span className="flex-1 w-1/3 text-right">Qty (BTC)</span>
              <span className="flex-1 w-1/3 text-right">Total</span>
            </div>
            <div className="flex-1 flex flex-col py-1 text-[11px] h-full overflow-y-auto custom-scrollbar relative">
              {/* ASKS (Sells) */}
              <div className="flex flex-col-reverse justify-end flex-1">
                {market.orderbook.asks.length > 0 ? market.orderbook.asks.slice(-10).map((row, i) => (
                   <div key={i} className="flex px-3 relative h-5 items-center hover:bg-neutral-800/30 font-mono">
                     <div className="absolute right-0 top-0 bottom-0 bg-rose-500/10 z-0" style={{ width: `${(row.total/Math.max(...market.orderbook.asks.map(a => a.total)))*100}%` }} />
                     <span className="text-rose-400 w-1/3 z-10">{row.price.toFixed(1)}</span>
                     <span className="text-neutral-300 w-1/3 text-right z-10">{row.qty.toFixed(3)}</span>
                     <span className="text-neutral-500 w-1/3 text-right z-10">{row.total.toFixed(3)}</span>
                   </div>
                )) : <div className="text-neutral-500 text-center py-4">Connecting...</div>}
              </div>
              
              {/* Spread Mid-Market */}
              <div className="my-1 py-1 px-3 border-y border-neutral-800 font-bold text-lg flex items-center justify-between text-[#00FFB2] bg-[#12151C] transition-colors rounded-sm">
                <span>{livePrice.toFixed(2)}</span>
                <span className="text-[10px] bg-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded font-normal">Mark</span>
              </div>
              
              {/* BIDS (Buys) */}
              <div className="flex flex-col flex-1">
                {market.orderbook.bids.length > 0 ? market.orderbook.bids.slice(0, 10).map((row, i) => (
                   <div key={i} className="flex px-3 relative h-5 items-center hover:bg-neutral-800/30 font-mono">
                     <div className="absolute right-0 top-0 bottom-0 bg-[#00FFB2]/10 z-0" style={{ width: `${(row.total/Math.max(...market.orderbook.bids.map(b => b.total)))*100}%` }} />
                     <span className="text-[#00FFB2] w-1/3 z-10">{row.price.toFixed(1)}</span>
                     <span className="text-neutral-300 w-1/3 text-right z-10">{row.qty.toFixed(3)}</span>
                     <span className="text-neutral-500 w-1/3 text-right z-10">{row.total.toFixed(3)}</span>
                   </div>
                )) : null}
              </div>
            </div>
          </Card>


          {/* Agent Operations Panel */}
          <div className="bg-[#0B0D11] border-neutral-800/60 p-3 rounded-lg flex flex-col gap-3 flex-none lg:h-[200px]">
             <div className="flex justify-between items-center mb-1">
               <h3 className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                 <TerminalSquare size={12} className="text-[#00FFB2]" /> 
                 Agents Operations
               </h3>
               <span className="text-[9px] text-[#00FFB2] bg-[#00FFB2]/10 px-2 py-0.5 rounded border border-[#00FFB2]/20">
                 LIVE SYNC
               </span>
             </div>

             {positions && positions.length > 0 ? (
               <div className="overflow-y-auto custom-scrollbar flex-1 -mx-2 px-2">
                 {positions.map(pos => (
                   <div key={pos.id} className="bg-[#12151C] border border-white/5 rounded p-2 mb-2">
                     <div className="flex justify-between items-center mb-2">
                       <span className="font-bold text-white text-[11px]">{pos.symbol}</span>
                       <span className={clsx("text-[10px] px-1.5 py-0.5 rounded font-bold", 
                         pos.side === 'LONG' ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                       )}>{pos.side}</span>
                     </div>
                     <div className="flex justify-between text-[10px] mb-1">
                       <span className="text-gray-500">Entry: {pos.entryPrice.toFixed(2)}</span>
                       <span className={clsx("font-bold", pos.pnl >= 0 ? "text-emerald-400" : "text-rose-400")}>
                         {pos.pnl >= 0 ? '+' : ''}{pos.pnl.toFixed(2)} USDT
                       </span>
                     </div>
                     <div className="text-[10px] text-gray-500 truncate mt-1 pt-1 border-t border-white/5">
                        <span className="text-[#00FFB2]">NEXUS:</span> Holding position per OpenClaw strategy.
                     </div>
                   </div>
                 ))}
               </div>
             ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 bg-[#12151C] rounded border border-white/5 p-4">
                  <Activity size={24} className="mb-2 text-gray-500" />
                  <p className="text-[10px] text-gray-400">Patroling Markets</p>
                  <p className="text-[9px] text-gray-600 mt-1">Awaiting signal from Prime Council</p>
                </div>
             )}

             {killSwitchEngaged && (
               <div className="mt-auto text-[10px] text-red-400 bg-red-400/10 border border-red-400/20 p-2 rounded flex items-center justify-center gap-1.5 font-bold uppercase tracking-widest">
                  <ShieldAlert size={12} /> Execution Blocked By PolicyGuard
               </div>
             )}
          </div>

        </div>
      </div>
{/* SCROLL-INJECTED STYLES FOR SCROLLBARS */}
<style dangerouslySetInnerHTML={{__html: `
.hide-scrollbar::-webkit-scrollbar { display: none; }
.hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #1C212A; border-radius: 4px; }
.custom-scrollbar:hover::-webkit-scrollbar-thumb { background: #2B3340; }
`}} />
    </div>
  );
}
