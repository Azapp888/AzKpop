import { create } from "zustand";
import type { User } from "@/types";
import { mockUser } from "@/mocks";

interface UserState {
  user: User | null;
  isLoggedIn: boolean;
  token: string | null;
  authChecked: boolean;

  getAuthHeaders: () => Record<string, string>;
  checkAuth: () => Promise<boolean>;

  login: (user: User) => void;
  logout: () => void;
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
  // 优先读取 OAuth 登录的用户信息
  user: (() => {
    try {
      const saved = localStorage.getItem('azkpop_user');
      return saved ? JSON.parse(saved) : mockUser;
    } catch { return mockUser; }
  })(),
  isLoggedIn: (() => {
    try { return !!localStorage.getItem('azkpop_user'); }
    catch { return false; }
  })(),
  token: (() => {
    try { return localStorage.getItem('azkpop_token'); }
    catch { return null; }
  })(),
  authChecked: true,

  getAuthHeaders: () => {
    const t = localStorage.getItem('azkpop_token');
    return t ? { Authorization: `Bearer ${t}` } : {};
  },
  checkAuth: async () => !!localStorage.getItem('azkpop_user'),

  login: (user) => {
    localStorage.setItem('azkpop_user', JSON.stringify(user));
    set({ user, isLoggedIn: true });
  },
  logout: () => {
    localStorage.removeItem('azkpop_user');
    localStorage.removeItem('azkpop_token');
    set({ user: null, isLoggedIn: false, token: null });
  },

  updateProfile: (data) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...data } : null,
    }));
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
