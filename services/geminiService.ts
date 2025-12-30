import { GoogleGenAI } from "@google/genai";
import { MassageSequence, generateCode } from "../types";

export const generateSequenceWithAI = async (prompt: string): Promise<MassageSequence[]> => {
  // The API key must be obtained exclusively from the environment variable process.env.API_KEY.
  // Assume this variable is pre-configured, valid, and accessible.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemPrompt = `
  You are an expert programmer for the LIANHE 3D Massage Chair.
  Your goal is to convert natural language massage requests into a specific JSON sequence format.
  
  OUTPUT FORMAT:
  Return ONLY a raw JSON array of objects. Do not use markdown blocks.
  Example: [{"px":"PX01", "py":"PY04", "pz":"PZ02", "speed":3, "intensity":2, "roll":"ROLL", "tap":"TCS_NONE", "repeat":2, "duration":50}]

  VALID PARAMETERS:
  1. px (Width): 'PX00'(Narrow), 'PX01'(Middle), 'PX02'(Wide)
  2. py (Height/Position): 'PY00'(Neck) to 'PY32'(Bottom). 
     - Neck: PY00-PY03
     - Shoulder: PY04-PY08
     - Back: PY09-PY20
     - Waist/Lumbar: PY21-PY32
  3. pz (3D Depth): 'PZ00'(Off) to 'PZ06'(Max), or 'PZDEC6'
  4. speed: Integer 1 to 6
  5. intensity: Integer 1 to 6
  6. duration: Integer (10 = 1 second). Default around 30-100 per step.
  7. repeat: Integer (usually 2-5) OR string "RIGNORE".
  8. roll (Technique): ROLL, KNIN, KNOUT, etc.
  9. tap (Technique): TCS_NONE, CLAP1, etc.
  
  Ensure the sequence is logical (warmup -> main -> cooldown) if implies by the prompt.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const rawData = JSON.parse(text);
    
    if (!Array.isArray(rawData)) {
      throw new Error("AI response was not an array");
    }

    // Transform to internal model
    return rawData.map((d: any) => {
        const cleanData = {
            px: d.px || 'PX01',
            py: d.py || 'PY04',
            pz: d.pz || 'PZ00',
            speed: Number(d.speed) || 3,
            intensity: Number(d.intensity) || 1,
            roll: d.roll || 'ROLL',
            tap: d.tap || 'TCS_NONE',
            repeat: d.repeat || 2,
            duration: Number(d.duration) || 50
        };
        
        return {
            id: crypto.randomUUID(),
            ...cleanData,
            code: generateCode(cleanData)
        };
    });

  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};