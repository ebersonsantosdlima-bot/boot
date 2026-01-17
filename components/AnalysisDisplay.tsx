
import React from 'react';
import { AnalysisResult } from '../types';

interface AnalysisDisplayProps {
  analysis: AnalysisResult;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis }) => {
  const isCall = analysis.signal === 'CALL';
  const isPut = analysis.signal === 'PUT';
  const isWait = analysis.signal === 'WAIT';

  const getSignalColor = () => {
    if (isCall) return 'bg-emerald-500 border-emerald-400 text-white';
    if (isPut) return 'bg-rose-500 border-rose-400 text-white';
    return 'bg-amber-500 border-amber-400 text-white';
  };

  const getIcon = () => {
    if (isCall) return '↑';
    if (isPut) return '↓';
    return '⏱';
  };

  return (
    <div className="mt-6 w-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={`p-6 rounded-2xl border-2 flex items-center justify-between ${getSignalColor()} ${isCall ? 'glow-green' : isPut ? 'glow-red' : ''}`}>
        <div>
          <h2 className="text-3xl font-extrabold tracking-tighter">
            {analysis.signal === 'CALL' ? 'COMPRA (CALL)' : analysis.signal === 'PUT' ? 'VENDA (PUT)' : 'AGUARDAR'}
          </h2>
          <p className="text-sm opacity-90 font-medium">Confiança: {analysis.confidence}%</p>
        </div>
        <div className="text-5xl font-bold bg-white/20 w-16 h-16 rounded-full flex items-center justify-center">
          {getIcon()}
        </div>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-4 rounded-xl space-y-3">
        <div>
          <h3 className="text-xs uppercase font-bold text-slate-400 mb-1">Tendência Dominante</h3>
          <p className={`font-bold ${analysis.trend === 'UP' ? 'text-emerald-400' : analysis.trend === 'DOWN' ? 'text-rose-400' : 'text-amber-400'}`}>
            {analysis.trend === 'UP' ? 'ALTA (BULLISH)' : analysis.trend === 'DOWN' ? 'BAIXA (BEARISH)' : 'LATERALIZADO'}
          </p>
        </div>

        <div>
          <h3 className="text-xs uppercase font-bold text-slate-400 mb-1">Análise Técnica</h3>
          <p className="text-sm text-slate-200 leading-relaxed italic">"{analysis.reasoning}"</p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
            <h4 className="text-[10px] text-slate-500 font-bold uppercase">Suporte</h4>
            <p className="text-emerald-400 font-mono text-sm">{analysis.supportLevel || '---'}</p>
          </div>
          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
            <h4 className="text-[10px] text-slate-500 font-bold uppercase">Resistência</h4>
            <p className="text-rose-400 font-mono text-sm">{analysis.resistanceLevel || '---'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
