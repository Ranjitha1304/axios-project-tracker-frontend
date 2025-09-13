import React, { useEffect, useState } from 'react'
import { createProject, getProject, updateProject } from '../api/projects'
import axios from '../api/axios'
import { useNavigate, useParams } from 'react-router-dom'

export default function CreateEditProject(){
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState({ title:'', description:'', assigned_to:'', priority:'medium', status:'todo', due_date:'' })
  const [users, setUsers] = useState([])

  useEffect(()=>{
    // fetch users for assigned_to dropdown (basic)
    axios.get('users/').then(r => {
      setUsers(r.data)
    }).catch(()=>{})
    if (isEdit) {
      getProject(id).then(r => {
        setForm({
          title: r.title || '',
          description: r.description || '',
          assigned_to: r.assigned_to || '',
          priority: r.priority || 'medium',
          status: r.status || 'todo',
          due_date: r.due_date || ''
        })
      })
    }
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    try {
      if (isEdit) {
        await updateProject(id, form)
      } else {
        await createProject(form)
      }
      navigate('/')
    } catch (err) {
      console.error(err)
      alert('Error saving project')
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-xl mb-4">{isEdit ? 'Edit' : 'Create'} Project</h2>
      <form onSubmit={submit} className="bg-white p-4 rounded shadow">
        <label className="block mb-2">Title
          <input value={form.title} onChange={e=>setForm({...form, title:e.target.value})} className="block w-full border p-2 rounded" required />
        </label>
        <label className="block mb-2">Description
          <textarea value={form.description} onChange={e=>setForm({...form, description:e.target.value})} className="block w-full border p-2 rounded" />
        </label>
        <label className="block mb-2">Assign To
          <input value={form.assigned_to} onChange={e=>setForm({...form, assigned_to: e.target.value})} placeholder="Enter user id (or implement select)" className="block w-full border p-2 rounded" />
        </label>
        <div className="flex gap-2">
          <label className="block mb-2 flex-1">Priority
            <select value={form.priority} onChange={e=>setForm({...form, priority:e.target.value})} className="block w-full border p-2 rounded">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label className="block mb-2 flex-1">Status
            <select value={form.status} onChange={e=>setForm({...form, status:e.target.value})} className="block w-full border p-2 rounded">
              <option value="todo">To Do</option><option value="inprogress">In Progress</option><option value="completed">Completed</option>
            </select>
          </label>
        </div>
        <label className="block mb-2">Due Date
          <input type="date" value={form.due_date} onChange={e=>setForm({...form, due_date:e.target.value})} className="block w-full border p-2 rounded" />
        </label>
        <div className="flex gap-2 mt-3">
          <button className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
          <button type="button" className="px-4 py-2 border rounded" onClick={()=>navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
