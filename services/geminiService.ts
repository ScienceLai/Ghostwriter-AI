import { GoogleGenAI, Modality, Type, Chat } from "@google/genai";
import { StoryData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Image Analysis and Story Generation
export const generateStoryFromImage = async (imageBase64: string, mimeType: string): Promise<StoryData> => {
  const modelId = "gemini-3-pro-preview";

  const prompt = `
    Analyze the mood, atmosphere, and details of this image.
    Then, acting as a master storyteller, ghostwrite an evocative opening paragraph to a story set in this world.
    Give the story a creative title.
    
    Return the response in JSON format with the following schema:
    {
      "title": "The Story Title",
      "mood": "A few words describing the mood",
      "content": "The story paragraph..."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: imageBase64
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            mood: { type: Type.STRING },
            content: { type: Type.STRING }
          },
          required: ["title", "mood", "content"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No text generated");
    
    return JSON.parse(text) as StoryData;
  } catch (error) {
    console.error("Error generating story:", error);
    throw error;
  }
};

// Text-to-Speech
export const generateSpeech = async (text: string): Promise<string | undefined> => {
  const modelId = "gemini-2.5-flash-preview-tts";

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Fenrir' }, // Using a deep, storytelling voice
          },
        },
      },
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return audioData;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};

// Chat Initialization
export const createChatSession = (imageBase64: string, mimeType: string, storyContext: StoryData): Chat => {
  const modelId = "gemini-3-pro-preview";
  
  const chat = ai.chats.create({
    model: modelId,
    config: {
      systemInstruction: `
        You are a helpful creative writing assistant and lore keeper.
        The user has uploaded an image and you have generated a story titled "${storyContext.title}".
        The story content is: "${storyContext.content}".
        The mood is: "${storyContext.mood}".
        
        Answer the user's questions about the image or the story. 
        Be creative. If they ask "what happens next?", suggest a few plot directions based on the image's details.
      `
    },
    history: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: imageBase64
            }
          },
          { text: "This is the reference image for our story." }
        ]
      },
      {
        role: "model",
        parts: [{ text: `I understand. I see the image and have crafted the story "${storyContext.title}". How can I help you explore this world further?` }]
      }
    ]
  });

  return chat;
}
