'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  FolderKanban,
  Plus,
  Search
} from 'lucide-react'

import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import { useProjectStore } from '@/store/useProjectStore'

type StoreProject = {
  id: string
  name: string
  initialPrompt: string
  type: string
}

type PersistedUserStore = {
  state?: {
    user?: {
      id?: string
    }
  }
}

const COVER_IMAGES = ['/cover-01.png', '/cover-02.png', '/cover-03.png', '/cover-04.png'] as const
const ITEMS_PER_PAGE = 6

function getPersistedUserId(): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const rawStore = window.localStorage.getItem('axion-user-store')
    if (!rawStore) {
      return null
    }

    const parsedStore = JSON.parse(rawStore) as PersistedUserStore
    return parsedStore.state?.user?.id ?? null
  } catch (error) {
    console.error('Failed to parse axion-user-store from localStorage', error)
    return null
  }
}

function getCoverImage(projectId: string): string {
  const hash = projectId.split('').reduce((total, char) => total + char.charCodeAt(0), 0)
  return COVER_IMAGES[hash % COVER_IMAGES.length]
}

function normalizeProjectType(projectType: string): string {
  return projectType.trim().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ')
}

function formatProjectType(projectType: string): string {
  const normalizedType = normalizeProjectType(projectType)

  if (!normalizedType) {
    return 'General'
  }

  return normalizedType.replace(/\b\w/g, (character) => character.toUpperCase())
}

export default function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'type'>('recent')
  const [filterType, setFilterType] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [userId, setUserId] = useState<string | null>(null)

  const { projects, isLoading, error, fetchProjects, setCurrentProject } = useProjectStore()

  useEffect(() => {
    setUserId(getPersistedUserId())
  }, [])

  useEffect(() => {
    if (!userId) {
      return
    }

    void fetchProjects(userId)
  }, [fetchProjects, userId])

  const availableTypes = Array.from(
    new Set(
      projects
        .map((project) => normalizeProjectType(project.type))
        .filter((projectType) => projectType.length > 0)
    )
  ).sort((firstType, secondType) => firstType.localeCompare(secondType))

  const filteredProjects = projects.filter((project) => {
    const searchableContent = `${project.name} ${project.initialPrompt} ${project.type}`.toLowerCase()
    const matchesSearch = searchableContent.includes(searchQuery.trim().toLowerCase())
    const matchesType =
      filterType === 'all' || normalizeProjectType(project.type) === filterType

    return matchesSearch && matchesType
  })

  const sortedProjects = [...filteredProjects].sort((firstProject, secondProject) => {
    if (sortBy === 'name') {
      return firstProject.name.localeCompare(secondProject.name)
    }

    if (sortBy === 'type') {
      return normalizeProjectType(firstProject.type).localeCompare(
        normalizeProjectType(secondProject.type)
      )
    }

    return 0
  })

  const totalPages = Math.max(
    1,
    Math.ceil((sortedProjects.length + (currentPage === 1 ? 1 : 0)) / ITEMS_PER_PAGE)
  )

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const paginatedItems: Array<StoreProject | { id: 'new'; isNew: true }> =
    currentPage === 1
      ? [{ id: 'new', isNew: true }, ...sortedProjects.slice(0, ITEMS_PER_PAGE - 1)]
      : sortedProjects.slice(
          ITEMS_PER_PAGE - 1 + (currentPage - 2) * ITEMS_PER_PAGE,
          ITEMS_PER_PAGE - 1 + (currentPage - 1) * ITEMS_PER_PAGE
        )

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleSortChange = (value: 'recent' | 'name' | 'type') => {
    setSortBy(value)
    setCurrentPage(1)
  }

  const handleFilterChange = (value: string) => {
    setFilterType(value)
    setCurrentPage(1)
  }

  return (
    <div className="h-screen overflow-hidden bg-[#111114] px-2 py-4">
      <div className="mx-auto flex h-full gap-4">
        <div className="basis-[18%] pb-4 min-h-0">
          <DashboardSidebar />
        </div>

        <div className="basis-[90%] min-h-0">
          <div className="flex h-full flex-1 flex-col overflow-hidden rounded-xl border border-[#29292C] bg-[#131316]">
            <main className="flex flex-1 flex-col overflow-hidden px-4 py-2">
              <div className="mb-5">
                <h1 className="mb-3 font-primary text-2xl font-bold text-white">Projects</h1>

                <div className="mb-3 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="relative w-full max-w-[350px]">
                      <Search
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-white"
                        size={18}
                      />
                      <input
                        type="text"
                        placeholder="Search by name, prompt or type..."
                        value={searchQuery}
                        onChange={(event) => handleSearchChange(event.target.value)}
                        className="w-full rounded-lg border border-gray-600 bg-transparent py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:border-gray-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <label className="flex items-center gap-2 rounded-[20px] border border-[#404048] bg-[#1A1A1E] px-4 py-2 text-sm text-white">
                        <ArrowUpDown size={16} />
                        <select
                          value={sortBy}
                          onChange={(event) =>
                            handleSortChange(event.target.value as 'recent' | 'name' | 'type')
                          }
                          className="bg-transparent text-sm text-white outline-none"
                        >
                          <option value="recent" className="bg-[#131316]">
                            Recent
                          </option>
                          <option value="name" className="bg-[#131316]">
                            Name
                          </option>
                          <option value="type" className="bg-[#131316]">
                            Type
                          </option>
                        </select>
                      </label>

                      <label className="flex items-center gap-2 rounded-[20px] border border-[#404048] bg-[#1A1A1E] px-4 py-2 text-sm text-white">
                        <Filter size={16} />
                        <select
                          value={filterType}
                          onChange={(event) => handleFilterChange(event.target.value)}
                          className="bg-transparent text-sm text-white outline-none"
                        >
                          <option value="all" className="bg-[#131316]">
                            All types
                          </option>
                          {availableTypes.map((projectType) => (
                            <option
                              key={projectType}
                              value={projectType}
                              className="bg-[#131316]"
                            >
                              {formatProjectType(projectType)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <Link
                    href="/projects/new"
                    className="flex items-center w-[15%] justify-center gap-1.5 rounded-[20px] bg-[#404048] px-6 py-2 text-sm text-white transition hover:opacity-80"
                  >
                    <Plus size={16} />
                    <span>New Project</span>
                  </Link>
                </div>

                <p className="text-xs text-gray-400">
                  Manage your AI-powered applications with project-aware prompts and workspace
                  context.
                </p>
              </div>

              {!userId && !isLoading ? (
                <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                  <AlertCircle className="mt-0.5 shrink-0" size={18} />
                  <div>
                    <p className="font-medium">User session not found</p>
                    <p className="text-amber-100/80">
                      Unable to read the persisted user from `axion-user-store`.
                    </p>
                  </div>
                </div>
              ) : null}

              {error ? (
                <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
                  <AlertCircle className="mt-0.5 shrink-0" size={18} />
                  <div>
                    <p className="font-medium">Failed to load projects</p>
                    <p className="text-red-100/80">{error}</p>
                  </div>
                </div>
              ) : null}

              <div className="grid min-h-0 flex-1 content-start grid-cols-1 gap-4 overflow-y-auto pr-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid-cols-2 lg:grid-cols-3">
                {paginatedItems.map((item) => {
                  if ('isNew' in item) {
                    return (
                      <Link key="new-project" href="/projects/new" className="group">
                        <article className="flex min-h-[260px] flex-col overflow-hidden rounded-xl border border-dotted border-[#404048] bg-[#151517] transition hover:border-gray-600">
                          <div className="flex h-44 items-center justify-center border-b border-[#2A2A2F] bg-[#18181B] p-2">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#404048] transition group-hover:bg-gray-600">
                              <Plus size={24} className="text-white" />
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-4">
                            <h3 className="text-sm font-semibold text-white">
                              Start New Project
                            </h3>
                            <p className="mt-2 text-xs leading-5 text-gray-400">
                              Create a new AI application from scratch
                            </p>
                          </div>
                        </article>
                      </Link>
                    )
                  }

                  const coverImage = getCoverImage(item.id)
                  const formattedType = formatProjectType(item.type)

                  return (
                    <Link
                      key={item.id}
                      href={`/projects/${item.id}`}
                      onClick={() => setCurrentProject(item.id)}
                      className="group"
                    >
                      <article className="flex min-h-[260px] flex-col overflow-hidden rounded-xl border border-gray-800 bg-[#222226] transition hover:border-gray-700 hover:shadow-lg hover:shadow-blue-500/10">
                        <div className="relative h-44 overflow-hidden bg-[#18181B] p-2">
                          <div className="relative h-full w-full overflow-hidden rounded-lg">
                            <Image
                              src={coverImage}
                              alt={item.name}
                              fill
                              className="object-cover transition duration-300 group-hover:scale-105"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            />
                          </div>

                          <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                            {formattedType}
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col space-y-2 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="line-clamp-1 text-sm font-semibold text-white transition group-hover:text-blue-400">
                              {item.name}
                            </h3>
                            <FolderKanban className="shrink-0 text-gray-500" size={16} />
                          </div>

                          <p className="line-clamp-3 text-xs leading-5 text-gray-400">
                            {item.initialPrompt || 'No initial prompt available for this project.'}
                          </p>
                        </div>
                      </article>
                    </Link>
                  )
                })}

                {!isLoading && sortedProjects.length === 0 ? (
                  <div className="col-span-full flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-[#404048] bg-[#151517]">
                    <div className="max-w-sm text-center">
                      <h3 className="text-sm font-semibold text-white">No projects found</h3>
                      <p className="mt-2 text-xs leading-5 text-gray-400">
                        Adjust your search or filters, or create a new project to get started.
                      </p>
                    </div>
                  </div>
                ) : null}

                {isLoading
                  ? Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
                      <div
                        key={`project-skeleton-${index}`}
                        className="overflow-hidden rounded-xl border border-[#2A2A2F] bg-[#1A1A1E]"
                      >
                        <div className="h-44 animate-pulse bg-[#24242A]" />
                        <div className="space-y-2 p-4">
                          <div className="h-4 w-3/4 animate-pulse rounded bg-[#2B2B31]" />
                          <div className="h-3 w-full animate-pulse rounded bg-[#232329]" />
                          <div className="h-3 w-5/6 animate-pulse rounded bg-[#232329]" />
                        </div>
                      </div>
                    ))
                  : null}
              </div>

              {totalPages > 1 ? (
                <div className="mt-2 flex shrink-0 items-center justify-between border-t border-[#404048] pt-3">
                  <div className="text-xs text-gray-400">
                    Page {currentPage} of {totalPages}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((previousPage) => Math.max(previousPage - 1, 1))}
                      disabled={currentPage === 1}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#404048] text-white transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((previousPage) => Math.min(previousPage + 1, totalPages))
                      }
                      disabled={currentPage === totalPages}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#404048] text-white transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ) : null}
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}
