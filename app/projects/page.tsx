'use client'

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Projects</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Projects will be listed here */}
          <div className="bg-slate-900 p-6 rounded-lg border border-slate-700 text-center">
            <p className="text-slate-400">No projects yet</p>
          </div>
        </div>
      </div>
    </div>
  )
}
