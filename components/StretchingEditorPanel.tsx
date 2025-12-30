import React, { useState, useEffect } from 'react';
import { StretchingSequence, ST_PX_OPTS, ST_PY_OPTS, ST_PZ_OPTS, ST_MAIN_TECH_OPTS, ST_SUB_TECH_OPTS } from '../types';
import { Settings, Move, Wind, RotateCw, MonitorPlay, Plus, Activity, Clock, Check, X } from 'lucide-react';

interface StretchingEditorPanelProps {
  onAdd: (sequence: Omit<StretchingSequence, 'id'>) => void;
  onUpdate?: (id: string, sequence: Omit<StretchingSequence, 'id'>) => void;
  onCancel?: () => void;
  isEditing?: boolean;
  initialData?: StretchingSequence | null;
}

const DEFAULT_MECH = { px: 'PX01', py: 'PY00', pz: 'PZ00', speed: 3, strength: 1, techMain: 'ROLL', techSub: 'TCS_NONE' };
const DEFAULT_AIR = { shoulder: false, arm: false, waist: false, leg: false };
const DEFAULT_ANGLE = { pback: 0, pfeet: 0, pkeep: false };
const DEFAULT_MOTOR = { calf: false, foot: false };
const DEFAULT_TIMING: StretchingSequence['timing'] = { 
    mode: 'COUNT', 
    repeatCount: 3, 
    timeSoft: 30, 
    timeMed: 60, 
    timeHard: 100 
};

export const StretchingEditorPanel: React.FC<StretchingEditorPanelProps> = ({ 
    onAdd, onUpdate, onCancel, isEditing = false, initialData 
}) => {
  // Current Step Form State
  const [mech, setMech] = useState(DEFAULT_MECH);
  const [air, setAir] = useState(DEFAULT_AIR);
  const [angle, setAngle] = useState(DEFAULT_ANGLE);
  const [motor, setMotor] = useState(DEFAULT_MOTOR);
  const [timing, setTiming] = useState<StretchingSequence['timing']>(DEFAULT_TIMING);

  // Load initial data for editing
  useEffect(() => {
    if (initialData) {
        setMech(initialData.mech);
        setAir(initialData.air);
        setAngle(initialData.angle);
        setMotor(initialData.motor);
        setTiming(initialData.timing);
    } else {
        // Reset if no data (e.g. added or cancelled)
        setMech(DEFAULT_MECH);
        setAir(DEFAULT_AIR);
        setAngle(DEFAULT_ANGLE);
        setMotor(DEFAULT_MOTOR);
        setTiming(DEFAULT_TIMING);
    }
  }, [initialData]);

  const handleSubmit = () => {
    const data = {
        mech: { ...mech },
        air: { ...air },
        angle: { ...angle },
        motor: { ...motor },
        timing: { ...timing }
    };

    if (isEditing && onUpdate && initialData) {
        onUpdate(initialData.id, data);
    } else {
        onAdd(data);
    }
  };

  return (
    <div className="w-[400px] flex-shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-600" />
            <h2 className="font-bold text-slate-700 text-sm uppercase">
                {isEditing ? 'Edit Step' : 'Stretching Config'}
            </h2>
        </div>
        {isEditing && (
             <span className="text-[10px] bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full font-bold animate-pulse">
                EDITING MODE
             </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
        
          {/* 1. Mechanism Section */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-xs font-bold text-slate-600 uppercase mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Settings size={14} /> 1. Mechanism
            </h3>
            
            {/* Row 1: PX & PY */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  PX (넓이/Width)
                </label>
                <select value={mech.px} onChange={(e) => setMech({...mech, px: e.target.value})} className="w-full p-2 border border-slate-300 rounded bg-slate-50 text-xs focus:outline-none focus:border-brand-500">
                  {ST_PX_OPTS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
                </select>
                <p className="text-[9px] text-indigo-500 font-medium bg-indigo-50 p-1 rounded truncate">
                  {ST_PX_OPTS.find(o => o.val === mech.px)?.desc}
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  PY (위치/Position)
                </label>
                <select value={mech.py} onChange={(e) => setMech({...mech, py: e.target.value})} className="w-full p-2 border border-slate-300 rounded bg-slate-50 text-xs font-mono focus:outline-none focus:border-brand-500">
                  {ST_PY_OPTS.map(o => <option key={o.val} value={o.val}>{o.val} {o.desc ? `- ${o.desc}` : ''}</option>)}
                </select>
                 <p className="text-[9px] text-indigo-500 font-medium bg-indigo-50 p-1 rounded truncate">
                   {ST_PY_OPTS.find(o => o.val === mech.py)?.desc || '세부 위치 조절'}
                </p>
              </div>
            </div>

            {/* Row 2: PZ (Depth) */}
            <div className="mb-3 space-y-1">
              <label className="text-[11px] font-bold text-slate-700 block">
                PZ (3D Depth)
              </label>
              <select value={mech.pz} onChange={(e) => setMech({...mech, pz: e.target.value})} className="w-full p-2 border border-slate-300 rounded bg-slate-50 text-xs focus:outline-none focus:border-brand-500">
                {ST_PZ_OPTS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
              </select>
              <p className="text-[9px] text-indigo-500 font-medium bg-indigo-50 p-1 rounded truncate">
                  {ST_PZ_OPTS.find(o => o.val === mech.pz)?.desc}
              </p>
            </div>

            {/* Row 3: Tech Split (Kneading & Tapping) */}
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div>
                <label className="text-[10px] font-bold text-blue-700 block mb-1">ROLL (주무름)</label>
                <select value={mech.techMain} onChange={(e) => setMech({...mech, techMain: e.target.value})} className="w-full p-1.5 border border-blue-200 rounded text-xs bg-white focus:outline-none">
                  {ST_MAIN_TECH_OPTS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-orange-700 block mb-1">TAP (두드림)</label>
                <select value={mech.techSub} onChange={(e) => setMech({...mech, techSub: e.target.value})} className="w-full p-1.5 border border-orange-200 rounded text-xs bg-white focus:outline-none">
                  {ST_SUB_TECH_OPTS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
            
            <div className="flex gap-2 mt-3">
               <div className="flex-1">
                 <label className="text-[10px] text-slate-600 font-bold mb-1 block">속도 (1-6)</label>
                 <input 
                    type="number" min="1" max="6" 
                    value={mech.speed} 
                    onChange={e => setMech({...mech, speed: parseInt(e.target.value)})} 
                    className="w-full bg-white border border-slate-300 rounded p-1.5 text-center text-sm font-bold text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                 />
               </div>
               <div className="flex-1">
                 <label className="text-[10px] text-slate-600 font-bold mb-1 block">강도 (1-6)</label>
                 <input 
                    type="number" min="1" max="6" 
                    value={mech.strength} 
                    onChange={e => setMech({...mech, strength: parseInt(e.target.value)})} 
                    className="w-full bg-white border border-slate-300 rounded p-1.5 text-center text-sm font-bold text-slate-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                 />
               </div>
            </div>
          </div>

          {/* 2. Angle & Push Rod */}
          <div className="bg-blue-50 p-4 rounded-xl shadow-sm border border-blue-200">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-bold text-blue-700 uppercase flex items-center gap-2">
                <Move size={14} /> 2. Angle
              </h3>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={angle.pkeep} 
                  onChange={(e) => setAngle({...angle, pkeep: e.target.checked})}
                  className="w-3 h-3 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-[10px] font-bold text-blue-700">PKEEP (유지)</span>
              </label>
            </div>
            
            <div className={`space-y-3 transition-opacity ${angle.pkeep ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
              <div>
                <div className="flex justify-between text-[10px] font-semibold text-blue-800 mb-1">
                  <span>Backrest</span>
                  <span className="bg-blue-200 px-1.5 rounded text-[9px]">{angle.pback} 단계</span>
                </div>
                <input 
                  type="range" min="0" max="15" 
                  value={angle.pback} 
                  onChange={(e) => setAngle({...angle, pback: parseInt(e.target.value)})}
                  className="w-full h-1.5 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-semibold text-blue-800 mb-1">
                  <span>Leg/Feet</span>
                  <span className="bg-blue-200 px-1.5 rounded text-[9px]">{angle.pfeet} 단계</span>
                </div>
                <input 
                  type="range" min="0" max="15" 
                  value={angle.pfeet} 
                  onChange={(e) => setAngle({...angle, pfeet: parseInt(e.target.value)})}
                  className="w-full h-1.5 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>
          </div>

          {/* 3. Air & Motor Integration */}
          <div className="grid grid-cols-2 gap-3">
             {/* Air Cells */}
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-[10px] font-bold text-slate-600 uppercase mb-2 flex items-center gap-2">
                <Wind size={12} /> 3. Air
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                <button 
                  onClick={() => setAir({...air, shoulder: !air.shoulder})}
                  className={`p-1.5 text-[10px] rounded border transition-colors ${air.shoulder ? 'bg-indigo-600 border-indigo-600 text-white font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >어깨</button>
                <button 
                  onClick={() => setAir({...air, arm: !air.arm})}
                  className={`p-1.5 text-[10px] rounded border transition-colors ${air.arm ? 'bg-indigo-600 border-indigo-600 text-white font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >팔</button>
                <button 
                  onClick={() => setAir({...air, waist: !air.waist})}
                  className={`p-1.5 text-[10px] rounded border transition-colors ${air.waist ? 'bg-indigo-600 border-indigo-600 text-white font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >허리</button>
                <button 
                  onClick={() => setAir({...air, leg: !air.leg})}
                  className={`p-1.5 text-[10px] rounded border transition-colors ${air.leg ? 'bg-indigo-600 border-indigo-600 text-white font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >다리</button>
              </div>
            </div>

            {/* Sub Motors */}
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-[10px] font-bold text-slate-600 uppercase mb-2 flex items-center gap-2">
                <RotateCw size={12} /> 4. Motor
              </h3>
               <div className="space-y-1.5">
                <button 
                  onClick={() => setMotor({...motor, calf: !motor.calf})}
                  className={`w-full p-1.5 text-[10px] rounded border flex justify-between items-center transition-colors ${motor.calf ? 'bg-orange-500 border-orange-500 text-white font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >
                  <span>종아리 비비기</span>
                  {motor.calf && <Activity size={10} />}
                </button>
                <button 
                  onClick={() => setMotor({...motor, foot: !motor.foot})}
                  className={`w-full p-1.5 text-[10px] rounded border flex justify-between items-center transition-colors ${motor.foot ? 'bg-orange-500 border-orange-500 text-white font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                >
                  <span>발바닥 롤러</span>
                  {motor.foot && <RotateCw size={10} />}
                </button>
              </div>
            </div>
          </div>

          {/* 4. Timing & Logic */}
          <div className="bg-slate-800 p-4 rounded-xl shadow-sm text-white">
            <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2 mb-3">
              <MonitorPlay size={14} /> 5. Timing & Logic
            </h3>
            
            {/* Mode Selection Tabs */}
            <div className="flex bg-slate-900 rounded-lg p-1 mb-3">
              <button 
                onClick={() => setTiming({...timing, mode: 'COUNT'})}
                className={`flex-1 py-1.5 text-[9px] rounded font-bold transition-all ${timing.mode === 'COUNT' ? 'bg-blue-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
              >
                1. 일반
              </button>
              <button 
                onClick={() => setTiming({...timing, mode: 'TIME_PRIORITY'})}
                className={`flex-1 py-1.5 text-[9px] rounded font-bold transition-all ${timing.mode === 'TIME_PRIORITY' ? 'bg-purple-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
              >
                2. 시간
              </button>
              <button 
                onClick={() => setTiming({...timing, mode: 'INTERLOCK'})}
                className={`flex-1 py-1.5 text-[9px] rounded font-bold transition-all ${timing.mode === 'INTERLOCK' ? 'bg-red-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
              >
                3. 대기
              </button>
            </div>

            {/* Dynamic Input Fields */}
            {timing.mode === 'INTERLOCK' ? (
               <div className="bg-red-500/20 border border-red-500/50 p-3 rounded text-center text-red-200 text-[10px]">
                 <div className="font-bold mb-1 flex justify-center items-center gap-1">
                   <Clock size={12} /> 안전 대기 모드
                 </div>
                 <p className="mb-1">각도 조절 완료까지 대기</p>
                 <code className="bg-black/30 px-1.5 py-0.5 rounded">RIGNORE / TIGNORE</code>
               </div>
            ) : (
              <div className="space-y-2">
                 {/* Repeat Field - Only show if mode is COUNT */}
                 {timing.mode === 'COUNT' && (
                   <div className="flex items-center justify-between bg-slate-700/50 p-1.5 rounded border border-slate-600">
                     <label className="text-[10px] text-slate-300">반복 횟수 (Repeat)</label>
                     <div className="flex items-center gap-2">
                       <input 
                        type="number" min="1" max="99"
                        value={timing.repeatCount} 
                        onChange={e => setTiming({...timing, repeatCount: parseInt(e.target.value)})} 
                        className="w-12 bg-slate-900 border border-slate-500 rounded p-0.5 text-center text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                       />
                       <span className="text-[10px] text-slate-400">회</span>
                     </div>
                   </div>
                 )}
                 
                 {timing.mode === 'TIME_PRIORITY' && (
                   <div className="bg-purple-500/20 border border-purple-500/50 p-2 rounded text-center text-purple-200 text-[10px] mb-1">
                     <p>반복 무시 (RIGNORE) <br/>시간 우선 모드</p>
                   </div>
                 )}

                 {/* Time Fields */}
                 <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-slate-700">
                   <div>
                     <label className="block text-[9px] text-green-400 mb-0.5">Soft</label>
                     <input type="number" value={timing.timeSoft} onChange={e => setTiming({...timing, timeSoft: parseInt(e.target.value)})} className="w-full bg-slate-700 border border-slate-600 rounded p-1 text-center text-xs text-white focus:outline-none focus:border-green-500"/>
                   </div>
                   <div>
                     <label className="block text-[9px] text-blue-400 mb-0.5">Med</label>
                     <input type="number" value={timing.timeMed} onChange={e => setTiming({...timing, timeMed: parseInt(e.target.value)})} className="w-full bg-slate-700 border border-slate-600 rounded p-1 text-center text-xs text-white focus:outline-none focus:border-blue-500"/>
                   </div>
                   <div>
                     <label className="block text-[9px] text-red-400 mb-0.5">Hard</label>
                     <input type="number" value={timing.timeHard} onChange={e => setTiming({...timing, timeHard: parseInt(e.target.value)})} className="w-full bg-slate-700 border border-slate-600 rounded p-1 text-center text-xs text-white focus:outline-none focus:border-red-500"/>
                   </div>
                 </div>
              </div>
            )}
      </div>
      
      {/* Footer Button */}
      <div className="p-4 border-t border-slate-100 bg-white mt-auto flex gap-2">
        <button 
            onClick={handleSubmit}
            className={`flex-1 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md
               ${isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
        >
            {isEditing ? <><Check size={18} /> Update Step</> : <><Plus size={18} /> Add Step</>}
        </button>
        {isEditing && (
            <button 
                onClick={onCancel}
                className="px-4 bg-slate-200 hover:bg-slate-300 text-slate-600 font-bold rounded-lg transition-colors"
            >
                <X size={18} />
            </button>
        )}
      </div>

    </div>
  );
};