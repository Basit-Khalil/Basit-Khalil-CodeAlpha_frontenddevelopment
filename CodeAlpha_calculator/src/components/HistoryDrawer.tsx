import React from 'react';
import { HistoryItem } from '../types';
import { Trash2, X, CornerDownLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelectHistoryItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectHistoryItem,
  onClearHistory,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          id="history-drawer-panel"
          className="bg-black/25 border border-white/10 backdrop-blur-xl rounded-2xl p-4 my-3 overflow-hidden shadow-2xl"
        >
          <div id="history-header" className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white/90">Calculation History</span>
              <span className="text-xs bg-white/10 text-white/70 px-2 py-0.5 rounded-full font-mono border border-white/10">
                {history.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <button
                  id="clear-all-history-btn"
                  onClick={onClearHistory}
                  title="Clear History"
                  className="p-1.5 rounded-lg text-red-300 hover:text-red-200 hover:bg-red-500/20 border border-transparent hover:border-red-500/30 text-xs flex items-center gap-1 transition-all backdrop-blur-md"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
              <button
                id="close-history-btn"
                onClick={onClose}
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all border border-transparent hover:border-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div id="history-items-list" className="max-h-[220px] overflow-y-auto mt-2 space-y-2 pr-1 scrollbar-thin scrollbar-thumb-white/20">
            {history.length === 0 ? (
              <div id="empty-history-msg" className="py-8 text-center text-white/40 text-xs italic">
                No past calculations yet. Perform a calculation to save history!
              </div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  id={`history-item-${item.id}`}
                  onClick={() => onSelectHistoryItem(item)}
                  className="w-full text-right p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group flex flex-col items-end gap-0.5 backdrop-blur-md"
                >
                  <div className="text-xs text-white/50 font-mono flex items-center gap-1 opacity-80 group-hover:opacity-100">
                    <CornerDownLeft className="w-3 h-3 text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span>{item.expression} =</span>
                  </div>
                  <div className="text-base font-mono font-medium text-emerald-300 group-hover:text-emerald-200">
                    {item.result}
                  </div>
                </button>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
