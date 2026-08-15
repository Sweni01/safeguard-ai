import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import SafetyAssistant from '../ai/SafetyAssistant'

export function AppLayout() {
  const [aiOpen, setAiOpen] = useState(false)

  return (
    <div className="flex h-screen bg-[#0a0e1a] overflow-hidden">
      <Sidebar onOpenAI={() => setAiOpen(true)} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
      {aiOpen && <SafetyAssistant onClose={() => setAiOpen(false)} />}
    </div>
  )
}
