// 前端使用 localStorage 模拟 JSON 数据库
import type { User, Group, Movie, Comment } from '@/types';

// 初始化默认数据
const initDB = () => {
  // 默认用户组
  if (!localStorage.getItem('groups')) {
    const defaultGroups: Group[] = [
      { id: '1', name: '管理员', key: 'admin', domain: 'https://admin.example.com' },
      { id: '2', name: '注册用户', key: 'user', domain: 'https://user.example.com' }
    ];
    localStorage.setItem('groups', JSON.stringify(defaultGroups));
  }

  // 默认管理员用户 (密码: as3205502690)
  if (!localStorage.getItem('users')) {
    const defaultUsers: User[] = [
      {
        id: '1',
        qid: 'ADMIN00001',
        username: 'admin',
        password: '0340ed8b787ca32f50b1b562fc11b941', // md5: as3205502690
        email: 'admin@example.com',
        avatar: '/avatars/default.png',
        group_id: '1',
        is_banned: false,
        created_at: new Date().toISOString()
      }
    ];
    localStorage.setItem('users', JSON.stringify(defaultUsers));
  }

  // 初始化空数据
  if (!localStorage.getItem('movies')) localStorage.setItem('movies', JSON.stringify([]));
  if (!localStorage.getItem('comments')) localStorage.setItem('comments', JSON.stringify([]));
};

// 初始化数据库
initDB();

// 通用CRUD方法
export const db = {
  // 用户操作
  users: {
    get: (): User[] => JSON.parse(localStorage.getItem('users') || '[]'),
    getById: (id: string): User | undefined => db.users.get().find(u => u.id === id),
    getByUsername: (username: string): User | undefined => db.users.get().find(u => u.username === username),
    getByQid: (qid: string): User | undefined => db.users.get().find(u => u.qid === qid),
    add: (user: User): User => {
      const users = db.users.get();
      user.id = Date.now().toString();
      users.push(user);
      localStorage.setItem('users', JSON.stringify(users));
      return user;
    },
    update: (id: string, data: Partial<User>): User | null => {
      const users = db.users.get();
      const index = users.findIndex(u => u.id === id);
      if (index === -1) return null;
      users[index] = { ...users[index], ...data };
      localStorage.setItem('users', JSON.stringify(users));
      return users[index];
    },
    delete: (id: string): boolean => {
      let users = db.users.get();
      const length = users.length;
      users = users.filter(u => u.id !== id);
      if (users.length === length) return false;
      localStorage.setItem('users', JSON.stringify(users));
      return true;
    }
  },

  // 用户组操作
  groups: {
    get: (): Group[] => JSON.parse(localStorage.getItem('groups') || '[]'),
    getById: (id: string): Group | undefined => db.groups.get().find(g => g.id === id),
    getByKey: (key: string): Group | undefined => db.groups.get().find(g => g.key === key),
    add: (group: Group): Group => {
      const groups = db.groups.get();
      group.id = Date.now().toString();
      groups.push(group);
      localStorage.setItem('groups', JSON.stringify(groups));
      return group;
    },
    update: (id: string, data: Partial<Group>): Group | null => {
      const groups = db.groups.get();
      const index = groups.findIndex(g => g.id === id);
      if (index === -1) return null;
      groups[index] = { ...groups[index], ...data };
      localStorage.setItem('groups', JSON.stringify(groups));
      return groups[index];
    },
    delete: (id: string): boolean => {
      let groups = db.groups.get();
      const length = groups.length;
      groups = groups.filter(g => g.id !== id);
      if (groups.length === length) return false;
      localStorage.setItem('groups', JSON.stringify(groups));
      return true;
    }
  },

  // 影视操作
  movies: {
    get: (): Movie[] => JSON.parse(localStorage.getItem('movies') || '[]'),
    getById: (id: string): Movie | undefined => db.movies.get().find(m => m.id === id),
    add: (movie: Movie): Movie => {
      const movies = db.movies.get();
      movie.id = Date.now().toString();
      movie.created_at = new Date().toISOString();
      movie.updated_at = new Date().toISOString();
      movies.push(movie);
      localStorage.setItem('movies', JSON.stringify(movies));
      return movie;
    },
    update: (id: string, data: Partial<Movie>): Movie | null => {
      const movies = db.movies.get();
      const index = movies.findIndex(m => m.id === id);
      if (index === -1) return null;
      movies[index] = { ...movies[index], ...data, updated_at: new Date().toISOString() };
      localStorage.setItem('movies', JSON.stringify(movies));
      return movies[index];
    },
    delete: (id: string): boolean => {
      let movies = db.movies.get();
      const length = movies.length;
      movies = movies.filter(m => m.id !== id);
      if (movies.length === length) return false;
      localStorage.setItem('movies', JSON.stringify(movies));
      return true;
    }
  },

  // 评论操作
  comments: {
    get: (): Comment[] => JSON.parse(localStorage.getItem('comments') || '[]'),
    getByMovieId: (movieId: string): Comment[] => db.comments.get().filter(c => c.movie_id === movieId),
    add: (comment: Comment): Comment => {
      const comments = db.comments.get();
      comment.id = Date.now().toString();
      comment.created_at = new Date().toISOString();
      comments.push(comment);
      localStorage.setItem('comments', JSON.stringify(comments));
      return comment;
    },
    delete: (id: string): boolean => {
      let comments = db.comments.get();
      const length = comments.length;
      comments = comments.filter(c => c.id !== id);
      if (comments.length === length) return false;
      localStorage.setItem('comments', JSON.stringify(comments));
      return true;
    }
  }
};