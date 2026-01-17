
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { analyzeChart } from './services/geminiService';
import { AnalysisResult, HistoryItem } from './types';
import AnalysisDisplay from './components/AnalysisDisplay';

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'main' | 'history'>('main');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('otc_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('otc_history', JSON.stringify(history));
  }, [history]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        setError(null);
      }
    } catch (err) {
      setError('Não foi possível acessar a câmera. Tente upload manual.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImage(dataUrl);
        stopCamera();
        handleAnalysis(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setImage(dataUrl);
        handleAnalysis(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalysis = async (imgData: string) => {
    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await analyzeChart(imgData);
      setAnalysis(result);
      
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        image: imgData,
        result: result,
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 10));
    } catch (err) {
      setError('Erro ao analisar gráfico. Verifique sua conexão.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setAnalysis(null);
    setError(null);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen max-w-md mx-auto flex flex-col p-4 bg-slate-950 pb-24">
      {/* Header */}
      <header className="flex items-center justify-between py-4 border-b border-slate-800 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-500/20">S</div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">OTC SNIPER</h1>
            <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest leading-none">AI Trading Engine</p>
          </div>
        </div>
        <button 
          onClick={() => setView(view === 'main' ? 'history' : 'main')}
          className="text-xs font-bold px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors"
        >
          {view === 'main' ? 'HISTÓRICO' : 'VOLTAR'}
        </button>
      </header>

      {view === 'main' ? (
        <main className="flex-1 flex flex-col">
          {!image && !isCameraActive && (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in-95 duration-700">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500 blur-[80px] opacity-20"></div>
                <div className="relative w-40 h-40 border-2 border-dashed border-slate-700 rounded-3xl flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
                   <div className="text-4xl">📸</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Pronto para Analisar</h2>
                <p className="text-slate-400 text-sm max-w-[250px] mx-auto">Tire uma foto ou faça upload do seu gráfico OTC da corretora.</p>
              </div>

              <div className="grid grid-cols-1 w-full gap-4">
                <button 
                  onClick={startCamera}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                >
                  <span className="text-xl">📷</span> ABRIR CÂMERA
                </button>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2 border border-slate-700"
                >
                   <span className="text-xl">📁</span> UPLOAD PRINT
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileUpload}
                />
              </div>
            </div>
          )}

          {isCameraActive && (
            <div className="flex-1 relative rounded-3xl overflow-hidden bg-black border-2 border-emerald-500 shadow-2xl animate-in zoom-in-95 duration-300">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
              <div className="scan-line"></div>
              <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 px-6">
                <button 
                  onClick={stopCamera}
                  className="bg-slate-900/80 backdrop-blur px-6 py-3 rounded-xl font-bold text-sm border border-slate-700"
                >
                  CANCELAR
                </button>
                <button 
                  onClick={capturePhoto}
                  className="bg-emerald-500 text-white w-16 h-16 rounded-full flex items-center justify-center border-4 border-white shadow-xl active:scale-90 transition-transform"
                >
                  <div className="w-10 h-10 rounded-full border-2 border-white/50"></div>
                </button>
              </div>
            </div>
          )}

          {image && (
            <div className="flex-1 space-y-4 animate-in fade-in duration-500">
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900">
                <img src={image} alt="Chart to analyze" className="w-full h-48 object-cover opacity-80" />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex flex-col items-center justify-center">
                    <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                    <p className="text-emerald-400 font-bold text-sm animate-pulse tracking-widest uppercase">Processando OTC...</p>
                  </div>
                )}
                {!isAnalyzing && (
                  <button 
                    onClick={reset}
                    className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full backdrop-blur-sm"
                  >
                    ✕
                  </button>
                )}
              </div>

              {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-xl text-sm font-medium">
                  {error}
                </div>
              )}

              {analysis && <AnalysisDisplay analysis={analysis} />}
              
              {!isAnalyzing && (
                <button 
                  onClick={reset}
                  className="w-full py-4 text-slate-400 font-bold text-sm hover:text-white transition-colors"
                >
                  NOVA ANÁLISE
                </button>
              )}
            </div>
          )}
        </main>
      ) : (
        <main className="flex-1 space-y-4 overflow-y-auto animate-in slide-in-from-right-10 duration-500">
          <h2 className="text-xl font-bold mb-4">Últimas 10 Análises</h2>
          {history.length === 0 ? (
            <div className="text-center py-20 opacity-30 italic">Sem histórico disponível</div>
          ) : (
            history.map((item) => (
              <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex gap-4">
                <img src={item.image} className="w-16 h-16 rounded-lg object-cover" alt="History" />
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${item.result.signal === 'CALL' ? 'bg-emerald-500/20 text-emerald-400' : item.result.signal === 'PUT' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-700'}`}>
                      {item.result.signal}
                    </span>
                    <span className="text-[10px] text-slate-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 italic">"{item.result.reasoning}"</p>
                </div>
              </div>
            ))
          )}
        </main>
      )}

      {/* Persistent Nav */}
      <footer className="fixed bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-xl border-t border-slate-800 px-6 py-4 flex justify-around items-center max-w-md mx-auto">
        <button onClick={() => setView('main')} className={`flex flex-col items-center gap-1 ${view === 'main' ? 'text-emerald-500' : 'text-slate-500'}`}>
           <span className="text-2xl">⚡</span>
           <span className="text-[10px] font-bold">SCANNER</span>
        </button>
        <button onClick={() => setView('history')} className={`flex flex-col items-center gap-1 ${view === 'history' ? 'text-emerald-500' : 'text-slate-500'}`}>
           <span className="text-2xl">📊</span>
           <span className="text-[10px] font-bold">HISTÓRICO</span>
        </button>
      </footer>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default App;
