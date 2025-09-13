import React, { createContext, useContext, useEffect, useState } from 'react'
import axiosInstance from '../api/axios'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // attempt to load /api/users/me if token exists
    const token = localStorage.getItem('access_token')
    if (token && !user) {
      setLoading(true)
      axiosInstance.get('users/me/').then(res => {
        setUser(res.data)
        localStorage.setItem('user', JSON.stringify(res.data))
      }).catch(() => {
        // invalid token
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
      }).finally(()=>setLoading(false))
    }
  }, [])

  const login = async (username, password) => {
    const res = await axiosInstance.post('auth/token/', { username, password })
    const { access, refresh } = res.data
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
    // fetch user
    const userRes = await axiosInstance.get('users/me/')
    setUser(userRes.data)
    localStorage.setItem('user', JSON.stringify(userRes.data))
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
