import React from 'react';
import { usePersistentStore } from '../state/persistentStore';
import { BrainCircuit, Activity, Crosshair, Cpu, MemoryStick, Target, ShieldAlert, BadgeCheck, TerminalSquare, Network, Database, Workflow, Zap, Settings, CheckCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';

export default function AgentOperatingDesk({ agentId, onBack }: { agentId: string, onBack: () => void }) {
  const { agents, models, assignModelToAgent, updateAgent } = usePersistentStore();
  const [isFabOpen, setIsFabOpen] = React.useState(false);
  const [activeStackLevel, setActiveStackLevel] = React.useState<number>(1);
  const agent = agents.find(a => a.id.toLowerCase() === agentId.toLowerCase() || a.name.toLowerCase() === agentId.toLowerCase());

  React.useEffect(() => {
    // Simulate streaming through the Agentic Stack levels
    const intv = setInterval(() => {
      setActiveStackLevel(prev => prev >= 4 ? 1 : prev + 1);
    }, 2000);
    return () => clearInterval(intv);
  }, []);

  if (!agent || !agent.state) return (
    <div className="flex flex-col items-center justify-center h-full p-8 font-mono text-gray-500">
      <BrainCircuit size={48} className="mb-4 text-gray-800" />
      <div>No memory trace found for agent signature '{agentId}'.</div>
      <button onClick={onBack} className="mt-4 text-[#00FFB2] hover:text-white underline">Return to CrewAI</button>
    </div>
  );

  const { state } = agent;
  const [sysPrompt, setSysPrompt] = React.useState(agent.systemPrompt || '');
  const [backend, setBackend] = React.useState(agent.backend || 'ollama');
  const [savedSettings, setSavedSettings] = React.useState(false);

  const handleSaveSettings = () => {
    updateAgent(agent.id, { systemPrompt: sysPrompt, backend: backend });
    setSavedSettings(true);
    setTimeout(() => setSavedSettings(false), 2000);
  };
  const [memorySearchQuery, setMemorySearchQuery] = React.useState('');

  const filteredMemory = state.memory.filter(m => 
    m.content.toLowerCase().includes(memorySearchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050505] relative z-10 overflow-hidden font-mono text-white">
      {/* Header */}
      <div className="p-4 md:p-6 border-b border-white/5 shrink-0 bg-black/40 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-4">
           <button onClick={onBack} className="text-gray-500 hover:text-white transition-colors text-xs border border-white/10 px-3 py-1 rounded">
             &larr; BACK
           </button>
           <div>
             <h2 className="text-lg font-bold text-white flex items-center gap-2 font-['Syne'] uppercase">
               <BrainCircuit size={18} className="text-[#00FFB2]" />
               {agent.name} 
               <span className="text-[10px] text-[red] text-gray-500 font-mono tracking-widest">{agent.id}</span>
               <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 ml-2 shadow-[0_0_10px_rgba(52,211,153,0.2)]">
                 Health: {state.health}%
               </span>
             </h2>
             <p className="text-xs text-gray-500 font-mono mt-1 uppercase tracking-wider">Role: {agent.role}</p>
           </div>
        </div>
        <div className="flex gap-4">
           <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 flex flex-col items-end">
              <span className="text-[9px] text-gray-400 font-mono uppercase">Win Rate</span>
              <span className="text-sm font-bold text-blue-400">{state.performance.winRate.toFixed(1)}%</span>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 pb-20 md:pb-0">
          
          {/* Main Execution Log & Reason Trace */}
          <div className="lg:col-span-2 flex flex-col gap-4 md:gap-6">
            <Card className="flex flex-col min-h-[400px]">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2"><Crosshair size={14} className="text-[#00FFB2]"/> <span>Decision Ledger & Diagnostics</span></CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex-1 overflow-y-auto">
                 {state.decisionLog.length === 0 ? (
                   <div className="text-gray-500 text-xs italic">No decisions logged.</div>
                 ) : (
                   <div className="flex flex-col gap-4">
                     {state.decisionLog.map(log => (
                       <div key={log.id} className="border border-white/10 rounded-lg bg-black/40 p-4">
                         <div className="flex justify-between items-center mb-3">
                           <div className="flex items-center gap-3">
                             <span className={clsx("px-2 py-0.5 rounded text-[10px] font-bold", log.type === 'LONG' ? 'bg-emerald-500/20 text-emerald-400' : log.type === 'SHORT' ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400')}>
                               {log.type}
                             </span>
                             <span className="font-bold text-sm">{log.asset}</span>
                           </div>
                           <span className="text-[10px] text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                           <div>
                             <h4 className="text-[9px] text-gray-500 mb-1 uppercase tracking-wider">Why Entry?</h4>
                             <p className="text-xs text-gray-300">{log.whyEntry}</p>
                           </div>
                           <div>
                             <h4 className="text-[9px] text-gray-500 mb-1 uppercase tracking-wider">Position & Leverage</h4>
                             <p className="text-xs text-gray-300"><span className="text-blue-400">Lev:</span> {log.whyLeverage}</p>
                             <p className="text-xs text-gray-300 mt-1"><span className="text-blue-400">Size:</span> {log.whySize}</p>
                           </div>
                           <div>
                             <h4 className="text-[9px] text-gray-500 mb-1 uppercase tracking-wider">Risk Management</h4>
                             <p className="text-xs text-gray-300"><span className="text-red-400">Stop:</span> {log.whyStop}</p>
                             <p className="text-xs text-gray-300 mt-1"><span className="text-emerald-400">Target:</span> {log.whyTarget}</p>
                           </div>
                           <div className="flex flex-col justify-end">
                             <div className="bg-black border border-white/5 p-2 rounded flex justify-between items-center">
                                <span className="text-[10px] text-gray-500 uppercase">Swarm Consensus</span>
                                <div className="flex items-center gap-1">
                                  <BadgeCheck size={12} className="text-[#00FFB2]"/>
                                  <span className="text-xs font-bold text-[#00FFB2]">{log.confidence}%</span>
                                </div>
                             </div>
                           </div>
                         </div>
                       </div>
                     ))}
                   </div>
                 )}
              </CardContent>
            </Card>

            <Card className="flex flex-col h-[400px]">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="flex items-center space-x-2"><MemoryStick size={14} className="text-purple-400"/> <span>Context & Memory State</span></CardTitle>
                <input 
                  type="text" 
                  placeholder="Search memory..." 
                  value={memorySearchQuery}
                  onChange={e => setMemorySearchQuery(e.target.value)}
                  className="bg-black/40 border border-white/10 rounded px-2 py-1 text-xs text-white w-[140px] focus:outline-none focus:border-purple-500/50 transition-colors"
                />
              </CardHeader>
              <CardContent className="p-4 flex-1 overflow-y-auto">
                <div className="space-y-3">
                  {filteredMemory.length === 0 ? (
                     <div className="text-gray-500 text-xs italic">No memory entries found.</div>
                  ) : filteredMemory.map(m => (
                    <div key={m.id} className="flex gap-4 items-start border-l-2 border-purple-500/30 pl-3 py-1 hover:bg-white/5 transition-colors rounded-r-lg">
                       <span className="text-[10px] text-gray-500 w-16 shrink-0 pt-0.5">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                       <p className="text-xs text-gray-300 leading-relaxed">{m.content}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Performance & Settings */}
          <div className="flex flex-col gap-4 md:gap-6">
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2"><Activity size={14} className="text-blue-400"/> <span>Performance Analytics</span></CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-col gap-4">
                 <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs text-gray-400">Total PnL</span>
                    <span className={clsx("text-sm font-bold", state.performance.pnl >= 0 ? "text-emerald-400" : "text-red-400")}>
                      {state.performance.pnl >= 0 ? '+' : ''}${state.performance.pnl.toFixed(2)}
                    </span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs text-gray-400">Total Trades</span>
                    <span className="text-sm text-gray-200">{state.performance.totalTrades}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs text-gray-400">Sharpe Ratio</span>
                    <span className="text-sm text-gray-200">{state.performance.sharpeRatio.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs text-gray-400">Max Drawdown</span>
                    <span className="text-sm text-red-400">{state.performance.maxDrawdown.toFixed(1)}%</span>
                 </div>
              </CardContent>
            </Card>

            {/* Settings & Configuration Grid */}
            <div className="lg:col-span-3">
              <Card className="flex flex-col relative overflow-hidden dark:bg-slate-900 bg-white dark:border-slate-800 shadow-sm border-slate-200">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-3 bg-slate-50 dark:bg-slate-900/50">
                  <CardTitle className="flex justify-between items-center w-full">
                    <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
                      <Settings size={18} className="text-blue-500"/>
                      <span className="font-bold">Agent Configuration & Tuning</span>
                    </div>
                    {savedSettings && <CheckCircle size={16} className="text-emerald-500 animate-pulse" />}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    
                    {/* Category: Execution */}
                    <div className="flex flex-col gap-4">
                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2"><Zap size={14}/> Execution Engine</h4>
                      <div className="flex flex-col gap-1">
                         <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Enabled Status</span>
                         <button 
                           onClick={() => updateAgent(agent.id, { enabled: !agent.enabled })}
                           className={clsx("px-3 py-2 rounded text-xs font-bold w-full transition-colors", agent.enabled ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400')}
                         >
                           {agent.enabled ? '🟢 ACTIVE (TRADING)' : '🔴 SUSPENDED'}
                         </button>
                      </div>
                      <div className="flex flex-col gap-1">
                         <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Confidence Threshold (%)</span>
                         <input 
                           type="range" min="50" max="99" 
                           value={agent.confidenceThreshold}
                           onChange={(e) => updateAgent(agent.id, { confidenceThreshold: parseInt(e.target.value) })}
                           className="w-full accent-blue-500"
                         />
                         <div className="text-right text-xs font-mono text-blue-600 dark:text-blue-400">{agent.confidenceThreshold}%</div>
                      </div>
                    </div>

                    {/* Category: Intelligence */}
                    <div className="flex flex-col gap-4">
                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2"><BrainCircuit size={14}/> Intelligence Core</h4>
                      <div className="flex flex-col gap-1">
                         <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">LLM Backend Engine</span>
                         <select 
                           value={backend}
                           onChange={(e) => { setBackend(e.target.value); updateAgent(agent.id, { backend: e.target.value }); }}
                           className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                         >
                           <option value="ollama">Ollama (Local Node)</option>
                           <option value="vllm">vLLM (Rust Native Bridge)</option>
                           <option value="openai">OpenAI API</option>
                           <option value="anthropic">Anthropic API</option>
                         </select>
                      </div>
                      <div className="flex flex-col gap-1">
                         <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Assigned Model</span>
                         <select 
                           value={agent.modelAssignmentType === 'default' ? 'default-local' : (agent.assignedModelId || 'default-local')}
                           onChange={(e) => assignModelToAgent(agent.id, e.target.value === 'default-local' ? 'default' : e.target.value)}
                           className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                         >
                           <option value="default-local">Inherit from Swarm</option>
                           {models.map(m => (
                             <option key={m.id} value={m.id}>{m.name}</option>
                           ))}
                         </select>
                      </div>
                    </div>

                    {/* Category: Directive */}
                    <div className="flex flex-col gap-4">
                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2"><TerminalSquare size={14}/> Base Directive</h4>
                      <div className="flex flex-col gap-1 h-full">
                         <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">System Prompt</span>
                         <textarea
                           value={sysPrompt}
                           onChange={(e) => setSysPrompt(e.target.value)}
                           className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-xs text-slate-800 dark:text-slate-200 flex-1 min-h-[80px] custom-scrollbar focus:outline-none focus:ring-1 focus:ring-blue-500"
                           spellCheck={false}
                         />
                      </div>
                    </div>

                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button 
                      onClick={handleSaveSettings}
                      className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-md text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95"
                    >
                      Save Configuration
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="flex flex-col flex-1 relative overflow-hidden">
              <CardHeader className="border-b border-white/5 pb-3">
                <CardTitle className="flex items-center space-x-2"><Network size={14} className="text-purple-400"/> <span>Agentic Stack (Uniqmode)</span></CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-col gap-4 relative">
                 <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />
                 
                 {/* L1: MCP */}
                 <div className={clsx("flex items-center gap-3 transition-opacity duration-500", activeStackLevel === 1 ? "opacity-100" : "opacity-40")}>
                    <div className={clsx("w-8 h-8 rounded shrink-0 flex items-center justify-center border", activeStackLevel === 1 ? "border-[#00F2FF] shadow-[0_0_15px_rgba(0,242,255,0.2)] bg-[#00F2FF]/10" : "border-white/10 bg-black/40")}>
                       <Database size={14} className={clsx(activeStackLevel === 1 ? "text-[#00F2FF]" : "text-gray-500")} />
                    </div>
                    <div>
                       <div className={clsx("text-xs font-bold uppercase", activeStackLevel === 1 ? "text-[#00F2FF]" : "text-gray-400")}>L1: MCP Bridge</div>
                       <div className="text-[9px] text-gray-500">Querying Binance via Model Context Protocol</div>
                    </div>
                 </div>

                 <div className="ml-4 w-px h-4 bg-gradient-to-b from-white/20 to-transparent" />

                 {/* L2: ACP/A2A */}
                 <div className={clsx("flex items-center gap-3 transition-opacity duration-500", activeStackLevel === 2 ? "opacity-100" : "opacity-40")}>
                    <div className={clsx("w-8 h-8 rounded shrink-0 flex items-center justify-center border", activeStackLevel === 2 ? "border-[#00FF88] shadow-[0_0_15px_rgba(0,255,136,0.2)] bg-[#00FF88]/10" : "border-white/10 bg-black/40")}>
                       <Workflow size={14} className={clsx(activeStackLevel === 2 ? "text-[#00FF88]" : "text-gray-500")} />
                    </div>
                    <div>
                       <div className={clsx("text-xs font-bold uppercase", activeStackLevel === 2 ? "text-[#00FF88]" : "text-gray-400")}>L2: ACP Handoff</div>
                       <div className="text-[9px] text-gray-500">Agent-to-Agent Structured Task Delegation</div>
                    </div>
                 </div>

                 <div className="ml-4 w-px h-4 bg-gradient-to-b from-white/20 to-transparent" />

                 {/* L3: ANP */}
                 <div className={clsx("flex items-center gap-3 transition-opacity duration-500", activeStackLevel === 3 ? "opacity-100" : "opacity-40")}>
                    <div className={clsx("w-8 h-8 rounded shrink-0 flex items-center justify-center border", activeStackLevel === 3 ? "border-[#FFB800] shadow-[0_0_15px_rgba(255,184,0,0.2)] bg-[#FFB800]/10" : "border-white/10 bg-black/40")}>
                       <Network size={14} className={clsx(activeStackLevel === 3 ? "text-[#FFB800]" : "text-gray-500")} />
                    </div>
                    <div>
                       <div className={clsx("text-xs font-bold uppercase", activeStackLevel === 3 ? "text-[#FFB800]" : "text-gray-400")}>L3: ANP Mesh</div>
                       <div className="text-[9px] text-gray-500">Peer Discovery & Swarm Orchestration Route</div>
                    </div>
                 </div>

                 <div className="ml-4 w-px h-4 bg-gradient-to-b from-white/20 to-transparent" />

                 {/* L4: AG-UI */}
                 <div className={clsx("flex items-center gap-3 transition-opacity duration-500", activeStackLevel === 4 ? "opacity-100" : "opacity-40")}>
                    <div className={clsx("w-8 h-8 rounded shrink-0 flex items-center justify-center border", activeStackLevel === 4 ? "border-[#FF00A0] shadow-[0_0_15px_rgba(255,0,160,0.2)] bg-[#FF00A0]/10" : "border-white/10 bg-black/40")}>
                       <Zap size={14} className={clsx(activeStackLevel === 4 ? "text-[#FF00A0]" : "text-gray-500")} />
                    </div>
                    <div>
                       <div className={clsx("text-xs font-bold uppercase", activeStackLevel === 4 ? "text-[#FF00A0]" : "text-gray-400")}>L4: AG-UI Stream</div>
                       <div className="text-[9px] text-gray-500">Emit Real-time Generative UI Telemetry</div>
                    </div>
                 </div>
              </CardContent>
            </Card>
          </div>
          
        </div>
      </div>

      {/* FAB Menu */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 hidden md:flex">
        {isFabOpen && (
          <div className="flex flex-col gap-2 mb-2 w-48 text-right font-mono transition-all">
            <button className="bg-[#1A1A24] border border-white/10 hover:bg-[#2A2A35] text-white px-4 py-2 rounded-lg text-xs shadow-lg flex items-center justify-between">
               <span>Clear Memory</span>
               <Activity size={12} className="text-amber-400" />
            </button>
            <button className="bg-[#1A1A24] border border-white/10 hover:bg-[#2A2A35] text-white px-4 py-2 rounded-lg text-xs shadow-lg flex items-center justify-between">
               <span>Edit Prompts</span>
               <TerminalSquare size={12} className="text-[#00FFB2]" />
            </button>
            <button className="bg-[#1A1A24] border border-white/10 hover:bg-[#2A2A35] text-white px-4 py-2 rounded-lg text-xs shadow-lg flex items-center justify-between">
               <span>Disable Agent</span>
               <ShieldAlert size={12} className="text-red-400" />
            </button>
          </div>
        )}
        <button 
          onClick={() => setIsFabOpen(!isFabOpen)}
          className={clsx(
            "w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300",
            isFabOpen ? "bg-[#00FFB2] text-black rotate-45" : "bg-white/10 border border-white/20 text-[#00FFB2] hover:bg-white/20 hover:scale-105"
          )}
        >
          <Target size={24} />
        </button>
      </div>
    </div>
  );
}
