import React, { useEffect, useState } from 'react';
import { MassageSequence, PX_OPTIONS, PZ_OPTIONS, ROLL_TECHNIQUES, TAP_TECHNIQUES, getPYOptions, generateCode, generateId } from '../types';
import { Sliders, RefreshCw, Plus, Check } from 'lucide-react';

interface EditorPanelProps {
  initialData?: MassageSequence | null;
  onSubmit: (data: MassageSequence) => void;
  onCancel: () => void;
  isEditing: boolean;
}

const DEFAULT_FORM_STATE: Omit<MassageSequence, 'id' | 'code'> = {
  px: 'PX00',
  py: 'PY04',
  pz: 'PZ00',
  speed: 3,
  intensity: 1,
  roll: 'ROLL',
  tap: 'TCS_NONE',
  repeat: 2,
  duration: 50
};

const EditorPanel: React.FC<EditorPanelProps> = ({ initialData, onSubmit, onCancel, isEditing }) => {
  const [formData, setFormData] = useState(DEFAULT_FORM_STATE);
  const pyOptions = getPYOptions();

  useEffect(() => {
    if (initialData) {
      const { id, code, ...rest } = initialData;
      setFormData(rest);
    } else {
      setFormData(DEFAULT_FORM_STATE);
    }
  }, [initialData]);

  const handleChange = (field: keyof typeof DEFAULT_FORM_STATE, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = generateCode(formData);
    const sequence: MassageSequence = {
      id: initialData?.id || generateId(),
      code,
      ...formData
    };
    onSubmit(sequence);
  };

  const setIgnore = () => handleChange('repeat', 'RIGNORE');

  const inputClass = "w-full p-2 border border-slate-300 rounded text-sm focus:border-brand-500 focus:outline-none bg-white text-slate-900";

  return (
    <div className="w-[340px] flex-shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 rounded-t-xl flex justify-between items-center">
        <h2 className="font-bold text-slate-700 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-brand-600" />
          파라미터 설정
        </h2>
        <button 
          onClick={() => setFormData(DEFAULT_FORM_STATE)}
          className="text-xs text-slate-400 hover:text-slate-600 underline flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" /> 리셋
        </button>
      </div>

      {/* Form */}
      <div className="p-4 overflow-y-auto flex-grow custom-scrollbar">
        <form id="paramForm" onSubmit={handleSubmit} className="space-y-4">
          
          {/* Position */}
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div className="flex justify-between mb-2">
              <span className="text-xs font-bold text-brand-600 uppercase">1. Position</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="input-group">
                <label className="text-xs font-bold text-slate-600 mb-1">PX (너비)</label>
                <select 
                  className={inputClass}
                  value={formData.px} onChange={(e) => handleChange('px', e.target.value)}
                >
                  {PX_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="text-xs font-bold text-slate-600 mb-1">PY (높이)</label>
                <select 
                   className={inputClass}
                   value={formData.py} onChange={(e) => handleChange('py', e.target.value)}
                >
                  {pyOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div className="input-group col-span-2">
                <label className="text-xs font-bold text-slate-600 mb-1">PZ (3D 돌출)</label>
                <select 
                   className={inputClass}
                   value={formData.pz} onChange={(e) => handleChange('pz', e.target.value)}
                >
                  {PZ_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Action */}
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
             <div className="flex justify-between mb-2">
              <span className="text-xs font-bold text-brand-600 uppercase">2. Action Power</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1">속도 (1-6)</label>
                <input type="number" min="1" max="6" 
                  className={inputClass}
                  value={formData.speed} onChange={(e) => handleChange('speed', parseInt(e.target.value))} 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1">강도 (1-6)</label>
                <input type="number" min="1" max="6" 
                  className={inputClass}
                  value={formData.intensity} onChange={(e) => handleChange('intensity', parseInt(e.target.value))} 
                />
              </div>
            </div>
          </div>

          {/* Technique */}
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
             <div className="flex justify-between mb-2">
              <span className="text-xs font-bold text-brand-600 uppercase">3. Technique</span>
            </div>
            <div className="space-y-2">
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1">ROLL (주무름)</label>
                <select 
                  className={inputClass}
                  value={formData.roll} onChange={(e) => handleChange('roll', e.target.value)}
                >
                  {ROLL_TECHNIQUES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1">TAP (두드림)</label>
                 <select 
                  className={inputClass}
                  value={formData.tap} onChange={(e) => handleChange('tap', e.target.value)}
                >
                  {TAP_TECHNIQUES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>

           {/* Control */}
           <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
             <div className="flex justify-between mb-2">
              <span className="text-xs font-bold text-brand-600 uppercase">4. Control</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1">반복</label>
                <div className="flex">
                  <input type="text" 
                    className="w-full p-2 border border-slate-300 rounded-l text-sm focus:border-brand-500 focus:outline-none bg-white text-slate-900"
                    value={formData.repeat} onChange={(e) => handleChange('repeat', e.target.value)} 
                  />
                  <button type="button" onClick={setIgnore} className="bg-white px-2 text-[10px] border border-slate-300 border-l-0 rounded-r hover:bg-slate-50 font-bold text-slate-600">IGN</button>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1">시간 (0.1s)</label>
                <input type="number" 
                  className={inputClass}
                  value={formData.duration} onChange={(e) => handleChange('duration', parseInt(e.target.value))} 
                />
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-100 bg-white rounded-b-xl flex gap-2">
        <button 
          onClick={handleSubmit}
          className={`flex-1 py-3 rounded-lg font-bold transition shadow-lg flex justify-center items-center gap-2 text-white
            ${isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-brand-600 hover:bg-brand-700'}`}
        >
          {isEditing ? <><Check className="w-5 h-5"/> 수정 완료</> : <><Plus className="w-5 h-5"/> 리스트 추가</>}
        </button>
        {isEditing && (
          <button 
            onClick={onCancel}
            className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-700 py-3 rounded-lg font-bold transition"
          >
            취소
          </button>
        )}
      </div>
    </div>
  );
};

export default EditorPanel;