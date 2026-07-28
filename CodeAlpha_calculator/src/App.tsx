import { useState, useEffect, useCallback } from 'react';
import { DisplayScreen } from './components/DisplayScreen';
import { Keypad } from './components/Keypad';
import { HistoryDrawer } from './components/HistoryDrawer';
import { evaluateExpression, formatNumber, formatExpressionDisplay } from './utils/calculator';
import { HistoryItem } from './types';
import { Calculator as CalcIcon, HelpCircle, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [expression, setExpression] = useState<string>('');
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [livePreview, setLivePreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [memory, setMemory] = useState<number | null>(() => {
    const saved = localStorage.getItem('calc_memory');
    return saved ? Number(saved) : null;
  });
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('calc_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [isScientific, setIsScientific] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [showKeyGuide, setShowKeyGuide] = useState<boolean>(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  // Save memory & history to local storage
  useEffect(() => {
    if (memory !== null) {
      localStorage.setItem('calc_memory', String(memory));
    } else {
      localStorage.removeItem('calc_memory');
    }
  }, [memory]);

  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(history.slice(0, 30)));
  }, [history]);

  // Compute live preview whenever expression changes
  useEffect(() => {
    if (!expression || expression.trim() === '') {
      setLivePreview(null);
      setErrorMsg(null);
      return;
    }

    const evalRes = evaluateExpression(expression);
    if (evalRes.result !== null) {
      setLivePreview(formatNumber(evalRes.result));
      setErrorMsg(null);
    } else {
      setLivePreview(null);
      // Only display hard errors when user attempts calculation
    }
  }, [expression]);

  const flashKey = (keyVal: string) => {
    setActiveKey(keyVal);
    setTimeout(() => setActiveKey(null), 180);
  };

  const handleKeyPress = useCallback((val: string) => {
    setErrorMsg(null);
    
    // If we just completed a calculation and type a number, reset expression
    setExpression((prev) => {
      if (lastResult !== null && /^[0-9\.\(]$/.test(val)) {
        setLastResult(null);
        return val;
      }
      setLastResult(null);

      // Handle ± sign flip
      if (val === '±') {
        if (!prev) return '-';
        if (prev.startsWith('-')) return prev.slice(1);
        return `-${prev}`;
      }

      // Prevent consecutive duplicate operators
      const lastChar = prev.slice(-1);
      const isOperator = (ch: string) => ['+', '−', '×', '÷', '^'].includes(ch);

      if (isOperator(lastChar) && isOperator(val)) {
        return prev.slice(0, -1) + val;
      }

      return prev + val;
    });
  }, [lastResult]);

  const handleClear = useCallback(() => {
    setExpression('');
    setLastResult(null);
    setLivePreview(null);
    setErrorMsg(null);
  }, []);

  const handleBackspace = useCallback(() => {
    setErrorMsg(null);
    setExpression((prev) => {
      if (!prev) return '';
      // If function name like sin(, cos(, tan(, log(, ln( is at end, delete whole word
      const funcMatch = prev.match(/(sin\(|cos\(|tan\(|log\(|ln\(|sqrt\()$/);
      if (funcMatch) {
        return prev.slice(0, -funcMatch[0].length);
      }
      return prev.slice(0, -1);
    });
  }, []);

  const handleCalculate = useCallback(() => {
    if (!expression || expression.trim() === '') return;

    const evalRes = evaluateExpression(expression);
    if (evalRes.error) {
      setErrorMsg(evalRes.error);
      setLivePreview(null);
    } else if (evalRes.result !== null) {
      const formattedRes = formatNumber(evalRes.result);
      const formattedExpr = formatExpressionDisplay(expression);

      setLastResult(formattedRes);
      setExpression(formattedRes);
      setLivePreview(null);
      setErrorMsg(null);

      // Add to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        expression: formattedExpr,
        result: formattedRes,
        timestamp: Date.now(),
      };

      setHistory((prev) => [newItem, ...prev.filter((h) => h.expression !== newItem.expression)]);
    }
  }, [expression]);

  const handleMemoryAction = useCallback((action: 'MC' | 'MR' | 'M+' | 'M-') => {
    const currentVal = livePreview ? parseFloat(livePreview.replace(/,/g, '')) : parseFloat(expression.replace(/,/g, ''));

    switch (action) {
      case 'MC':
        setMemory(null);
        break;
      case 'MR':
        if (memory !== null) {
          handleKeyPress(formatNumber(memory));
        }
        break;
      case 'M+':
        if (!isNaN(currentVal)) {
          setMemory((prev) => (prev ?? 0) + currentVal);
        }
        break;
      case 'M-':
        if (!isNaN(currentVal)) {
          setMemory((prev) => (prev ?? 0) - currentVal);
        }
        break;
    }
  }, [livePreview, expression, memory, handleKeyPress]);

  // Global Keyboard Navigation Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when typing in inputs/textareas
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      const key = e.key;

      if (key >= '0' && key <= '9') {
        flashKey(key);
        handleKeyPress(key);
      } else if (key === '.') {
        flashKey('.');
        handleKeyPress('.');
      } else if (key === '+') {
        flashKey('+');
        handleKeyPress('+');
      } else if (key === '-') {
        flashKey('-');
        handleKeyPress('−');
      } else if (key === '*' || key.toLowerCase() === 'x') {
        flashKey('*');
        handleKeyPress('×');
      } else if (key === '/') {
        e.preventDefault(); // Prevent browser quick-find
        flashKey('/');
        handleKeyPress('÷');
      } else if (key === '%') {
        flashKey('%');
        handleKeyPress('%');
      } else if (key === '(' || key === ')') {
        flashKey(key);
        handleKeyPress(key);
      } else if (key === '^') {
        flashKey('^');
        handleKeyPress('^');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        flashKey('=');
        handleCalculate();
      } else if (key === 'Backspace') {
        flashKey('Backspace');
        handleBackspace();
      } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        flashKey('AC');
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress, handleCalculate, handleBackspace, handleClear]);

  return (
    <div className={`min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-4 transition-colors duration-300 font-sans ${isDarkMode ? 'bg-[#0a0c14] text-slate-100' : 'bg-slate-200 text-slate-900'}`}>
      
      {/* Frosted Glass Mesh Gradient Background */}
      <div className={`absolute inset-0 pointer-events-none ${isDarkMode ? 'bg-mesh' : 'bg-mesh-light'}`} />

      {/* App Shell Container */}
      <div id="calculator-app-shell" className="relative z-10 w-full max-w-md mx-auto flex flex-col gap-4">
        
        {/* Header Bar */}
        <header id="app-header" className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 backdrop-blur-md">
              <CalcIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 id="app-title" className={`text-lg font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Calculator</h1>
              <p id="app-subtitle" className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-slate-600'}`}>Frosted Glass Edition</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              id="theme-toggle-btn"
              onClick={() => setIsDarkMode((prev) => !prev)}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
                isDarkMode
                  ? 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80'
                  : 'bg-white/60 hover:bg-white/80 border-white/40 text-slate-700'
              }`}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <button
              id="keyboard-help-btn"
              onClick={() => setShowKeyGuide((prev) => !prev)}
              title="Keyboard Shortcuts"
              className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
                showKeyGuide
                  ? 'bg-blue-500/30 text-blue-300 border-blue-500/40'
                  : isDarkMode
                  ? 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80'
                  : 'bg-white/60 hover:bg-white/80 border-white/40 text-slate-700'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Keyboard Shortcuts Guide Modal/Card */}
        <AnimatePresence>
          {showKeyGuide && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              id="keyboard-guide-panel"
              className={`p-3.5 rounded-2xl text-xs space-y-2 ${isDarkMode ? 'glass-card text-white/80' : 'glass-card-light text-slate-800'}`}
            >
              <div className={`font-semibold border-b pb-1.5 flex justify-between items-center ${isDarkMode ? 'border-white/10 text-white' : 'border-black/10 text-slate-900'}`}>
                <span>Keyboard Controls</span>
                <span className={`text-[10px] ${isDarkMode ? 'text-white/40' : 'text-slate-500'}`}>Full physical keyboard support</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex justify-between"><span className={isDarkMode ? 'text-white/50' : 'text-slate-500'}>Numbers:</span> <kbd className={`px-1.5 py-0.5 rounded border font-mono ${isDarkMode ? 'bg-white/10 border-white/20' : 'bg-white/60 border-slate-300'}`}>0-9</kbd></div>
                <div className="flex justify-between"><span className={isDarkMode ? 'text-white/50' : 'text-slate-500'}>Operators:</span> <kbd className={`px-1.5 py-0.5 rounded border font-mono ${isDarkMode ? 'bg-white/10 border-white/20' : 'bg-white/60 border-slate-300'}`}>+ - * /</kbd></div>
                <div className="flex justify-between"><span className={isDarkMode ? 'text-white/50' : 'text-slate-500'}>Calculate:</span> <kbd className={`px-1.5 py-0.5 rounded border font-mono ${isDarkMode ? 'bg-white/10 border-white/20' : 'bg-white/60 border-slate-300'}`}>Enter / =</kbd></div>
                <div className="flex justify-between"><span className={isDarkMode ? 'text-white/50' : 'text-slate-500'}>Backspace:</span> <kbd className={`px-1.5 py-0.5 rounded border font-mono ${isDarkMode ? 'bg-white/10 border-white/20' : 'bg-white/60 border-slate-300'}`}>Backspace</kbd></div>
                <div className="flex justify-between"><span className={isDarkMode ? 'text-white/50' : 'text-slate-500'}>All Clear:</span> <kbd className={`px-1.5 py-0.5 rounded border font-mono ${isDarkMode ? 'bg-white/10 border-white/20' : 'bg-white/60 border-slate-300'}`}>Esc / C</kbd></div>
                <div className="flex justify-between"><span className={isDarkMode ? 'text-white/50' : 'text-slate-500'}>Parentheses:</span> <kbd className={`px-1.5 py-0.5 rounded border font-mono ${isDarkMode ? 'bg-white/10 border-white/20' : 'bg-white/60 border-slate-300'}`}>( )</kbd></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Calculator Card with Frosted Glass */}
        <main id="calculator-main-card" className={`p-5 sm:p-6 rounded-[36px] transition-all duration-300 ${isDarkMode ? 'glass-card' : 'glass-card-light'}`}>
          
          {/* Display Component */}
          <DisplayScreen
            expression={expression}
            resultPreview={livePreview}
            error={errorMsg}
            memoryValue={memory}
            isScientific={isScientific}
            onToggleScientific={() => setIsScientific((prev) => !prev)}
            onToggleHistory={() => setIsHistoryOpen((prev) => !prev)}
            isHistoryOpen={isHistoryOpen}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            activeKeyFeedback={activeKey}
          />

          {/* History Collapsible Section */}
          <HistoryDrawer
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            history={history}
            onSelectHistoryItem={(item) => {
              setExpression(item.result);
              setLastResult(item.result);
              setIsHistoryOpen(false);
            }}
            onClearHistory={() => setHistory([])}
          />

          {/* Keypad Component */}
          <Keypad
            onKeyPress={handleKeyPress}
            onClear={handleClear}
            onBackspace={handleBackspace}
            onCalculate={handleCalculate}
            onMemoryAction={handleMemoryAction}
            isScientific={isScientific}
            activeKey={activeKey}
          />

        </main>

        {/* Footer */}
        <footer id="app-footer" className={`text-center text-[11px] pt-1 ${isDarkMode ? 'text-white/40' : 'text-slate-500'}`}>
          Made with <span className="text-rose-500">❤️</span> by Basit-Khalil
        </footer>

      </div>
    </div>
  );
}
