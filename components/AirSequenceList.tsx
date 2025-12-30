import React, { useState } from 'react';
import { AirSequence } from '../types';
import { GripVertical, Trash2, FileText, CheckCircle2 } from 'lucide-react';

interface AirSequenceListProps {
  sequences: AirSequence[];
  selectedId: string | number;
  checkedIds: (string | number)[];
  onSelect: (id: string | number) => void;
  onCheck: (id: string | number, checked: boolean, shiftKey: boolean, index: number) => void;
  onSelectAll: (checked: boolean) => void;
  onDelete: (id: string | number) => void;
  onDragMove: (fromIndex: number, toIndex: number) => void;
}

const AirSequenceList: React.FC<AirSequenceListProps> = ({
  sequences, selectedId, checkedIds, onSelect, onCheck, onSelectAll, onDelete, onDragMove
}) => {
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  const formatCodeLine = (seq: AirSequence) => {
    const b1 = seq.byte1.toString(2).padStart(8, '0');
    const b2 = seq.byte2.toString(2).padStart(8, '0');
    const b3 = seq.byte3.toString(2).padStart(8, '0');
    const b4 = seq.byte4.toString(2).padStart(8, '0');
    return `{{B(${b1}), B(${b2})}, B(${b3}), B(${b4}), ${seq.times.join(', ')}}`;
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

  const StatusTag = ({ active, label, color }: { active: number, label: string, color: string }) => (
    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
      active 
      ? `${color} text-white border-transparent` 
      : "bg-slate-100 text-slate-400 border-slate-200"
    }`}>
      {label}
    </span>
  );

  return (
    <div className="flex-grow bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-full">
      {/* Table content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar relative bg-slate-50/30">
        
        {/* Select All Checkbox Row */}
        <div className="flex items-center gap-3 px-3 py-2 border-b border-slate-200 mb-2">
            <input 
                type="checkbox"
                checked={sequences.length > 0 && checkedIds.length === sequences.length}
                onChange={(e) => onSelectAll(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
            />
            <span className="text-xs font-bold text-slate-500 uppercase">Select All</span>
        </div>

        {sequences.map((seq, idx) => {
          const isSelected = selectedId === seq.id;
          const isChecked = checkedIds.includes(seq.id);
          const isDragging = draggedIdx === idx;

          return (
            <div 
              key={seq.id}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onClick={() => onSelect(seq.id)}
              className={`
                flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer group
                ${isDragging ? 'opacity-40 bg-slate-100' : 'bg-white hover:border-brand-300'}
                ${isSelected ? 'border-brand-500 ring-1 ring-brand-500 shadow-md z-10' : 'border-slate-200'}
                ${isChecked ? 'bg-brand-50' : ''}
              `}
            >
              {/* Checkbox & Drag Handle */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="cursor-grab active:cursor-grabbing text-slate-300 group-hover:text-slate-500">
                  <GripVertical size={16} />
                </div>
                <input 
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => {
                    e.stopPropagation();
                    onCheck(seq.id, e.target.checked, (e.nativeEvent as any).shiftKey, idx);
                  }}
                  className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                />
                <span className="text-[11px] font-mono font-bold text-slate-400 w-4">{idx + 1}</span>
              </div>

              {/* Status Tags & Time - Grouped together for better layout */}
              <div className="flex flex-wrap items-center gap-2 gap-y-1">
                  <div className="flex gap-1">
                    <StatusTag active={seq.byte1 & 0b00010000} label="어깨" color="bg-blue-500" />
                    <StatusTag active={seq.byte1 & 0b00000001} label="팔" color="bg-blue-500" />
                    <StatusTag active={seq.byte2 & 0b10000000} label="허리" color="bg-indigo-500" />
                    <StatusTag active={seq.byte2 & 0b00000100} label="다리" color="bg-indigo-500" />
                    <StatusTag active={seq.byte3 & 0b00100000} label="종아리" color="bg-orange-500" />
                    <StatusTag active={seq.byte3 & 0b00010000} label="발바닥" color="bg-orange-500" />
                  </div>
                  
                  {/* Time - Moved next to Tags */}
                  <div className="flex gap-1 font-mono text-[10px] text-slate-400 border-l border-slate-200 pl-2">
                      <span className="text-slate-500">{seq.times[0]}</span>/
                      <span className="text-brand-600 font-bold">{seq.times[2]}</span>/
                      <span className="text-slate-500">{seq.times[4]}</span>
                  </div>
              </div>

               {/* Code Preview - Expanded to fill space */}
               <div className="flex-1 font-mono text-[9px] text-slate-400 truncate text-right px-2 opacity-70 min-w-0" title={formatCodeLine(seq)}>
                  {formatCodeLine(seq)}
                </div>

                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(seq.id); }}
                  className="p-1.5 hover:bg-red-50 hover:text-red-500 rounded text-slate-300 transition-colors flex-shrink-0"
                >
                  <Trash2 size={14} />
                </button>
            </div>
          );
        })}

        {/* Empty State */}
        {sequences.length === 0 && (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
            <FileText size={48} className="mb-4 opacity-20" />
            <p className="text-sm font-bold uppercase tracking-widest text-slate-500">데이터가 없습니다.</p>
            <p className="text-xs mt-1">좌측 패널에서 '새 항목 추가'를 눌러주세요.</p>
          </div>
        )}
      </div>

       {/* Footer Status */}
       <div className="h-9 bg-slate-800 border-t border-slate-700 px-4 flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase tracking-widest flex-shrink-0">
            <div className="flex gap-4">
              <span>Steps: {sequences.length}</span>
              <span>Selected: {checkedIds.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={12} className="text-emerald-500" />
              AIR SYSTEM ACTIVE
            </div>
          </div>
    </div>
  );
};

export default AirSequenceList;