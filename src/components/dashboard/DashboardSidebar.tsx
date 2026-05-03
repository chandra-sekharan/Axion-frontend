'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronDown, FolderKanban, LayoutGrid, PanelsTopLeft, Search, Settings } from 'lucide-react'

const menuItems = [
  { label: 'Dashboard', icon: LayoutGrid, href: '/dashboard' },
  { label: 'Projects', icon: FolderKanban, href: '/projects' },
  { label: 'Templates', icon: PanelsTopLeft, href: '/templates' },
  { label: 'Settings', icon: Settings, href: '/settings' },
]

export default function DashboardSidebar() {
  const pathname = usePathname()

  return (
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

        <div className='mb-5 flex items-center gap-3 rounded-[8px] bg-[#1b1b1f] px-4 py-3'>
          <Search className='h-4 w-4 shrink-0 text-[#a3a3ac]' strokeWidth={2} />
          <input
            type='text'
            placeholder='Search'
            className='w-full bg-transparent font-secondary text-[13px] text-[#a3a3ac] outline-none placeholder:text-[#a3a3ac]/50'
          />
        </div>

        <nav className='mt-5 space-y-2'>
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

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
            <button className='w-full rounded-[8px] m-0 p-[8px] text-left transition hover:bg-white/[0.03]'>
              <p className='truncate font-secondary text-[12px] text-white'>Project Alpha</p>
            </button>
            <button className='w-full rounded-[8px] m-0 p-[8px] text-left transition hover:bg-white/[0.03]'>
              <p className='truncate font-secondary text-[12px] text-white'>Web Dashboard</p>
            </button>
            <button className='w-full rounded-[8px] m-0 p-[8px] text-left transition hover:bg-white/[0.03]'>
              <p className='truncate font-secondary text-[12px] text-white'>Mobile App</p>
            </button>
          </div>
        </div>
      </div>

      <div className='rounded-[12px] border border-[#29292C] px-2.5 py-1.5'>
        <div className='flex items-center gap-3'>
          <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#232329] font-secondary text-sm text-white'>
            A
          </div>
          <div className='min-w-0 flex-1'>
            <p className='truncate font-secondary text-[13px] text-[#a3a3ac]'>account@axion.ai</p>
          </div>
          <span className='inline-flex items-center rounded-full bg-[#102417] px-2 py-0.5 font-secondary text-[11px] text-[#4ade80]'>
            Free
          </span>
          <ChevronDown className='h-4 w-4 shrink-0 text-[#a3a3ac]' strokeWidth={2} />
        </div>
      </div>
    </aside>
  )
}
