/**
 * Pure Vanilla JavaScript Calculator Engine
 * No Node.js or npm dependencies required!
 */

// State Management
let expression = '';
let lastResult = null;
let memoryValue = localStorage.getItem('calc_memory') ? parseFloat(localStorage.getItem('calc_memory')) : null;
let history = JSON.parse(localStorage.getItem('calc_history') || '[]');
let isScientific = false;
let isHistoryOpen = false;
let soundEnabled = true;
let isDarkMode = true;
let showKeyGuide = false;

// DOM Elements
const appContainer = document.getElementById('app-container');
const bgMesh = document.getElementById('bg-mesh');
const appTitle = document.getElementById('app-title');
const appSubtitle = document.getElementById('app-subtitle');
const mainCard = document.getElementById('calculator-main-card');
const displayMain = document.getElementById('primary-display');
const displaySecondary = document.getElementById('secondary-expression');
const memoryBadge = document.getElementById('memory-badge');
const keyFeedbackBadge = document.getElementById('key-feedback-badge');
const keyFeedbackText = document.getElementById('key-feedback-text');
const sciGrid = document.getElementById('scientific-buttons-grid');
const historyDrawer = document.getElementById('history-drawer-panel');
const historyList = document.getElementById('history-items-list');
const historyCount = document.getElementById('history-count');
const keyGuidePanel = document.getElementById('keyboard-guide-panel');
const copyToast = document.getElementById('copied-toast');
const themeIcon = document.getElementById('theme-icon');
const soundBtn = document.getElementById('toggle-sound-btn');
const sciBtn = document.getElementById('toggle-scientific-btn');
const historyBtn = document.getElementById('toggle-history-btn');
const footerText = document.getElementById('app-footer');

// --- Audio Synthesizer ---
function playClickSound(type) {
  if (!soundEnabled) return;
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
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
  } catch (e) {
    // Web audio context fallback
  }
}

// --- Math Evaluation Engine ---
function evaluateExpr(exprString) {
  if (!exprString || exprString.trim() === '') {
    return { result: null, error: null };
  }

  try {
    let clean = exprString
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, ' ' + Math.PI + ' ')
      .replace(/e/g, ' ' + Math.E + ' ')
      .replace(/\s+/g, '');

    if (!clean) return { result: null, error: null };

    // Strip trailing operator for live preview calculation
    while (clean.length > 0 && /[\+\-\*\/\^%]$/.test(clean)) {
      clean = clean.slice(0, -1);
    }

    if (!clean) return { result: null, error: null };

    // Tokenizer
    const tokens = [];
    let i = 0;

    while (i < clean.length) {
      const char = clean[i];

      if (/[0-9\.]/.test(char)) {
        let numStr = '';
        while (i < clean.length && /[0-9\.]/.test(clean[i])) {
          numStr += clean[i];
          i++;
        }
        tokens.push(numStr);
        continue;
      }

      if (char === '%') {
        tokens.push('%');
        i++;
        continue;
      }

      if (/[a-z]/i.test(char)) {
        let funcStr = '';
        while (i < clean.length && /[a-z]/i.test(clean[i])) {
          funcStr += clean[i];
          i++;
        }
        if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(funcStr.toLowerCase())) {
          tokens.push(funcStr.toLowerCase());
        } else {
          return { result: null, error: 'Invalid function' };
        }
        continue;
      }

      if (['+', '-', '*', '/', '^', '(', ')', '√'].includes(char)) {
        if ((char === '-' || char === '+') && (tokens.length === 0 || ['+', '-', '*', '/', '^', '(', '√'].includes(tokens[tokens.length - 1]))) {
          if (char === '-') tokens.push('u-');
        } else {
          tokens.push(char);
        }
        i++;
        continue;
      }

      i++;
    }

    if (tokens.length === 0) return { result: null, error: null };

    const precedence = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3, 'u-': 4, '√': 4, 'sin': 4, 'cos': 4, 'tan': 4, 'log': 4, 'ln': 4 };
    const isRightAssoc = { '^': true, 'u-': true, '√': true, 'sin': true, 'cos': true, 'tan': true, 'log': true, 'ln': true };

    const outputQueue = [];
    const operatorStack = [];

    for (let t = 0; t < tokens.length; t++) {
      const token = tokens[t];

      if (!isNaN(Number(token))) {
        outputQueue.push(token);
      } else if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', '√'].includes(token)) {
        operatorStack.push(token);
      } else if (token === '%') {
        outputQueue.push('%');
      } else if (['+', '-', '*', '/', '^', 'u-'].includes(token)) {
        while (
          operatorStack.length > 0 &&
          operatorStack[operatorStack.length - 1] !== '(' &&
          (precedence[operatorStack[operatorStack.length - 1]] > precedence[token] ||
            (precedence[operatorStack[operatorStack.length - 1]] === precedence[token] && !isRightAssoc[token]))
        ) {
          outputQueue.push(operatorStack.pop());
        }
        operatorStack.push(token);
      } else if (token === '(') {
        operatorStack.push(token);
      } else if (token === ')') {
        while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
          outputQueue.push(operatorStack.pop());
        }
        if (operatorStack.length === 0) return { result: null, error: 'Mismatched ()' };
        operatorStack.pop();

        if (operatorStack.length > 0 && ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(operatorStack[operatorStack.length - 1])) {
          outputQueue.push(operatorStack.pop());
        }
      }
    }

    while (operatorStack.length > 0) {
      const op = operatorStack.pop();
      if (op === '(' || op === ')') return { result: null, error: 'Mismatched ()' };
      outputQueue.push(op);
    }

    const stack = [];
    for (const token of outputQueue) {
      if (!isNaN(Number(token))) {
        stack.push(Number(token));
      } else if (token === '%') {
        if (stack.length === 0) return { result: null, error: 'Invalid %' };
        stack.push(stack.pop() / 100);
      } else if (token === 'u-') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        stack.push(-stack.pop());
      } else if (['√', 'sqrt'].includes(token)) {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        const val = stack.pop();
        if (val < 0) return { result: null, error: 'Invalid input for √' };
        stack.push(Math.sqrt(val));
      } else if (token === 'sin') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        stack.push(Math.sin(stack.pop()));
      } else if (token === 'cos') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        stack.push(Math.cos(stack.pop()));
      } else if (token === 'tan') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        stack.push(Math.tan(stack.pop()));
      } else if (token === 'log') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        const val = stack.pop();
        if (val <= 0) return { result: null, error: 'Invalid log input' };
        stack.push(Math.log10(val));
      } else if (token === 'ln') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        const val = stack.pop();
        if (val <= 0) return { result: null, error: 'Invalid ln input' };
        stack.push(Math.log(val));
      } else {
        if (stack.length < 2) return { result: null, error: 'Syntax Error' };
        const b = stack.pop();
        const a = stack.pop();

        switch (token) {
          case '+': stack.push(a + b); break;
          case '-': stack.push(a - b); break;
          case '*': stack.push(a * b); break;
          case '/':
            if (b === 0) return { result: null, error: 'Cannot divide by 0' };
            stack.push(a / b);
            break;
          case '^': stack.push(Math.pow(a, b)); break;
          default: return { result: null, error: 'Unknown Operator' };
        }
      }
    }

    if (stack.length !== 1) return { result: null, error: 'Invalid Expression' };

    const finalVal = stack[0];
    if (isNaN(finalVal) || !isFinite(finalVal)) {
      return { result: null, error: isNaN(finalVal) ? 'NaN' : 'Overflow' };
    }

    return { result: finalVal, error: null };
  } catch (e) {
    return { result: null, error: 'Error' };
  }
}

function formatNum(num, maxDecimals = 8) {
  if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-7 && num !== 0)) {
    return num.toExponential(4);
  }
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round((num + Number.EPSILON) * factor) / factor;
  return rounded.toLocaleString('en-US', { maximumFractionDigits: maxDecimals });
}

function formatExpr(expr) {
  return expr
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/-/g, ' − ')
    .replace(/\+/g, ' + ')
    .replace(/\^/g, ' ^ ')
    .replace(/\s+/g, ' ')
    .trim();
}

// --- UI Render Updates ---
function updateUI(error = null) {
  // Live Preview Calculation
  let livePreview = null;
  if (expression && expression.trim() !== '') {
    const evalRes = evaluateExpr(expression);
    if (evalRes.result !== null) {
      livePreview = formatNum(evalRes.result);
    }
  }

  // Primary & Secondary text
  const mainVal = error ? error : (livePreview ? livePreview : (expression || '0'));
  const secVal = error ? expression : (livePreview ? expression : '');

  displayMain.innerText = mainVal;
  displaySecondary.innerText = secVal;

  // Responsive font size
  displayMain.className = `font-mono font-light tracking-tight w-full text-right transition-all duration-150 drop-shadow-md ${
    error
      ? 'text-rose-400 text-2xl font-normal'
      : mainVal.length > 14
      ? 'text-2xl sm:text-3xl text-white'
      : mainVal.length > 9
      ? 'text-3xl sm:text-4xl text-white'
      : 'text-4xl sm:text-5xl text-white'
  }`;

  // Memory Badge
  if (memoryValue !== null) {
    memoryBadge.style.display = 'inline-flex';
    memoryBadge.innerText = `M (${memoryValue})`;
  } else {
    memoryBadge.style.display = 'none';
  }

  // History Drawer Render
  renderHistory();
}

function renderHistory() {
  historyCount.innerText = history.length;
  if (history.length === 0) {
    historyList.innerHTML = `<div class="py-8 text-center text-white/40 text-xs italic">No past calculations yet. Perform a calculation to save history!</div>`;
    return;
  }

  historyList.innerHTML = history.map((item) => `
    <button
      onclick="selectHistoryItem('${item.result}')"
      class="w-full text-right p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex flex-col items-end gap-0.5 backdrop-blur-md cursor-pointer"
    >
      <div class="text-xs text-white/50 font-mono flex items-center gap-1">
        <span>${item.expression} =</span>
      </div>
      <div class="text-base font-mono font-medium text-emerald-300">
        ${item.result}
      </div>
    </button>
  `).join('');
}

// --- Key Press Handlers ---
function handleInput(val, type = 'number') {
  playClickSound(type);

  if (lastResult !== null && /^[0-9\.\(]$/.test(val)) {
    lastResult = null;
    expression = val;
    updateUI();
    return;
  }
  lastResult = null;

  if (val === '±') {
    if (!expression) {
      expression = '-';
    } else if (expression.startsWith('-')) {
      expression = expression.slice(1);
    } else {
      expression = `-${expression}`;
    }
    updateUI();
    return;
  }

  const lastChar = expression.slice(-1);
  const isOp = (ch) => ['+', '−', '×', '÷', '^'].includes(ch);

  if (isOp(lastChar) && isOp(val)) {
    expression = expression.slice(0, -1) + val;
  } else {
    expression += val;
  }

  updateUI();
}

function clearAll() {
  playClickSound('action');
  expression = '';
  lastResult = null;
  updateUI();
}

function backspace() {
  playClickSound('action');
  if (!expression) return;
  const funcMatch = expression.match(/(sin\(|cos\(|tan\(|log\(|ln\(|sqrt\()$/);
  if (funcMatch) {
    expression = expression.slice(0, -funcMatch[0].length);
  } else {
    expression = expression.slice(0, -1);
  }
  updateUI();
}

function calculate() {
  playClickSound('equal');
  if (!expression || expression.trim() === '') return;

  const evalRes = evaluateExpr(expression);
  if (evalRes.error) {
    updateUI(evalRes.error);
  } else if (evalRes.result !== null) {
    const formattedRes = formatNum(evalRes.result);
    const formattedExpr = formatExpr(expression);

    lastResult = formattedRes;
    expression = formattedRes;

    // Add item to history
    const newItem = {
      id: Date.now().toString(),
      expression: formattedExpr,
      result: formattedRes,
      timestamp: Date.now(),
    };
    history = [newItem, ...history.filter((h) => h.expression !== newItem.expression)].slice(0, 30);
    localStorage.setItem('calc_history', JSON.stringify(history));

    updateUI();
  }
}

function handleMemory(action) {
  playClickSound('action');
  const evalRes = evaluateExpr(expression);
  const curVal = evalRes.result !== null ? evalRes.result : parseFloat(expression.replace(/,/g, ''));

  switch (action) {
    case 'MC':
      memoryValue = null;
      localStorage.removeItem('calc_memory');
      break;
    case 'MR':
      if (memoryValue !== null) {
        handleInput(formatNum(memoryValue));
      }
      break;
    case 'M+':
      if (!isNaN(curVal)) {
        memoryValue = (memoryValue || 0) + curVal;
        localStorage.setItem('calc_memory', String(memoryValue));
      }
      break;
    case 'M-':
      if (!isNaN(curVal)) {
        memoryValue = (memoryValue || 0) - curVal;
        localStorage.setItem('calc_memory', String(memoryValue));
      }
      break;
  }
  updateUI();
}

function selectHistoryItem(resVal) {
  expression = resVal;
  lastResult = resVal;
  toggleHistory();
  updateUI();
}

function clearHistory() {
  history = [];
  localStorage.removeItem('calc_history');
  renderHistory();
}

// --- Toggle Features ---
function toggleScientific() {
  playClickSound('action');
  isScientific = !isScientific;
  sciGrid.style.display = isScientific ? 'grid' : 'none';
  sciBtn.className = `p-1.5 rounded-lg border backdrop-blur-md transition-all ${
    isScientific ? 'bg-amber-500/25 text-amber-200 border-amber-500/40' : 'bg-white/5 hover:bg-white/10 text-white/60 border-white/10 hover:text-white'
  }`;
}

function toggleHistory() {
  playClickSound('action');
  isHistoryOpen = !isHistoryOpen;
  historyDrawer.style.display = isHistoryOpen ? 'block' : 'none';
  historyBtn.className = `p-1.5 rounded-lg border backdrop-blur-md transition-all ${
    isHistoryOpen ? 'bg-purple-500/25 text-purple-200 border-purple-500/40' : 'bg-white/5 hover:bg-white/10 text-white/60 border-white/10 hover:text-white'
  }`;
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  soundBtn.className = `p-1.5 rounded-lg border backdrop-blur-md transition-all ${
    soundEnabled ? 'bg-blue-500/25 text-blue-200 border-blue-500/40' : 'bg-white/5 hover:bg-white/10 text-white/60 border-white/10 hover:text-white'
  }`;
}

function toggleTheme() {
  isDarkMode = !isDarkMode;
  if (isDarkMode) {
    appContainer.className = 'min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-4 transition-colors duration-300 font-sans bg-[#0a0c14] text-slate-100';
    bgMesh.className = 'absolute inset-0 pointer-events-none bg-mesh';
    mainCard.className = 'p-5 sm:p-6 rounded-[36px] transition-all duration-300 glass-card';
    themeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />`;
  } else {
    appContainer.className = 'min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-4 transition-colors duration-300 font-sans bg-slate-200 text-slate-900';
    bgMesh.className = 'absolute inset-0 pointer-events-none bg-mesh-light';
    mainCard.className = 'p-5 sm:p-6 rounded-[36px] transition-all duration-300 glass-card-light';
    themeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />`;
  }
}

function toggleGuide() {
  showKeyGuide = !showKeyGuide;
  keyGuidePanel.style.display = showKeyGuide ? 'block' : 'none';
}

function copyResult() {
  const text = displayMain.innerText;
  if (text && text !== '0' && text !== 'Error') {
    navigator.clipboard.writeText(text);
    copyToast.style.display = 'block';
    setTimeout(() => { copyToast.style.display = 'none'; }, 2000);
  }
}

function showKeyFeedback(keyStr) {
  keyFeedbackText.innerText = keyStr;
  keyFeedbackBadge.style.display = 'inline-flex';
  setTimeout(() => { keyFeedbackBadge.style.display = 'none'; }, 250);
}

// --- Physical Keyboard Listener ---
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

  const key = e.key;
  if (key >= '0' && key <= '9') {
    showKeyFeedback(key);
    handleInput(key);
  } else if (key === '.') {
    showKeyFeedback('.');
    handleInput('.');
  } else if (key === '+') {
    showKeyFeedback('+');
    handleInput('+');
  } else if (key === '-') {
    showKeyFeedback('-');
    handleInput('−');
  } else if (key === '*' || key.toLowerCase() === 'x') {
    showKeyFeedback('*');
    handleInput('×');
  } else if (key === '/') {
    e.preventDefault();
    showKeyFeedback('/');
    handleInput('÷');
  } else if (key === '%') {
    showKeyFeedback('%');
    handleInput('%');
  } else if (key === '(' || key === ')') {
    showKeyFeedback(key);
    handleInput(key);
  } else if (key === '^') {
    showKeyFeedback('^');
    handleInput('^');
  } else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    showKeyFeedback('=');
    calculate();
  } else if (key === 'Backspace') {
    showKeyFeedback('Backspace');
    backspace();
  } else if (key === 'Escape' || key.toLowerCase() === 'c') {
    showKeyFeedback('AC');
    clearAll();
  }
});

// Initial UI boot
updateUI();
