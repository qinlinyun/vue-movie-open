import { defineStore } from 'pinia'
import * as movieApi from '@/api/movie'
import * as commentApi from '@/api/comment'
import type { Movie, Comment } from '@/types'

export const useMovieStore = defineStore('movie', {
  state: () => ({
    movies: [] as Movie[],
    currentMovie: null as Movie | null,
    comments: [] as Comment[],
    loading: false,
    error: '' as string | null,
  }),

  actions: {
    async fetchMovies() {
      this.loading = true
      try {
        this.movies = await movieApi.getMovies()
      } catch (error) {
        this.error = (error as Error).message
      } finally {
        this.loading = false
      }
    },

    async fetchMovieById(id: string) {
      this.loading = true
      try {
        const movie = await movieApi.getMovieById(id)
        this.currentMovie = movie || null
        if (movie) {
          this.comments = await commentApi.getCommentsByMovieId(id)
        }
        return movie
      } catch (error) {
        this.error = (error as Error).message
      } finally {
        this.loading = false
      }
    },

    async addMovie(movie: Omit<Movie, 'id' | 'created_at' | 'updated_at'>) {
      this.loading = true
      try {
        const newMovie = await movieApi.addMovie(movie)
        this.movies.push(newMovie)
        return newMovie
      } catch (error) {
        this.error = (error as Error).message
        throw error
      } finally {
        this.loading = false
      }
    },

    async updateMovie(id: string, data: Partial<Movie>) {
      this.loading = true
      try {
        const updatedMovie = await movieApi.updateMovie(id, data)
        if (updatedMovie) {
          const index = this.movies.findIndex((m) => m.id === id)
          if (index !== -1) this.movies[index] = updatedMovie
          if (this.currentMovie?.id === id) this.currentMovie = updatedMovie
        }
        return updatedMovie
      } catch (error) {
        this.error = (error as Error).message
        throw error
      } finally {
        this.loading = false
      }
    },

    async deleteMovie(id: string) {
      this.loading = true
      try {
        const success = await movieApi.deleteMovie(id)
        if (success) {
          this.movies = this.movies.filter((m) => m.id !== id)
          if (this.currentMovie?.id === id) this.currentMovie = null
        }
        return success
      } catch (error) {
        this.error = (error as Error).message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addComment(comment: Omit<Comment, 'id' | 'created_at'>) {
      this.loading = true
      try {
        const newComment = await commentApi.addComment(comment)
        this.comments.push(newComment)
        return newComment
      } catch (error) {
        this.error = (error as Error).message
        throw error
      } finally {
        this.loading = false
      }
    },

    async deleteComment(id: string) {
      this.loading = true
      try {
        const success = await commentApi.deleteComment(id)
        if (success) {
          this.comments = this.comments.filter((c) => c.id !== id)
        }
        return success
      } catch (error) {
        this.error = (error as Error).message
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})
