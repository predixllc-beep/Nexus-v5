import React, { useState, useEffect, useRef } from 'react';
import { Network, Activity, ShieldAlert, Cpu, ArrowRight, Play, TerminalSquare, AlertTriangle, CheckCircle, Server, Settings, Power } from 'lucide-react';
import { bridgeService, DataclawSignal } from '../services/executionBridge';
import { Drawer } from "vaul";
import { clsx } from "clsx";

export default function ExecutionBridge() {
  const [events, setEvents] = useState<{time: string, type: string, message: string}[]>([
    { time: new Date().toLocaleTimeString(), type: '[SYSTEM]', message: 'Bridge instance [bridge-eu-central-1] initialized and ready.' }
  ]);
  const [activeStep, setActiveStep] = useState<number>(0); // 0: IDLE, 1: AI, 2: RISK, 3: BRIDGE, 4: EXCHANGE
  const terminalRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll terminal (not needed if newest is at top)
  
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  const testDispatch = async () => {
    if (activeStep !== 0) return; // Prevent multiple test runs

    const signal: DataclawSignal = {
      intent_id: Math.random().toString(36).substring(7).toUpperCase(),
      agent_origin: 'Betafish',
      symbol: 'BTC/USDT',
      direction: 'LONG',
      entry_price: 64500,
      stop_loss: 62000,
      take_profit: 68000,
      position_size_usd: 50000,
      leverage: 5,
      confidence_score: 92,
      order_type: 'LIMIT',
      ttl_seconds: 60
    };

    const addEvent = (type: string, message: string, raw?: any) => {
      // Prepend to array
      setEvents(prev => [{ time: new Date().toLocaleTimeString(), type, message, raw, id: Date.now() + Math.random() }, ...prev].slice(0, 50));
    };

    setActiveStep(1);
    addEvent('[SIGNAL]', `Generated Intent ${signal.intent_id} [${signal.symbol} ${signal.direction}].`, signal);

    setTimeout(async () => {
      setActiveStep(2);
      const gateResult = await bridgeService.validateSafetyGate(signal);
      
      if (!gateResult.valid) {
        addEvent('[SYSTEM]', `PolicyGuard Reject: ${gateResult.reason}`, gateResult);
        setActiveStep(0);
        return;
      }
      addEvent('[SYSTEM]', `Risk Gate Pass: Sizing & Lev (${signal.leverage}x) Approved.`, gateResult);
      
      setTimeout(async () => {
        setActiveStep(3);
        addEvent('[SYSTEM]', `Sending OrderSchema to Execution Server (CCXT Gateway).`, signal);
        
        try {
          const order = await bridgeService.dispatch(signal, 'binance');
          if (order) {
            setActiveStep(4);
            addEvent('[ORDER]', `Dispatched to API Router. Current State: ${order.state}`, order);
            
            setTimeout(() => {
              setActiveStep(0);
              if (order.state === 'FILLED' || order.state === 'OPEN') {
                addEvent('[ORDER]', `Execution confirmed. Order State: ${order.state}`, order);
              } else {
                addEvent('[SYSTEM]', `Exchange reject or failed.`, { state: order.state });
              }
            }, 1000);
          } else {
            setActiveStep(0);
            addEvent('[SYSTEM]', `Server/Execution reject.`, { reason: 'API or Network Issue' });
          }
        } catch (e: any) {
          setActiveStep(0);
          addEvent('[ERROR]', `Execution crash: ${e.message}`);
        }
      }, 1000);
    }, 1000);
  };

  const getEventColor = (type: string) => {
    if (type === '[SIGNAL]') return '#00F2FF'; // Cyan
    if (type === '[ORDER]') return '#00FF88'; // Emerald
    return '#A0AEC0'; // Gray
  }

  return (
    <div className="flex-1 flex flex-col h-full w-full bg-[#050505] text-white overflow-hidden font-mono relative">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
         <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00F2FF]/5 blur-[120px] rounded-full mix-blend-screen" />
         <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00FF88]/5 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      {/* Top Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1A1A1A] bg-[#0A0A0A]/80 backdrop-blur-md z-10 shrink-0">
         <div className="flex items-center gap-4 text-[10px] md:text-xs tracking-widest uppercase">
            <div className="flex items-center gap-1.5">
               <Activity size={12} className="text-[#00F2FF]" />
               <span className="text-gray-400">VPS:</span>
               <span className="text-white">12ms</span>
            </div>
            <div className="w-px h-3 bg-[#1A1A1A]"></div>
            <div className="flex items-center gap-1.5 hidden md:flex">
               <Server size={12} className="text-[#00FF88]" />
               <span className="text-gray-400">Redis:</span>
               <span className="text-[#00FF88]">Live</span>
            </div>
         </div>
         <div className="flex items-center gap-4 text-[10px] md:text-xs tracking-widest uppercase">
            <span className="text-gray-500">Instance:</span>
            <span className="text-white">bridge-eu-central-1</span>
         </div>
      </div>

      <div className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto z-10 custom-scrollbar gap-6 pb-20">
         
         <div className="flex items-center justify-between mb-4">
            <div>
               <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-1" style={{fontFamily: "'Syne', sans-serif"}}>Execution Bridge</h1>
               <div className="flex items-center gap-2 mt-1">
                 <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-widest">High-Frequency Deterministic Routing</p>
                 <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[9px] font-bold">Rust Engine Bound (0.1ms)</span>
                 </div>
               </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-2">
               <button 
                  onClick={testDispatch}
                  disabled={activeStep !== 0}
                  className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                    activeStep === 0 
                      ? "bg-[#00F2FF]/10 text-[#00F2FF] border border-[#00F2FF]/30 hover:bg-[#00F2FF]/20 hover:shadow-[0_0_15px_rgba(0,242,255,0.2)] cursor-pointer"
                      : "bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed"
                  )}
               >
                  <Play size={12} className={activeStep !== 0 ? "opacity-50" : ""} />
                  Test Signal
               </button>
            </div>
         </div>

         {/* Central Flow Visualization (Horizontal Pipeline) */}
         <div className="w-full bg-[#050505]/60 backdrop-blur-xl border border-[#1A1A1A] rounded-xl p-6 md:py-10 md:px-8 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between relative max-w-5xl mx-auto">
               
               {/* Animated Connecting Lines Background */}
               <div className="absolute left-[10%] right-[10%] top-1/2 -translate-y-1/2 h-[2px] bg-[#1A1A1A] z-0 flex items-center overflow-hidden">
                 {/* Moving particle simulation on the line */}
                 {activeStep > 0 && activeStep < 4 && (
                   <div 
                      className="h-[2px] w-24 bg-gradient-to-r from-transparent via-[#00F2FF] to-transparent animate-[flow_1s_linear_infinite]"
                      style={{
                        animationDuration: '1.5s',
                        transformOrigin: 'left',
                      }}
                   />
                 )}
               </div>

               {/* Node 1: AI Intent */}
               <div className={clsx("flex flex-col items-center gap-3 z-10 transition-all duration-500", activeStep === 1 ? "scale-110" : activeStep > 1 ? "opacity-70" : "opacity-50")}>
                  <div className={clsx(
                     "w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center border bg-[#050505] transition-all duration-500 relative",
                     activeStep === 1 ? "border-[#00F2FF] shadow-[0_0_30px_rgba(0,242,255,0.3)]" : "border-[#1A1A1A]"
                  )}>
                     {activeStep === 1 && <div className="absolute inset-0 bg-[#00F2FF] rounded-2xl opacity-20 animate-ping" />}
                     <Cpu size={24} className={activeStep === 1 ? "text-[#00F2FF]" : "text-gray-500"} />
                  </div>
                  <div className="text-center">
                     <span className={clsx("text-[10px] md:text-xs font-bold uppercase tracking-wider block", activeStep === 1 ? "text-[#00F2FF]" : "text-gray-400")}>AI Intent</span>
                  </div>
               </div>

               {/* Node 2: Risk Gate */}
               <div className={clsx("flex flex-col items-center gap-3 z-10 transition-all duration-500", activeStep === 2 ? "scale-110" : activeStep > 2 ? "opacity-70" : "opacity-50")}>
                  <div className={clsx(
                     "w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center border bg-[#050505] transition-all duration-500 relative",
                     activeStep === 2 ? "border-[#FFB800] shadow-[0_0_30px_rgba(255,184,0,0.3)]" : "border-[#1A1A1A]"
                  )}>
                     <ShieldAlert size={24} className={activeStep === 2 ? "text-[#FFB800]" : "text-gray-500"} />
                  </div>
                  <div className="text-center">
                     <span className={clsx("text-[10px] md:text-xs font-bold uppercase tracking-wider block", activeStep === 2 ? "text-[#FFB800]" : "text-gray-400")}>Risk Gate</span>
                  </div>
               </div>

               {/* Node 3: Execution Bridge */}
               <div className={clsx("flex flex-col items-center gap-3 z-10 transition-all duration-500", activeStep === 3 ? "scale-110" : activeStep > 3 ? "opacity-70" : "opacity-50")}>
                  <div className={clsx(
                     "w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center border bg-[#050505] transition-all duration-500 relative",
                     activeStep === 3 ? "border-[#00F2FF] shadow-[0_0_30px_rgba(0,242,255,0.3)]" : "border-[#1A1A1A]"
                  )}>
                     <Network size={24} className={activeStep === 3 ? "text-[#00F2FF]" : "text-gray-500"} />
                  </div>
                  <div className="text-center">
                     <span className={clsx("text-[10px] md:text-xs font-bold uppercase tracking-wider block", activeStep === 3 ? "text-[#00F2FF]" : "text-gray-400")}>Bridge Base</span>
                  </div>
               </div>

               {/* Node 4: Exchange */}
               <div className={clsx("flex flex-col items-center gap-3 z-10 transition-all duration-500", activeStep === 4 ? "scale-110" : "opacity-50")}>
                  <div className={clsx(
                     "w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center border bg-[#050505] transition-all duration-500 relative",
                     activeStep === 4 ? "border-[#00FF88] shadow-[0_0_30px_rgba(0,255,136,0.3)]" : "border-[#1A1A1A]"
                  )}>
                     <CheckCircle size={24} className={activeStep === 4 ? "text-[#00FF88]" : "text-gray-500"} />
                  </div>
                  <div className="text-center">
                     <span className={clsx("text-[10px] md:text-xs font-bold uppercase tracking-wider block", activeStep === 4 ? "text-[#00FF88]" : "text-gray-400")}>Exchange</span>
                  </div>
               </div>

            </div>
         </div>

         {/* Terminal Trace Section */}
         <div className="flex-1 mt-4 lg:mt-6 bg-[#050505]/80 backdrop-blur-md rounded-xl border border-[#1A1A1A] flex flex-col min-h-[250px] shadow-[inset_0_4px_30px_rgba(0,0,0,0.5)]">
            <div className="px-4 py-3 border-b border-[#1A1A1A] flex items-center gap-2 bg-[#0A0A0A]">
               <Activity size={14} className="text-[#00F2FF]" />
               <span className="text-[10px] tracking-widest text-[#00F2FF] uppercase font-bold">Uniqmode Pulse Timeline</span>
               <div className="ml-auto flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#1A1A1A]" />
                  <div className="w-2 h-2 rounded-full bg-[#1A1A1A]" />
                  <div className="w-2 h-2 rounded-full bg-[#00FF88] animate-pulse shadow-[0_0_8px_rgba(0,255,136,0.8)]" />
               </div>
            </div>
            {/* The Pulse Timeline Container: New at top, fading out, borderless */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar flex flex-col gap-2 relative z-10">
               {events.map((e, index) => {
                 let color = getEventColor(e.type);
                 return (
                 <div 
                    key={e.id || index} 
                    onClick={() => setSelectedEvent(e)}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-[10px] sm:text-xs cursor-pointer px-3 py-2 rounded-lg transition-all hover:bg-white/5 active:scale-[0.99] group overflow-hidden"
                    style={{
                      opacity: Math.max(0.15, 1 - index * 0.08),
                    }}
                 >
                    <div className="flex items-center gap-2 w-28 shrink-0">
                       <span className="text-gray-500 font-mono tracking-tighter">{e.time}</span>
                       <div className="flex items-end h-3 gap-0.5" title={e.type}>
                          <div className="w-[2px] bg-current animate-[pulse_1.2s_ease-in-out_infinite] rounded-full" style={{ height: '40%', color }} />
                          <div className="w-[2px] bg-current animate-[pulse_0.8s_ease-in-out_infinite_0.1s] rounded-full" style={{ height: '100%', color }} />
                          <div className="w-[2px] bg-current animate-[pulse_1.0s_ease-in-out_infinite_0.2s] rounded-full" style={{ height: '60%', color }} />
                          <div className="w-[2px] bg-current animate-[pulse_1.4s_ease-in-out_infinite_0.3s] rounded-full" style={{ height: '80%', color }} />
                       </div>
                    </div>
                    <span className="text-gray-300 font-sans tracking-wide leading-relaxed group-hover:text-white transition-colors">{e.message}</span>
                    <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full border" style={{ borderColor: color, color }}>Inspect JSON</span>
                    </div>
                 </div>
               )})}
               <div className="h-4 shrink-0" />
            </div>
         </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes flow {
          0% { transform: translateX(-100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateX(400%); opacity: 0; }
        }
      `}} />

      {/* Detail Dialog Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#000000]/60 backdrop-blur-md" onClick={() => setSelectedEvent(null)} />
          <div className="relative w-full max-w-2xl bg-[#080808] border border-[#1A1A1A] rounded-2xl shadow-2xl overflow-hidden flex flex-col font-mono text-xs origin-center animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-[#1A1A1A] bg-[#0C0C0C]">
               <div className="flex items-center gap-3">
                 <TerminalSquare size={16} className="text-[#00F2FF]" />
                 <span className="font-bold uppercase tracking-widest text-white">Technical Deep-Dive</span>
                 <span className="px-2 py-0.5 rounded text-[10px] bg-white/5 text-gray-500 border border-white/10">{selectedEvent.time}</span>
               </div>
               <button onClick={() => setSelectedEvent(null)} className="text-gray-500 hover:text-white transition-colors">
                 <svg width="14" height="14" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
               </button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto max-h-[70vh]">
               <div className="text-gray-400 mb-6 font-sans text-sm">{selectedEvent.message}</div>
               
               {selectedEvent.type !== '[SYSTEM]' && (
               <div className="mb-6 h-32 w-full flex items-end gap-1 opacity-60">
                 {/* Mock Step-line chart */}
                 {Array.from({length: 40}).map((_, i) => (
                    <div key={i} className="flex-1 bg-[#00F2FF]/40 rounded-t-sm transition-all" style={{ height: `${20 + Math.random() * 80}%` }} />
                 ))}
               </div>
               )}

               <div className="bg-[#050505] p-4 rounded-xl border border-[#1A1A1A] overflow-x-auto">
                 <pre className="text-emerald-400/90 leading-relaxed">
                   {selectedEvent.raw ? JSON.stringify(selectedEvent.raw, null, 2) : '{\n  "status": "No structured data attached",\n  "timestamp": "' + selectedEvent.time + '"\n}'}
                 </pre>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Control Drawer Trigger */}
      <Drawer.Root>
        <Drawer.Trigger asChild>
          <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-40">
             <button className="bg-[#1A1A1A] border border-[#333] hover:border-[#00F2FF] text-white p-3 md:px-5 md:py-3 rounded-full md:rounded-xl shadow-2xl flex items-center gap-3 transition-all hover:shadow-[0_0_20px_rgba(0,242,255,0.2)]">
                <Settings size={18} className="text-gray-400 group-hover:text-[#00F2FF]" />
                <span className="hidden md:inline text-xs font-bold uppercase tracking-widest">Bridge Settings</span>
             </button>
          </div>
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]" />
          <Drawer.Content className="bg-[#0A0A0A] border-t border-[#1A1A1A] h-auto mt-24 fixed bottom-0 left-0 right-0 z-[101] flex flex-col rounded-t-[20px] focus:outline-none">
            <Drawer.Title className="sr-only">Bridge Control Panel</Drawer.Title>
            <Drawer.Description className="sr-only">Manage bridge settings and view statistics</Drawer.Description>
            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-[#333] mt-4 mb-8" />
            <div className="max-w-2xl mx-auto w-full px-6 pb-12 flex flex-col gap-6 font-mono">
               
               <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
                     <Settings size={20} className="text-[#00F2FF]" /> Settings & Ops
                  </h2>
               </div>

               {/* Metrics 2x2 */}
               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#121212] border border-[#1A1A1A] p-4 rounded-xl flex flex-col justify-center items-center relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-t from-[#00F2FF]/5 to-transparent pointer-events-none" />
                     <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 z-10">Total Volume</span>
                     <span className="text-xl font-bold text-white z-10">$842.1K</span>
                  </div>
                  <div className="bg-[#121212] border border-[#1A1A1A] p-4 rounded-xl flex flex-col justify-center items-center relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-t from-[#00FF88]/5 to-transparent pointer-events-none" />
                     <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 z-10">Active Orders</span>
                     <span className="text-xl font-bold text-white z-10">4</span>
                  </div>
                  <div className="bg-[#121212] border border-[#1A1A1A] p-4 rounded-xl flex flex-col justify-center items-center relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-t from-[#FFB800]/5 to-transparent pointer-events-none" />
                     <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 z-10">Slippage Avg</span>
                     <span className="text-xl font-bold text-[#FFB800] z-10">1.4 bps</span>
                  </div>
                  <div className="bg-[#121212] border border-[#1A1A1A] p-4 rounded-xl flex flex-col justify-center items-center relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-t from-[#00F2FF]/5 to-transparent pointer-events-none" />
                     <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 z-10">Risk Score</span>
                     <span className="text-xl font-bold text-[#00F2FF] z-10">A+</span>
                  </div>
               </div>

               {/* Danger Zone */}
               <div className="mt-4 pt-6 border-t border-[#1A1A1A]">
                  <h3 className="text-xs uppercase text-gray-500 tracking-widest mb-4">Manual Override</h3>
                  <button className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 p-4 rounded-xl flex items-center justify-center gap-3 text-sm font-bold uppercase tracking-widest transition-all">
                     <Power size={18} /> Emergency Flatten All
                  </button>
               </div>

            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
      
    </div>
  );
}

