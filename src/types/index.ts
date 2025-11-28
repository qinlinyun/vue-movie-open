// 用户类型
export interface User {
  id: string;
  qid: string;
  username: string;
  password: string;
  email: string;
  avatar: string;
  bio?: string;
  group_id: string;
  is_banned: boolean;
  created_at: string;
}

// 用户组类型
export interface Group {
  id: string;
  name: string;
  key: string;
  domain: string;
}

// 影视类型
export interface Movie {
  id: string;
  title: string;
  description: string;
  year: string;
  episodes: string; // "第一集$/path1|第二集$/path2" 格式
  thumbnail: string;
  custom_player_url: string;
  created_at: string;
  updated_at: string;
}

// 评论类型
export interface Comment {
  id: string;
  movie_id: string;
  user_id: string;
  username: string; // 冗余存储用户名，避免关联查询
  content: string;
  created_at: string;
}

// 登录请求参数
export interface LoginRequest {
  username: string;
  password: string;
}

// 注册请求参数
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  qid: string;
}