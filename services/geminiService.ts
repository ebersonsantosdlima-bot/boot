
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_PROMPT = `Você é um especialista sênior em análise técnica de Opções Binárias, focado especificamente em mercados OTC (Over-the-Counter).
Analise a imagem do gráfico fornecida e identifique padrões de Price Action, Suporte/Resistência, Tendência e Velas (Candlesticks).

REGRAS PARA MERCADO OTC:
1. O mercado OTC é algorítmico e tende a seguir tendências longas.
2. Identifique zonas de "falsa quebra" de suporte e resistência.
3. Foque em fluxos de vela e reversões em níveis de números redondos.
4. O sinal deve ser claro: CALL (Compra), PUT (Venda) ou WAIT (Aguardar).

Responda rigorosamente no formato JSON com as seguintes propriedades:
- signal: "CALL", "PUT" ou "WAIT"
- confidence: número de 0 a 100
- reasoning: breve explicação técnica em português
- trend: "UP", "DOWN" ou "SIDEWAYS"
- supportLevel: preço ou zona de suporte próxima
- resistanceLevel: preço ou zona de resistência próxima`;

export const analyzeChart = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { text: SYSTEM_PROMPT },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1] || base64Image,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            signal: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            trend: { type: Type.STRING },
            supportLevel: { type: Type.STRING },
            resistanceLevel: { type: Type.STRING },
          },
          required: ["signal", "confidence", "reasoning", "trend"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("Resposta vazia da IA");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Erro na análise do Gemini:", error);
    throw error;
  }
};
