 'use client'

import { useState } from 'react'

import AuthModal from '@/components/login/AuthModal'
import { Button } from '@/src/components/ui/button'

type AuthMode = 'signup' | 'signin'

const Header: React.FC = () => {
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode>('signup')

  const openAuthModal = (mode: AuthMode) => {
    setAuthMode(mode)
    setAuthModalOpen(true)
  }

  return (
    <>
      <header className="fixed w-full bg-black text-white py-[10px] px-6 flex items-center justify-between top-0 left-0 right-0 z-50">
        <div className="w-full bg-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Axion AI Logo" className="h-8 w-8 mr-2" />
            <h1 className="text-xl font-bold font-primary">Axion AI</h1>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => openAuthModal('signin')}
              className="h-9 rounded-md border-white/12 !bg-transparent px-4 font-secondary text-white shadow-none hover:text-white hover:!bg-white/[0.06]"
            >
              Sign In
            </Button>
            <Button
              size="sm"
              onClick={() => openAuthModal('signup')}
              className="h-9 rounded-md border border-[#9333ea] bg-[#9333ea] px-4 font-secondary text-white hover:bg-[#7e22ce]"
            >
              Get Started
            </Button>
          </div>
        </div>
        <div className="pointer-events-none hidden absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-purple-500/60 to-transparent" />
      </header>
      <AuthModal
        open={authModalOpen}
        mode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onModeChange={setAuthMode}
      />
    </>
  );
}

export default Header;
        
