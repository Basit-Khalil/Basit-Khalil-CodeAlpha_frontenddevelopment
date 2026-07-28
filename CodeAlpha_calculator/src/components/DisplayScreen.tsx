import React, { useState } from 'react';
import { Copy, Check, History, Sparkles, Volume2, VolumeX, Keyboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DisplayScreenProps {
  expression: string;
  resultPreview: string | null;
  error: string | null;
  memoryValue: number | null;
  isScientific: boolean;
  onToggleScientific: () => void;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  activeKeyFeedback: string | null;
}

export const DisplayScreen: React.FC<DisplayScreenProps> = ({
  expression,
  resultPreview,
  error,
  memoryValue,
  isScientific,
  onToggleScientific,
  onToggleHistory,
  isHistoryOpen,
  soundEnabled,
  onToggleSound,
  activeKeyFeedback,
}) => {
  const [copied, setCopied] = useState(false);

  const displayMain = error ? error : (resultPreview ? resultPreview : (expression || '0'));
  const displaySecondary = error ? expression : (resultPreview ? expression : '');

  const handleCopy = () => {
    const textToCopy = resultPreview || expression || '0';
    if (textToCopy && textToCopy !== '0') {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div id="calculator-display-container" className="relative glass-display p-5 rounded-2xl flex flex-col justify-between min-h-[175px] select-none overflow-hidden transition-all duration-200 shadow-inner">
      {/* Top Bar Indicators & Control Toggles */}
      <div id="display-top-bar" className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {/* Window Control Indicator Dots */}
          <div className="flex items-center gap-1.5 mr-1">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80 shadow-sm"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 shadow-sm"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/80 shadow-sm"></div>
          </div>

          {memoryValue !== null && (
            <span id="memory-badge" className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono font-medium text-[10px] flex items-center gap-1 backdrop-blur-md">
              M ({memoryValue})
            </span>
          )}
          
          <AnimatePresence>
            {activeKeyFeedback && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                id="key-feedback-badge"
                className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono text-[10px] flex items-center gap-1 backdrop-blur-md"
              >
                <Keyboard className="w-3 h-3" />
                <span>{activeKeyFeedback}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1">
          <button
            id="toggle-scientific-btn"
            onClick={onToggleScientific}
            title={isScientific ? 'Switch to Standard' : 'Switch to Scientific'}
            className={`p-1.5 rounded-lg border backdrop-blur-md transition-all ${
              isScientific
                ? 'bg-amber-500/25 text-amber-200 border-amber-500/40'
                : 'bg-white/5 hover:bg-white/10 text-white/60 border-white/10 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>

          <button
            id="toggle-sound-btn"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute Keypress Sounds' : 'Enable Keypress Sounds'}
            className={`p-1.5 rounded-lg border backdrop-blur-md transition-all ${
              soundEnabled
                ? 'bg-blue-500/25 text-blue-200 border-blue-500/40'
                : 'bg-white/5 hover:bg-white/10 text-white/60 border-white/10 hover:text-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            id="toggle-history-btn"
            onClick={onToggleHistory}
            title="Calculation History"
            className={`p-1.5 rounded-lg border backdrop-blur-md transition-all ${
              isHistoryOpen
                ? 'bg-purple-500/25 text-purple-200 border-purple-500/40'
                : 'bg-white/5 hover:bg-white/10 text-white/60 border-white/10 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
          </button>

          <button
            id="copy-result-btn"
            onClick={handleCopy}
            title="Copy Result"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 border border-white/10 hover:text-white transition-all active:scale-95 backdrop-blur-md"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Primary and Secondary Expression Display */}
      <div id="display-value-area" className="flex flex-col items-end justify-end mt-2 overflow-x-auto whitespace-nowrap scrollbar-none">
        {/* Secondary line (active formula/expression preview) */}
        <div id="secondary-expression" className="text-white/40 text-sm font-mono min-h-[22px] tracking-wide overflow-x-auto w-full text-right">
          {displaySecondary}
        </div>

        {/* Primary line (Live preview or calculated final result) */}
        <div
          id="primary-display"
          className={`font-mono font-light tracking-tight w-full text-right transition-all duration-150 drop-shadow-md ${
            error
              ? 'text-rose-400 text-2xl font-normal'
              : displayMain.length > 14
              ? 'text-2xl sm:text-3xl text-white'
              : displayMain.length > 9
              ? 'text-3xl sm:text-4xl text-white'
              : 'text-4xl sm:text-5xl text-white'
          }`}
        >
          {displayMain}
        </div>
      </div>

      {/* Copy Toast Indicator */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            id="copied-toast"
            className="absolute bottom-2 left-4 text-[11px] font-sans font-medium text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 backdrop-blur-sm"
          >
            Copied to clipboard!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
