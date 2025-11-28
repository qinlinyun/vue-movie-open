import { defineStore } from 'pinia'
import * as authApi from '@/api/auth'
import type { User, LoginRequest, RegisterRequest } from '@/types'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    isAuthenticated: false,
    loading: false,
    error: '' as string | null,
  }),

  actions: {
    async login(credentials: LoginRequest) {
      this.loading = true
      this.error = null
      try {
        const { user } = await authApi.login(credentials)
        this.user = user
        this.isAuthenticated = true
        return user
      } catch (error) {
        this.error = (error as Error).message
        throw error
      } finally {
        this.loading = false
      }
    },

    async register(data: RegisterRequest) {
      this.loading = true
      this.error = null
      try {
        return await authApi.register(data)
      } catch (error) {
        this.error = (error as Error).message
        throw error
      } finally {
        this.loading = false
      }
    },

    async logout() {
      await authApi.logout()
      this.user = null
      this.isAuthenticated = false
    },

    async fetchCurrentUser() {
      this.loading = true
      try {
        const user = await authApi.getCurrentUser()
        this.user = user
        this.isAuthenticated = !!user
        return user
      } catch (error) {
        this.error = (error as Error).message
        this.user = null
        this.isAuthenticated = false
      } finally {
        this.loading = false
      }
    },
  },
})
