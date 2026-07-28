/**
 * Utility functions for mathematical expression evaluation and formatting
 */

// Replace visual characters with standard JS math symbols
export function sanitizeExpression(expr: string): string {
  return expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'Math.PI')
    .replace(/e/g, 'Math.E')
    .replace(/%/g, '/100');
}

/**
 * Safe expression evaluation using tokenization and RPN (Reverse Polish Notation) / Shunting-Yard.
 */
export function evaluateExpression(exprString: string): { result: number | null; error: string | null } {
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

    // Handle trailing operators gracefully during live preview
    while (clean.length > 0 && /[\+\-\*\/\^%]$/.test(clean)) {
      clean = clean.slice(0, -1);
    }

    if (!clean) return { result: null, error: null };

    // Handle percentage like "50 + 10%" -> "50 + (50 * 0.10)" or basic "50%" -> "0.5"
    // Tokenizer
    const tokens: string[] = [];
    let i = 0;

    while (i < clean.length) {
      const char = clean[i];

      // Number reading (including decimals)
      if (/[0-9\.]/.test(char)) {
        let numStr = '';
        while (i < clean.length && /[0-9\.]/.test(clean[i])) {
          numStr += clean[i];
          i++;
        }
        tokens.push(numStr);
        continue;
      }

      // Percentage handling
      if (char === '%') {
        tokens.push('%');
        i++;
        continue;
      }

      // Scientific functions (sin, cos, tan, log, ln, sqrt)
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

      // Operators and Parentheses
      if (['+', '-', '*', '/', '^', '(', ')', '√'].includes(char)) {
        // Check for unary minus / plus
        if ((char === '-' || char === '+') && (tokens.length === 0 || ['+', '-', '*', '/', '^', '(', '√'].includes(tokens[tokens.length - 1]))) {
          // Unary operator prefix
          if (char === '-') {
            tokens.push('u-');
          }
        } else {
          tokens.push(char);
        }
        i++;
        continue;
      }

      i++; // Skip unhandled characters
    }

    if (tokens.length === 0) return { result: null, error: null };

    // Operator Precedence and Associativity
    const precedence: Record<string, number> = {
      '+': 1,
      '-': 1,
      '*': 2,
      '/': 2,
      '%': 2,
      '^': 3,
      'u-': 4,
      '√': 4,
      'sin': 4,
      'cos': 4,
      'tan': 4,
      'log': 4,
      'ln': 4,
    };

    const isRightAssociative: Record<string, boolean> = {
      '^': true,
      'u-': true,
      '√': true,
      'sin': true,
      'cos': true,
      'tan': true,
      'log': true,
      'ln': true,
    };

    // Shunting Yard to Output Queue (RPN)
    const outputQueue: string[] = [];
    const operatorStack: string[] = [];

    for (let t = 0; t < tokens.length; t++) {
      const token = tokens[t];

      if (!isNaN(Number(token))) {
        outputQueue.push(token);
      } else if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', '√'].includes(token)) {
        operatorStack.push(token);
      } else if (token === '%') {
        // Evaluate percentage directly on output stack
        outputQueue.push('%');
      } else if (['+', '-', '*', '/', '^', 'u-'].includes(token)) {
        while (
          operatorStack.length > 0 &&
          operatorStack[operatorStack.length - 1] !== '(' &&
          (precedence[operatorStack[operatorStack.length - 1]] > precedence[token] ||
            (precedence[operatorStack[operatorStack.length - 1]] === precedence[token] && !isRightAssociative[token]))
        ) {
          outputQueue.push(operatorStack.pop()!);
        }
        operatorStack.push(token);
      } else if (token === '(') {
        operatorStack.push(token);
      } else if (token === ')') {
        while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
          outputQueue.push(operatorStack.pop()!);
        }
        if (operatorStack.length === 0) {
          return { result: null, error: 'Mismatched ()' };
        }
        operatorStack.pop(); // Remove '('

        // If top of stack is a function, pop it to output
        if (
          operatorStack.length > 0 &&
          ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(operatorStack[operatorStack.length - 1])
        ) {
          outputQueue.push(operatorStack.pop()!);
        }
      }
    }

    while (operatorStack.length > 0) {
      const op = operatorStack.pop()!;
      if (op === '(' || op === ')') {
        return { result: null, error: 'Mismatched ()' };
      }
      outputQueue.push(op);
    }

    // Evaluate RPN
    const stack: number[] = [];

    for (const token of outputQueue) {
      if (!isNaN(Number(token))) {
        stack.push(Number(token));
      } else if (token === '%') {
        if (stack.length === 0) return { result: null, error: 'Invalid %' };
        const val = stack.pop()!;
        stack.push(val / 100);
      } else if (token === 'u-') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        const val = stack.pop()!;
        stack.push(-val);
      } else if (['√', 'sqrt'].includes(token)) {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        const val = stack.pop()!;
        if (val < 0) return { result: null, error: 'Invalid input for √' };
        stack.push(Math.sqrt(val));
      } else if (token === 'sin') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        stack.push(Math.sin(stack.pop()!));
      } else if (token === 'cos') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        stack.push(Math.cos(stack.pop()!));
      } else if (token === 'tan') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        stack.push(Math.tan(stack.pop()!));
      } else if (token === 'log') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        const val = stack.pop()!;
        if (val <= 0) return { result: null, error: 'Invalid log input' };
        stack.push(Math.log10(val));
      } else if (token === 'ln') {
        if (stack.length === 0) return { result: null, error: 'Syntax Error' };
        const val = stack.pop()!;
        if (val <= 0) return { result: null, error: 'Invalid ln input' };
        stack.push(Math.log(val));
      } else {
        // Binary operators
        if (stack.length < 2) return { result: null, error: 'Syntax Error' };
        const b = stack.pop()!;
        const a = stack.pop()!;

        switch (token) {
          case '+':
            stack.push(a + b);
            break;
          case '-':
            stack.push(a - b);
            break;
          case '*':
            stack.push(a * b);
            break;
          case '/':
            if (b === 0) return { result: null, error: 'Cannot divide by 0' };
            stack.push(a / b);
            break;
          case '^':
            stack.push(Math.pow(a, b));
            break;
          default:
            return { result: null, error: 'Unknown Operator' };
        }
      }
    }

    if (stack.length !== 1) {
      return { result: null, error: 'Invalid Expression' };
    }

    const finalVal = stack[0];
    if (isNaN(finalVal) || !isFinite(finalVal)) {
      return { result: null, error: isNaN(finalVal) ? 'NaN' : 'Overflow' };
    }

    return { result: finalVal, error: null };
  } catch {
    return { result: null, error: 'Error' };
  }
}

/**
 * Formats numbers nicely with decimal capping and standard groupings.
 */
export function formatNumber(num: number, maxDecimals = 8): string {
  if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-7 && num !== 0)) {
    return num.toExponential(4);
  }
  
  // Fix JS floating precision issues (e.g. 0.1 + 0.2 = 0.30000000000000004)
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round((num + Number.EPSILON) * factor) / factor;
  
  return rounded.toLocaleString('en-US', {
    maximumFractionDigits: maxDecimals,
  });
}

/**
 * Format string expressions for pretty UI rendering
 */
export function formatExpressionDisplay(expr: string): string {
  return expr
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/-/g, ' − ')
    .replace(/\+/g, ' + ')
    .replace(/\^/g, ' ^ ')
    .replace(/\s+/g, ' ')
    .trim();
}
