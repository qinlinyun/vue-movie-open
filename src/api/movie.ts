import { db } from '@/utils/db'
import type { Movie } from '@/types'

// 获取影视列表
export const getMovies = async (): Promise<Movie[]> => {
  return db.movies.get()
}

// 获取影视详情
export const getMovieById = async (id: string): Promise<Movie | undefined> => {
  return db.movies.getById(id)
}

// 添加影视
export const addMovie = async (
  movie: Omit<Movie, 'id' | 'created_at' | 'updated_at'>,
): Promise<Movie> => {
  return db.movies.add({
    ...movie,
    id: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  })
}

// 更新影视
export const updateMovie = async (id: string, data: Partial<Movie>): Promise<Movie | null> => {
  return db.movies.update(id, data)
}

// 删除影视
export const deleteMovie = async (id: string): Promise<boolean> => {
  return db.movies.delete(id)
}
