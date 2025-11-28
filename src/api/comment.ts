import { db } from '@/utils/db'
import type { Comment } from '@/types'

// 获取影视评论
export const getCommentsByMovieId = async (movieId: string): Promise<Comment[]> => {
  return db.comments.getByMovieId(movieId)
}

// 添加评论
export const addComment = async (comment: Omit<Comment, 'id' | 'created_at'>): Promise<Comment> => {
  return db.comments.add({
    ...comment,
    id: '',
    created_at: new Date().toISOString(),
  })
}

// 删除评论
export const deleteComment = async (id: string): Promise<boolean> => {
  return db.comments.delete(id)
}
