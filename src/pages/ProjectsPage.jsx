import React, { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getProjects } from '../api/projects'
import { createCancelTokenSource } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import dayjs from 'dayjs'

function Loader(){ return <div className="loader w-8 h-8 border-4 border-gray-300 animate-spin"></div> }

export default function ProjectsPage(){
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [count, setCount] = useState(0)
  const [filters, setFilters] = useState({ status: '', priority: '', q: '' })
  const cancelSourceRef = useRef(null)

  const fetch = async () => {
    if (cancelSourceRef.current) {
      cancelSourceRef.current.cancel('Operation canceled due to new request.')
    }
    const source = createCancelTokenSource()
    cancelSourceRef.current = source
    setLoading(true)
    try {
      const params = { page, ...filters }
      // remove empty
      Object.keys(params).forEach(k => { if (!params[k]) delete params[k] })
      const data = await getProjects(params, source.token)
      setProjects(data.results)
      setCount(data.count)
    } catch (err) {
      if (!err.__CANCEL__) {
        console.error(err)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ fetch() }, [page, filters])

  const onFilterChange = (k, v) => {
    setFilters(prev => ({ ...prev, [k]: v }))
    setPage(1)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl">Mini Projects</h1>
        <div>
          <span className="mr-4">Hello, {user?.username}</span>
          <Link to="/projects/new" className="bg-blue-600 text-white px-3 py-1 rounded">New Project</Link>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow mb-4">
        <div className="flex gap-3 items-end">
          <div>
            <label className="block">Status</label>
            <select value={filters.status} onChange={e=>onFilterChange('status', e.target.value)} className="border p-2 rounded">
              <option value="">All</option>
              <option value="todo">To Do</option>
              <option value="inprogress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block">Priority</label>
            <select value={filters.priority} onChange={e=>onFilterChange('priority', e.target.value)} className="border p-2 rounded">
              <option value="">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block">Search</label>
            <input value={filters.q} onChange={e=>onFilterChange('q', e.target.value)} placeholder="title or description" className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block">Due before</label>
            <input type="date" onChange={e=>onFilterChange('due_date', e.target.value)} className="border p-2 rounded" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full flex justify-center"><Loader /></div>
        ) : projects.length === 0 ? (
          <div className="col-span-full text-center text-gray-500">No projects</div>
        ) : projects.map(p => (
          <div key={p.id} className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-semibold">{p.title}</h3>
            <p className="text-sm text-gray-600">{p.description}</p>
            <p className="mt-2 text-xs">Assigned to: {p.assigned_to_username}</p>
            <p className="text-xs">Priority: {p.priority} • Status: {p.status}</p>
            <p className="text-xs">Due: {p.due_date ? dayjs(p.due_date).format('YYYY-MM-DD') : '—'}</p>
            <div className="mt-3 flex gap-2">
              <Link to={`/projects/${p.id}`} className="text-blue-600">View</Link>
              <Link to={`/projects/${p.id}/edit`} className="text-green-600">Edit</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div>Showing {projects.length} of {count}</div>
        <div className="flex gap-2">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="px-3 py-1 border rounded">Prev</button>
          <div className="px-3 py-1 border rounded">Page {page}</div>
          <button onClick={()=>setPage(p=>p+1)} className="px-3 py-1 border rounded">Next</button>
        </div>
      </div>
    </div>
  )
}
