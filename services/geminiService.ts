import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ParticleConfig, DEFAULT_CONFIG } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const particleSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    color1: { type: Type.STRING, description: "Primary hex color of the particles (e.g. #FF5500)" },
    color2: { type: Type.STRING, description: "Secondary hex color of the particles (e.g. #0055FF)" },
    speed: { type: Type.NUMBER, description: "Movement speed of particles, between 0.1 and 5.0" },
    noiseStrength: { type: Type.NUMBER, description: "Turbulence amount, between 0.1 and 10.0" },
    particleCount: { type: Type.INTEGER, description: "Number of particles, between 1000 and 20000" },
    pointSize: { type: Type.NUMBER, description: "Size of individual points, between 0.5 and 5.0" },
    dispersion: { type: Type.NUMBER, description: "Spread radius of the system, between 2.0 and 15.0" },
    description: { type: Type.STRING, description: "Short creative name for this configuration" }
  },
  required: ["color1", "color2", "speed", "noiseStrength", "particleCount", "pointSize", "dispersion", "description"]
};

export const generateParticleConfig = async (prompt: string): Promise<ParticleConfig> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a configuration for a 3D particle system based on this description: "${prompt}". 
      Think about the colors, speed, and chaos (noise) that would match this mood.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: particleSchema,
        systemInstruction: "You are a creative visual effects director specializing in WebGL particle systems."
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("No response from AI");
    }
    
    const config = JSON.parse(text) as ParticleConfig;
    return config;
  } catch (error) {
    console.error("Failed to generate config:", error);
    // Fallback or re-throw depending on desired behavior, here we return a slight modification of default to signal error visually if needed, but best to let UI handle error state.
    throw error;
  }
};
