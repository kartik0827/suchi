import { useState, useCallback, useRef } from 'react';
import { useFirewallStore } from '../store/firewallStore';
import { scenarios } from '../data/scenarios';
import type { Intercept } from '../data/scenarios';

export type TokenState = 'normal' | 'intercepting' | 'corrected';

export type StreamToken = {
  id: string;
  text: string;
  state: TokenState;
  isStrikethrough?: boolean;
  correctionData?: Intercept;
};

// A helper to split text into words while keeping spaces attached or separate
function tokenize(text: string): string[] {
  return text.split(/(\s+)/).filter(t => t.length > 0);
}

export function useStreamSimulator() {
  const { activeScenarioId, settings, setPipelineStage, addLog, incrementTokens, addHallucinationCaught, setActiveDocs, setIsStreaming } = useFirewallStore();
  const [tokens, setTokens] = useState<StreamToken[]>([]);
  const streamTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startStream = useCallback(async () => {
    setIsStreaming(true);
    setTokens([]);
    setActiveDocs([]);
    setPipelineStage('llm');

    const scenario = scenarios[activeScenarioId];
    if (!scenario) return;

    let currentText = scenario.rawResponse;
    let sequence: StreamToken[] = [];

    // Pre-calculate the entire sequence of tokens and their states based on intercepts
    
    // To do this simply, we find the first index of each interception
    const sortedIntercepts = [...scenario.intercepts].sort((a, b) => 
      currentText.indexOf(a.originalText) - currentText.indexOf(b.originalText)
    );

    let remainingText = currentText;
    
    sortedIntercepts.forEach(intercept => {
      const splitIndex = remainingText.indexOf(intercept.originalText);
      if (splitIndex !== -1) {
        // Text before the intercept
        const beforeText = remainingText.substring(0, splitIndex);
        const beforeTokens = tokenize(beforeText).map((t, i) => ({
          id: `t_${Math.random().toString(36).substr(2, 9)}_${i}`,
          text: t,
          state: 'normal' as TokenState
        }));
        sequence.push(...beforeTokens);

        // The intercepted text
        const interceptTokens = tokenize(intercept.originalText).map((t, i) => ({
          id: `i_${Math.random().toString(36).substr(2, 9)}_${i}`,
          text: t,
          state: 'intercepting' as TokenState,
          isStrikethrough: settings.autoCorrect, 
          correctionData: intercept
        }));
        sequence.push(...interceptTokens);

        // If autocorrecting, push the corrected tokens immediately after
        if (settings.autoCorrect) {
          const correctedTokens = tokenize(intercept.correctedText).map((t, i) => ({
            id: `c_${Math.random().toString(36).substr(2, 9)}_${i}`,
            text: t,
            state: 'corrected' as TokenState,
            correctionData: intercept
          }));
          sequence.push(...correctedTokens);
        }

        remainingText = remainingText.substring(splitIndex + intercept.originalText.length);
      }
    });

    // Add remaining text
    const finalTokens = tokenize(remainingText).map((t, i) => ({
      id: `f_${Math.random().toString(36).substr(2, 9)}_${i}`,
      text: t,
      state: 'normal' as TokenState
    }));
    sequence.push(...finalTokens);

    // Now simulate streaming
    let i = 0;
    
    const streamNext = () => {
      if (i >= sequence.length) {
        setPipelineStage('idle');
        setIsStreaming(false);
        setActiveDocs([]);
        return;
      }

      const token = sequence[i];

      // Check stage updates for the UI
      if (token.state === 'intercepting') {
        setPipelineStage('interceptor');
        setActiveDocs([token.correctionData!.sourceDocId]);
        // Simulate interception delay on the first token of the intercepted phrase
        if (i === 0 || sequence[i-1].state !== 'intercepting' || sequence[i-1].correctionData?.originalText !== token.correctionData?.originalText) {
          addLog({
            type: 'intercept',
            message: `Claim detected: "${token.correctionData?.originalText.substring(0, 20)}..."`,
          });
          
          streamTimeoutRef.current = setTimeout(() => {
            setPipelineStage('rag');
            
            streamTimeoutRef.current = setTimeout(() => {
              addHallucinationCaught(token.correctionData!.latencyMs);
              setPipelineStage('output');
              appendToken(token);
            }, token.correctionData?.latencyMs || 200);
            
          }, 300); // Initial detection delay
          return;
        }
      } else if (token.state === 'corrected') {
        setPipelineStage('output');
        if (i > 0 && sequence[i-1].state !== 'corrected') {
          addLog({
             type: 'correct',
             message: `Rewritten via [${token.correctionData?.sourceDocId}] (similarity: ${token.correctionData?.similarity})`
          });
        }
      } else {
        setPipelineStage('output');
        setActiveDocs([]);
        // pass log occasionally just to simulate
        if (i % 15 === 0) {
          addLog({ type: 'pass', message: 'Token stream: normal' });
        }
      }

      appendToken(token);
    };

    const appendToken = (token: StreamToken) => {
      setTokens(prev => [...prev, token]);
      incrementTokens(1);
      i++;
      streamTimeoutRef.current = setTimeout(streamNext, settings.speed + (Math.random() * 20)); // jitter
    };

    streamNext();

  }, [activeScenarioId, settings, setIsStreaming, setPipelineStage, addLog, incrementTokens, addHallucinationCaught, setActiveDocs]);

  const stopStream = useCallback(() => {
    if (streamTimeoutRef.current) {
      clearTimeout(streamTimeoutRef.current);
    }
    setIsStreaming(false);
    setPipelineStage('idle');
    setActiveDocs([]);
  }, [setIsStreaming, setPipelineStage, setActiveDocs]);

  return { tokens, startStream, stopStream };
}
