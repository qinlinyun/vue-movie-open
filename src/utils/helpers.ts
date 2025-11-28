import md5 from 'crypto-js/md5'
import type { Movie } from '@/types'

// 生成10位以内的唯一QID
export const generateQID = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let qid = ''
  const length = Math.floor(Math.random() * 5) + 6 // 6-10位
  for (let i = 0; i < length; i++) {
    qid += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return qid
}

// 密码加密 (前端简单加密)
export const encryptPassword = (password: string): string => {
  return md5(password).toString()
}

// 解析影视集数
export const parseEpisodes = (episodesStr: string): { name: string; path: string }[] => {
  if (!episodesStr) return []
  return episodesStr.split('|').map((episode) => {
    const [name, path] = episode.split('$/')
    return { name: name.trim(), path: path?.trim() || '' }
  })
}

// 构建播放URL
export const buildPlayUrl = (path: string, domain: string): string => {
  if (!path) return ''
  return `${domain}/${path.replace(/^\//, '')}`
}

// 验证密码
export const verifyPassword = (inputPassword: string, storedPassword: string): boolean => {
  return encryptPassword(inputPassword) === storedPassword
}
