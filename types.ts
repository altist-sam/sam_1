
export interface MassageSequence {
  id: string; // Unique UUID for React rendering and safe deletion
  px: string;
  py: string;
  pz: string;
  speed: number;
  intensity: number;
  roll: string;
  tap: string;
  repeat: string | number;
  duration: number;
  code: string;
}

export interface AirSequence {
  id: string | number;
  byte1: number; // 어깨/팔
  byte2: number; // 허리/다리
  byte3: number; // 종아리/발바닥
  byte4: number; // 기타
  times: number[]; // [t1, t2, t3, t4, t5]
}

export interface StretchingSequence {
  id: string;
  mech: {
    px: string;
    py: string;
    pz: string;
    speed: number;
    strength: number;
    techMain: string;
    techSub: string;
  };
  air: {
    shoulder: boolean;
    arm: boolean;
    waist: boolean;
    leg: boolean;
  };
  angle: {
    pback: number;
    pfeet: number;
    pkeep: boolean;
  };
  motor: {
    calf: boolean;
    foot: boolean;
  };
  timing: {
    mode: 'COUNT' | 'TIME_PRIORITY' | 'INTERLOCK';
    repeatCount: number;
    timeSoft: number;
    timeMed: number;
    timeHard: number;
  };
}

export interface ProjectMeta {
  name: string;
  lastSaved: string;
}

export const PX_OPTIONS = [
  { value: "PX00", label: "PX00 (좁게)" },
  { value: "PX01", label: "PX01 (중간)" },
  { value: "PX02", label: "PX02 (넓게)" },
];

export const PZ_OPTIONS = [
  { value: "PZ00", label: "PZ00 (0단계)" },
  { value: "PZ01", label: "PZ01 (1단계)" },
  { value: "PZ02", label: "PZ02 (2단계)" },
  { value: "PZ03", label: "PZ03 (3단계)" },
  { value: "PZ04", label: "PZ04 (4단계)" },
  { value: "PZ05", label: "PZ05 (5단계)" },
  { value: "PZ06", label: "PZ06 (6단계)" },
  { value: "PZDEC6", label: "PZDEC6 (-6단계)" },
];

export const ROLL_TECHNIQUES = [
  "ROLL", "KNIN", "KNOUT", "KNIN_VARY", "KNOUT_VARY", "KNIN_PUSH", "KNOUT_PUSH",
  "KNIN_LOOP", "KNOUT_LOOP", "KN_3_6", "KN_3_6_9", "KN_6_9", "KN_12_9", "KN_12_9_6", "KN_3_12_9",
  "ROLL_KNIN", "ROLL_KNOUT", "ROLLUP_PUSH", "ROLLDOWN_PUSH", "Z3D_SHIA1", "Z3D_SHIA2",
  "SWEDISH1", "SWEDISH2",
  "NECK_ROLL1", "NECK_KNEAD1", "NECK_KNEADSTROKE1", "NECK_KNEADPRESS1", "NECK_SHIA1",
  "SHOULDER_ROLL1", "SHOULDER_KNEAD1", "SHOULDER_KNEADSTROKE1", "SHOULDER_KNEADPRESS1", "SHOULDER_SHIA1",
  "BACK_ROLLUP", "BACK_ROLLDOWN", "BACK_KNEAD1", "BACK_KNEAD2", "BACK_KNEADSTROKE1", "BACK_KNEADPRESS1", "BACK_KNEADPRESS2", "BACK_SHIA1",
  "LUMBAR_ROLLUP", "LUMBAR_ROLLDOWN", "LUMBAR_KNEAD1", "LUMBAR_KNEAD2", "LUMBAR_KNEADSTROKE1", "LUMBAR_KNEADPRESS1", "LUMBAR_KNEADPRESS2", "LUMBAR_SHIA1"
];

export const TAP_TECHNIQUES = ["TCS_NONE", "CLAP1", "CLAP2", "SHIA1", "SHIA2", "LIAP", "TAP"];

// --- Stretching Constants ---
export const ST_PX_OPTS = [
    { val: 'PX00', label: 'Narrow (좁게)', desc: '목, 척추 라인 집중 케어' },
    { val: 'PX01', label: 'Medium (중간)', desc: '일반적인 등, 허리 너비' },
    { val: 'PX02', label: 'Wide (넓게)', desc: '어깨, 광배근, 등 외측 케어' }
];

export const ST_PY_OPTS = Array.from({ length: 33 }, (_, i) => {
    const val = `PY${String(i).padStart(2, '0')}`;
    let desc = '';
    if (i === 0) desc = 'Top (목 최상단)';
    else if (i === 4) desc = 'Shoulder (어깨 감지점)';
    else if (i === 15) desc = 'Back (등 중앙)';
    else if (i === 23) desc = 'Waist (허리)';
    else if (i === 32) desc = 'Bottom (엉덩이/꼬리뼈)';
    return { val, desc };
});

export const ST_PZ_OPTS = [
    { val: 'PZ00', label: 'PZ00 (0단계)', desc: '돌출 없음' },
    { val: 'PZ01', label: 'PZ01 (1단계)', desc: '약한 지압' },
    { val: 'PZ02', label: 'PZ02 (2단계)', desc: '부드러운 지압' },
    { val: 'PZ03', label: 'PZ03 (3단계)', desc: '표준 지압 강도' },
    { val: 'PZ04', label: 'PZ04 (4단계)', desc: '강한 지압' },
    { val: 'PZ05', label: 'PZ05 (5단계)', desc: '매우 강한 지압' },
    { val: 'PZ06', label: 'PZ06 (6단계)', desc: '최대 돌출' },
    { val: 'PZDEC6', label: 'PZDEC6 (-6단계)', desc: '후퇴 (수납/복귀)' },
];

export const ST_MAIN_TECH_OPTS = ROLL_TECHNIQUES; 
export const ST_SUB_TECH_OPTS = TAP_TECHNIQUES;

// Helper to generate PY options (00-32)
export const getPYOptions = () => {
  const options = [];
  for (let i = 0; i <= 32; i++) {
    const val = `PY${i.toString().padStart(2, '0')}`;
    let label = val;
    if (i === 0) label += " (최고/목)";
    if (i === 4) label += " (어깨)";
    if (i === 32) label += " (최하단)";
    options.push({ value: val, label });
  }
  return options;
};

// Safe ID Generator
export const generateId = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export const generateCode = (data: Omit<MassageSequence, 'id' | 'code'>): string => {
  return `{{{${data.px}, ${data.py}, ${data.pz}, ${data.speed}, ${data.intensity}, ${data.roll}, ${data.tap}}, B(00000000), B(00000000), ${data.repeat}, ${data.duration}}, NULL},`;
};
