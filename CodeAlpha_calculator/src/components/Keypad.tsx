import React from 'react';
import { motion } from 'motion/react';
import { Delete, Divide, X, Minus, Plus, Equal, Percent } from 'lucide-react';

interface KeypadProps {
  onKeyPress: (value: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onCalculate: () => void;
  onMemoryAction: (action: 'MC' | 'MR' | 'M+' | 'M-') => void;
  isScientific: boolean;
  activeKey: string | null;
}

interface ButtonDef {
  id: string;
  label: React.ReactNode;
  value: string;
  variant: 'number' | 'operator' | 'action' | 'equal' | 'scientific' | 'memory';
  shortcutHint?: string;
  span?: string;
  onClick: () => void;
}

export const Keypad: React.FC<KeypadProps> = ({
  onKeyPress,
  onClear,
  onBackspace,
  onCalculate,
  onMemoryAction,
  isScientific,
  activeKey,
}) => {
  // Sound click synthesis using Web Audio API for subtle, optional audio feedback
  const playClickSound = (type: string) => {
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      
      if (type === 'operator' || type === 'equal') {
        osc.frequency.setValueAtTime(580, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      } else if (type === 'action') {
        osc.frequency.setValueAtTime(220, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      } else {
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(280, audioCtx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      }

      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch {
      // Audio context silently ignored if unavailable or restricted
    }
  };

  const handleBtnClick = (val: string, type: string, actionFn: () => void) => {
    playClickSound(type);
    actionFn();
  };

  // Scientific buttons
  const sciButtons: ButtonDef[] = [
    { id: 'btn-mc', label: 'MC', value: 'MC', variant: 'memory', onClick: () => onMemoryAction('MC') },
    { id: 'btn-mr', label: 'MR', value: 'MR', variant: 'memory', onClick: () => onMemoryAction('MR') },
    { id: 'btn-mplus', label: 'M+', value: 'M+', variant: 'memory', onClick: () => onMemoryAction('M+') },
    { id: 'btn-mminus', label: 'M-', value: 'M-', variant: 'memory', onClick: () => onMemoryAction('M-') },
    { id: 'btn-paren-open', label: '(', value: '(', variant: 'scientific', shortcutHint: '(', onClick: () => onKeyPress('(') },
    { id: 'btn-paren-close', label: ')', value: ')', variant: 'scientific', shortcutHint: ')', onClick: () => onKeyPress(')') },
    { id: 'btn-power', label: 'x^y', value: '^', variant: 'scientific', shortcutHint: '^', onClick: () => onKeyPress('^') },
    { id: 'btn-sqrt', label: '√x', value: '√', variant: 'scientific', shortcutHint: 's', onClick: () => onKeyPress('√(') },
    { id: 'btn-pi', label: 'π', value: 'π', variant: 'scientific', onClick: () => onKeyPress('π') },
    { id: 'btn-e', label: 'e', value: 'e', variant: 'scientific', onClick: () => onKeyPress('e') },
    { id: 'btn-sin', label: 'sin', value: 'sin', variant: 'scientific', onClick: () => onKeyPress('sin(') },
    { id: 'btn-cos', label: 'cos', value: 'cos', variant: 'scientific', onClick: () => onKeyPress('cos(') },
    { id: 'btn-tan', label: 'tan', value: 'tan', variant: 'scientific', onClick: () => onKeyPress('tan(') },
    { id: 'btn-log', label: 'log', value: 'log', variant: 'scientific', onClick: () => onKeyPress('log(') },
  ];

  // Standard main keypad buttons
  const standardButtons: ButtonDef[] = [
    { id: 'btn-clear', label: 'AC', value: 'AC', variant: 'action', shortcutHint: 'Esc', onClick: onClear },
    { id: 'btn-backspace', label: <Delete className="w-5 h-5" />, value: 'Backspace', variant: 'action', shortcutHint: '⌫', onClick: onBackspace },
    { id: 'btn-percent', label: <Percent className="w-4 h-4" />, value: '%', variant: 'action', shortcutHint: '%', onClick: () => onKeyPress('%') },
    { id: 'btn-divide', label: <Divide className="w-5 h-5" />, value: '/', variant: 'operator', shortcutHint: '/', onClick: () => onKeyPress('÷') },

    { id: 'btn-7', label: '7', value: '7', variant: 'number', shortcutHint: '7', onClick: () => onKeyPress('7') },
    { id: 'btn-8', label: '8', value: '8', variant: 'number', shortcutHint: '8', onClick: () => onKeyPress('8') },
    { id: 'btn-9', label: '9', value: '9', variant: 'number', shortcutHint: '9', onClick: () => onKeyPress('9') },
    { id: 'btn-multiply', label: <X className="w-5 h-5" />, value: '*', variant: 'operator', shortcutHint: '*', onClick: () => onKeyPress('×') },

    { id: 'btn-4', label: '4', value: '4', variant: 'number', shortcutHint: '4', onClick: () => onKeyPress('4') },
    { id: 'btn-5', label: '5', value: '5', variant: 'number', shortcutHint: '5', onClick: () => onKeyPress('5') },
    { id: 'btn-6', label: '6', value: '6', variant: 'number', shortcutHint: '6', onClick: () => onKeyPress('6') },
    { id: 'btn-subtract', label: <Minus className="w-5 h-5" />, value: '-', variant: 'operator', shortcutHint: '-', onClick: () => onKeyPress('−') },

    { id: 'btn-1', label: '1', value: '1', variant: 'number', shortcutHint: '1', onClick: () => onKeyPress('1') },
    { id: 'btn-2', label: '2', value: '2', variant: 'number', shortcutHint: '2', onClick: () => onKeyPress('2') },
    { id: 'btn-3', label: '3', value: '3', variant: 'number', shortcutHint: '3', onClick: () => onKeyPress('3') },
    { id: 'btn-add', label: <Plus className="w-5 h-5" />, value: '+', variant: 'operator', shortcutHint: '+', onClick: () => onKeyPress('+') },

    { id: 'btn-plusminus', label: '±', value: '±', variant: 'number', onClick: () => onKeyPress('±') },
    { id: 'btn-0', label: '0', value: '0', variant: 'number', shortcutHint: '0', onClick: () => onKeyPress('0') },
    { id: 'btn-decimal', label: '.', value: '.', variant: 'number', shortcutHint: '.', onClick: () => onKeyPress('.') },
    { id: 'btn-equals', label: <Equal className="w-6 h-6" />, value: '=', variant: 'equal', shortcutHint: '↵', onClick: onCalculate },
  ];

  const getVariantStyles = (variant: ButtonDef['variant'], isPressed: boolean) => {
    switch (variant) {
      case 'number':
        return isPressed
          ? 'bg-white/20 text-white border-white/30 scale-[0.93] shadow-inner backdrop-blur-md'
          : 'bg-white/5 hover:bg-white/10 text-white/90 border-white/10 hover:border-white/20 shadow-sm backdrop-blur-md';
      case 'operator':
        return isPressed
          ? 'bg-blue-500/40 text-white border-blue-400/60 scale-[0.93] shadow-inner backdrop-blur-md'
          : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border-blue-500/35 shadow-md shadow-blue-900/10 backdrop-blur-md';
      case 'action':
        return isPressed
          ? 'bg-red-500/40 text-white border-red-400/60 scale-[0.93] shadow-inner backdrop-blur-md'
          : 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border-red-500/30 shadow-sm backdrop-blur-md';
      case 'equal':
        return isPressed
          ? 'bg-blue-500/60 text-white border-blue-300 scale-[0.93] shadow-inner backdrop-blur-md'
          : 'bg-blue-500/35 hover:bg-blue-500/50 text-white font-semibold border-blue-400/50 shadow-lg shadow-blue-500/20 backdrop-blur-md';
      case 'scientific':
        return isPressed
          ? 'bg-amber-500/40 text-amber-100 border-amber-400/50 scale-[0.93] backdrop-blur-md'
          : 'bg-white/5 hover:bg-white/10 text-amber-200 border-white/10 text-sm font-mono backdrop-blur-md';
      case 'memory':
        return isPressed
          ? 'bg-emerald-500/40 text-emerald-100 border-emerald-400/50 scale-[0.93] backdrop-blur-md'
          : 'bg-white/5 hover:bg-white/10 text-emerald-300 border-white/10 text-xs font-mono font-semibold backdrop-blur-md';
      default:
        return 'bg-white/10 text-white border-white/20';
    }
  };

  return (
    <div id="calculator-keypad-container" className="flex flex-col gap-3 mt-4">
      {/* Scientific Overlay Grid if activated */}
      {isScientific && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          id="scientific-buttons-grid"
          className="grid grid-cols-4 sm:grid-cols-7 gap-2 p-2 bg-slate-900/60 rounded-xl border border-slate-800/80"
        >
          {sciButtons.map((btn) => {
            const isPressed = activeKey === btn.value;
            return (
              <motion.button
                key={btn.id}
                id={btn.id}
                whileTap={{ scale: 0.93 }}
                onClick={() => handleBtnClick(btn.value, btn.variant, btn.onClick)}
                className={`py-2 px-1 rounded-lg border font-medium flex flex-col items-center justify-center transition-all duration-100 ${getVariantStyles(
                  btn.variant,
                  isPressed
                )}`}
              >
                <span>{btn.label}</span>
              </motion.button>
            );
          })}
        </motion.div>
      )}

      {/* Main Standard Grid (4 Columns) */}
      <div id="standard-buttons-grid" className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {standardButtons.map((btn) => {
          const isPressed = activeKey === btn.value;
          return (
            <motion.button
              key={btn.id}
              id={btn.id}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleBtnClick(btn.value, btn.variant, btn.onClick)}
              className={`relative py-3.5 sm:py-4 rounded-xl border text-lg sm:text-xl font-medium flex items-center justify-center transition-all duration-100 active:select-none ${getVariantStyles(
                btn.variant,
                isPressed
              )} ${btn.span || ''}`}
            >
              <span className="flex items-center justify-center font-sans tracking-tight">{btn.label}</span>

              {/* Keyboard Shortcut Indicator */}
              {btn.shortcutHint && (
                <span className="absolute bottom-1 right-1.5 text-[9px] font-mono opacity-30 select-none hidden sm:inline">
                  {btn.shortcutHint}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
