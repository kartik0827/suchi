import { useFirewallStore } from '../store/firewallStore';
import { vaultDocs } from '../data/vault';
import { Lock, FileText, Database, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function VaultPanel() {
  const { activeScenarioId, activeDocIds } = useFirewallStore();
  
  const docs = vaultDocs[activeScenarioId] || [];

  return (
    <div className="h-full flex flex-col bg-surface border-r border-gray-800">
      <div className="p-4 border-b border-gray-800 flex items-center space-x-3 bg-gray-900/50">
        <div className="relative">
          <Lock className="w-5 h-5 text-verifiedGreen" />
          <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-verifiedGreen animate-pulse"></span>
        </div>
        <h2 className="text-sm font-mono font-semibold text-gray-200 tracking-wide uppercase">Ground Truth Vault</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {docs.map(doc => {
          const isActive = activeDocIds.includes(doc.id);
          return (
            <motion.div
              key={doc.id}
              initial={false}
              animate={{
                borderColor: isActive ? '#00ff9d' : '#1f2937',
                boxShadow: isActive ? '0 0 15px rgba(0, 255, 157, 0.15)' : 'none'
              }}
              className={twMerge(
                clsx(
                  "p-3 rounded-lg border bg-gray-900/50 transition-colors",
                  isActive ? "bg-gray-900/80" : ""
                )
              )}
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded bg-gray-800 text-electricBlue">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate" title={doc.name}>
                    {doc.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 uppercase">
                    {doc.type} • {doc.pages} PAGES
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center space-x-2 text-xs text-gray-400">
                <Database className="w-3 h-3 text-gray-500" />
                <span>{doc.chunksIndexed.toLocaleString()} chunks indexed</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-800">
        <button className="w-full py-6 border-2 border-dashed border-gray-700 bg-gray-900/30 rounded-lg hover:border-gray-500 hover:bg-gray-900 transition-colors group flex flex-col items-center justify-center space-y-2 cursor-not-allowed">
          <UploadCloud className="w-6 h-6 text-gray-500 group-hover:text-gray-400" />
          <span className="text-xs text-gray-500 group-hover:text-gray-400 font-medium">Drop PDFs to add to vault</span>
        </button>
      </div>
    </div>
  );
}
