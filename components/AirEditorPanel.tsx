import React from 'react';
import { AirSequence, generateId } from '../types';
import { Settings, Plus } from 'lucide-react';

interface AirEditorPanelProps {
  selectedSeq: AirSequence | undefined;
  onUpdate: (id: string | number, updated: AirSequence) => void;
  onAdd: () => void;
}

const AirEditorPanel: React.FC<AirEditorPanelProps> = ({ selectedSeq, onUpdate, onAdd }) => {
  
  if (!selectedSeq) {
    return (
        <div className="w-[340px] flex-shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full items-center justify-center p-6 text-slate-400">
             <p className="text-sm">선택된 항목이 없습니다.</p>
             <button onClick={onAdd} className="mt-2 text-brand-600 font-bold hover:underline">새 항목 추가</button>
        </div>
    );
  }

  const toggleBit = (byteNum: 1 | 2 | 3 | 4, bitMask: number) => {
    const key = `byte${byteNum}` as keyof AirSequence;
    const currentVal = selectedSeq[key] as number;
    const newVal = currentVal ^ bitMask;
    onUpdate(selectedSeq.id, { ...selectedSeq, [key]: newVal });
  };

  const updateTime = (index: number, value: string) => {
    const val = parseInt(value) || 0;
    const newTimes = [...selectedSeq.times];
    newTimes[index] = val;
    onUpdate(selectedSeq.id, { ...selectedSeq, times: newTimes });
  };

  // Sub-components for clean rendering
  const BitButton = ({ label, byteNum, bitMask, activeColor }: { label: string, byteNum: 1|2|3|4, bitMask: number, activeColor: string }) => {
    const key = `byte${byteNum}` as keyof AirSequence;
    const isActive = ((selectedSeq[key] as number) & bitMask) !== 0;
    return (
      <button
        onClick={() => toggleBit(byteNum, bitMask)}
        className={`flex items-center justify-between p-2 rounded border transition-all text-sm ${
          isActive 
            ? `${activeColor} border-transparent text-white shadow-sm font-bold` 
            : "bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50"
        }`}
      >
        <span className="text-[11px] font-bold uppercase">{label}</span>
        <div className={`w-2 h-2 rounded-full border ${isActive ? "bg-white border-white" : "border-slate-300 bg-slate-100"}`} />
      </button>
    );
  };

  return (
    <div className="w-[340px] flex-shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 rounded-t-xl flex items-center gap-2">
        <Settings className="w-4 h-4 text-brand-600" />
        <h2 className="font-bold text-slate-700 text-sm uppercase">Step Configuration</h2>
      </div>

      <div className="p-4 overflow-y-auto flex-grow custom-scrollbar space-y-6">
        
        {/* Airbags */}
        <div className="space-y-2">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <div className="w-1 h-3 bg-blue-500 rounded-full" /> Airbags
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <BitButton label="어깨" byteNum={1} bitMask={0b00010000} activeColor="bg-blue-600" />
            <BitButton label="팔" byteNum={1} bitMask={0b00000001} activeColor="bg-blue-600" />
            <BitButton label="허리" byteNum={2} bitMask={0b10000000} activeColor="bg-indigo-600" />
            <BitButton label="다리" byteNum={2} bitMask={0b00000100} activeColor="bg-indigo-600" />
          </div>
        </div>

        {/* Motors */}
        <div className="space-y-2">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <div className="w-1 h-3 bg-orange-500 rounded-full" /> Motors
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <BitButton label="종아리" byteNum={3} bitMask={0b00100000} activeColor="bg-orange-600" />
            <BitButton label="발바닥" byteNum={3} bitMask={0b00010000} activeColor="bg-orange-600" />
            <BitButton label="기타 A" byteNum={4} bitMask={0b00000001} activeColor="bg-slate-600" />
            <BitButton label="기타 B" byteNum={4} bitMask={0b00000010} activeColor="bg-slate-600" />
          </div>
        </div>

        {/* Timing */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Timing (0.1s Unit)</h3>
          <div className="space-y-2">
            {[
              { label: "1단 (Soft)", idx: 0 },
              { label: "2단 (Normal)", idx: 2 },
              { label: "3단 (Hard)", idx: 4 }
            ].map((t) => (
              <div key={t.idx} className="flex items-center gap-3 bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 w-20">{t.label}</span>
                <input 
                  type="number"
                  value={selectedSeq.times[t.idx]}
                  onChange={(e) => updateTime(t.idx, e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono text-brand-600 focus:outline-none focus:border-brand-500"
                />
                <span className="text-[10px] text-slate-400 w-8 text-right">{(selectedSeq.times[t.idx]/10).toFixed(1)}s</span>
              </div>
            ))}
          </div>
        </div>

        {/* Add Button */}
        <button 
            onClick={onAdd} 
            className="w-full py-3 bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-600 rounded-lg text-xs font-bold uppercase transition-all flex items-center justify-center gap-2"
        >
            <Plus size={14} /> New Step After Current
        </button>

      </div>
    </div>
  );
};

export default AirEditorPanel;