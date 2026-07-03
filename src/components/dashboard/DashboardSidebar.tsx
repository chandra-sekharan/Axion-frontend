'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronDown, Code2, FolderKanban, LayoutGrid, Linkedin, LogOut, Mail, PanelsTopLeft, Sparkles, User, Users, X } from 'lucide-react'
import { useProjectStore } from '@/store/useProjectStore'
import { useUserStore } from '@/store/useUserStore'
import { useUserManagementStore } from '@/store/useUserManagementStore'
import { useCreditStore } from '@/store/useCreditStore'

const baseMenuItems = [
  { label: 'Dashboard', icon: LayoutGrid, href: '/dashboard' },
  { label: 'Projects', icon: FolderKanban, href: '/projects' },
  { label: 'Templates', icon: PanelsTopLeft, href: '/templates' },
]

const adminMenuItems = [
  { label: 'Users', icon: Users, href: '/users' },
]

export default function DashboardSidebar() {
  const user = useUserStore((state) => state.user)
  const logout = useUserStore((state) => state.logout)
  const userInitial = (user?.username || user?.email || 'A').charAt(0).toUpperCase()
  const userEmail = user?.email || 'account@axion.ai'
  const userName = user?.username || 'Axion User'
  const userPlan = user && user.userPlan
  const pathname = usePathname()
  const router = useRouter()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false)
  const { creditsByUserId, getUserCredits, isLoading: creditsLoading } = useCreditStore()
  const { projects, fetchProjects, setCurrentProject } = useProjectStore()
  const { getUser, isLoading: userLoading } = useUserManagementStore()
  const recentProjects = projects.slice(0, 3)
  const userCredits = user?.id ? creditsByUserId[user.id] : null
  const userEnabled = user && 'enabled' in user ? user.enabled !== false : true
  const balanceCredits = userCredits?.balanceCredits ?? userCredits?.remainingCredits ?? 0
  const totalToppedUpCredits = userCredits?.totalToppedUpCredits ?? userCredits?.credits ?? 0
  const totalSpentCredits = userCredits?.totalSpentCredits ?? userCredits?.usedCredits ?? 0
  const remainingCredits = Math.max(balanceCredits - totalSpentCredits, 0)
  



  useEffect(() => {
    if (!user?.id || projects.length > 0) {
      return
    }

    void fetchProjects(user.id)
  }, [fetchProjects, projects.length, user?.id])

  useEffect(() => {
    if (!user?.id || creditsByUserId[user.id]) return
    void getUserCredits(user.id)
  }, [user?.id])

  const handleOpenProfile = () => {
    setIsProfileOpen(true)

    if (!user?.id) {
      return
    }

    void getUser(user.id)
    void getUserCredits(user.id)
  }

  const handleLogout = () => {
    logout()
    router.replace('/')
  }

  return (
    <>
      <aside className='flex h-full min-h-[calc(100vh-8rem)] w-full flex-col justify-between rounded-[20px] bg-[#111114]'>
        <div>
          <div className='flex items-start gap-3 pb-2'>
            <div className='flex h-12 w-12 shrink-0 items-start justify-center rounded-[8px]'>
              <img src='/logo.png' alt='Axion Logo' className='h-9 w-9 object-contain' />
            </div>
            <div>
              <p className='font-primary text-[1.3rem] text-white'>Axion AI</p>
            </div>
          </div>

          <div className='mb-5 rounded-[12px] border border-[#29292C] bg-[#1b1b1f] p-3'>
            <div className='flex items-center gap-2.5'>
              <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#232329] text-[#9b7fe8]'>
                <Code2 className='h-4 w-4' strokeWidth={2} />
              </span>
              <div className='min-w-0'>
                <p className='truncate font-secondary text-[12.5px] font-medium text-white'>Contact Developer</p>
                <p className='truncate font-secondary text-[11px] text-[#6f6f79]'>Feedback, support or credits</p>
              </div>
            </div>
            <div className='mt-3 grid grid-cols-2 gap-2'>
              <a
                href='mailto:chandrsekharan.cs@gmail.com'
                title='Email the developer'
                className='flex items-center justify-center gap-1.5 rounded-[8px] bg-[#232329] py-2 font-secondary text-[11px] text-[#a3a3ac] transition hover:bg-[#2b2b30] hover:text-white'
              >
                <Mail className='h-[14px] w-[14px]' strokeWidth={2} />
                Email
              </a>
              <a
                href='https://in.linkedin.com/in/chandra-shekar-chevula-16a7b5234'
                target='_blank'
                rel='noopener noreferrer'
                title='Connect on LinkedIn'
                className='flex items-center justify-center gap-1.5 rounded-[8px] bg-[#232329] py-2 font-secondary text-[11px] text-[#a3a3ac] transition hover:bg-[#2b2b30] hover:text-white'
              >
                <Linkedin className='h-[14px] w-[14px]' strokeWidth={2} />
                LinkedIn
              </a>
            </div>
          </div>

          <nav className='mt-5 space-y-2'>
            {[...baseMenuItems, ...(user?.admin ? adminMenuItems : [])].map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              const isTemplates = item.label === 'Templates'

              if (isTemplates) {
                return (
                  <button
                    key={item.label}
                    type='button'
                    onClick={() => setIsTemplatesOpen(true)}
                    className='flex w-full items-center gap-3 rounded-[8px] p-[8px] text-left transition text-[#a3a3ac] hover:bg-white/[0.03] hover:text-white'
                  >
                    <span className='flex h-5 w-5 shrink-0 items-center justify-center'>
                      <Icon className='h-[18px] w-[18px]' strokeWidth={2} />
                    </span>
                    <span className='font-secondary text-[13px]'>{item.label}</span>
                    <span className='ml-auto rounded-full bg-[#1e1a2e] px-2 py-0.5 font-secondary text-[10px] text-[#9b7fe8]'>
                      Soon
                    </span>
                  </button>
                )
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex w-full items-center gap-3 rounded-[8px] p-[8px] text-left transition ${
                    isActive ? 'bg-[#2b2b30] text-white' : 'text-[#a3a3ac] hover:bg-white/[0.03] hover:text-white'
                  }`}
                >
                  <span className='flex h-5 w-5 shrink-0 items-center justify-center'>
                    <Icon className='h-[18px] w-[18px]' strokeWidth={2} />
                  </span>
                  <span className='font-secondary text-[13px]'>
                    {item.label}
                  </span>
                </Link>
              )
            })}
          </nav>

          <div className='my-4 h-px bg-[#29292C]'></div>

          <div className='mt-4'>
            <p className='mb-3 font-secondary text-xs pl-[8px] text-[#a3a3ac] tracking-wider'>Recents</p>
            <div>
              {recentProjects.length > 0 ? (
                recentProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    onClick={() => setCurrentProject(project.id)}
                    className='block w-full rounded-[8px] m-0 p-[8px] text-left transition hover:bg-white/[0.03]'
                  >
                    <p className='truncate font-secondary text-[12px] text-white'>
                      {project.name || 'Untitled Project'}
                    </p>
                  </Link>
                ))
              ) : (
                <p className='px-[8px] py-2 font-secondary text-[12px] text-[#6f6f79]'>
                  No recent projects
                </p>
              )}
            </div>
          </div>
        </div>

        <button
          type='button'
          onClick={handleOpenProfile}
          className='w-full rounded-[12px] border border-[#29292C] px-2.5 py-1.5 text-left transition hover:bg-white/[0.03]'
        >
          <div className='flex items-center gap-3'>
            <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#232329] font-secondary text-sm text-white'>
              {userInitial}
            </div>
            <div className='min-w-0 flex-1'>
              <p className='truncate font-secondary text-[13px] text-[#a3a3ac]'>{userEmail}</p>
            </div>
            <span className='inline-flex items-center rounded-full bg-[#102417] px-2 py-0.5 font-secondary text-[11px] capitalize text-[#4ade80]'>
              {userPlan}
            </span>
            <ChevronDown className='h-4 w-4 shrink-0 text-[#a3a3ac]' strokeWidth={2} />
          </div>
        </button>
      </aside>

      {isTemplatesOpen ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4'>
          <div className='relative w-full max-w-sm rounded-[12px] border border-[#29292C] bg-[#131316] p-6 shadow-2xl text-center'>
            <button
              type='button'
              onClick={() => setIsTemplatesOpen(false)}
              className='absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[8px] text-[#a3a3ac] transition hover:bg-white/[0.05] hover:text-white'
              title='Close'
            >
              <X size={17} />
            </button>
            <div className='mb-4 flex items-center justify-center'>
              <div className='flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#1e1a2e]'>
                <Sparkles className='h-6 w-6 text-[#9b7fe8]' strokeWidth={1.5} />
              </div>
            </div>
            <h2 className='font-primary text-lg font-semibold text-white'>Not Available</h2>
            <p className='mt-2 font-secondary text-sm text-[#8f8f9b]'>
              Templates are not available at the moment. We're working on it and will be live soon.
            </p>
            <button
              type='button'
              onClick={() => setIsTemplatesOpen(false)}
              className='mt-6 w-full rounded-[10px] bg-[#1e1a2e] px-4 py-2.5 font-secondary text-sm text-[#9b7fe8] transition hover:bg-[#29233d]'
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}

      {isProfileOpen ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4'>
          <div className='w-full max-w-md rounded-[12px] border border-[#29292C] bg-[#131316] p-5 shadow-2xl'>
            <div className='mb-5 flex items-start justify-between gap-4'>
              <div className='flex items-center gap-3'>
                <div className='flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#232329] text-white'>
                  <User size={20} />
                </div>
                <div>
                  <h2 className='font-primary text-xl font-semibold text-white'>User Profile</h2>
                  <p className='font-secondary text-xs text-[#8f8f9b]'>
                    Read-only account and credit details.
                  </p>
                </div>
              </div>
              <button
                type='button'
                onClick={() => setIsProfileOpen(false)}
                className='flex h-8 w-8 items-center justify-center rounded-[8px] text-[#a3a3ac] transition hover:bg-white/[0.05] hover:text-white'
                title='Close profile'
              >
                <X size={17} />
              </button>
            </div>

            <div className='space-y-4'>
              <div className='rounded-[10px] border border-[#29292C] bg-[#18181B] p-4'>
                <p className='mb-3 font-secondary text-xs text-[#8f8f9b]'>User Details</p>
                <div className='space-y-3'>
                  <ProfileRow label='Name' value={userName} />
                  <ProfileRow label='Email' value={userEmail} />
                  <ProfileRow label='User Id' value={user?.id || 'Not available'} />
                  <ProfileRow label='Plan' value={String(userPlan)} />
                  <ProfileRow label='Status' value={userEnabled ? 'Enabled' : 'Disabled'} />
                </div>
              </div>

              <div className='rounded-[10px] border border-[#29292C] bg-[#18181B] p-4'>
                <p className='mb-3 font-secondary text-xs text-[#8f8f9b]'>Credits</p>
                <div className='grid grid-cols-2 gap-3'>
                  <CreditBox label='Balance' value={balanceCredits} />
                  <CreditBox label='Top Up' value={totalToppedUpCredits} />
                  <CreditBox label='Used' value={totalSpentCredits} />
                  <CreditBox label='Remaining' value={remainingCredits} />
                </div>
              </div>

              {userLoading || creditsLoading ? (
                <p className='font-secondary text-xs text-[#8f8f9b]'>Loading latest details...</p>
              ) : null}

              <button
                type='button'
                onClick={handleLogout}
                className='flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#3f1f1f] bg-[#1e1010] px-4 py-2.5 font-secondary text-sm text-[#f87171] transition hover:bg-[#2a1212] hover:text-red-400'
              >
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex items-center justify-between gap-4'>
      <p className='font-secondary text-xs text-[#8f8f9b]'>{label}</p>
      <p className='truncate text-right font-secondary text-xs text-white'>{value}</p>
    </div>
  )
}

function CreditBox({ label, value }: { label: string; value: number }) {
  return (
    <div className='rounded-[8px] bg-[#202026] p-3'>
      <p className='font-secondary text-[11px] text-[#8f8f9b]'>{label}</p>
      <p className='mt-1 font-secondary text-lg font-semibold text-white'>{value}</p>
    </div>
  )
}
