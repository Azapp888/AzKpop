import { create } from "zustand";
import type { User } from "@/types";

const API_BASE = import.meta.env.VITE_LOGIN_URL || "http://localhost:8000";

// 将后端返回的用户数据适配为前端 User 类型
function adaptUser(data: any): User {
  return {
    id: data.id,
    uid: data.id,
    nickname: data.nickname || data.account || "用户",
    avatar: data.avatarUrl || "",
    tags: [],
    isMember: false,
    favorites: { tracks: [], albums: [], artists: [] },
  };
}

interface UserState {
  user: User | null;
  isLoggedIn: boolean;
  authChecked: boolean;
  token: string | null;
  refreshToken: string | null;

  // 获取认证 headers（用于 API 调用）
  getAuthHeaders: () => Record<string, string>;

  checkAuth: () => Promise<boolean>;
  loginWithPassword: (account: string, password: string) => Promise<{ success: boolean; message?: string }>;
  loginWithCode: (email: string, code: string, nickname?: string) => Promise<{ success: boolean; message?: string }>;
  register: (account: string, password: string, nickname: string, email?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => void;
  addFavoriteTrack: (trackId: string) => void;
  removeFavoriteTrack: (trackId: string) => void;
  addFavoriteAlbum: (albumId: string) => void;
  removeFavoriteAlbum: (albumId: string) => void;
  addFavoriteArtist: (artistId: string) => void;
  removeFavoriteArtist: (artistId: string) => void;
  isTrackFavorite: (trackId: string) => boolean;
  isAlbumFavorite: (albumId: string) => boolean;
  isArtistFavorite: (artistId: string) => boolean;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: (() => {
    try {
      const saved = localStorage.getItem("azkpop_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })(),
  isLoggedIn: (() => {
    try {
      return !!localStorage.getItem("azkpop_user");
    } catch {
      return false;
    }
  })(),
  authChecked: false,
  token: localStorage.getItem("azkpop_token"),
  refreshToken: localStorage.getItem("azkpop_refresh_token"),

  getAuthHeaders: () => {
    const { token } = get();
    if (token) {
      return { Authorization: `Bearer ${token}` };
    }
    return {};
  },

  checkAuth: async () => {
    try {
      const { token } = get();
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE}/api/auth/check`, {
        method: "GET",
        headers,
        credentials: token ? "omit" : "include",
      });
      const data = await res.json();
      if (data.success && data.data?.user) {
        const user = adaptUser(data.data.user);
        localStorage.setItem("azkpop_user", JSON.stringify(user));
        set({ user, isLoggedIn: true, authChecked: true });
        return true;
      }
      localStorage.removeItem("azkpop_user");
      localStorage.removeItem("azkpop_token");
      localStorage.removeItem("azkpop_refresh_token");
      set({ user: null, isLoggedIn: false, authChecked: true, token: null, refreshToken: null });
      return false;
    } catch {
      set({ authChecked: true });
      return false;
    }
  },

  loginWithPassword: async (account, password) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ account, password }),
      });
      const data = await res.json();
      if (data.success && data.data?.user) {
        const user = adaptUser(data.data.user);
        localStorage.setItem("azkpop_user", JSON.stringify(user));
        if (data.data.token) {
          localStorage.setItem("azkpop_token", data.data.token);
        }
        if (data.data.refreshToken) {
          localStorage.setItem("azkpop_refresh_token", data.data.refreshToken);
        }
        set({
          user,
          isLoggedIn: true,
          token: data.data.token || null,
          refreshToken: data.data.refreshToken || null,
        });
        return { success: true };
      }
      return { success: false, message: data.message || "登录失败" };
    } catch {
      return { success: false, message: "网络错误，请稍后重试" };
    }
  },

  loginWithCode: async (email, code, nickname) => {
    try {
      const body: any = { email, code };
      if (nickname) body.nickname = nickname;

      const res = await fetch(`${API_BASE}/api/auth/login-with-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success && data.data?.user) {
        const user = adaptUser(data.data.user);
        localStorage.setItem("azkpop_user", JSON.stringify(user));
        if (data.data.token) {
          localStorage.setItem("azkpop_token", data.data.token);
        }
        if (data.data.refreshToken) {
          localStorage.setItem("azkpop_refresh_token", data.data.refreshToken);
        }
        set({
          user,
          isLoggedIn: true,
          token: data.data.token || null,
          refreshToken: data.data.refreshToken || null,
        });
        return { success: true };
      }
      return { success: false, message: data.message || "登录失败" };
    } catch {
      return { success: false, message: "网络错误，请稍后重试" };
    }
  },

  register: async (account, password, nickname, email) => {
    try {
      const body: any = { account, password, nickname };
      if (email) body.email = email;

      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success && data.data?.user) {
        const user = adaptUser(data.data.user);
        localStorage.setItem("azkpop_user", JSON.stringify(user));
        if (data.data.token) {
          localStorage.setItem("azkpop_token", data.data.token);
        }
        if (data.data.refreshToken) {
          localStorage.setItem("azkpop_refresh_token", data.data.refreshToken);
        }
        set({
          user,
          isLoggedIn: true,
          token: data.data.token || null,
          refreshToken: data.data.refreshToken || null,
        });
        return { success: true };
      }
      return { success: false, message: data.message || "注册失败" };
    } catch {
      return { success: false, message: "网络错误，请稍后重试" };
    }
  },

  logout: async () => {
    try {
      const { token } = get();
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        headers,
        credentials: "include",
      });
    } catch {
      // 即使后端请求失败也清除本地状态
    }
    localStorage.removeItem("azkpop_user");
    localStorage.removeItem("azkpop_token");
    localStorage.removeItem("azkpop_refresh_token");
    set({ user: null, isLoggedIn: false, token: null, refreshToken: null });
  },

  updateProfile: (data) => {
    set((state) => {
      if (!state.user) return state;
      const user = { ...state.user, ...data };
      localStorage.setItem("azkpop_user", JSON.stringify(user));
      return { user };
    });
  },

  addFavoriteTrack: (trackId) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          favorites: {
            ...state.user.favorites,
            tracks: [...state.user.favorites.tracks, trackId],
          },
        },
      };
    });
  },

  removeFavoriteTrack: (trackId) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          favorites: {
            ...state.user.favorites,
            tracks: state.user.favorites.tracks.filter((id) => id !== trackId),
          },
        },
      };
    });
  },

  addFavoriteAlbum: (albumId) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          favorites: {
            ...state.user.favorites,
            albums: [...state.user.favorites.albums, albumId],
          },
        },
      };
    });
  },

  removeFavoriteAlbum: (albumId) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          favorites: {
            ...state.user.favorites,
            albums: state.user.favorites.albums.filter((id) => id !== albumId),
          },
        },
      };
    });
  },

  addFavoriteArtist: (artistId) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          favorites: {
            ...state.user.favorites,
            artists: [...state.user.favorites.artists, artistId],
          },
        },
      };
    });
  },

  removeFavoriteArtist: (artistId) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          favorites: {
            ...state.user.favorites,
            artists: state.user.favorites.artists.filter((id) => id !== artistId),
          },
        },
      };
    });
  },

  isTrackFavorite: (trackId) => {
    const { user } = get();
    return user?.favorites.tracks.includes(trackId) || false;
  },

  isAlbumFavorite: (albumId) => {
    const { user } = get();
    return user?.favorites.albums.includes(albumId) || false;
  },

  isArtistFavorite: (artistId) => {
    const { user } = get();
    return user?.favorites.artists.includes(artistId) || false;
  },
}));
