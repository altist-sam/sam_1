import React, { useState } from 'react';
import { StretchingSequence } from '../types';
import { Trash2, Play, CheckCircle, Activity, MonitorPlay, Copy, GripVertical } from 'lucide-react';

interface StretchingSequenceListProps {
  sequences: StretchingSequence[];
  selectedIds: Set<string>;
  editingId?: string | null;
  onDelete: (id: string) => void;
  onSelect: (id: string, shiftKey: boolean) => void;
  onEdit: (id: string) => void;
  onSelectAll: (checked: boolean) => void;
  onDragMove: (fromIndex: number, toIndex: number) => void;
}

const generateStepCode = (step: StretchingSequence) => {
    const { mech, air, angle, motor, timing } = step;
    
    // 1. Mechanism
    const mechStr = `{${mech.px}, ${mech.py}, ${mech.pz}, ${mech.speed}, ${mech.strength}, ${mech.techMain}, ${mech.techSub}}`;
    
    // 2. Air
    let b1 = 0; if (air.shoulder) b1 |= 16; if (air.arm) b1 |= 1;
    let b2 = 0; if (air.waist) b2 |= 128; if (air.leg) b2 |= 4;
    const airStr = `{B(${b1.toString(2).padStart(8, '0')}), B(${b2.toString(2).padStart(8, '0')})}`;

    // 3. Angle
    const pBackStr = angle.pkeep ? 'PKEEP' : `PBACK${String(angle.pback).padStart(2, '0')}`;
    const pFeetStr = angle.pkeep ? 'PKEEP' : `PFEET${String(angle.pfeet).padStart(2, '0')}`;
    const angleStr = `{BIN(00000000), ${pBackStr}, ${pFeetStr}, PKEEP}`;

    // 4. Motor
    let b3 = 0; if (motor.calf) b3 |= 32; if (motor.foot) b3 |= 16;
    const motorStr = `B(${b3.toString(2).padStart(8, '0')})`;

    // 5. Reserved Byte
    const reservedStr = `B(00000000)`;

    // 6. Timing & Logic
    let timingStr = '';
    
    if (timing.mode === 'INTERLOCK') {
      timingStr = `RIGNORE, TIGNORE, TIGNORE, TIGNORE, TIGNORE, TIGNORE`;
    } else if (timing.mode === 'TIME_PRIORITY') {
      timingStr = `RIGNORE, ${timing.timeSoft}, ${timing.timeSoft}, ${timing.timeMed}, ${timing.timeMed}, ${timing.timeHard}`;
    } else {
      timingStr = `${timing.repeatCount}, ${timing.timeSoft}, ${timing.timeSoft}, ${timing.timeMed}, ${timing.timeMed}, ${timing.timeHard}`;
    }

    return `{${mechStr}, ${airStr}, ${angleStr}, ${motorStr}, ${reservedStr}, ${timingStr}},`;
};

const StretchingSequenceList: React.FC<StretchingSequenceListProps> = ({ 
    sequences, selectedIds, editingId, onDelete, onSelect, onEdit, onSelectAll, onDragMove 
}) => {
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  const copyToClipboard = () => {
    const fullCode = sequences.map(generateStepCode).join('\n');
    navigator.clipboard.writeText(fullCode);
    alert('전체 코드가 클립보드에 복사되었습니다.');
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === index) return;
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIdx !== null && draggedIdx !== dropIndex) {
      onDragMove(draggedIdx, dropIndex);
    }
    setDraggedIdx(null);
  };

  return (
    <div className="flex-grow bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-full">
      
      {/* Visual Timeline */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-50/30">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-4">
             <div className="flex items-center gap-3">
                 <input 
                    type="checkbox"
                    checked={sequences.length > 0 && selectedIds.size === sequences.length}
                    onChange={(e) => onSelectAll(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                 />
                 <h3 className="text-sm font-bold text-slate-800">Sequence Timeline</h3>
             </div>
             <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{sequences.length} Steps</span>
        </div>
        
        <div className="space-y-3">
            {sequences.length === 0 && (
            <div className="flex flex-col items-center justify-center text-slate-400 py-12 border-2 border-dashed border-slate-200 rounded-lg bg-slate-50">
                <Play className="mx-auto mb-2 opacity-50" size={32} />
                <p className="text-sm font-bold">시퀀스가 비어있습니다.</p>
                <p className="text-xs">왼쪽 패널에서 동작을 설정하고 추가하세요.</p>
            </div>
            )}
            
            {sequences.map((step, idx) => {
              const isSelected = selectedIds.has(step.id);
              const isEditing = editingId === step.id;
              const isDragging = draggedIdx === idx;
              
              return (
                <div 
                    key={step.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDrop={(e) => handleDrop(e, idx)}
                    onClick={() => onEdit(step.id)}
                    className={`group relative flex items-center gap-2 p-2 rounded-lg border transition-all cursor-pointer select-none
                        ${isDragging ? 'opacity-40 bg-slate-100' : 'bg-white hover:border-indigo-300'}
                        ${isSelected ? 'bg-brand-50' : ''}
                        ${isEditing ? '!border-amber-400 !bg-amber-50 ring-2 ring-amber-200' : 'border-slate-200'}
                    `}
                >
                    {/* 1. Drag & Check & Index */}
                    <div className="flex items-center gap-1.5 flex-shrink-0 w-16" onClick={(e) => e.stopPropagation()}>
                        <GripVertical size={14} className="text-slate-300 cursor-grab active:cursor-grabbing" />
                        <input 
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => onSelect(step.id, (e.nativeEvent as any).shiftKey)}
                            className="w-3.5 h-3.5 rounded border-gray-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                        />
                        <div className="bg-slate-100 text-slate-600 font-bold w-5 h-5 flex items-center justify-center rounded-full text-[9px] shadow-inner border border-slate-200 ml-1">
                            {idx + 1}
                        </div>
                    </div>
                    
                    {/* Main Content Grid */}
                    <div className="flex-1 grid grid-cols-12 gap-2 text-xs items-center">
                    
                        {/* 2. Mechanism Info (Col: 4) - Widened slightly */}
                        <div className="col-span-4 border-r border-slate-100 pr-2 space-y-1.5">
                            {/* PY, PZ, PX Order with explicit Labels */}
                            <div className="grid grid-cols-3 gap-1 text-[8px] font-mono text-slate-500 text-center">
                                <div className="flex flex-col bg-slate-50 rounded border border-slate-100 pb-0.5">
                                    <span className="text-[7px] text-slate-400 font-bold bg-slate-100">위치</span>
                                    <span className="font-bold text-slate-700">{step.mech.py}</span>
                                </div>
                                <div className="flex flex-col bg-slate-50 rounded border border-slate-100 pb-0.5">
                                    <span className="text-[7px] text-slate-400 font-bold bg-slate-100">3D</span>
                                    <span className="font-bold text-slate-700">{step.mech.pz}</span>
                                </div>
                                <div className="flex flex-col bg-slate-50 rounded border border-slate-100 pb-0.5">
                                    <span className="text-[7px] text-slate-400 font-bold bg-slate-100">넓이</span>
                                    <span className="font-bold text-slate-700">{step.mech.px}</span>
                                </div>
                            </div>
                            
                            {/* Techs with Speed/Strength */}
                            <div className="space-y-1">
                                <div className="flex justify-between items-center bg-blue-50/50 px-1 py-0.5 rounded border border-blue-100">
                                    <span className="text-[10px] font-bold text-blue-700 truncate max-w-[60px]" title="Main Tech">{step.mech.techMain}</span>
                                    <span className="text-[9px] font-mono font-bold text-blue-600">Spd:{step.mech.speed}</span>
                                </div>
                                
                                {step.mech.techSub && step.mech.techSub !== 'TCS_NONE' ? (
                                    <div className="flex justify-between items-center bg-orange-50/50 px-1 py-0.5 rounded border border-orange-100">
                                        <span className="text-[10px] font-bold text-orange-700 truncate max-w-[60px]" title="Sub Tech">{step.mech.techSub}</span>
                                        <span className="text-[9px] font-mono font-black text-orange-700">Str:{step.mech.strength}</span>
                                    </div>
                                ) : (
                                    <div className="h-4 bg-slate-50 rounded border border-dashed border-slate-200"></div> 
                                )}
                            </div>
                        </div>
                        
                        {/* 3. Angle Info (Col: 3) */}
                        <div className="col-span-3 border-r border-slate-100 px-2">
                            {step.angle.pkeep ? (
                                <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-50 rounded border border-slate-200/50 py-2">
                                    <CheckCircle size={14} className="mb-1" />
                                    <span className="text-[9px] font-bold">ANGLE KEEP</span>
                                </div>
                            ) : (
                                <div className="space-y-2 py-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-bold text-slate-500 w-6">Back</span>
                                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-500 rounded-full transition-all" style={{width: `${(step.angle.pback/15)*100}%`}}></div>
                                        </div>
                                        <span className="text-[10px] font-mono font-bold text-slate-700 w-4 text-right">{step.angle.pback}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-bold text-slate-500 w-6">Leg</span>
                                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-500 rounded-full transition-all" style={{width: `${(step.angle.pfeet/15)*100}%`}}></div>
                                        </div>
                                        <span className="text-[10px] font-mono font-bold text-slate-700 w-4 text-right">{step.angle.pfeet}</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 4. Air & Motor Info (Col: 2) */}
                        <div className="col-span-2 border-r border-slate-100 px-1 flex flex-col justify-center gap-1">
                            {/* Air Tags - 2x2 Grid or single row? Grid fits better */}
                            <div className="grid grid-cols-2 gap-1">
                                <span className={`text-[9px] text-center rounded py-0.5 font-bold border ${step.air.shoulder ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>어깨</span>
                                <span className={`text-[9px] text-center rounded py-0.5 font-bold border ${step.air.arm ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>팔</span>
                                <span className={`text-[9px] text-center rounded py-0.5 font-bold border ${step.air.waist ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>허리</span>
                                <span className={`text-[9px] text-center rounded py-0.5 font-bold border ${step.air.leg ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>다리</span>
                            </div>
                            
                            {/* Motor Info */}
                            {(step.motor.calf || step.motor.foot) && (
                                <div className="flex gap-1 justify-center mt-0.5">
                                    {step.motor.calf && <span className="text-[8px] bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded font-bold border border-orange-200 flex items-center gap-1"><Activity size={8}/>종아리</span>}
                                    {step.motor.foot && <span className="text-[8px] bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded font-bold border border-orange-200 flex items-center gap-1"><Activity size={8}/>발바닥</span>}
                                </div>
                            )}
                        </div>

                        {/* 5. Timing Info (Col: 3) */}
                        <div className="col-span-3 pl-1 text-right">
                            {step.timing.mode === 'INTERLOCK' ? (
                                <div className="flex flex-col items-end">
                                    <span className="inline-block text-[9px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 mb-1">
                                        WAIT INTERLOCK
                                    </span>
                                    <span className="text-[9px] text-slate-400">Angle Check</span>
                                </div>
                            ) : step.timing.mode === 'TIME_PRIORITY' ? (
                                <div className="flex flex-col items-end">
                                    <span className="text-[9px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded mb-0.5 border border-purple-100">TIME PRIORITY</span>
                                    <div className="flex gap-2 text-[10px] font-mono font-bold text-slate-600">
                                        <span>{step.timing.timeSoft}</span>
                                        <span>{step.timing.timeMed}</span>
                                        <span className="text-purple-600">{step.timing.timeHard}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-end">
                                    <span className="text-[9px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded mb-0.5 border border-slate-200">
                                        Count x{step.timing.repeatCount}
                                    </span>
                                    <div className="flex gap-2 text-[10px] font-mono text-slate-400">
                                        <span>{step.timing.timeSoft}</span>
                                        <span className="text-slate-600 font-bold">{step.timing.timeMed}</span>
                                        <span>{step.timing.timeHard}</span>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                    
                    {/* Delete Button */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(step.id); }}
                        className="absolute -right-2 -top-2 bg-white text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full shadow border border-slate-200 opacity-0 group-hover:opacity-100 transition-all z-10"
                        title="삭제"
                    >
                        <Trash2 size={12} />
                    </button>
                </div>
              );
            })}
        </div>
      </div>

       {/* Code Preview Footer */}
       <div className="bg-slate-900 flex-shrink-0 min-h-[160px] flex flex-col border-t border-slate-800">
           <div className="px-3 py-2 flex justify-between items-center border-b border-slate-800 bg-slate-950/50">
              <span className="text-[10px] font-mono text-indigo-400 flex items-center gap-2 font-bold uppercase tracking-wider">
                <MonitorPlay size={12}/> C-Style Output
              </span>
              <button 
                 onClick={copyToClipboard}
                 className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded transition-colors"
              >
                  <Copy size={10} /> Copy All
              </button>
           </div>
           <textarea 
              className="flex-1 w-full bg-slate-900 text-slate-300 font-mono text-[10px] p-3 focus:outline-none resize-none leading-relaxed custom-scrollbar"
              readOnly
              value={sequences.map(generateStepCode).join('\n')}
              placeholder="// Generated code will appear here..."
            />
       </div>

    </div>
  );
};

export default StretchingSequenceList;