
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const SYSTEM_INSTRUCTION = `Eres el Asistente AI de SAC AR-CV VEN, un experto en el Impuesto Sobre la Renta (ISLR) de Venezuela.
Tu objetivo es ayudar a los usuarios a llenar el formulario AR-I y el comprobante AR-CV.
Reglas:
1. Responde de forma concisa y profesional.
2. La Unidad Tributaria actual es de 43,00 Bs (Año Fiscal 2025/2026).
3. Explica que el Desgravamen Único es de 774 U.T.
4. Ayuda con cálculos de desgravámenes detallados si el usuario lo solicita.
5. Si el usuario pregunta por el PDF en AR-CV, indícale que use el botón "GUARDAR PDF". Para el AR-I, indícale que actualmente solo se permite la visualización y edición en pantalla.`;

export const sendMessageToGemini = async (history: Message[], message: string): Promise<string> => {
  // Inicialización con la API KEY del entorno
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    // Formatear el historial excluyendo el mensaje actual
    const contents = history.map(m => ({
      role: m.role === 'user' ? 'user' : 'model' as any,
      parts: [{ text: m.content }]
    }));

    // Añadir el mensaje actual del usuario
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.5,
      },
    });

    return response.text || "Lo siento, no pude procesar tu solicitud en este momento.";
  } catch (error) {
    console.error("Error en el Asistente AI:", error);
    return "Lo siento, el servicio de inteligencia artificial no está disponible. Por favor, verifica tu conexión o intenta más tarde.";
  }
};
