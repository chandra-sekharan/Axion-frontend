'use client'

import { AppWindow, Palette, BrainCircuit, Rocket } from 'lucide-react'
import Robot from '@/public/axion_robot.png'
import Header from '@/src/components/header/Header'

export default function Homepage() {
  return (
    <div className='bg-[#000000] min-h-screen w-full relative overflow-hidden '>
      <Header />
      <div className='container min-h-[calc(100vh-38px)] mx-auto px-4 py-16 flex relative top-[50px] flex-col md:flex-row items-center justify-between gap-8'>
        <div className='relative z-50 flex flex-col flex-1 w-full max-w-4xl items-start px-6 py-7 md:-translate-y-4 md:pl-12 md:pr-8 lg:-translate-y-6 lg:pl-16 lg:pr-10'>
          <span className='mb-5 inline-flex w-fit rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-white/65 backdrop-blur-sm'>
            AI Native Desktop
          </span>
          <h1 className='font-primary text-[2rem] font-semibold leading-tight text-transparent md:text-[4rem] bg-gradient-to-r from-[#8b5cf6] via-[#a855f7] to-[#e9d5ff] bg-clip-text'>
            Build desktop apps using AI
          </h1>
          <p className='mt-6 max-w-xl font-secondary text-sm leading-7 text-[#ddd6fe] md:text-base'>
            Shape ambitious desktop ideas into sleek, intelligent products with AI guiding every interaction,
            workflow, and detail with speed.
          </p>
          <p className='mt-3 max-w-xl font-secondary text-sm leading-7 text-[#c4b5fd] md:text-base'>
            Create experiences that feel modern, efficient, and deeply crafted for teams that want to build
            faster without losing precision.
          </p>
        </div>

        <div className='relative flex flex-1 items-end justify-center'>
          <div className='relative w-3/4 aspect-square bg-[#491d76] rounded-full flex items-end justify-center shadow-[0_0_50px_rgba(82,38,127,0.8)]'>
            <div className='absolute inset-0 flex items-center justify-center z-50 bottom-0'>
              <img src={Robot.src} className='relative top-[10px] left-[-40px]' style={{transform:'scale(1.4)'}} />
            </div>
            <div className='relative w-[85%] aspect-square bg-[#401861] rounded-full flex items-end justify-center'>
              <div className='w-[85%] aspect-square bg-[#431b6b] rounded-full'></div>
            </div>
          </div>
          <div className='absolute left-[2%] top-[10%] z-[60] hidden md:block'>
            <div className='relative flex items-center gap-3 rounded-[22px] border border-[#d8b4fe]/20 bg-gradient-to-br from-[#12071f]/90 via-[#4c1d95]/45 to-[#f5f3ff]/10 px-3 py-3 shadow-[0_16px_38px_rgba(76,29,149,0.22)] backdrop-blur-xl'>
              <div className='flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#c4b5fd]/20 bg-gradient-to-br from-[#12071f] via-[#4c1d95] to-[#8b5cf6] text-sm text-white shadow-[0_10px_24px_rgba(99,102,241,0.18)]'>
                <AppWindow className='h-5 w-5' strokeWidth={2.1} />
              </div>
              <div className='text-left'>
                <p className='font-secondary text-[10px] uppercase tracking-[0.2em] leading-none text-white/40'>App Builder</p>
                <p className='font-secondary mt-1 text-xs leading-4 text-[#f3e8ff]'>Create Electron apps</p>
              </div>
            </div>
          </div>
          <div className='absolute right-[0%] top-[16%] z-[60] hidden lg:block'>
            <div className='relative flex items-center gap-3 rounded-[22px] border border-[#d8b4fe]/20 bg-gradient-to-br from-[#12071f]/90 via-[#4c1d95]/45 to-[#f5f3ff]/10 px-3 py-3 shadow-[0_16px_38px_rgba(76,29,149,0.22)] backdrop-blur-xl'>
              <div className='flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#c4b5fd]/20 bg-gradient-to-br from-[#12071f] via-[#4c1d95] to-[#8b5cf6] text-sm text-white shadow-[0_10px_24px_rgba(99,102,241,0.18)]'>
                <Palette className='h-5 w-5' strokeWidth={2.1} />
              </div>
              <div className='text-left'>
                <p className='font-secondary text-[10px] uppercase tracking-[0.2em] leading-none text-white/40'>UI / UX</p>
                <p className='font-secondary mt-1 text-xs leading-4 text-[#f5d0fe]'>Design desktop flows</p>
              </div>
            </div>
          </div>
          <div className='absolute bottom-[14%] left-[6%] z-[60] hidden md:block'>
            <div className='relative flex items-center gap-3 rounded-[22px] border border-[#d8b4fe]/20 bg-gradient-to-br from-[#12071f]/90 via-[#4c1d95]/45 to-[#f5f3ff]/10 px-3 py-3 shadow-[0_16px_38px_rgba(76,29,149,0.22)] backdrop-blur-xl'>
              <div className='flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#c4b5fd]/20 bg-gradient-to-br from-[#12071f] via-[#4c1d95] to-[#8b5cf6] text-sm text-white shadow-[0_10px_24px_rgba(99,102,241,0.18)]'>
                <BrainCircuit className='h-5 w-5' strokeWidth={2.1} />
              </div>
              <div className='text-left'>
                <p className='font-secondary text-[10px] uppercase tracking-[0.2em] leading-none text-white/40'>Model Access</p>
                <p className='font-secondary mt-1 text-xs leading-4 text-[#dbeafe]'>Explore free AI models</p>
              </div>
            </div>
          </div>
          <div className='absolute bottom-[8%] right-[2%] z-[60] hidden lg:block'>
            <div className='relative flex items-center gap-3 rounded-[22px] border border-[#d8b4fe]/20 bg-gradient-to-br from-[#12071f]/90 via-[#4c1d95]/45 to-[#f5f3ff]/10 px-3 py-3 shadow-[0_16px_38px_rgba(76,29,149,0.22)] backdrop-blur-xl'>
              <div className='flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#c4b5fd]/20 bg-gradient-to-br from-[#12071f] via-[#4c1d95] to-[#8b5cf6] text-sm text-white shadow-[0_10px_24px_rgba(99,102,241,0.18)]'>
                <Rocket className='h-5 w-5' strokeWidth={2.1} />
              </div>
              <div className='text-left'>
                <p className='font-secondary text-[10px] uppercase tracking-[0.2em] leading-none text-white/40'>Workflow</p>
                <p className='font-secondary mt-1 text-xs leading-4 text-[#dcfce7]'>Ship faster with AI</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className='pointer-events-none absolute left-[10%] top-[10%] h-56 w-56 rounded-full bg-[#7c3aed]/10 blur-3xl'></div>
      <div className='pointer-events-none absolute right-[14%] top-[12%] h-44 w-44 rounded-full bg-[#a855f7]/10 blur-3xl'></div>
      <div className='absolute w-[300px] h-[300px] bg-[#1C0D2A] rounded-full bottom-[-120px] left-[-110px]'></div>
    </div>
  )
}
