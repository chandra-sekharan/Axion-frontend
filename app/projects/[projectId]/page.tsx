'use client'

import { useParams } from 'next/navigation'

export default function ProjectPage() {
  const params = useParams()
  const projectId = params.projectId

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Project Editor</h1>
        <p className="text-slate-400 mb-6">Project ID: {projectId}</p>
        
        <div className="grid grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="col-span-1 bg-slate-900 p-6 rounded-lg border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">Project</h3>
            <nav className="space-y-2">
              <a href="#" className="block px-3 py-2 text-slate-300 hover:bg-slate-800 rounded">Overview</a>
              <a href="#" className="block px-3 py-2 text-slate-300 hover:bg-slate-800 rounded">Code</a>
              <a href="#" className="block px-3 py-2 text-slate-300 hover:bg-slate-800 rounded">Settings</a>
            </nav>
          </div>

          {/* Main Content */}
          <div className="col-span-3 bg-slate-900 p-6 rounded-lg border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-4">Code Editor</h2>
            <div className="bg-slate-800 p-4 rounded text-slate-400 h-96">
              {/* Code editor will go here */}
              <p>Code editor placeholder</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
