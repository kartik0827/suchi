import { Fragment } from 'react';
import { useFirewallStore } from '../store/firewallStore';
import { useStreamSimulator } from '../hooks/useStreamSimulator';
import { scenarios } from '../data/scenarios';
import { TokenRenderer } from './TokenRenderer';
import { Play, Square, Settings2, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function StreamOutput() {
  const { activeScenarioId, setActiveScenario, pipelineStage, isStreaming, resetSimulation } = useFirewallStore();
  const { tokens, startStream, stopStream } = useStreamSimulator();

  const scenario = scenarios[activeScenarioId];

  // Optional Full Screen Amber Flash on Intercept
  const showFlash = pipelineStage === 'interceptor';

  return (
    <div className="h-full flex flex-col relative bg-background overflow-hidden items-stretch">
      <AnimatePresence>
        {showFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-warningAmber pointer-events-none z-0"
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>

      <div className="z-10 p-4 border-b border-gray-800 bg-surface/80 backdrop-blur flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="font-semibold text-gray-200 tracking-wide uppercase flex items-center">
            <Shield className={`w-4 h-4 mr-2 ${isStreaming ? 'text-verifiedGreen animate-pulse' : 'text-gray-500'}`} />
            Firewall Output
          </h2>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
            isStreaming ? 'bg-verifiedGreen/20 text-verifiedGreen' : 'bg-gray-800 text-gray-400'
          }`}>
            {isStreaming ? 'Active' : 'Idle'}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <select 
            className="bg-gray-900 border border-gray-700 text-sm text-gray-300 rounded p-1.5 outline-none focus:border-electricBlue transition-colors font-mono"
            value={activeScenarioId}
            onChange={(e) => {
              if (isStreaming) stopStream();
              setActiveScenario(e.target.value);
              resetSimulation();
            }}
            disabled={isStreaming}
          >
            {Object.values(scenarios).map(sc => (
              <option key={sc.id} value={sc.id}>{sc.name}</option>
            ))}
          </select>

          <button 
            className={`p-1.5 rounded flex items-center space-x-1 ${
              isStreaming 
                ? 'bg-dangerRed/20 text-dangerRed hover:bg-dangerRed/30' 
                : 'bg-electricBlue/20 text-electricBlue hover:bg-electricBlue/30'
            } transition-colors`}
            onClick={() => {
              if (isStreaming) {
                stopStream();
              } else {
                startStream();
              }
            }}
          >
            {isStreaming ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span className="text-xs font-semibold pr-1">{isStreaming ? 'STOP' : 'START SIMULATION'}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 z-10 font-mono text-sm leading-relaxed whitespace-pre-wrap">
        <div className="mb-6 p-4 rounded-lg bg-gray-900/40 border border-gray-800 text-gray-400 italic font-sans flex items-start space-x-3">
          <div className="mt-1 sticky top-0">
            <div className="w-2 h-2 rounded-full bg-gray-600"></div>
          </div>
          <div>
            <span className="font-semibold text-gray-500 uppercase text-xs tracking-widest block mb-1">User Prompt</span>
            {scenario.prompt}
          </div>
        </div>

        <div className="pl-5 pt-2">
           {tokens.map((token, index) => (
                <Fragment key={`${token.id}-${index}`}>
                <TokenRenderer token={token} />
                {/* Render trailing space directly, as tokenization split by groups of spaces or word boundaries. Actually `tokenize` keeps words and filters out spaces if we used normal split, wait `split(/(\s+)/)` returns words AND spaces! */}
                </Fragment>
           ))}
        </div>
      </div>

      <div className="p-4 bg-surface/90 border-t border-gray-800 z-10">
         <div className="relative">
           <input 
             type="text" 
             placeholder="Ask the AI anything about your documents..."
             className="w-full bg-gray-900 border border-gray-700 rounded-lg py-3 px-4 text-sm text-gray-200 outline-none focus:border-electricBlue transition-colors font-sans"
             disabled
           />
           <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-electricBlue/10 hover:bg-electricBlue/20 text-electricBlue rounded transition-colors" disabled>
             <Settings2 className="w-4 h-4" />
           </button>
         </div>
      </div>
    </div>
  );
}
