import client from './client';

export const authApi = {
  login: (username, password) => client.post('/auth/login', { username, password }),
  register: (payload) => client.post('/auth/register', payload),
};

export const postsApi = {
  create: (content) => client.post('/posts', { content }),
  globalFeed: (page = 0) => client.get(`/posts/feed?page=${page}`),
  followingFeed: (page = 0) => client.get(`/posts/following-feed?page=${page}`),
  userPosts: (username, page = 0) => client.get(`/posts/user/${username}?page=${page}`),
  like: (id) => client.post(`/posts/${id}/like`),
  unlike: (id) => client.delete(`/posts/${id}/like`),
  remove: (id) => client.delete(`/posts/${id}`),
};

export const usersApi = {
  me: () => client.get('/users/me'),
  profile: (username) => client.get(`/users/${username}`),
  search: (q) => client.get(`/users/search?q=${encodeURIComponent(q)}`),
  follow: (username) => client.post(`/users/${username}/follow`),
  unfollow: (username) => client.delete(`/users/${username}/follow`),
};

export const metaApi = {
  info: () => client.get('/meta/info'),
};
