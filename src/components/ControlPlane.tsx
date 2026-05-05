import React, { useState, useEffect, useRef } from 'react';
import { usePersistentStore } from '../state/persistentStore';
import { Send, Terminal, Activity, ShieldAlert, Cpu, CheckCircle2, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

export default function ControlPlane({ auditData }: { auditData?: any }) {
  const { executionMode, setExecutionMode, liveTradingArmed, setLiveTradingArmed, killSwitchEngaged, setKillSwitch } = usePersistentStore();

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'nexus',
      text: 'SYSTEM BOOT SEQUENCE COMPLETE. Patron connected. Multi-exchange routing (Binance, Bybit) initialized. Awaiting commands.',
      time: new Date().toLocaleTimeString()
    }
  ]);
  const [input, setInput] = useState('');
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), sender: 'patron', text: input, time: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate AI response
    setTimeout(() => {
      let reply = "Affirmative. Executing scan.";
      if (input.toLowerCase().includes('status')) {
        reply = `System is nominal. Signal Hunter and Strategy agents are in standby. Active exchanges: Binance, Bybit. Mode: ${executionMode}.`;
      } else if (input.toLowerCase().includes('report')) {
        reply = "Core modules OK. CrewAI agent status: Waiting for tasks. Pre-flight complete.";
      }
      setMessages(prev => [...prev, { id: Date.now()+1, sender: 'nexus', text: reply, time: new Date().toLocaleTimeString() }]);
    }, 800);
  };

  const getModeDescription = () => {
    switch(executionMode) {
      case 'PAPER': return "Sanal Bakiye. Emirler borsaya iletilmez.";
      case 'SEMI': return "Yapay zeka sinyal üretir. Kullanıcı onayı (10dk expire) olmadan işleme girilmez.";
      case 'AUTO_CONFIRM': return "Güven puanı yüksekse işlemi açar ve loglar. Sonradan bildirim gönderir.";
      case 'FULL_AUTO': return "Tam otonom işlem ve lot artırımı. Live Trading Armed onayı gereklidir.";
      default: return "";
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050505] relative z-10">
      <div className="p-4 md:p-6 border-b border-white/5 shrink-0 bg-black/40 backdrop-blur-md flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2 font-['Syne']">
            <Terminal size={18} className="text-[#00FFB2]" />
            Control Plane
          </h2>
          <p className="text-xs text-gray-500 font-mono mt-1">Otonom Risk & Execution (Zırhlı Sürüm)</p>
        </div>
        <div className="flex gap-4">
           {/* Summary Stats */}
           <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 flex flex-col items-end">
              <span className="text-[9px] text-gray-400 font-mono uppercase">Execution Mode</span>
              <span className={clsx("text-sm font-bold", executionMode === 'PAPER' ? 'text-gray-400' : 'text-[#00FFB2]')}>{executionMode}</span>
           </div>
           <div className={clsx("border rounded-lg px-4 py-2 flex flex-col items-end transition-colors", killSwitchEngaged ? "bg-red-500/20 border-red-500/50" : "bg-white/5 border-white/10")}>
              <span className="text-[9px] text-gray-400 font-mono uppercase">Kill Switch</span>
              <span className={clsx("text-sm font-bold", killSwitchEngaged ? 'text-red-400' : 'text-emerald-400')}>{killSwitchEngaged ? 'ENGAGED' : 'CLEAR'}</span>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row gap-0 lg:gap-6 p-0 lg:p-6 pb-20">
        
        {/* Chat Area & Execution Log */}
        <div className="flex-1 flex flex-col bg-white/5 border-y lg:border border-white/10 lg:rounded-xl overflow-hidden relative min-h-0">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,178,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,178,0.01)_1px,transparent_1px)] bg-[size:10px_10px]" />
          
          <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-4 relative z-10 scroll-smooth custom-scrollbar">
            {messages.map((m) => (
              <div key={m.id} className={clsx(
                "flex flex-col max-w-[90%] md:max-w-[80%] font-mono text-xs",
                m.sender === 'patron' ? "self-end items-end" : "self-start items-start"
              )}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={clsx(
                    "text-[9px] font-bold tracking-wider",
                    m.sender === 'patron' ? "text-[#00FFB2]" : "text-[#4A90E2]"
                  )}>
                    {m.sender === 'patron' ? 'PATRON' : 'NEXUS.PRIME'}
                  </span>
                  <span className="text-[9px] text-gray-600">{m.time}</span>
                </div>
                <div className={clsx(
                  "px-4 py-3 rounded-lg leading-relaxed shadow-sm",
                  m.sender === 'patron' 
                    ? "bg-[#00FFB2]/10 border border-[#00FFB2]/20 text-[#e0e0e0]" 
                    : "bg-[#0A0E17] border border-[#1A2333] text-gray-300"
                )}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={chatRef} className="h-1 shrink-0" />
          </div>

          <div className="p-4 bg-black/60 border-t border-white/10 relative z-10 pb-20 md:pb-4">
            <div className="flex gap-3">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="NEXUS Prime Supervisor'a emir ver..."
                className="flex-1 bg-[#0A0E17] border border-white/10 rounded-lg px-4 py-3 text-sm font-mono text-white outline-none focus:border-[#00FFB2]/50 transition-colors"
              />
              <button 
                onClick={handleSend}
                className="bg-[#00FFB2]/10 hover:bg-[#00FFB2]/20 border border-[#00FFB2]/30 text-[#00FFB2] w-12 rounded-lg flex items-center justify-center transition-colors"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* System Overview Side Panel */}
        <div className="hidden lg:flex w-[340px] shrink-0 flex-col gap-4 overflow-y-auto custom-scrollbar">
           
           {/* EXECUTION MODES */}
           <div className="bg-[#0A0E17] border border-white/10 rounded-xl p-5">
             <h3 className="text-xs font-bold font-mono text-gray-400 uppercase mb-4 tracking-wider flex items-center gap-2">
               <Cpu size={14} className="text-[#00FFB2]" /> Execution Config
             </h3>
             
             <div className="flex flex-col gap-2">
               {(['PAPER', 'SEMI', 'AUTO_CONFIRM', 'FULL_AUTO'] as const).map(mode => (
                 <button 
                   key={mode}
                   onClick={() => setExecutionMode(mode)}
                   className={clsx(
                     "px-4 py-3 rounded-lg text-left font-mono text-xs border transition-all duration-300 flex items-center justify-between",
                     executionMode === mode 
                       ? "bg-[#00FFB2]/10 border-[#00FFB2]/50 text-[#00FFB2] font-bold" 
                       : "bg-black/40 border-white/5 text-gray-500 hover:border-white/20"
                   )}
                 >
                   <span>{mode}</span>
                   {executionMode === mode && <CheckCircle2 size={14} />}
                 </button>
               ))}
             </div>
             
             <div className="mt-4 p-3 bg-black/50 border border-white/5 rounded-lg text-[10px] text-gray-400 font-mono leading-relaxed h-16">
               {getModeDescription()}
             </div>

             {/* Live Arm Switch */}
             <div className={clsx(
               "mt-4 p-4 rounded-lg border transition-colors flex items-center justify-between",
               liveTradingArmed ? "bg-rose-500/10 border-rose-500/30" : "bg-black/50 border-white/10"
             )}>
                <div>
                   <div className={clsx("text-xs font-bold uppercase", liveTradingArmed ? "text-rose-400" : "text-gray-400")}>LIVE_ARMED</div>
                   <div className="text-[9px] text-gray-500 mt-0.5">Required for fully autonomous API execution</div>
                </div>
                <button 
                  onClick={() => setLiveTradingArmed(!liveTradingArmed)}
                  disabled={executionMode === 'PAPER'}
                  className={clsx(
                    "w-12 h-6 rounded-full relative transition-colors opacity-90",
                    executionMode === 'PAPER' ? "bg-neutral-800 cursor-not-allowed" :
                    liveTradingArmed ? "bg-rose-500" : "bg-neutral-700"
                  )}
                >
                  <div className={clsx(
                    "absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full transition-all duration-300",
                    liveTradingArmed ? "left-7" : "left-1"
                  )} />
                </button>
             </div>
           </div>

           {/* KILL SWITCH */}
           <div className={clsx(
             "border rounded-xl p-6 transition-all duration-300",
             killSwitchEngaged 
               ? "bg-red-500/20 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.2)]" 
               : "bg-[#0A0E17] border-red-900/30"
           )}>
              <div className="flex justify-between items-start mb-6">
                 <div>
                    <h3 className="text-sm font-bold font-mono text-red-500 uppercase tracking-wider flex items-center gap-2">
                      <ShieldAlert size={16} /> EMERGENCY OVERRIDE
                    </h3>
                    <p className="text-[10px] text-gray-500 mt-1 font-mono">Sever all connections and flatten exposure instantly.</p>
                 </div>
              </div>

              <button 
                onClick={() => setKillSwitch(!killSwitchEngaged)}
                className={clsx(
                  "w-full py-4 rounded-lg font-bold uppercase tracking-widest transition-all text-sm",
                  killSwitchEngaged
                    ? "bg-emerald-500/20 border border-emerald-500 text-emerald-400 hover:bg-emerald-500/30"
                    : "bg-red-600 hover:bg-red-500 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]"
                )}
              >
                {killSwitchEngaged ? 'SYSTEM SAFED - UNLOCK' : 'ENGAGE KILL SWITCH'}
              </button>

              <div className="mt-4 space-y-1 text-[9px] font-mono opacity-80">
                 <div className="flex justify-between">
                   <span className="text-gray-500">API Socket:</span>
                   <span className={clsx("font-bold", killSwitchEngaged ? "text-red-400" : "text-[#00FFB2]")}>{killSwitchEngaged ? 'DISCONNECTED' : 'CONNECTED'}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-gray-500">Execution Guard:</span>
                   <span className={clsx("font-bold", killSwitchEngaged ? "text-red-400" : "text-[#00FFB2]")}>{killSwitchEngaged ? 'BLOCKED' : 'PASS'}</span>
                 </div>
              </div>
           </div>

        </div>

      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1C212A; border-radius: 4px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background: #2B3340; }
      `}} />
    </div>
  );
}
