import { GoogleGenAI, Type } from "@google/genai";

export function getGeminiKey(): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return localStorage.getItem("GEMINI_API_KEY") || (import.meta as any).env?.VITE_GEMINI_API_KEY || "";
}



export interface StructuredLog {
  whom?: string;
  place?: string;
  mode?: string;
  description: string;
  eventDate: string;   // YYYY-MM-DD
  eventTime: string;   // HH:mm
  remarks?: string;
  reminders: {
    title: string;
    dateTime: string;  // ISO format
  }[];
}

export async function parseLogInput(input: string): Promise<StructuredLog> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("API_KEY_MISSING");
  }
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following natural language diary entry and return a structured JSON log.
    1. Correct any grammatical errors and rewrite the description to be clear and professional.
    2. Extract the person(s) they met or interacted with (Whom).
    3. Extract the physical location (Place).
    4. Classify the interaction mode (Mode) into exactly one of these: Meeting, Call, Email, WhatsApp, SMS. Default to "Meeting" if unsure.
    5. Extract any future tasks or reminders mentioned.
    6. Extract the DATE and TIME of the event if mentioned. If not mentioned, use the current date and time below.
    Current Date: ${new Date().toISOString().split('T')[0]}
    Current Time: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
    Input: "${input}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          whom: {
            type: Type.STRING,
            description: "The person(s) met or interacted with.",
          },
          place: {
            type: Type.STRING,
            description: "The physical location of the event (e.g., Office, Cafe).",
          },
          mode: {
            type: Type.STRING,
            description: "One of: Meeting, Call, Email, WhatsApp, SMS.",
          },
          description: {
            type: Type.STRING,
            description: "A full, clear, and professional description of the event or activity.",
          },
          eventDate: {
            type: Type.STRING,
            description: "The date of the event in YYYY-MM-DD format.",
          },
          eventTime: {
            type: Type.STRING,
            description: "The time of the event in HH:mm format.",
          },
          reminders: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: "The title of the reminder or follow-up task.",
                },
                dateTime: {
                  type: Type.STRING,
                  description: "The date and time for the reminder in ISO 8601 format. Default to 9 AM of that day if time is not specified.",
                },
              },
              required: ["title", "dateTime"],
            },
          },
        },
        required: ["description", "eventDate", "eventTime", "reminders"],
      },
    },
  });

  try {
    const result = JSON.parse(response.text || "{}") as StructuredLog;
    return result;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return {
      whom: "",
      place: "",
      mode: "Meeting",
      description: input,
      remarks: "",
      eventDate: new Date().toISOString().split('T')[0],
      eventTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      reminders: [],
    };
  }
}
