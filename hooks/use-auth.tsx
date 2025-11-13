"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  _id: string
  name: string
  email: string
  profileImage?: string
  bio?: string
  skills?: string[]
}

interface AuthContextType {
  user: User | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string, bio?: string, skills?: string[]) => Promise<void>
  signOut: () => void
  updateProfile: (data: any) => Promise<void>
  fetchUserProfile: (userId: string) => Promise<User>
  isAuthenticated: boolean
  showAuthModal: boolean
  setShowAuthModal: (show: boolean) => void
  token: string | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedToken = localStorage.getItem("devconnect_token")
        if (savedToken) {
          setToken(savedToken)
          await fetchCurrentUser(savedToken)
        } else {
          setShowAuthModal(true)
          setLoading(false)
        }
      } catch (error) {
        console.error("Error initializing auth:", error)
        localStorage.removeItem("devconnect_token")
        setShowAuthModal(true)
        setLoading(false)
      }
    }

    initializeAuth()
  }, [])

  const fetchCurrentUser = async (authToken: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        setIsAuthenticated(true)
        setShowAuthModal(false)
      } else if (response.status === 401) {
        console.log("[v0] Token invalid, redirecting to login")
        localStorage.removeItem("devconnect_token")
        setToken(null)
        setUser(null)
        setIsAuthenticated(false)
        setShowAuthModal(true)
      }
    } catch (error) {
      console.error("Error fetching current user:", error)
      localStorage.removeItem("devconnect_token")
      setToken(null)
      setShowAuthModal(true)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Login failed")
      }

      setUser(data.user)
      setToken(data.token)
      setIsAuthenticated(true)
      setShowAuthModal(false)
      localStorage.setItem("devconnect_token", data.token)
    } catch (error) {
      console.error("Sign in error:", error)
      throw error
    }
  }

  const signUp = async (email: string, password: string, name: string, bio?: string, skills?: string[]) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          name,
          bio: bio || "",
          skills: skills || [],
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Registration failed")
      }

      setUser(data.user)
      setToken(data.token)
      setIsAuthenticated(true)
      setShowAuthModal(false)
      localStorage.setItem("devconnect_token", data.token)
    } catch (error) {
      console.error("Sign up error:", error)
      throw error
    }
  }

  const updateProfile = async (data: any) => {
    try {
      if (!token) {
        throw new Error("No authentication token")
      }

      const response = await fetch(`${API_BASE_URL}/api/users/update`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (response.status === 401) {
        localStorage.removeItem("devconnect_token")
        setToken(null)
        setUser(null)
        setIsAuthenticated(false)
        setShowAuthModal(true)
        throw new Error("Session expired. Please login again.")
      }

      if (!response.ok) {
        throw new Error("Failed to update profile")
      }

      const result = await response.json()
      setUser(result.user)
    } catch (error) {
      console.error("Update profile error:", error)
      throw error
    }
  }

  const fetchUserProfile = async (userId: string): Promise<User> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}`)

      if (!response.ok) {
        throw new Error("User not found")
      }

      const data = await response.json()
      return data.user
    } catch (error) {
      console.error("Error fetching user profile:", error)
      throw error
    }
  }

  const signOut = () => {
    setUser(null)
    setToken(null)
    setIsAuthenticated(false)
    setShowAuthModal(true)
    localStorage.removeItem("devconnect_token")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        signIn,
        signUp,
        signOut,
        updateProfile,
        fetchUserProfile,
        isAuthenticated,
        showAuthModal,
        setShowAuthModal,
        token,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
