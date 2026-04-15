import { useState } from 'react';
import type { StreamToken } from '../hooks/useStreamSimulator';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

interface TokenRendererProps {
  token: StreamToken;
}

export function TokenRenderer({ token }: TokenRendererProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  // Normal token
  if (token.state === 'normal') {
    return <span className="text-gray-200">{token.text}</span>;
  }

  // Intercepting stage (temporarily showing [verifying...])
  if (token.state === 'intercepting') {
    return (
      <span className="inline-flex items-center text-warningAmber font-mono font-semibold relative">
        {token.isStrikethrough ? (
          <span className="line-through opacity-40 text-dangerRed decoration-dangerRed decoration-2">
            {token.text}
          </span>
        ) : (
          <>
            <span className="opacity-0">{token.text}</span>
            <span className="absolute left-0 top-0 w-full animate-pulse flex items-center justify-center text-xs">
              [verifying...]
            </span>
          </>
        )}
      </span>
    );
  }

  // Corrected stage
  if (token.state === 'corrected') {
    return (
      <span 
        className="relative inline-flex items-center mx-1 group cursor-help"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <ShieldCheck className="w-4 h-4 text-verifiedGreen mr-1 inline" />
        <span className="text-verifiedGreen border-b border-dashed border-verifiedGreen">
          {token.text}
        </span>
        
        <AnimatePresence>
          {showTooltip && token.correctionData && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 rounded-lg bg-gray-900 border border-gray-700 shadow-xl z-50 pointer-events-none"
            >
              <div className="text-xs font-sans">
                <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2">
                  <span className="text-gray-400 font-semibold tracking-wider">Source: {token.correctionData.sourceDocId.toUpperCase()}</span>
                  <span className="text-verifiedGreen">{token.correctionData.latencyMs}ms</span>
                </div>
                <p className="text-gray-300 italic mb-2">"{token.correctionData.matchedText}"</p>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-gray-500">Confidence</span>
                  <span className="text-electricBlue font-mono">{(token.correctionData.similarity * 100).toFixed(1)}%</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </span>
    );
  }

  return null;
}
