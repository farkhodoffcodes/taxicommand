import { GoogleGenAI } from "@google/genai";
import { Driver } from "../types";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeDriverIssue = async (driver: Driver): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "Configuration Error: API Key missing.";

  if (!driver.currentOrder || !driver.currentOrder.issueDescription) {
    return "No active issue to analyze.";
  }

  const prompt = `
    You are an intelligent Taxi Fleet Support Agent.
    
    Analyze the following situation:
    Driver: ${driver.name} (Plate: ${driver.plateNumber})
    Status: ${driver.status}
    Current Location: ${driver.location.lat}, ${driver.location.lng} (Central London)
    Pickup: ${driver.currentOrder.pickup}
    Dropoff: ${driver.currentOrder.dropoff}
    Reported Issue: "${driver.currentOrder.issueDescription}"

    The driver has reported they cannot deliver the order. 
    Based on the location (St Dunstan's Hill area in London), provide a concise, 2-sentence recommendation for the fleet manager to tell the driver. 
    Hypothesize a likely reason (e.g., narrow one-way street blocked, pedestrian zone, construction) and suggest a specific nearby alternative street or action.
    Keep it professional and actionable.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to connect to AI service at this time.";
  }
};
