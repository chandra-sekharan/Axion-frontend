'use client'

import { Chrome, Github, X } from 'lucide-react'

import { Button } from '@/src/components/ui/button'
import { Input } from '@/src/components/ui/input'

type AuthMode = 'signup' | 'signin'

interface AuthModalProps {
  mode: AuthMode
  open: boolean
  onClose: () => void
  onModeChange: (mode: AuthMode) => void
}

export default function AuthModal({ mode, open, onClose, onModeChange }: AuthModalProps) {
  if (!open) return null

  const isSignup = mode === 'signup'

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

          <div className='mt-5 space-y-2.5'>
            {isSignup ? (
              <Input
                type='text'
                placeholder='Username'
                className='h-10 rounded-[6px] border-white/8 bg-[#fefeff1a] px-3 text-sm text-white placeholder:text-white/28 focus-visible:ring-[#6d6d73] focus-visible:ring-offset-0'
              />
            ) : null}
            <Input
              type='email'
              placeholder='Email'
              className='h-10 rounded-[6px] border-white/8 bg-[#fefeff1a] px-3 text-sm text-white placeholder:text-white/28 focus-visible:ring-[#6d6d73] focus-visible:ring-offset-0'
            />
            <Input
              type='password'
              placeholder='Password'
              className='h-10 rounded-[6px] border-white/8 bg-[#fefeff1a] px-3 text-sm text-white placeholder:text-white/28 focus-visible:ring-[#6d6d73] focus-visible:ring-offset-0'
            />
          </div>

          <Button className='mt-4 h-9 w-full rounded-[6px] border border-white/6 bg-white text-sm text-black font-secondary hover:bg-white/92'>
            {isSignup ? 'Get Started' : 'Sign In'}
          </Button>

          <div className='my-4 flex items-center gap-3'>
            <div className='h-px flex-1 bg-white/8' />
            <span className='font-secondary text-xs uppercase tracking-[0.24em] text-white/30'>or</span>
            <div className='h-px flex-1 bg-white/8' />
          </div>

          <div className='space-y-3'>
            <Button
              variant='outline'
              className='h-9 w-full rounded-[6px] border-white/8 bg-[#fefeff1a] text-sm font-secondary text-white hover:bg-[#ffffff24]'
            >
              <Chrome className='h-4 w-4' />
              {isSignup ? 'Sign up with Google' : 'Continue with Google'}
            </Button>
            <Button
              variant='outline'
              className='h-9 w-full rounded-[6px] border-white/8 bg-[#fefeff1a] text-sm font-secondary text-white hover:bg-[#ffffff24]'
            >
              <Github className='h-4 w-4' />
              {isSignup ? 'Sign up with GitHub' : 'Continue with GitHub'}
            </Button>
          </div>

          <p className='mt-4 text-center font-secondary text-[13px] text-white/50'>
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type='button'
              onClick={() => onModeChange(isSignup ? 'signin' : 'signup')}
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
