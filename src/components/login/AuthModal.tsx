'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Chrome, Github, X, Loader } from 'lucide-react'

import { Button } from '@/src/components/ui/button'
import { Input } from '@/src/components/ui/input'
import { useUserStore } from '@/store/useUserStore'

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

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (!open) return null

  const isSignup = mode === 'signup'

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        try {
          const response:any = isSignup
            ? await register(username, email, password)
            : await login(email, password)

          if (response.status === 200) {
            setUsername('')
            setEmail('')
            setPassword('')
            setError('')
            onClose()
            router.push('/dashboard')
          } else {
            setError(response.message || 'Something went wrong. Please try again.')
          }

        } catch (err) {
          const errorMessage =
            err instanceof Error
              ? err.message
              : 'Authentication failed. Please try again.'

          setError(errorMessage)
          console.error('Auth error:', err)
        }
      }

  return (
    <div
      className='fixed inset-0 z-[120] flex items-center justify-center bg-black/72 px-4 backdrop-blur-md'
      onClick={onClose}
    >
      <div
        className='relative w-full max-w-[380px] overflow-hidden rounded-[24px] border border-white/10 bg-[#1e1e21] p-5 shadow-[0_30px_90px_rgba(0,0,0,0.5)]'
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type='button'
          onClick={onClose}
          className='absolute right-4 top-4 z-20 flex h-8 w-8 cursor-pointer items-center justify-center bg-transparent text-white/55 transition hover:text-white'
        >
          <X className='h-4 w-4' />
        </button>

        <div className='relative z-10'>
          <div className='flex justify-center'>
            <img src='/logo.png' alt='Axion AI Logo' className='h-12 w-12 rounded-xl object-contain' />
          </div>
          <h2 className='mt-4 text-center font-primary text-[1.7rem] text-white'>
            {isSignup ? 'Create your workspace' : 'Welcome back'}
          </h2>

          {error && (
            <div className='mt-4 rounded-lg bg-red-500/10 border border-red-500/30 p-3'>
              <p className='text-sm text-red-400'>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className='mt-5'>
            <div className='space-y-2.5'>
              {isSignup ? (
                <Input
                  type='text'
                  placeholder='Username'
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isLoading}
                  className='h-10 rounded-[6px] border-white/8 bg-[#fefeff1a] px-3 text-sm text-white placeholder:text-white/28 focus-visible:ring-[#6d6d73] focus-visible:ring-offset-0 disabled:opacity-50'
                />
              ) : null}
              <Input
                type='email'
                required
                placeholder='Email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className='h-10 rounded-[6px] border-white/8 bg-[#fefeff1a] px-3 text-sm text-white placeholder:text-white/28 focus-visible:ring-[#6d6d73] focus-visible:ring-offset-0 disabled:opacity-50'
              />
              <Input
                type='password'
                required
                placeholder='Password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className='h-10 rounded-[6px] border-white/8 bg-[#fefeff1a] px-3 text-sm text-white placeholder:text-white/28 focus-visible:ring-[#6d6d73] focus-visible:ring-offset-0 disabled:opacity-50'
              />
            </div>

            <Button
              type='submit'
              disabled={isLoading}
              className='mt-4 h-9 w-full rounded-[6px] border border-white/6 bg-white text-sm text-black font-secondary hover:bg-white/92 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
            >
              {isLoading && <Loader className='h-4 w-4 animate-spin' />}
              {isSignup ? 'Get Started' : 'Sign In'}
            </Button>
          </form>

          <div className='my-4 flex items-center gap-3'>
            <div className='h-px flex-1 bg-white/8' />
            <span className='font-secondary text-xs uppercase tracking-[0.24em] text-white/30'>or</span>
            <div className='h-px flex-1 bg-white/8' />
          </div>

          <div className='space-y-3'>
            <Button
              type='button'
              disabled={isLoading}
              variant='outline'
              className='h-9 w-full rounded-[6px] border-white/8 bg-[#fefeff1a] text-sm font-secondary text-white hover:bg-[#ffffff24] disabled:opacity-50'
            >
              <Chrome className='h-4 w-4' />
              {isSignup ? 'Sign up with Google' : 'Continue with Google'}
            </Button>
            <Button
              type='button'
              disabled={isLoading}
              variant='outline'
              className='h-9 w-full rounded-[6px] border-white/8 bg-[#fefeff1a] text-sm font-secondary text-white hover:bg-[#ffffff24] disabled:opacity-50'
            >
              <Github className='h-4 w-4' />
              {isSignup ? 'Sign up with GitHub' : 'Continue with GitHub'}
            </Button>
          </div>

          <p className='mt-4 text-center font-secondary text-[13px] text-white/50'>
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type='button'
              onClick={() => {
                onModeChange(isSignup ? 'signin' : 'signup')
                setError('')
                setUsername('')
                setEmail('')
                setPassword('')
              }}
              className='text-white transition hover:opacity-75'
            >
              {isSignup ? 'Sign in' : 'Create one'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
