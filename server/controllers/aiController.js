import { GoogleGenAI } from '@google/genai'

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY
  if (!apiKey) return null
  return new GoogleGenAI({ apiKey })
}

/**
 * @desc    Chat with MediPass AI Health Assistant
 * @route   POST /api/ai/chat
 * @access  Private / Public
 */
export const chatWithAi = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' })
    }

    const ai = getAiClient()

    if (!ai) {
      return res.status(200).json({
        success: true,
        reply: "I am MediPass AI Health Assistant. Please configure GEMINI_API_KEY in your environment to enable real-time AI responses.",
      })
    }

    const systemInstruction = `You are MediPass AI Health Assistant, a supportive, medically knowledgeable, empathetic healthcare AI. 
Provide clear, helpful health information, symptom explanations, and wellness advice. 
Always include a brief disclaimer when providing medical advice, advising the user to consult their licensed doctor for emergency or critical medical decisions.`

    const prompt = `${systemInstruction}\n\nUser Question: ${message}`

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    })

    const reply = response.text || 'I could not generate a response at this time.'

    res.status(200).json({
      success: true,
      reply,
    })
  } catch (error) {
    console.error('AI Chat Error:', error.message)
    res.status(500).json({
      success: false,
      message: 'Failed to process AI chat message',
      error: error.message,
    })
  }
}
