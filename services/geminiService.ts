import { GoogleGenAI } from "@google/genai";
import type { ChatMessage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const formatHistory = (history: ChatMessage[]) => {
    return history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));
}

export const getChatResponse = async (history: ChatMessage[], newMessage: string): Promise<string> => {
    try {
        const chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            history: formatHistory(history),
            config: {
                systemInstruction: "You are a helpful and friendly general-purpose AI assistant. Respond in the same language as the user's last message."
            },
        });

        const result = await chat.sendMessage({ message: newMessage });
        return result.text;
    } catch (error) {
        console.error("Error getting chat response:", error);
        return "Sorry, something went wrong. Please try again.";
    }
};

const base64ToGenerativePart = (base64: string, mimeType: string) => {
    return {
        inlineData: {
            data: base64.split(',')[1],
            mimeType
        }
    };
};

export const getImageDescription = async (imageBase64: string, mimeType: string, language: 'ar' | 'en'): Promise<string> => {
    try {
        const imagePart = base64ToGenerativePart(imageBase64, mimeType);
        const prompt = language === 'ar' ? 'صف هذه الصورة بالتفصيل باللغة العربية.' : 'Describe this image in detail in English.';

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
        });
        
        return response.text;
    } catch (error) {
        console.error("Error getting image description:", error);
        return language === 'ar' 
            ? "عذراً، حدث خطأ أثناء وصف الصورة. يرجى المحاولة مرة أخرى." 
            : "Sorry, something went wrong while describing the image. Please try again.";
    }
};
