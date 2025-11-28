import { db } from '@/utils/db'
import { encryptPassword, generateQID, verifyPassword } from '@/utils/helpers'
import type { LoginRequest, RegisterRequest, User } from '@/types'

// 登录
export const login = async (credentials: LoginRequest): Promise<{ user: User; token: string }> => {
  const user = db.users.getByUsername(credentials.username)
  if (!user) throw new Error('用户不存在')
  if (user.is_banned) throw new Error('账号已被封禁')
  if (!verifyPassword(credentials.password, user.password)) throw new Error('密码错误')

  // 生成简单token (user.id + 时间戳)
  const token = btoa(`${user.id}:${Date.now()}`)
  localStorage.setItem('token', token)

  return { user, token }
}

// 注册
export const register = async (data: RegisterRequest): Promise<User> => {
  if (db.users.getByUsername(data.username)) throw new Error('用户名已存在')

  const defaultGroup = db.groups.get().find((g) => g.name === '注册用户') || db.groups.getById('2')

  const newUser: User = {
    id: '',
    qid: data.qid || generateQID(),
    username: data.username,
    password: encryptPassword(data.password),
    email: data.email,
    avatar: '/avatars/default.png',
    group_id: defaultGroup.id,
    is_banned: false,
    created_at: new Date().toISOString(),
  }

  return db.users.add(newUser)
}

// 退出登录
export const logout = async (): Promise<void> => {
  localStorage.removeItem('token')
}

// 获取当前用户
export const getCurrentUser = async (): Promise<User | null> => {
  const token = localStorage.getItem('token')
  if (!token) return null

  try {
    const [userId] = atob(token).split(':')
    return db.users.getById(userId) || null
  } catch (error) {
    return null
  }
}
