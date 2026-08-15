import { useState, useRef, useEffect } from 'react'
import { X, MessageSquare, Send, Zap } from 'lucide-react'
import { analyticsApi } from '../../api/analytics'
import { LoadingSpinner } from '../common/LoadingSpinner'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const QUICK_QUESTIONS = [
  'Which zone is most dangerous?',
  'Why is W-104 high risk?',
  'Show workers with fatigue > 70',
  'Most common violations this week',
  'Active critical incidents',
  'PPE compliance summary',
]

interface SafetyAssistantProps {
  onClose: () => void
}

export default function SafetyAssistant({ onClose }: SafetyAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content:
        "Hello! I'm the SAFEGUARD AI Safety Assistant. I can answer questions about worker safety, risk levels, PPE compliance, incidents, and more. How can I help you?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (question: string) => {
    if (!question.trim() || isLoading) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    try {
      const result = await analyticsApi.query(question)
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.answer,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMsg])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content:
            'I encountered an error retrieving that information. Please try again or check the Analytics page.',
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-[#111827] border-l border-[#374151] flex flex-col shadow-2xl z-50 animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-500/10 rounded-lg">
            <MessageSquare size={15} className="text-blue-400" />
          </div>
          <div>
            <p className="text-[#f9fafb] font-semibold text-sm">Safety Assistant</p>
            <p className="text-[#6b7280] text-[10px]">Powered by SAFEGUARD AI Analytics Engine</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-[#6b7280] hover:text-[#f9fafb] transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-500/20 border border-blue-500/30 text-[#f9fafb]'
                  : 'bg-[#1f2937] border border-[#374151] text-[#e5e7eb]'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-1 mb-1">
                  <Zap size={10} className="text-blue-400" />
                  <span className="text-blue-400 text-[10px] font-medium">SAFEGUARD AI</span>
                </div>
              )}
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#1f2937] border border-[#374151] rounded-xl px-3 py-2 flex items-center gap-2">
              <LoadingSpinner size="sm" />
              <span className="text-[#6b7280] text-xs">Analyzing safety data...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick questions */}
      <div className="px-4 py-2 border-t border-[#374151]">
        <p className="text-[#6b7280] text-[10px] uppercase tracking-wider mb-2">Quick Questions</p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              disabled={isLoading}
              className="text-[10px] px-2 py-1 bg-[#1f2937] border border-[#374151] hover:border-blue-500/40 hover:text-blue-400 text-[#9ca3af] rounded-full transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-[#374151]">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
            placeholder="Ask about worker safety..."
            className="flex-1 bg-[#1f2937] border border-[#374151] focus:border-blue-500/50 rounded-lg px-3 py-2 text-sm text-[#f9fafb] placeholder-[#6b7280] outline-none transition-colors"
            disabled={isLoading}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-blue-500 rounded-lg text-white transition-colors"
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
