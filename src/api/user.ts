import { db } from '@/utils/db'
import { encryptPassword } from '@/utils/helpers'
import type { User, Group } from '@/types'

// 获取用户列表
export const getUsers = async (): Promise<User[]> => {
  return db.users.get()
}

// 获取用户详情
export const getUserById = async (id: string): Promise<User | undefined> => {
  return db.users.getById(id)
}

// 更新用户信息
export const updateUser = async (id: string, data: Partial<User>): Promise<User | null> => {
  // 如果更新密码，需要加密
  if (data.password) {
    data.password = encryptPassword(data.password)
  }
  return db.users.update(id, data)
}

// 删除用户
export const deleteUser = async (id: string): Promise<boolean> => {
  return db.users.delete(id)
}

// 获取用户组列表
export const getGroups = async (): Promise<Group[]> => {
  return db.groups.get()
}

// 添加用户组
export const addGroup = async (group: Omit<Group, 'id'>): Promise<Group> => {
  return db.groups.add({ ...group, id: '' })
}

// 更新用户组
export const updateGroup = async (id: string, data: Partial<Group>): Promise<Group | null> => {
  return db.groups.update(id, data)
}

// 删除用户组
export const deleteGroup = async (id: string): Promise<boolean> => {
  return db.groups.delete(id)
}
