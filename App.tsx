import React, { useState, useEffect, useCallback } from 'react';
import { MassageSequence, AirSequence, StretchingSequence, generateId } from './types';
import EditorPanel from './components/EditorPanel';
import SequenceTable from './components/SequenceTable';
import AirEditorPanel from './components/AirEditorPanel';
import AirSequenceList from './components/AirSequenceList';
import { StretchingEditorPanel } from './components/StretchingEditorPanel';
import StretchingSequenceList from './components/StretchingSequenceList';
import { exportToCSV, exportToCCode, parseCSV, exportAirToCSV, exportAirToCCode, parseAirCSV, exportStretchingToCSV, exportStretchingToCCode, parseStretchingCSV } from './services/csvService';
import { FolderOpen, Save, Trash2, FileCode, ArrowUp, ArrowDown, Copy, ClipboardPaste, RotateCcw, Wind, Activity, Move } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState<'massage' | 'air' | 'stretching'>('massage');
  
  // --- Massage State ---
  const [sequences, setSequences] = useState<MassageSequence[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // --- Air State ---
  const [airSequences, setAirSequences] = useState<AirSequence[]>([{
    id: generateId(),
    byte1: 0b00010001, byte2: 0b00000100, byte3: 0b00110000, byte4: 0,
    times: [30, 40, 60, 80, 100]
  }]);
  const [selectedAirId, setSelectedAirId] = useState<string | number>(airSequences[0]?.id);
  const [checkedAirIds, setCheckedAirIds] = useState<(string | number)[]>([]);

  // --- Stretching State ---
  const [stretchingSequences, setStretchingSequences] = useState<StretchingSequence[]>([]);
  const [selectedStretchingIds, setSelectedStretchingIds] = useState<Set<string>>(new Set());
  const [editingStretchingId, setEditingStretchingId] = useState<string | null>(null);

  // --- Common State ---
  const [projectName, setProjectName] = useState("My_Massage_01");
  const [lastSaved, setLastSaved] = useState("-");
  const [clipboard, setClipboard] = useState<any[]>([]);
  const [clipboardType, setClipboardType] = useState<'massage' | 'stretching' | null>(null);

  // --- Initialization ---
  useEffect(() => {
    const savedName = localStorage.getItem('massageProjectName');
    if (savedName) setProjectName(savedName);

    // Load Massage Data
    const savedData = localStorage.getItem('massageProjectData');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (Array.isArray(parsed)) {
          const migrated = parsed.map((item: any) => ({ ...item, id: item.id || generateId() }));
          setSequences(migrated);
        }
      } catch (e) { console.error(e); }
    }

    // Load Air Data
    const savedAirData = localStorage.getItem('airProjectData');
    if (savedAirData) {
        try {
            const parsed = JSON.parse(savedAirData);
            if (Array.isArray(parsed) && parsed.length > 0) {
                setAirSequences(parsed);
                setSelectedAirId(parsed[0].id);
            }
        } catch (e) { console.error(e); }
    }

    // Load Stretching Data
    const savedStretchingData = localStorage.getItem('stretchingProjectData');
    if (savedStretchingData) {
        try {
            const parsed = JSON.parse(savedStretchingData);
            if (Array.isArray(parsed)) {
                setStretchingSequences(parsed);
            }
        } catch (e) { console.error(e); }
    }

    setLastSaved("Restored");
  }, []);

  const saveToStorage = useCallback(() => {
    localStorage.setItem('massageProjectName', projectName);
    localStorage.setItem('massageProjectData', JSON.stringify(sequences));
    localStorage.setItem('airProjectData', JSON.stringify(airSequences));
    localStorage.setItem('stretchingProjectData', JSON.stringify(stretchingSequences));
    setLastSaved(new Date().toLocaleTimeString());
  }, [projectName, sequences, airSequences, stretchingSequences]);

  useEffect(() => {
      // Auto-save on changes (debouncing could be added here)
      // For now, we manually save when specific actions happen or via button
  }, [sequences, airSequences, stretchingSequences]);


  // ==================== MASSAGE HANDLERS ====================

  const handleMassageAddOrUpdate = (item: MassageSequence) => {
    let newData: MassageSequence[];
    if (editingId) {
      newData = sequences.map(s => s.id === editingId ? item : s);
      setEditingId(null);
    } else {
      newData = [...sequences, item];
    }
    setSequences(newData);
    localStorage.setItem('massageProjectData', JSON.stringify(newData));
    setLastSaved(new Date().toLocaleTimeString());
  };

  const handleMassageDelete = () => {
    if (selectedIds.size > 0) {
      if (window.confirm(`선택한 ${selectedIds.size}개 항목을 삭제하시겠습니까?`)) {
        const newData = sequences.filter(s => !selectedIds.has(s.id));
        if (editingId && selectedIds.has(editingId)) setEditingId(null);
        setSelectedIds(new Set());
        setSequences(newData);
        localStorage.setItem('massageProjectData', JSON.stringify(newData));
      }
      return;
    }
    if (editingId) {
      if (window.confirm(`현재 수정 중인 항목을 삭제하시겠습니까?`)) {
        const newData = sequences.filter(s => s.id !== editingId);
        setEditingId(null);
        setSequences(newData);
        localStorage.setItem('massageProjectData', JSON.stringify(newData));
      }
      return;
    }
    alert("삭제할 항목을 먼저 선택해주세요.");
  };

  const handleMassageMove = (direction: -1 | 1) => {
    if (selectedIds.size === 0) return;
    const indices = sequences
      .map((s, i) => selectedIds.has(s.id) ? i : -1)
      .filter(i => i !== -1)
      .sort((a, b) => direction === -1 ? a - b : b - a);
    const newSequences = [...sequences];
    let moved = false;
    for (const idx of indices) {
      if (direction === -1) { // Up
        if (idx > 0 && !selectedIds.has(newSequences[idx - 1].id)) {
          [newSequences[idx], newSequences[idx - 1]] = [newSequences[idx - 1], newSequences[idx]];
          moved = true;
        }
      } else { // Down
        if (idx < newSequences.length - 1 && !selectedIds.has(newSequences[idx + 1].id)) {
          [newSequences[idx], newSequences[idx + 1]] = [newSequences[idx + 1], newSequences[idx]];
          moved = true;
        }
      }
    }
    if (moved) {
        setSequences(newSequences);
        localStorage.setItem('massageProjectData', JSON.stringify(newSequences));
    }
  };

  const handleMassageCopy = () => {
    if (selectedIds.size === 0) return alert("복사할 항목을 선택해주세요.");
    const items = sequences.filter(s => selectedIds.has(s.id)).map(({ id, ...rest }) => rest);
    setClipboard(items);
    setClipboardType('massage');
  };

  const handleMassagePaste = () => {
    if (clipboard.length === 0 || clipboardType !== 'massage') return alert("복사된 마사지 항목이 없습니다.");
    const newItems = clipboard.map(item => ({ ...item, id: generateId() }));
    let newData = [...sequences];
    if (editingId) {
      const idx = sequences.findIndex(s => s.id === editingId);
      if (idx !== -1) newData.splice(idx + 1, 0, ...newItems);
      else newData.push(...newItems);
    } else {
       newData.push(...newItems);
    }
    setSequences(newData);
    localStorage.setItem('massageProjectData', JSON.stringify(newData));
  };

  // ==================== AIR HANDLERS ====================

  const handleAirUpdate = (id: string | number, updated: AirSequence) => {
      const newSeqs = airSequences.map(s => s.id === id ? updated : s);
      setAirSequences(newSeqs);
      localStorage.setItem('airProjectData', JSON.stringify(newSeqs));
  };

  const handleAirAdd = () => {
      const currentSeq = airSequences.find(s => s.id === selectedAirId) || airSequences[airSequences.length - 1] || {
          byte1: 0, byte2: 0, byte3: 0, byte4: 0, times: [30,40,60,80,100]
      };
      
      const newSeq: AirSequence = {
          ...currentSeq,
          id: generateId(),
          // byte4 copy logic preserved
      };
      
      const idx = airSequences.findIndex(s => s.id === selectedAirId);
      const newSeqs = [...airSequences];
      if (idx !== -1) newSeqs.splice(idx + 1, 0, newSeq);
      else newSeqs.push(newSeq);
      
      setAirSequences(newSeqs);
      setSelectedAirId(newSeq.id);
      localStorage.setItem('airProjectData', JSON.stringify(newSeqs));
  };

  const handleAirDelete = (targetId?: string | number) => {
      if (checkedAirIds.length > 0) {
          // Batch delete
          if (window.confirm(`선택한 ${checkedAirIds.length}개 공기압 동작을 삭제하시겠습니까?`)) {
              const newSeqs = airSequences.filter(s => !checkedAirIds.includes(s.id));
              setAirSequences(newSeqs);
              setCheckedAirIds([]);
              if (newSeqs.length > 0) setSelectedAirId(newSeqs[0].id);
              localStorage.setItem('airProjectData', JSON.stringify(newSeqs));
          }
      } else if (targetId || selectedAirId) {
          // Single delete
          const idToDelete = targetId || selectedAirId;
          if (window.confirm("해당 공기압 동작을 삭제하시겠습니까?")) {
              const newSeqs = airSequences.filter(s => s.id !== idToDelete);
              setAirSequences(newSeqs);
              if (newSeqs.length > 0) setSelectedAirId(newSeqs[0].id);
              else setSelectedAirId(''); // Empty
              localStorage.setItem('airProjectData', JSON.stringify(newSeqs));
          }
      }
  };

  const handleAirCheck = (id: string | number, checked: boolean, shiftKey: boolean, index: number) => {
      // Simple check for now, shift select logic omitted for brevity in this specific handler but can be added
      if (checked) {
          setCheckedAirIds(prev => [...prev, id]);
      } else {
          setCheckedAirIds(prev => prev.filter(cid => cid !== id));
      }
  };

  const handleAirDragMove = (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) return;
      const newSeqs = [...airSequences];
      const [moved] = newSeqs.splice(fromIndex, 1);
      newSeqs.splice(toIndex, 0, moved);
      setAirSequences(newSeqs);
      localStorage.setItem('airProjectData', JSON.stringify(newSeqs));
  };

  // ==================== STRETCHING HANDLERS ====================
  const handleStretchingAdd = (newStep: Omit<StretchingSequence, 'id'>) => {
      const stepWithId: StretchingSequence = {
          ...newStep,
          id: generateId()
      };
      const newSeqs = [...stretchingSequences, stepWithId];
      setStretchingSequences(newSeqs);
      localStorage.setItem('stretchingProjectData', JSON.stringify(newSeqs));
      setLastSaved(new Date().toLocaleTimeString());
  };

  const handleStretchingUpdate = (id: string, updatedStep: Omit<StretchingSequence, 'id'>) => {
      const newSeqs = stretchingSequences.map(item => item.id === id ? { ...updatedStep, id } : item);
      setStretchingSequences(newSeqs);
      setEditingStretchingId(null);
      localStorage.setItem('stretchingProjectData', JSON.stringify(newSeqs));
      setLastSaved(new Date().toLocaleTimeString());
  };

  const handleStretchingDelete = (id?: string) => {
      if (selectedStretchingIds.size > 0) {
          if (window.confirm(`선택한 ${selectedStretchingIds.size}개 스트레칭 동작을 삭제하시겠습니까?`)) {
             const newSeqs = stretchingSequences.filter(s => !selectedStretchingIds.has(s.id));
             setStretchingSequences(newSeqs);
             if (editingStretchingId && selectedStretchingIds.has(editingStretchingId)) setEditingStretchingId(null);
             setSelectedStretchingIds(new Set());
             localStorage.setItem('stretchingProjectData', JSON.stringify(newSeqs));
          }
      } else if (id || editingStretchingId) {
          const targetId = id || editingStretchingId;
          if (targetId && window.confirm("이 동작을 삭제하시겠습니까?")) {
              const newSeqs = stretchingSequences.filter(s => s.id !== targetId);
              setStretchingSequences(newSeqs);
              if (editingStretchingId === targetId) setEditingStretchingId(null);
              localStorage.setItem('stretchingProjectData', JSON.stringify(newSeqs));
          }
      } else {
          alert("삭제할 항목을 선택해주세요.");
      }
  };

  const handleStretchingSelect = (id: string, shiftKey: boolean) => {
     const newSet = new Set(selectedStretchingIds);
     if (newSet.has(id)) newSet.delete(id); else newSet.add(id);
     setSelectedStretchingIds(newSet);
  };

  const handleStretchingEdit = (id: string) => {
      setEditingStretchingId(id);
  };

  const handleStretchingDragMove = (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) return;
      const newSeqs = [...stretchingSequences];
      const [moved] = newSeqs.splice(fromIndex, 1);
      newSeqs.splice(toIndex, 0, moved);
      setStretchingSequences(newSeqs);
      localStorage.setItem('stretchingProjectData', JSON.stringify(newSeqs));
  };

  const handleStretchingCopy = () => {
    if (selectedStretchingIds.size === 0) return alert("복사할 항목을 선택해주세요.");
    const items = stretchingSequences.filter(s => selectedStretchingIds.has(s.id)).map(({ id, ...rest }) => rest);
    setClipboard(items);
    setClipboardType('stretching');
  };

  const handleStretchingPaste = () => {
     if (clipboard.length === 0 || clipboardType !== 'stretching') return alert("복사된 스트레칭 항목이 없습니다.");
     const newItems = clipboard.map(item => ({ ...item, id: generateId() }));
     let newSeqs = [...stretchingSequences];
     
     // Insert after edited item or at end
     if (editingStretchingId) {
        const idx = stretchingSequences.findIndex(s => s.id === editingStretchingId);
        if (idx !== -1) newSeqs.splice(idx + 1, 0, ...newItems);
        else newSeqs.push(...newItems);
     } else {
        newSeqs.push(...newItems);
     }
     
     setStretchingSequences(newSeqs);
     localStorage.setItem('stretchingProjectData', JSON.stringify(newSeqs));
  };
  
  const handleStretchingMoveButton = (direction: -1 | 1) => {
      if (selectedStretchingIds.size === 0) return;
      const indices = stretchingSequences
        .map((s, i) => selectedStretchingIds.has(s.id) ? i : -1)
        .filter(i => i !== -1)
        .sort((a, b) => direction === -1 ? a - b : b - a);
        
      const newSeqs = [...stretchingSequences];
      let moved = false;
      for (const idx of indices) {
        if (direction === -1) { // Up
          if (idx > 0 && !selectedStretchingIds.has(newSeqs[idx - 1].id)) {
            [newSeqs[idx], newSeqs[idx - 1]] = [newSeqs[idx - 1], newSeqs[idx]];
            moved = true;
          }
        } else { // Down
          if (idx < newSeqs.length - 1 && !selectedStretchingIds.has(newSeqs[idx + 1].id)) {
            [newSeqs[idx], newSeqs[idx + 1]] = [newSeqs[idx + 1], newSeqs[idx]];
            moved = true;
          }
        }
      }
      if (moved) {
          setStretchingSequences(newSeqs);
          localStorage.setItem('stretchingProjectData', JSON.stringify(newSeqs));
      }
  };


  // ==================== GLOBAL ACTIONS ====================

  const handleResetAll = () => {
    if (activeTab === 'massage') {
        if (sequences.length === 0) return alert("삭제할 데이터가 없습니다.");
        if (window.confirm("정말로 모든 마사지 데이터를 삭제하고 초기화하시겠습니까?")) {
          setSequences([]);
          setSelectedIds(new Set());
          setEditingId(null);
          localStorage.removeItem('massageProjectData');
          setLastSaved("Initialized");
        }
    } else if (activeTab === 'air') {
        if (airSequences.length === 0) return alert("삭제할 데이터가 없습니다.");
        if (window.confirm("정말로 모든 공기압 데이터를 삭제하고 초기화하시겠습니까?")) {
            const reset = [{ id: generateId(), byte1: 0, byte2: 0, byte3: 0, byte4: 0, times: [0,0,0,0,0] }];
            setAirSequences(reset);
            setSelectedAirId(reset[0].id);
            setCheckedAirIds([]);
            localStorage.setItem('airProjectData', JSON.stringify(reset));
            setLastSaved("Initialized");
        }
    } else {
        if (stretchingSequences.length === 0) return alert("삭제할 데이터가 없습니다.");
        if (window.confirm("정말로 모든 스트레칭 데이터를 삭제하고 초기화하시겠습니까?")) {
            setStretchingSequences([]);
            setSelectedStretchingIds(new Set());
            setEditingStretchingId(null);
            localStorage.removeItem('stretchingProjectData');
            setLastSaved("Initialized");
        }
    }
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        
        if (activeTab === 'massage') {
            const importedData = parseCSV(text);
            if (importedData.length > 0) {
               if (sequences.length > 0 && !window.confirm("현재 리스트를 지우고 불러오시겠습니까?")) {
                   e.target.value = ''; return;
               }
               setSequences(importedData);
               setEditingId(null);
               setSelectedIds(new Set());
               localStorage.setItem('massageProjectData', JSON.stringify(importedData));
               alert(`마사지 동작 ${importedData.length}개 로드 완료.`);
            }
        } else if (activeTab === 'air') {
            const importedAir = parseAirCSV(text);
             if (importedAir.length > 0) {
               if (airSequences.length > 0 && !window.confirm("현재 공기압 리스트를 지우고 불러오시겠습니까?")) {
                   e.target.value = ''; return;
               }
               setAirSequences(importedAir);
               setSelectedAirId(importedAir[0].id);
               setCheckedAirIds([]);
               localStorage.setItem('airProjectData', JSON.stringify(importedAir));
               alert(`공기압 동작 ${importedAir.length}개 로드 완료.`);
            }
        } else {
            const importedStretch = parseStretchingCSV(text);
            if (importedStretch.length > 0) {
                if (stretchingSequences.length > 0 && !window.confirm("현재 스트레칭 리스트를 지우고 불러오시겠습니까?")) {
                   e.target.value = ''; return;
               }
               setStretchingSequences(importedStretch);
               setSelectedStretchingIds(new Set());
               setEditingStretchingId(null);
               localStorage.setItem('stretchingProjectData', JSON.stringify(importedStretch));
               alert(`스트레칭 동작 ${importedStretch.length}개 로드 완료.`);
            }
        }
      } catch (err) {
        console.error(err);
        alert("파일 처리 중 오류가 발생했습니다.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const handleSaveCSV = () => {
      if (activeTab === 'massage') exportToCSV(sequences, projectName);
      else if (activeTab === 'air') exportAirToCSV(airSequences, projectName);
      else exportStretchingToCSV(stretchingSequences, projectName);
  };

  const handleExportCode = () => {
      if (activeTab === 'massage') exportToCCode(sequences, projectName);
      else if (activeTab === 'air') exportAirToCCode(airSequences, projectName);
      else exportStretchingToCCode(stretchingSequences, projectName);
  };


  // ==================== RENDER ====================

  const activeAirSeq = airSequences.find(s => s.id === selectedAirId);

  return (
    <div className="bg-slate-100 h-screen flex flex-col overflow-hidden text-slate-800">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center shadow-sm z-30 h-16 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 bg-slate-900 rounded-lg flex items-center justify-center overflow-hidden border border-slate-300 shadow-inner">
             {/* Replace text=ALTIST with real logo if needed */}
             <img src="https://placehold.co/100x100/000000/white?text=ALTIST" alt="ALTIST Logo" className="object-cover h-full w-full"/>
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold text-slate-800 tracking-tight mb-0.5">ALTIST 3D 마사지 프로그램 제작 Ver1.0</h1>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Project:</span>
              <input 
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="text-sm font-bold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-brand-500 focus:outline-none bg-transparent w-40 transition-colors bg-white/50"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <label className="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded text-sm transition border border-slate-300 shadow-sm font-medium flex items-center gap-2 cursor-pointer">
            <FolderOpen className="w-4 h-4 text-amber-500" /> 불러오기
            <input type="file" accept=".csv" className="hidden" onChange={handleImportCSV} />
          </label>

          <button 
            onClick={handleSaveCSV}
            className="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded text-sm transition border border-slate-300 shadow-sm font-medium flex items-center gap-2"
          >
            <Save className="w-4 h-4 text-brand-500" /> 저장 (.csv)
          </button>

          <div className="h-8 w-px bg-slate-200 mx-1"></div>

          <button 
            onClick={handleResetAll}
            className="bg-white border border-red-200 hover:bg-red-50 text-red-500 px-3 py-1.5 rounded text-sm font-bold transition shadow-sm flex items-center gap-1"
          >
            <RotateCcw className="w-4 h-4" /> 초기화
          </button>

          <button 
            onClick={handleExportCode}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded text-sm font-bold transition shadow-sm flex items-center gap-2"
          >
            <FileCode className="w-4 h-4" /> C코드 변환
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex p-4 gap-4 overflow-hidden">
        
        {/* Left Panel */}
        {activeTab === 'massage' && (
          <EditorPanel 
            onSubmit={handleMassageAddOrUpdate}
            onCancel={() => setEditingId(null)}
            isEditing={!!editingId}
            initialData={sequences.find(s => s.id === editingId)}
          />
        )}
        {activeTab === 'air' && (
          <AirEditorPanel 
             selectedSeq={activeAirSeq}
             onUpdate={handleAirUpdate}
             onAdd={handleAirAdd}
          />
        )}
        {activeTab === 'stretching' && (
          <StretchingEditorPanel 
             onAdd={handleStretchingAdd}
             onUpdate={handleStretchingUpdate}
             onCancel={() => setEditingStretchingId(null)}
             isEditing={!!editingStretchingId}
             initialData={stretchingSequences.find(s => s.id === editingStretchingId)}
          />
        )}

        {/* Right Panel */}
        <div className="flex-grow bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-full">
           
           {/* Tab & Toolbar */}
           <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center flex-wrap gap-2">
              <div className="flex items-center gap-2">
                 <div className="flex bg-slate-200/80 rounded-lg p-1 gap-1 mr-2">
                    <button 
                      onClick={() => setActiveTab('massage')}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${
                        activeTab === 'massage' 
                        ? 'bg-white text-slate-800 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                       <Activity className="w-3.5 h-3.5" />
                       마사지 동작
                    </button>
                    <button 
                      onClick={() => setActiveTab('air')}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${
                        activeTab === 'air' 
                        ? 'bg-white text-slate-800 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                       <Wind className="w-3.5 h-3.5" />
                       공기압 동작
                    </button>
                    <button 
                      onClick={() => setActiveTab('stretching')}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${
                        activeTab === 'stretching' 
                        ? 'bg-white text-slate-800 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                       <Move className="w-3.5 h-3.5" />
                       스트레칭 동작
                    </button>
                 </div>
                 
                 {/* Status Badges */}
                 {activeTab === 'massage' ? (
                    <>
                      <span className="bg-white border border-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-mono">{sequences.length} items</span>
                      {selectedIds.size > 0 && <span className="bg-brand-100 text-brand-700 text-xs px-2 py-0.5 rounded-full font-bold">{selectedIds.size}개 선택됨</span>}
                    </>
                 ) : activeTab === 'air' ? (
                    <>
                      <span className="bg-white border border-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-mono">{airSequences.length} items</span>
                      {checkedAirIds.length > 0 && <span className="bg-brand-100 text-brand-700 text-xs px-2 py-0.5 rounded-full font-bold">{checkedAirIds.length}개 선택됨</span>}
                    </>
                 ) : (
                    <>
                      <span className="bg-white border border-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-mono">{stretchingSequences.length} items</span>
                      {selectedStretchingIds.size > 0 && <span className="bg-brand-100 text-brand-700 text-xs px-2 py-0.5 rounded-full font-bold">{selectedStretchingIds.size}개 선택됨</span>}
                    </>
                 )}
              </div>

              <div className="flex items-center gap-2">
                 {/* Massage Toolbar Actions */}
                 {activeTab === 'massage' && (
                    <>
                       <div className="flex gap-1 border-r border-slate-300 pr-3 mr-1">
                          <button onClick={() => handleMassageMove(-1)} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded" title="Up"><ArrowUp className="w-4 h-4" /></button>
                          <button onClick={() => handleMassageMove(1)} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded" title="Down"><ArrowDown className="w-4 h-4" /></button>
                       </div>
                       <div className="flex gap-1 border-r border-slate-300 pr-3 mr-1">
                          <button onClick={handleMassageCopy} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded flex items-center gap-1 text-sm font-bold"><Copy className="w-4 h-4" /></button>
                          <button onClick={handleMassagePaste} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded flex items-center gap-1 text-sm font-bold"><ClipboardPaste className="w-4 h-4" /></button>
                       </div>
                       <button onClick={handleMassageDelete} className="px-3 py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-500 rounded text-sm font-bold flex items-center gap-1"><Trash2 className="w-4 h-4" /> 삭제</button>
                    </>
                 )}
                 {/* Air Toolbar Actions */}
                 {activeTab === 'air' && (
                    <button onClick={() => handleAirDelete()} className="px-3 py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-500 rounded text-sm font-bold flex items-center gap-1"><Trash2 className="w-4 h-4" /> 삭제</button>
                 )}
                 {/* Stretching Toolbar Actions */}
                 {activeTab === 'stretching' && (
                    <>
                       <div className="flex gap-1 border-r border-slate-300 pr-3 mr-1">
                          <button onClick={() => handleStretchingMoveButton(-1)} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded" title="Up"><ArrowUp className="w-4 h-4" /></button>
                          <button onClick={() => handleStretchingMoveButton(1)} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded" title="Down"><ArrowDown className="w-4 h-4" /></button>
                       </div>
                       <div className="flex gap-1 border-r border-slate-300 pr-3 mr-1">
                          <button onClick={handleStretchingCopy} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded flex items-center gap-1 text-sm font-bold"><Copy className="w-4 h-4" /></button>
                          <button onClick={handleStretchingPaste} className="p-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 rounded flex items-center gap-1 text-sm font-bold"><ClipboardPaste className="w-4 h-4" /></button>
                       </div>
                       <button onClick={() => handleStretchingDelete()} className="px-3 py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-500 rounded text-sm font-bold flex items-center gap-1"><Trash2 className="w-4 h-4" /> 삭제</button>
                    </>
                 )}
              </div>
           </div>

           {/* Content List */}
           {activeTab === 'massage' ? (
              <SequenceTable 
                    data={sequences}
                    selectedIds={selectedIds}
                    editingId={editingId}
                    onToggleSelect={(id, shift, index) => {
                        const newSet = new Set(selectedIds);
                        if (newSet.has(id)) newSet.delete(id); else newSet.add(id);
                        setSelectedIds(newSet);
                    }}
                    onSelectAll={(checked) => setSelectedIds(checked ? new Set(sequences.map(s => s.id)) : new Set())}
                    onEdit={setEditingId}
                    onDragMove={(f, t) => {
                        if(f===t) return;
                        const n = [...sequences]; const [m] = n.splice(f,1); n.splice(t,0,m);
                        setSequences(n);
                    }}
              />
           ) : activeTab === 'air' ? (
              <AirSequenceList 
                  sequences={airSequences}
                  selectedId={selectedAirId}
                  checkedIds={checkedAirIds}
                  onSelect={setSelectedAirId}
                  onCheck={handleAirCheck}
                  onSelectAll={(c) => setCheckedAirIds(c ? airSequences.map(s => s.id) : [])}
                  onDelete={(id) => handleAirDelete(id)}
                  onDragMove={handleAirDragMove}
              />
           ) : (
              <StretchingSequenceList 
                sequences={stretchingSequences} 
                selectedIds={selectedStretchingIds}
                editingId={editingStretchingId}
                onDelete={handleStretchingDelete}
                onSelect={handleStretchingSelect}
                onEdit={handleStretchingEdit}
                onSelectAll={(checked) => setSelectedStretchingIds(checked ? new Set(stretchingSequences.map(s => s.id)) : new Set())}
                onDragMove={handleStretchingDragMove}
              />
           )}
           
           {/* Footer */}
           {(activeTab === 'massage' || activeTab === 'stretching') && (
             <div className="bg-slate-800 text-slate-400 p-2 text-xs font-mono flex justify-between items-center px-4 flex-shrink-0">
                <span>Status: {editingId || editingStretchingId ? 'Editing...' : 'Ready'}</span>
                <span>Last Saved: <span className="text-slate-200">{lastSaved}</span></span>
             </div>
           )}

        </div>
      </main>
    </div>
  );
}

export default App;