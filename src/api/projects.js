// src/api/projects.js
import axios, { createCancelTokenSource } from './axios'

export async function getProjects(params = {}, cancelToken) {
  return axios.get('projects/', { params, cancelToken }).then(r => r.data)
}

export async function getProject(id) {
  return axios.get(`projects/${id}/`).then(r => r.data)
}

export async function createProject(payload) {
  return axios.post('projects/', payload).then(r => r.data)
}

export async function updateProject(id, payload) {
  return axios.put(`projects/${id}/`, payload).then(r => r.data)
}

export async function deleteProject(id) {
  return axios.delete(`projects/${id}/`).then(r => r.data)
}
