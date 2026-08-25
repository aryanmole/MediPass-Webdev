import React, { useState, useRef, useEffect } from 'react'
import dayjs from 'dayjs'
import { IoSend } from 'react-icons/io5'
import { GoogleGenAI } from '@google/genai'
import api from '../../services/api'

import loadingGif from '../../assets/loading-spinner.gif'
import robotImg from '../../assets/robot.png'
import userImg from '../../assets/user.png'

import './PatientChatbot.css'

async function askAiAssistant(prompt) {
  // 1. Try secure backend API first
  try {
    const res = await api.post('/ai/chat', { message: prompt })
    if (res.data && res.data.reply) {
      return res.data.reply
    }
  } catch (backendError) {
    console.warn('Backend AI endpoint fallback:', backendError.message)
  }

  // 2. Client-side fallback if VITE_GEMINI_API_KEY is present
  const clientKey = import.meta.env.VITE_GEMINI_API_KEY
  if (clientKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: clientKey })
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are MediPass AI Health Assistant. Provide helpful, concise wellness guidance.\n\nUser Question: ${prompt}`,
      })
      if (response && response.text) {
        return response.text
      }
    } catch (clientError) {
      console.warn('Client Gemini call failed:', clientError.message)
    }
  }

  return "I am MediPass AI Health Assistant. I'm currently unable to connect to the AI model. Please ensure GEMINI_API_KEY is configured on your backend or contact your administrator."
}

const PatientChatbot = () => {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages, loading])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userPrompt = input.trim()
    const userMsg = {
      sender: 'user',
      text: userPrompt,
      time: dayjs().format('h:mma'),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const reply = await askAiAssistant(userPrompt)
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: reply, time: dayjs().format('h:mma') },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'Unable to respond right now. Please try again later.',
          time: dayjs().format('h:mma'),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="chat-wrapper">
      <div className="chat-main">
        <div className="chat-messages" ref={scrollRef}>
          <div className="chat-header">
            <div style={{ textAlign: 'center', width: '100%' }}>
              <h1>AI Health Assistant</h1>
              <p>Ask medical and wellness questions securely</p>
            </div>
          </div>

          <div className="chat-card">
            {messages.length === 0 && (
              <p className="welcome">
                👋 Hi! I’m your MediPass AI health assistant. Ask me about symptoms, medications, or general health.
              </p>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`message-row ${msg.sender}`}>
                {msg.sender === 'bot' && <img src={robotImg} className="avatar" alt="bot" />}
                <div className={`bubble ${msg.sender}`}>
                  <p>{msg.text}</p>
                  <span>{msg.time}</span>
                </div>
                {msg.sender === 'user' && <img src={userImg} className="avatar" alt="user" />}
              </div>
            ))}

            {loading && (
              <div className="loading">
                <img src={loadingGif} alt="loading" />
              </div>
            )}
          </div>
        </div>

        {/* Fixed input bar */}
        <div className="input-bar">
          <input
            placeholder="Ask a health question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage} disabled={loading || !input.trim()}>
            <IoSend size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default PatientChatbot
