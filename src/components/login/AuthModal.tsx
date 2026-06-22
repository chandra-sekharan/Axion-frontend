'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2 } from 'lucide-react'

import { useUserStore } from '@/store/useUserStore'
import { useSnackbarStore } from '@/store/useSnackbarStore'

type AuthMode = 'signup' | 'signin'

interface AuthModalProps {
  mode: AuthMode
  open: boolean
  onClose: () => void
  onModeChange: (mode: AuthMode) => void
}

export default function AuthModal({ mode, open, onClose, onModeChange }: AuthModalProps) {
  const router = useRouter()
  const login = useUserStore((state) => state.login)
  const register = useUserStore((state) => state.register)
  const isLoading = useUserStore((state) => state.isLoading)
  const show = useSnackbarStore((state) => state.show)

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (!open) return null

  const isSignup = mode === 'signup'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response: any = isSignup
        ? await register(username, email, password)
        : await login(email, password)

      if (response.success) {
        show(response.message || (isSignup ? 'Account created! Welcome to Axion.' : 'Welcome back!'), 'success')
        setUsername('')
        setEmail('')
        setPassword('')
        onClose()
        router.push('/dashboard')
      } else {
        show(response.message || 'Something went wrong. Please try again.', 'error')
      }
    } catch (err) {
      show(err instanceof Error ? err.message : 'Authentication failed. Please try again.', 'error')
    }
  }

  const switchMode = () => {
    onModeChange(isSignup ? 'signin' : 'signup')
    setUsername('')
    setEmail('')
    setPassword('')
  }

  return (
    <div
      className='fixed inset-0 z-[120] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm'
      onClick={onClose}
    >
      <div
        className='relative w-full max-w-[400px] overflow-hidden rounded-2xl bg-[#111113] shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_32px_80px_rgba(0,0,0,0.7)]'
        onClick={(e) => e.stopPropagation()}
      >
        {/* top gradient line */}
        <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent' />

        <button
          type='button'
          onClick={onClose}
          className='absolute right-4 top-4 z-10 flex h-7 w-7 items-center justify-center rounded-full text-white/30 transition hover:bg-white/8 hover:text-white/70'
        >
          <X className='h-3.5 w-3.5' />
        </button>

        <div className='px-8 pb-8 pt-9'>
          {/* logo */}
          <div className='flex justify-center'>
            <div className='flex h-12 w-12 items-center justify-center rounded-[14px] bg-white/6 shadow-[0_0_0_1px_rgba(255,255,255,0.1)]'>
              <img src='/logo.png' alt='Axion' className='h-7 w-7 object-contain' />
            </div>
          </div>

          {/* heading */}
          <div className='mt-5 text-center'>
            <h2 className='font-primary text-[1.55rem] leading-tight text-white'>
              {isSignup ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className='mt-1.5 font-secondary text-[13px] text-white/40'>
              {isSignup ? 'Start building with Axion AI' : 'Sign in to continue to Axion'}
            </p>
          </div>

          {/* form */}
          <form onSubmit={handleSubmit} className='mt-7 space-y-3'>
            {isSignup && (
              <div className='space-y-1'>
                <label className='font-secondary text-[11px] font-medium uppercase tracking-[0.12em] text-white/35'>
                  Username
                </label>
                <input
                  type='text'
                  placeholder='your_username'
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isLoading}
                  className='h-10 w-full rounded-[10px] border border-white/8 bg-white/5 px-3.5 font-secondary text-sm text-white outline-none placeholder:text-white/22 transition focus:border-white/20 focus:bg-white/7 disabled:opacity-50'
                />
              </div>
            )}

            <div className='space-y-1'>
              <label className='font-secondary text-[11px] font-medium uppercase tracking-[0.12em] text-white/35'>
                Email
              </label>
              <input
                type='email'
                required
                placeholder='you@example.com'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className='h-10 w-full rounded-[10px] border border-white/8 bg-white/5 px-3.5 font-secondary text-sm text-white outline-none placeholder:text-white/22 transition focus:border-white/20 focus:bg-white/7 disabled:opacity-50'
              />
            </div>

            <div className='space-y-1'>
              <label className='font-secondary text-[11px] font-medium uppercase tracking-[0.12em] text-white/35'>
                Password
              </label>
              <input
                type='password'
                required
                placeholder='••••••••'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className='h-10 w-full rounded-[10px] border border-white/8 bg-white/5 px-3.5 font-secondary text-sm text-white outline-none placeholder:text-white/22 transition focus:border-white/20 focus:bg-white/7 disabled:opacity-50'
              />
            </div>

            <button
              type='submit'
              disabled={isLoading}
              className='mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-white font-secondary text-sm font-medium text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-55'
            >
              {isLoading ? (
                <>
                  <Loader2 className='h-4 w-4 animate-spin' />
                  {isSignup ? 'Creating account...' : 'Signing in...'}
                </>
              ) : (
                isSignup ? 'Create account' : 'Sign in'
              )}
            </button>
          </form>

          {/* switch mode */}
          <p className='mt-6 text-center font-secondary text-[13px] text-white/35'>
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type='button'
              onClick={switchMode}
              className='text-white/70 underline underline-offset-2 transition hover:text-white'
            >
              {isSignup ? 'Sign in' : 'Create one'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
