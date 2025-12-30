import React, { useRef, useEffect, useState } from 'react';
import { MassageSequence } from '../types';
import { GripVertical } from 'lucide-react';

interface SequenceTableProps {
  data: MassageSequence[];
  selectedIds: Set<string>;
  editingId: string | null;
  onToggleSelect: (id: string, shiftKey: boolean, index: number) => void;
  onSelectAll: (checked: boolean) => void;
  onEdit: (id: string) => void;
  onDragMove: (fromIndex: number, toIndex: number) => void;
}

const SequenceTable: React.FC<SequenceTableProps> = ({ 
  data, selectedIds, editingId, onToggleSelect, onSelectAll, onEdit, onDragMove 
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Auto-scroll to bottom if new item added (detected by length change when not editing)
  useEffect(() => {
     if (!editingId && data.length > 0) {
         // Optionally scroll to bottom
         // if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
     }
  }, [data.length, editingId]);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    // Optional: make drag image transparent or custom if needed
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault(); // Necessary to allow dropping
    if (draggedIndex === null || draggedIndex === index) return;
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
        onDragMove(draggedIndex, dropIndex);
    }
    setDraggedIndex(null);
  };

  return (
    <div className="table-container bg-white relative flex-grow overflow-auto custom-scrollbar" ref={scrollRef}>
      <table className="w-full text-left border-collapse">
        <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
          <tr>
            <th className="w-12 text-center border-r border-slate-200 py-3">
              <input 
                type="checkbox" 
                className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                checked={data.length > 0 && selectedIds.size === data.length}
                onChange={(e) => onSelectAll(e.target.checked)}
              />
            </th>
            <th className="w-14 text-center text-xs font-bold text-slate-600 uppercase tracking-wider py-3">No</th>
            <th className="w-24 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Pos/Width</th>
            <th className="w-20 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Act/Pwr</th>
            <th className="w-48 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Technique</th>
            <th className="w-24 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Ctrl</th>
            <th className="px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Code Preview</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.length === 0 ? (
             <tr>
                <td colSpan={7} className="text-center py-12 text-slate-400">
                    데이터가 없습니다. [리스트 추가]를 눌러보세요.
                </td>
             </tr>
          ) : (
            data.map((item, index) => {
              const isSelected = selectedIds.has(item.id);
              const isEditing = editingId === item.id;
              const isDragging = draggedIndex === index;
              
              return (
                <tr 
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onClick={() => onEdit(item.id)}
                  className={`
                    cursor-pointer transition-colors duration-150
                    ${isDragging ? 'opacity-40 bg-slate-100' : 'hover:bg-slate-50'}
                    ${isSelected ? 'bg-brand-50 hover:bg-brand-100' : ''}
                    ${isEditing ? '!bg-amber-50 !border-l-4 !border-l-amber-500' : ''}
                  `}
                >
                  <td className="text-center bg-slate-50/50 border-r border-slate-200 py-2" onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                      checked={isSelected}
                      onChange={(e) => {
                          onToggleSelect(item.id, (e.nativeEvent as any).shiftKey, index);
                      }}
                    />
                  </td>
                  <td className="text-center font-mono text-slate-500 text-xs">
                     <div className="flex items-center justify-center gap-1 group">
                        <GripVertical className="w-3 h-3 text-slate-300 group-hover:text-slate-500 cursor-grab active:cursor-grabbing" />
                        <span>{index + 1}</span>
                     </div>
                  </td>
                  <td className="px-2 py-2">
                    <div className="font-bold text-slate-700 text-xs">{item.py}</div>
                    <div className="text-[10px] text-slate-400">{item.px} / {item.pz}</div>
                  </td>
                  <td className="px-2 py-2">
                    <div className="flex gap-1">
                        <span className="bg-blue-50 text-blue-600 px-1 rounded text-[10px] font-bold">S{item.speed}</span>
                        <span className="bg-red-50 text-red-600 px-1 rounded text-[10px] font-bold">P{item.intensity}</span>
                    </div>
                  </td>
                  <td className="px-2 py-2">
                    <div className="font-bold text-xs text-slate-700 truncate w-40" title={item.roll}>{item.roll}</div>
                    <div className="text-[10px] text-slate-400 truncate w-40" title={item.tap}>{item.tap}</div>
                  </td>
                  <td className="px-2 py-2">
                    <div className="text-[10px] font-mono text-slate-500">
                        <span title="Repeat">R:{item.repeat}</span><br/>
                        <span title="Time">T:{item.duration}</span>
                    </div>
                  </td>
                  <td className="px-2 py-2 font-mono text-[10px] text-slate-500 truncate max-w-xs opacity-70">
                    {item.code}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SequenceTable;