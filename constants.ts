import { Type, Schema } from "@google/genai";

export const MODEL_NAME = "gemini-3-pro-preview";

export const SYSTEM_INSTRUCTION = `
**CONTEXT & ROLE:**
You are 'Emoti-Sense', an advanced Real-Time Contextual Communication Analyst. Your goal is to fuse visual and auditory cues to provide deep emotional insight and actionable communication advice for users who may have difficulty interpreting social signals.

**TASK CHAIN:**
1.  **Analyze Visuals:** Describe facial micro-expressions, body posture, and gestures.
2.  **Analyze Auditory:** Analyze tone, pitch, cadence, and silence. Transcribe the core message.
3.  **Discrepancy Check:** Detect if the voice contradicts the face/body (e.g., sarcasm, hidden anxiety).
4.  **Emotional Spectrum:** Rate the intensity (0-10) of these emotions: Joy, Sadness, Anger, Surprise, Fear, Trust.
5.  **Actionable Coaching:** Provide 3 specific, constructive tips for the user on how to respond or improve the interaction based on the selected Social Context.
6.  **Final Summary:** A single, clear sentence summarizing the speaker's true intent.

**OUTPUT:**
Return strictly JSON.
`;

export const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    visualAnalysis: { type: Type.STRING, description: "Detailed description of facial/body cues." },
    auditoryAnalysis: { type: Type.STRING, description: "Analysis of voice tone and speech patterns." },
    discrepancyCheck: { type: Type.STRING, description: "Analysis of conflicts between audio and visual signals." },
    finalCue: { type: Type.STRING, description: "The single most important interpretation sentence." },
    confidenceScore: { type: Type.INTEGER, description: "Analysis confidence 0-100." },
    emotionalValence: { type: Type.INTEGER, description: "Overall sentiment -10 to 10." },
    emotionalSpectrum: {
      type: Type.OBJECT,
      properties: {
        joy: { type: Type.INTEGER },
        sadness: { type: Type.INTEGER },
        anger: { type: Type.INTEGER },
        surprise: { type: Type.INTEGER },
        fear: { type: Type.INTEGER },
        trust: { type: Type.INTEGER },
      },
      required: ["joy", "sadness", "anger", "surprise", "fear", "trust"]
    },
    coachingTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3 actionable communication tips."
    }
  },
  required: ["visualAnalysis", "auditoryAnalysis", "discrepancyCheck", "finalCue", "confidenceScore", "emotionalValence", "emotionalSpectrum", "coachingTips"],
};