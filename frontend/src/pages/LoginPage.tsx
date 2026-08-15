import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, Lock, User } from 'lucide-react'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) {
      toast.error('Please enter credentials')
      return
    }
    setIsLoading(true)
    try {
      const res = await authApi.login({ username, password })
      // Build a User object from the flat backend response
      const user = {
        id: res.user_id,
        username: res.username,
        email: '',
        role: res.role,
        full_name: res.username,
      }
      setAuth(user, res.access_token)
      toast.success(`Welcome, ${res.username}!`)
      navigate('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Invalid credentials'
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  const fillDemo = (u: string, p: string) => {
    setUsername(u)
    setPassword(p)
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex flex-col items-center justify-center p-4">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 border border-blue-500/30 rounded-2xl mb-4">
            <Shield size={32} className="text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-[#f9fafb] tracking-tight">SAFEGUARD AI</h1>
          <p className="text-[#6b7280] text-sm mt-1 leading-relaxed">
            See Risk. Predict Danger. Protect Workers.
          </p>
        </div>

        {/* Form */}
        <div className="bg-[#111827] border border-[#374151] rounded-2xl p-6 shadow-2xl">
          <h2 className="text-[#f9fafb] font-semibold text-sm mb-5">Sign in to Command Center</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[#9ca3af] text-xs font-medium block mb-1.5">Username</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#1f2937] border border-[#374151] focus:border-blue-500/60 rounded-lg pl-9 pr-4 py-2.5 text-[#f9fafb] text-sm outline-none transition-colors placeholder-[#4b5563]"
                  placeholder="Enter username"
                  autoComplete="username"
                />
              </div>
            </div>
            <div>
              <label className="text-[#9ca3af] text-xs font-medium block mb-1.5">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1f2937] border border-[#374151] focus:border-blue-500/60 rounded-lg pl-9 pr-10 py-2.5 text-[#f9fafb] text-sm outline-none transition-colors placeholder-[#4b5563]"
                  placeholder="Enter password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#9ca3af]"
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 bg-[#111827] border border-[#374151] rounded-xl p-4">
          <p className="text-[#6b7280] text-xs font-medium mb-2 uppercase tracking-wider">
            Demo Credentials
          </p>
          <div className="space-y-1.5">
            {[
              { role: 'Admin', u: 'admin', p: 'admin123' },
              { role: 'Safety Officer', u: 'officer', p: 'officer123' },
              { role: 'Supervisor', u: 'supervisor', p: 'supervisor123' },
            ].map(({ role, u, p }) => (
              <button
                key={u}
                onClick={() => fillDemo(u, p)}
                className="w-full flex items-center justify-between px-3 py-2 bg-[#1f2937] hover:bg-[#374151] rounded-lg text-xs transition-colors"
              >
                <span className="text-[#9ca3af]">{role}</span>
                <span className="font-mono text-blue-400">
                  {u}/{p}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[#4b5563] text-xs mt-6">
          Ankleshwar Industrial Region • Gujarat, India
          <br />
          Smart Worker Safety & Fatigue Risk Detection
        </p>
      </div>
    </div>
  )
}
