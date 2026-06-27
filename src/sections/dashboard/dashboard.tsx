'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardSidebar from '@/src/components/dashboard/DashboardSidebar'
import PromptComposer from '@/src/components/dashboard/PromptComposer'
import { useProjectStore } from '@/store/useProjectStore'
import { useUserStore } from '@/store/useUserStore'

export default function DashboardSection() {
  const router = useRouter()
  const { createProject, isLoading } = useProjectStore()
  const token = useUserStore((state) => state.token)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (useUserStore.persist.hasHydrated()) {
      setHydrated(true)
      return
    }
    const unsubscribe = useUserStore.persist.onFinishHydration(() => {
      setHydrated(true)
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    if (!hydrated) return
    if (!token) {
      router.replace('/')
    }
  }, [hydrated, token, router])

  const handleSubmit = async (prompt: string , model: string) => {
    const projectId = await createProject({
      name: '',
      initialPrompt: prompt,
      projectModel: model,
    })
    if (projectId) {
      router.push(`/projects/${projectId}`)
    }
  }

  return (
    <div className='min-h-screen bg-[#111114] px-4 py-6 md:px-3 md:py-4'>
      <div className='mx-auto flex min-h-[calc(100vh-4rem)] gap-4'>
        <div className='basis-[18%] pb-4'>
          <DashboardSidebar />
        </div>

        <div className='basis-[90%]'>
          <div className='flex min-h-[calc(100vh-2rem)] flex-col rounded-[15px] border border-[#29292C] bg-[#131316] p-4' style={{backgroundImage: "url('/backgroundv1.png')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
            <div className='mt-auto mb-4 flex flex-col items-center justify-center gap-6'>
              <div className='w-full max-w-[50%] text-center'>
                <h1 className='font-primary text-3xl font-bold text-white mb-2'>
                  Build Apps with Axion
                </h1>
                <p className='font-secondary text-md text-[#5d5d6a]'>
                  Create Stunning Web Apps with AI-Powered Workflows
                </p>
              </div>
              <div className='w-full max-w-[50%]'>
                <PromptComposer onSubmit={handleSubmit} isSubmitting={isLoading} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
