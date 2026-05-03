'use client'

import { useParams } from 'next/navigation'
import Project from '@/sections/project/project'

export default function ProjectPage() {
  const params = useParams()
  const projectId = Array.isArray(params.projectId) ? params.projectId[0] : params.projectId

  if (!projectId) {
    return null
  }

  return <Project projectId={projectId} />
  
}
