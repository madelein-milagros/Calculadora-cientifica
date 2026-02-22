/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { create, all } from 'mathjs';
import { 
  Delete, 
  RotateCcw, 
  Equal, 
  History, 
  Settings, 
  Maximize2, 
  Minimize2,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const math = create(all);

type HistoryItem = {
  expression: string;
  result: string;
  timestamp: number;
};

export default function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isRad, setIsRad] = useState(true);

  const calculate = useCallback(() => {
    if (!input) return;
    try {
      // Configure mathjs for Rad/Deg
      const config = {
        angles: isRad ? 'rad' : 'deg'
      };
      
      // We handle deg/rad by wrapping trigonometric functions if needed, 
      // but mathjs has built-in support for units or we can convert.
      // For simplicity, we'll use a scope or pre-process the input for trig functions if in degree mode.
      let expressionToEval = input
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'pi');

      if (!isRad) {
        // Simple regex to inject 'deg' into trig functions if not in rad mode
        // This is a bit naive but works for standard sin(x) calls
        expressionToEval = expressionToEval.replace(/(sin|cos|tan|asin|acos|atan)\(([^)]+)\)/g, '$1($2 deg)');
      }

      const evalResult = math.evaluate(expressionToEval);
      const formattedResult = math.format(evalResult, { precision: 14 });
      
      setResult(formattedResult.toString());
      
      const newItem: HistoryItem = {
        expression: input,
        result: formattedResult.toString(),
        timestamp: Date.now()
      };
      setHistory(prev => [newItem, ...prev].slice(0, 20));
    } catch (error) {
      setResult('Error');
    }
  }, [input, isRad]);

  const handleAction = (val: string) => {
    if (val === 'AC') {
      setInput('');
      setResult(null);
    } else if (val === 'DEL') {
      setInput(prev => prev.slice(0, -1));
    } else if (val === '=') {
      calculate();
    } else if (val === 'ANS') {
      if (history.length > 0) {
        setInput(prev => prev + history[0].result);
      }
    } else {
      setInput(prev => prev + val);
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleAction(e.key);
      if (e.key === '.') handleAction('.');
      if (e.key === '+') handleAction('+');
      if (e.key === '-') handleAction('-');
      if (e.key === '*') handleAction('×');
      if (e.key === '/') handleAction('÷');
      if (e.key === '(') handleAction('(');
      if (e.key === ')') handleAction(')');
      if (e.key === 'Enter') handleAction('=');
      if (e.key === 'Backspace') handleAction('DEL');
      if (e.key === 'Escape') handleAction('AC');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleAction]);

  const buttons = [
    { label: 'Rad', action: () => setIsRad(true), active: isRad, type: 'function' },
    { label: 'Deg', action: () => setIsRad(false), active: !isRad, type: 'function' },
    { label: 'x!', val: '!', type: 'function' },
    { label: '(', val: '(', type: 'operator' },
    { label: ')', val: ')', type: 'operator' },
    
    { label: 'inv', val: '^-1', type: 'function' },
    { label: 'sin', val: 'sin(', type: 'function' },
    { label: 'ln', val: 'log(', type: 'function' },
    { label: '7', val: '7', type: 'number' },
    { label: '8', val: '8', type: 'number' },
    
    { label: 'π', val: 'π', type: 'function' },
    { label: 'cos', val: 'cos(', type: 'function' },
    { label: 'log', val: 'log10(', type: 'function' },
    { label: '9', val: '9', type: 'number' },
    { label: '÷', val: '÷', type: 'operator' },
    
    { label: 'e', val: 'e', type: 'function' },
    { label: 'tan', val: 'tan(', type: 'function' },
    { label: '√', val: 'sqrt(', type: 'function' },
    { label: '4', val: '4', type: 'number' },
    { label: '5', val: '5', type: 'number' },
    
    { label: 'Ans', val: 'ANS', type: 'function' },
    { label: 'EXP', val: 'E', type: 'function' },
    { label: 'xʸ', val: '^', type: 'function' },
    { label: '6', val: '6', type: 'number' },
    { label: '×', val: '×', type: 'operator' },
    
    { label: 'AC', val: 'AC', type: 'danger' },
    { label: 'DEL', val: 'DEL', type: 'danger' },
    { label: '1', val: '1', type: 'number' },
    { label: '2', val: '2', type: 'number' },
    { label: '3', val: '3', type: 'number' },
    
    { label: '-', val: '-', type: 'operator' },
    { label: '0', val: '0', type: 'number' },
    { label: '.', val: '.', type: 'number' },
    { label: '=', val: '=', type: 'action' },
    { label: '+', val: '+', type: 'operator' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0a]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#18181b] rounded-3xl p-6 shadow-2xl border border-white/5 relative overflow-hidden"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
            <div className="w-3 h-3 rounded-full bg-green-500/50" />
            <span className="ml-2 text-xs font-mono text-zinc-500 uppercase tracking-widest">Scientific Pro v1.0</span>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="text-zinc-500 hover:text-white transition-colors"
            >
              <History size={18} />
            </button>
            <button className="text-zinc-500 hover:text-white transition-colors">
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* Display */}
        <div className="display-container">
          <div className="display-history">
            {input || ' '}
          </div>
          <div className="display-main">
            {result || input || '0'}
          </div>
        </div>

        {/* Mode Indicators */}
        <div className="flex gap-4 mb-4 px-2">
          <div className={`text-[10px] font-bold px-2 py-0.5 rounded ${isRad ? 'bg-blue-500/20 text-blue-400' : 'bg-zinc-800 text-zinc-500'}`}>RAD</div>
          <div className={`text-[10px] font-bold px-2 py-0.5 rounded ${!isRad ? 'bg-blue-500/20 text-blue-400' : 'bg-zinc-800 text-zinc-500'}`}>DEG</div>
        </div>

        {/* Keypad */}
        <div className="calculator-grid">
          {buttons.map((btn, i) => (
            <button
              key={i}
              onClick={() => btn.action ? btn.action() : handleAction(btn.val!)}
              className={`
                btn-calc
                ${btn.type === 'number' ? 'btn-number' : ''}
                ${btn.type === 'operator' ? 'btn-operator' : ''}
                ${btn.type === 'function' ? 'btn-function' : ''}
                ${btn.type === 'action' ? 'btn-action col-span-1' : ''}
                ${btn.type === 'danger' ? 'btn-danger' : ''}
                ${btn.active ? 'ring-1 ring-blue-500 bg-blue-500/10' : ''}
                ${btn.label === '=' ? 'shadow-lg shadow-blue-500/20' : ''}
              `}
            >
              {btn.label === 'DEL' ? <Delete size={18} /> : btn.label}
            </button>
          ))}
        </div>

        {/* History Overlay */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-[#18181b] z-10 p-6 flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <History size={20} className="text-blue-500" />
                  Historial
                </h2>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <Minimize2 size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-500 gap-2">
                    <Info size={32} strokeWidth={1.5} />
                    <p className="text-sm">No hay cálculos recientes</p>
                  </div>
                ) : (
                  history.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group"
                      onClick={() => {
                        setInput(item.expression);
                        setResult(item.result);
                        setShowHistory(false);
                      }}
                    >
                      <div className="text-xs text-zinc-500 font-mono mb-1">{item.expression}</div>
                      <div className="text-lg font-mono text-white group-hover:text-blue-400 transition-colors">= {item.result}</div>
                    </div>
                  ))
                )}
              </div>

              {history.length > 0 && (
                <button 
                  onClick={() => setHistory([])}
                  className="mt-4 w-full py-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                >
                  <RotateCcw size={16} />
                  Borrar Historial
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Footer Info */}
      <div className="fixed bottom-8 text-zinc-600 text-[10px] uppercase tracking-[0.2em] font-medium">
        Precision Engineering • Built with MathJS
      </div>
    </div>
  );
}
