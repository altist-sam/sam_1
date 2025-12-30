import React, { useState } from 'react';
import { generateSequenceWithAI } from '../services/geminiService';
import { MassageSequence } from '../types';
import { Sparkles, X, Loader2, AlertCircle } from 'lucide-react';

interface AIModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (sequences: MassageSequence[]) => void;
}

const AIModal: React.FC<AIModalProps> = ({ isOpen, onClose, onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const sequences = await generateSequenceWithAI(prompt);
      onGenerate(sequences);
      onClose();
      setPrompt('');
    } catch (err: any) {
      setError(err.message || "AI 생성 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 flex justify-between items-center">
           <h3 className="text-white font-bold text-lg flex items-center gap-2">
              <Sparkles className="text-yellow-300 w-5 h-5" /> AI Massage Architect
           </h3>
           <button onClick={onClose} className="text-white hover:text-slate-200 transition">
             <X className="w-5 h-5" />
           </button>
        </div>

        {/* Body */}
        <div className="p-6">
            <p className="text-slate-600 text-sm mb-3">
              원하는 마사지 프로그램을 자연어로 설명해주세요.<br/>
              <span className="text-xs text-slate-400">예시: "목과 어깨를 집중적으로 3분간 강하게 주물러줘"</span>
            </p>
            <textarea 
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-400 focus:border-transparent outline-none resize-none h-32 text-sm"
              placeholder="여기에 요청사항을 입력하세요..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
            />

            {error && (
              <div className="mt-3 flex items-center gap-2 text-red-500 text-xs font-bold bg-red-50 p-2 rounded">
                 <AlertCircle className="w-4 h-4"/> {error}
              </div>
            )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 flex justify-end gap-2 border-t border-slate-100 relative">
           {isLoading && (
              <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-10">
                  <Loader2 className="w-6 h-6 text-violet-600 animate-spin mb-1"/>
                  <span className="text-violet-600 text-xs font-bold">Generating...</span>
              </div>
           )}
           <button onClick={onClose} className="px-4 py-2 text-slate-500 hover:text-slate-700 font-bold text-sm">취소</button>
           <button 
             onClick={handleGenerate}
             disabled={isLoading || !prompt.trim()}
             className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 disabled:opacity-50"
           >
              <span>생성하기</span>
              <Sparkles className="w-4 h-4" />
           </button>
        </div>
      </div>
    </div>
  );
};

export default AIModal;
