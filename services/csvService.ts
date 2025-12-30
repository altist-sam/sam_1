import { MassageSequence, AirSequence, StretchingSequence, generateCode, generateId } from '../types';

// --- Massage Functions ---

export const exportToCSV = (sequences: MassageSequence[], projectName: string) => {
  const headers = ["PX", "PY", "PZ", "Speed", "Intensity", "Roll", "Tap", "Repeat", "Duration", "Code"];
  
  const rows = sequences.map(item => {
    const safeCode = item.code ? item.code.replace(/"/g, '""') : "";
    return [
      item.px,
      item.py,
      item.pz,
      item.speed,
      item.intensity,
      item.roll,
      item.tap,
      item.repeat,
      item.duration,
      `"${safeCode}"` // Wrap code in quotes to handle commas inside code
    ].join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const dateStr = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName}_${dateStr}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportToCCode = (sequences: MassageSequence[], projectName: string) => {
  let cCode = `// ALTIST 3D Massage Logic - ${projectName}\n`;
  cCode += `// Generated: ${new Date().toLocaleString()}\n`;
  cCode += "// Format: {{{PX, PY, PZ, Speed, Intensity, Roll, Tap}, B(0), B(0), Repeat, Duration}, NULL},\n\n";
  sequences.forEach(item => cCode += item.code + "\n");
  
  const blob = new Blob([cCode], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName}_code.txt`;
  a.click();
  URL.revokeObjectURL(url);
};

export const parseCSV = (text: string): MassageSequence[] => {
  const cleanText = text.replace(/^\uFEFF/, ''); // Remove BOM
  const lines = cleanText.split(/\r?\n/);
  const data: MassageSequence[] = [];

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuote = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuote && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuote = !inQuote;
        }
      } else if (char === ',' && !inQuote) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  };

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = parseLine(line);
    if (cols.length >= 9) {
      const [px, py, pz, speedStr, intensityStr, roll, tap, repeat, durationStr, code] = cols;
      const speed = parseInt(speedStr) || 3;
      const intensity = parseInt(intensityStr) || 1;
      const duration = parseInt(durationStr) || 50;
      const generatedCode = generateCode({ px, py, pz, speed, intensity, roll, tap, repeat, duration });
      const finalCode = (code && code.length > 10) ? code.replace(/^"|"$/g, '').replace(/""/g, '"') : generatedCode;
      data.push({ id: generateId(), px, py, pz, speed, intensity, roll, tap, repeat, duration, code: finalCode });
    }
  }
  return data;
};

// --- Airbag Functions ---

export const exportAirToCSV = (sequences: AirSequence[], projectName: string) => {
  const headers = "Byte1,Byte2,Byte3,Byte4,T1,T2,T3,T4,T5";
  const rows = sequences.map(s => 
    `${s.byte1},${s.byte2},${s.byte3},${s.byte4},${s.times.join(',')}`
  ).join('\n');
  
  const csvContent = "\uFEFF" + headers + "\n" + rows;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const dateStr = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName}_AIR_${dateStr}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportAirToCCode = (sequences: AirSequence[], projectName: string) => {
  let cCode = `// ALTIST Airbag Logic - ${projectName}\n`;
  cCode += `// Generated: ${new Date().toLocaleString()}\n`;
  cCode += "// Format: {{B(Byte1), B(Byte2)}, B(Byte3), B(Byte4), T1, T2, T3, T4, T5},\n\n";
  
  sequences.forEach(s => {
      const b1 = s.byte1.toString(2).padStart(8, '0');
      const b2 = s.byte2.toString(2).padStart(8, '0');
      const b3 = s.byte3.toString(2).padStart(8, '0');
      const b4 = s.byte4.toString(2).padStart(8, '0');
      const t = s.times;
      cCode += `{{B(${b1}), B(${b2})}, B(${b3}), B(${b4}), ${t[0]}, ${t[1]}, ${t[2]}, ${t[3]}, ${t[4]}},\n`;
  });
  
  const blob = new Blob([cCode], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName}_AIR_code.txt`;
  a.click();
  URL.revokeObjectURL(url);
};

export const parseAirCSV = (text: string): AirSequence[] => {
    const cleanText = text.replace(/^\uFEFF/, '');
    const lines = cleanText.split(/\r?\n/);
    const newSeqs: AirSequence[] = [];
    
    // Header detection: if first line contains non-numeric (e.g. "Byte"), skip it
    let startIndex = 0;
    if (lines.length > 0) {
        const firstLine = lines[0].trim();
        const parts = firstLine.split(',');
        if (isNaN(parseInt(parts[0]))) {
            startIndex = 1;
        }
    }

    for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const parts = line.split(',').map(s => parseInt(s.trim()));
        
        if (parts.length >= 9 && !parts.some(isNaN)) {
            newSeqs.push({
                id: generateId(),
                byte1: parts[0],
                byte2: parts[1],
                byte3: parts[2],
                byte4: parts[3], 
                times: parts.slice(4, 9)
            });
        }
    }
    return newSeqs;
}

// --- Stretching Functions ---

const generateStretchingStepCode = (step: StretchingSequence) => {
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

export const exportStretchingToCSV = (sequences: StretchingSequence[], projectName: string) => {
    const headers = [
        "PX","PY","PZ","Speed","Strength","TechMain","TechSub",
        "AirShoulder","AirArm","AirWaist","AirLeg",
        "AngleBack","AngleFeet","AngleKeep",
        "MotorCalf","MotorFoot",
        "TimeMode","Repeat","TimeSoft","TimeMed","TimeHard"
    ].join(",");

    const rows = sequences.map(s => [
        s.mech.px, s.mech.py, s.mech.pz, s.mech.speed, s.mech.strength, s.mech.techMain, s.mech.techSub,
        s.air.shoulder?1:0, s.air.arm?1:0, s.air.waist?1:0, s.air.leg?1:0,
        s.angle.pback, s.angle.pfeet, s.angle.pkeep?1:0,
        s.motor.calf?1:0, s.motor.foot?1:0,
        s.timing.mode, s.timing.repeatCount, s.timing.timeSoft, s.timing.timeMed, s.timing.timeHard
    ].join(","));

    const csvContent = "\uFEFF" + [headers, ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const dateStr = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName}_STRETCH_${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

export const parseStretchingCSV = (text: string): StretchingSequence[] => {
    const cleanText = text.replace(/^\uFEFF/, '');
    const lines = cleanText.split(/\r?\n/);
    const data: StretchingSequence[] = [];
    
    let startIndex = 0;
    if (lines.length > 0 && lines[0].startsWith("PX")) startIndex = 1;

    for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(',');
        if (cols.length >= 21) {
            data.push({
                id: generateId(),
                mech: {
                    px: cols[0], py: cols[1], pz: cols[2], 
                    speed: parseInt(cols[3]), strength: parseInt(cols[4]), 
                    techMain: cols[5], techSub: cols[6]
                },
                air: {
                    shoulder: cols[7] === '1', arm: cols[8] === '1',
                    waist: cols[9] === '1', leg: cols[10] === '1'
                },
                angle: {
                    pback: parseInt(cols[11]), pfeet: parseInt(cols[12]), 
                    pkeep: cols[13] === '1'
                },
                motor: {
                    calf: cols[14] === '1', foot: cols[15] === '1'
                },
                timing: {
                    mode: cols[16] as any,
                    repeatCount: parseInt(cols[17]),
                    timeSoft: parseInt(cols[18]),
                    timeMed: parseInt(cols[19]),
                    timeHard: parseInt(cols[20])
                }
            });
        }
    }
    return data;
};

export const exportStretchingToCCode = (sequences: StretchingSequence[], projectName: string) => {
    let cCode = `// ALTIST Stretching Logic - ${projectName}\n`;
    cCode += `// Generated: ${new Date().toLocaleString()}\n`;
    cCode += `// Note: Ensure timing mode logic (Interlock/TimePriority) is handled by firmware interpreter.\n\n`;
    
    sequences.forEach(s => {
        cCode += generateStretchingStepCode(s) + "\n";
    });
    
    const blob = new Blob([cCode], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName}_STRETCH_code.txt`;
    a.click();
    URL.revokeObjectURL(url);
};