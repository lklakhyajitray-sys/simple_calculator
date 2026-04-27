// ===========================
// STATE
// ===========================
let currentValue  = '0';   // Number currently being entered
let previousValue = '';    // Number before the operator
let operator      = null;  // Pending operator (+, -, *, /)
let shouldReset   = false; // True after pressing an operator or equals

// ===========================
// DOM REFERENCES
// ===========================
const resultEl    = document.getElementById('result');
const expressionEl = document.getElementById('expression');

// ===========================
// DISPLAY HELPERS
// ===========================

/**
 * Update the main result display.
 * Shrinks font if number is long. Triggers pop animation.
 */
function updateDisplay(value) {
  resultEl.classList.remove('pop');
  // Force reflow so animation retriggers
  void resultEl.offsetWidth;
  resultEl.classList.add('pop');

  // Shorten very long decimals
  const num = parseFloat(value);
  if (!isNaN(num) && value.includes('.')) {
    resultEl.textContent = parseFloat(num.toFixed(10)).toString();
  } else {
    resultEl.textContent = value;
  }

  // Scale down font for long numbers
  const len = resultEl.textContent.length;
  if (len > 12)      resultEl.style.fontSize = '1.3rem';
  else if (len > 9)  resultEl.style.fontSize = '1.8rem';
  else if (len > 6)  resultEl.style.fontSize = '2.2rem';
  else               resultEl.style.fontSize = '2.6rem';
}

/**
 * Update the small expression line above the result.
 */
function updateExpression(text) {
  expressionEl.textContent = text || '\u00A0';
}

// ===========================
// CALCULATOR LOGIC
// ===========================

/**
 * Append a digit (or 0) to the current value.
 */
function inputNumber(digit) {
  if (shouldReset) {
    currentValue = digit === '0' ? '0' : digit;
    shouldReset = false;
  } else {
    if (currentValue === '0' && digit !== '.') {
      currentValue = digit;
    } else {
      // Limit to 12 digits
      if (currentValue.replace('.', '').replace('-', '').length < 12) {
        currentValue += digit;
      }
    }
  }
  updateDisplay(currentValue);
}

/**
 * Add a decimal point (only once per number).
 */
function inputDecimal() {
  if (shouldReset) {
    currentValue = '0.';
    shouldReset = false;
    updateDisplay(currentValue);
    return;
  }
  if (!currentValue.includes('.')) {
    currentValue += '.';
    updateDisplay(currentValue);
  }
}

/**
 * Set the pending operator and optionally chain calculations.
 */
function inputOperator(op) {
  // Highlight the active operator button
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  const activeBtn = document.querySelector(`[data-value="${op}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  if (operator && !shouldReset) {
    // Chain: calculate with previous operator before setting new one
    calculate();
  }

  previousValue = currentValue;
  operator = op;
  shouldReset = true;

  // Show expression hint
  const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[op];
  updateExpression(`${previousValue} ${opSymbol}`);
}

/**
 * Perform the calculation.
 */
function calculate() {
  if (!operator || !previousValue) return;

  const a = parseFloat(previousValue);
  const b = parseFloat(currentValue);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      result = b === 0 ? 'Error' : a / b;
      break;
    default: return;
  }

  const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[operator];
  updateExpression(`${previousValue} ${opSymbol} ${currentValue} =`);

  currentValue = result === 'Error' ? 'Error' : String(result);
  operator = null;
  previousValue = '';
  shouldReset = true;

  // Clear active operator highlight
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));

  updateDisplay(currentValue);
}

/**
 * Toggle positive / negative sign.
 */
function toggleSign() {
  if (currentValue === '0' || currentValue === 'Error') return;
  currentValue = currentValue.startsWith('-')
    ? currentValue.slice(1)
    : '-' + currentValue;
  updateDisplay(currentValue);
}

/**
 * Clear everything and reset to initial state.
 */
function clearAll() {
  currentValue  = '0';
  previousValue = '';
  operator      = null;
  shouldReset   = false;
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  updateDisplay('0');
  updateExpression('');
}

// ===========================
// EVENT LISTENERS — BUTTONS
// ===========================
document.querySelectorAll('.btn').forEach(button => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    const value  = button.dataset.value;

    switch (action) {
      case 'number':   inputNumber(value);   break;
      case 'decimal':  inputDecimal();        break;
      case 'operator': inputOperator(value);  break;
      case 'equals':   calculate();           break;
      case 'sign':     toggleSign();          break;
      case 'clear':    clearAll();            break;
    }
  });
});

// ===========================
// EVENT LISTENERS — KEYBOARD
// ===========================
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9')  inputNumber(e.key);
  else if (e.key === '.')             inputDecimal();
  else if (e.key === '+')             inputOperator('+');
  else if (e.key === '-')             inputOperator('-');
  else if (e.key === '*')             inputOperator('*');
  else if (e.key === '/')             { e.preventDefault(); inputOperator('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Escape')        clearAll();
  else if (e.key === 'Backspace') {
    if (currentValue.length > 1 && !shouldReset) {
      currentValue = currentValue.slice(0, -1);
      updateDisplay(currentValue);
    } else {
      currentValue = '0';
      updateDisplay('0');
    }
  }
});
