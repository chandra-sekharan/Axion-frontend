'use client'

import { useState, useEffect } from 'react'
import { ArrowUp, ChevronsUpDown, Mic, Plus, SendHorizonal, Square } from 'lucide-react'
import { Button } from '@/src/components/ui/button'
import { useProjectStore } from '@/store/useProjectStore'
import { useUserStore } from '@/store/useUserStore'

const placeholderTexts = [
  'Describe what you want to build...',
  'Create a todo app with dark theme...',
  'Build a weather dashboard...',
  'Design a chat application...',
  'Make a portfolio website...'
]

type PromptComposerProps = {
  onSubmit?: (prompt: string , model: string) => Promise<void>
  isSubmitting?: boolean
  variant?: 'default' | 'project'
  projectId?: string
}

export default function PromptComposer({
  onSubmit,
  isSubmitting = false,
  variant = 'default',
  projectId
}: PromptComposerProps) {
  const { currentProject, fetchProjectById } = useProjectStore()
  const { user, token } = useUserStore()
  const [models, setModels] = useState<string[]>([])
  const [prompt, setPrompt] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [displayedPlaceholder, setDisplayedPlaceholder] = useState('')
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(true)
  const lockedProjectModel =
    projectId && currentProject?.id === projectId ? currentProject.projectModel : ''
  const activeModel = lockedProjectModel || selectedModel

  useEffect(() => {
    if (!user?.id || !token) return
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/models/${user.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const names = data.map((m: { modelName: string }) => m.modelName)
          setModels(names)
          setSelectedModel(names[0])
        }
      })
      .catch(() => {})
  }, [user?.id, token])

  useEffect(() => {
    if (!projectId || currentProject?.id === projectId) {
      return
    }

    void fetchProjectById(projectId)
  }, [projectId, currentProject?.id, fetchProjectById])

  useEffect(() => {
    if (variant === 'project') return

    const currentText = placeholderTexts[placeholderIndex]
    const typingDelay = 50
    const pauseDelay = 2500
    const deleteDelay = 30

    if (isTyping && charIndex < currentText.length) {
      const timeout = setTimeout(() => {
        setDisplayedPlaceholder(currentText.substring(0, charIndex + 1))
        setCharIndex(charIndex + 1)
      }, typingDelay)
      return () => clearTimeout(timeout)
    } else if (isTyping && charIndex === currentText.length) {
      const timeout = setTimeout(() => {
        setIsTyping(false)
        setCharIndex(currentText.length)
      }, pauseDelay)
      return () => clearTimeout(timeout)
    } else if (!isTyping && charIndex > 0) {
      const timeout = setTimeout(() => {
        setDisplayedPlaceholder(currentText.substring(0, charIndex - 1))
        setCharIndex(charIndex - 1)
      }, deleteDelay)
      return () => clearTimeout(timeout)
    } else if (!isTyping && charIndex === 0) {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderTexts.length)
      setIsTyping(true)
    }
  }, [charIndex, isTyping, placeholderIndex, variant])

  const handleMicClick = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        maxAlternatives: number
        onstart: (() => void) | null
        onend: (() => void) | null
        onerror: (() => void) | null
        onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
        start: () => void
      }
      webkitSpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        maxAlternatives: number
        onstart: (() => void) | null
        onend: (() => void) | null
        onerror: (() => void) | null
        onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
        start: () => void
      }
    }

    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition
    if (!Recognition) return

    const recognition = new Recognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? ''
      setPrompt((current) => (current ? `${current} ${transcript}`.trim() : transcript))
    }
    recognition.start()
  }

  const handleSubmit = async () => {
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt || isSubmitting) {
      return
    }

    setPrompt('')
    await onSubmit?.(trimmedPrompt, activeModel)
  }

  const handleKeyDown = async (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      await handleSubmit()
    }
  }

  return (
    <div className='rounded-[18px] bg-[#19191c] p-2'>
      <div className='flex flex-col gap-1 bg-[#2b2b30] rounded-[14px] p-2'>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={variant === 'project' ? 'Describe what you want to edit or modify...' : displayedPlaceholder}
          className='min-h-[76px] w-full resize-none rounded-[14px] bg-[#2b2b30] px-4 pt-3 pb-1 font-secondary text-sm leading-6 text-white outline-none placeholder:text-white/42'
        />

        <div className='flex flex-col gap-2 md:flex-row md:items-center md:justify-between'>
          <div className='flex items-center gap-2'>
            <button
              type='button'
              className='flex h-8 w-8 items-center justify-center rounded-[20px] bg-[#404048] text-white transition hover:bg-[#2a2a30] hover:text-white'
            >
              <Plus className='h-4 w-4' strokeWidth={2} />
            </button>

            {lockedProjectModel ? (
              <div className='flex h-8 items-center rounded-[18px] bg-[#404048] px-4 font-secondary text-[11px] text-white'>
                {lockedProjectModel}
              </div>
            ) : (
              <div className='relative'>
                <select
                  value={selectedModel}
                  onChange={(event) => setSelectedModel(event.target.value)}
                  className='h-8 appearance-none rounded-[18px] bg-[#404048] px-4 pr-8 font-secondary text-[11px] text-white outline-none transition'
                >
                  {models.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
                <span className='pointer-events-none absolute inset-y-0 right-3 flex items-center text-white'>
                  <ChevronsUpDown className='h-3.5 w-3.5' strokeWidth={1.8} />
                </span>
              </div>
            )}
          </div>

          <div className='flex items-center gap-2 self-end md:self-auto'>
            <button
              type="button"
              onClick={handleMicClick}
              className={`flex h-9 w-9 items-center justify-center rounded-[14px] transition
                ${isListening
                  ? 'text-white animate-mic-glow'
                  : 'text-white hover:bg-[#2a2a30]'
                }`}
            >
              <Mic className="h-4 w-4" strokeWidth={2} />
            </button>
            {variant === 'project' ? (
              <button
                type='button'
                onClick={handleSubmit}
                disabled={!prompt.trim() || isSubmitting}
                className={`flex h-9 w-9 items-center justify-center bg-white text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSubmitting ? 'rounded-lg' : 'rounded-full'
                }`}
              >
                {isSubmitting ? (
                  <Square className='h-3.5 w-3.5' fill='currentColor' strokeWidth={0} />
                ) : (
                  <ArrowUp className='h-4 w-4' strokeWidth={2.5} />
                )}
              </button>
            ) : (
              <Button
                type='button'
                onClick={handleSubmit}
                disabled={!prompt.trim() || isSubmitting}
                className='h-9 rounded-[14px] bg-[#404048] px-5 font-secondary text-sm text-white disabled:cursor-not-allowed disabled:opacity-60'
              >
                <SendHorizonal className='h-4 w-4' />
                {isSubmitting ? 'Building...' : 'Build Now'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
