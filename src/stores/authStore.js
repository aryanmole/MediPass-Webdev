import { create } from 'zustand'
import authService from '../services/authService'

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  loading: true,
  isLoading: false,

  initializeAuth: async () => {
    try {
      const savedAuth = localStorage.getItem('medipass-auth')

      if (!savedAuth) {
        set({ user: null, token: null, loading: false })
        return
      }

      const { token, user: cachedUser } = JSON.parse(savedAuth)

      if (!token) {
        set({ user: null, token: null, loading: false })
        return
      }

      set({ token, user: cachedUser || null })

      // Fetch fresh profile from backend
      try {
        const response = await authService.getMe()
        if (response.success && response.user) {
          const freshUser = {
            id: response.user._id || response.user.id,
            uid: response.user._id || response.user.id,
            ...response.user,
          }
          set({ user: freshUser, token, loading: false })
          localStorage.setItem('medipass-auth', JSON.stringify({ token, user: freshUser }))
        } else {
          set({ loading: false })
        }
      } catch (err) {
        console.warn('Backend profile verification failed or offline:', err.message)
        // Keep cached user if offline or server waking up
        set({ loading: false })
      }
    } catch (error) {
      console.error('Error initializing auth:', error)
      set({ user: null, token: null, loading: false })
    }
  },

  login: async (email, password, role) => {
    set({ isLoading: true })
    try {
      const response = await authService.login({ email, password, role })

      if (response.success && response.token) {
        const userData = {
          id: response.user.id || response.user._id,
          uid: response.user.id || response.user._id,
          ...response.user,
        }

        set({
          user: userData,
          token: response.token,
          isLoading: false,
        })

        localStorage.setItem(
          'medipass-auth',
          JSON.stringify({ token: response.token, user: userData })
        )

        return { success: true }
      }

      set({ isLoading: false })
      return { success: false, error: response.message || 'Login failed' }
    } catch (error) {
      console.error('Login error:', error)
      const errorMessage =
        error.response?.data?.message || error.message || 'Login failed. Please check your credentials.'

      set({ isLoading: false })
      return { success: false, error: errorMessage }
    }
  },

  signup: async (data) => {
    set({ isLoading: true })
    try {
      const response = await authService.register(data)

      if (response.success && response.token) {
        const userData = {
          id: response.user.id || response.user._id,
          uid: response.user.id || response.user._id,
          ...response.user,
        }

        set({
          user: userData,
          token: response.token,
          isLoading: false,
        })

        localStorage.setItem(
          'medipass-auth',
          JSON.stringify({ token: response.token, user: userData })
        )

        return { success: true }
      }

      set({ isLoading: false })
      return { success: false, error: response.message || 'Signup failed' }
    } catch (error) {
      console.error('Signup error:', error)
      const errorMessage =
        error.response?.data?.message || error.message || 'Signup failed. Please try again.'

      set({ isLoading: false })
      return { success: false, error: errorMessage }
    }
  },

  updateUser: (updatedFields) => {
    const currentUser = get().user || {}
    const updatedUser = { ...currentUser, ...updatedFields }
    set({ user: updatedUser })

    const token = get().token
    if (token) {
      localStorage.setItem('medipass-auth', JSON.stringify({ token, user: updatedUser }))
    }
  },

  logout: async () => {
    localStorage.removeItem('medipass-auth')
    set({ user: null, token: null, loading: false, isLoading: false })
  },
}))

export default useAuthStore
