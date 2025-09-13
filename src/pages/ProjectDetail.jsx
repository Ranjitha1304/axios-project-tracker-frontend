import React, { useEffect, useState } from 'react'
import { getProject, updateProject, deleteProject } from '../api/projects'
import { useParams, useNavigate } from 'react-router-dom'

export default function ProjectDetail(){
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    try {
      const p = await getProject(id)
      setProject(p)
    } catch (err) {
      console.error(err)
    } finally { setLoading(false) }
  }

  useEffect(()=>{ load() }, [id])

  const markComplete = async () => {
    try {
      await updateProject(id, { ...project, status: 'completed' })
      await load()
    } catch (err) {
      alert('Unable to update')
    }
  }

  const onDelete = async () => {
    if (!confirm('Delete this project?')) return
    try {
      await deleteProject(id)
      navigate('/')
    } catch (err) {
      alert('Delete failed')
    }
  }

  if (loading) return <div className="p-6">Loading...</div>
  if (!project) return <div className="p-6">Not found</div>

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-xl font-semibold">{project.title}</h2>
        <p className="mt-2">{project.description}</p>
        <p className="mt-2 text-sm">Assigned to: {project.assigned_to_username}</p>
        <p className="text-sm">Status: {project.status} • Priority: {project.priority}</p>
        <p className="text-sm">Due: {project.due_date}</p>
        <div className="mt-4 flex gap-2">
          {project.status !== 'completed' && <button onClick={markComplete} className="px-3 py-1 bg-green-600 text-white rounded">Mark Complete</button>}
          <button onClick={()=>navigate(`/projects/${id}/edit`)} className="px-3 py-1 border rounded">Edit</button>
          <button onClick={onDelete} className="px-3 py-1 bg-red-600 text-white rounded">Delete</button>
        </div>
      </div>
    </div>
  )
}
