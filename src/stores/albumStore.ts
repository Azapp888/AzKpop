import { create } from "zustand";
import type { Album, Track, Announcement } from "@/types";
import { mockAlbums, mockTracks, mockAnnouncements } from "@/mocks";
import albumFileManager from "@/utils/albumFileManager";

type SortBy = "releaseDate" | "popularity" | "createdAt";
type SortOrder = "asc" | "desc";

interface AlbumStore {
  albums: Album[];
  tracks: Track[];
  announcements: Announcement[];
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  sortBy: SortBy;
  sortOrder: SortOrder;

  initializeData: () => Promise<void>;
  reloadData: () => Promise<void>;
  addAlbum: (album: Album, addToAnnouncement?: boolean) => Promise<void>;
  addTrack: (track: Track) => Promise<void>;
  updateAlbum: (id: string, data: Partial<Album>, newTracks?: Track[]) => Promise<void>;
  deleteAlbum: (id: string) => Promise<void>;
  togglePublish: (id: string) => Promise<void>;
  clearError: () => void;
  setSortBy: (sortBy: SortBy) => void;
  setSortOrder: (sortOrder: SortOrder) => void;

  // 轮播图（公告）管理
  addAnnouncement: (announcement: Omit<Announcement, "id">) => Promise<void>;
  updateAnnouncement: (id: string, data: Partial<Announcement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  reorderAnnouncements: (newList: Announcement[]) => Promise<void>;
  saveAnnouncements: () => Promise<void>;

  getPublicAlbums: () => Album[];
  getSortedAlbums: () => Album[];
}

export const useAlbumStore = create<AlbumStore>((set, get) => ({
  albums: [...mockAlbums],
  tracks: [...mockTracks],
  announcements: [...mockAnnouncements],
  isLoading: false,
  isInitialized: false,
  error: null,
  sortBy: "releaseDate",
  sortOrder: "desc",

  initializeData: async () => {
    try {
      // 如果已经初始化过，跳过
      if (get().isInitialized) {
        return;
      }

      set({ isLoading: true, error: null });

      console.log('🎵 正在从后端加载数据...');
      const data = await albumFileManager.getData();

      if (data.success) {
        console.log('✅ 从后端加载数据成功:', {
          albums: data.albums.length,
          tracks: data.tracks.length,
          announcements: data.announcements?.length || 0,
        });

        const updates: Partial<AlbumStore> = {
          isLoading: false,
          isInitialized: true,
        };

        if (data.albums.length > 0) {
          updates.albums = data.albums;
          updates.tracks = data.tracks;
        }
        // 若后端有 announcements 数据（即使是空数组），覆盖本地默认值
        if (Array.isArray(data.announcements)) {
          updates.announcements = data.announcements;
        }

        set(updates);
      } else {
        console.warn('⚠️ 后端返回失败，使用默认数据');
        set({
          isLoading: false,
          isInitialized: true
        });
      }
    } catch (error) {
      console.error('❌ 初始化数据失败:', error);
      set({
        isLoading: false,
        isInitialized: true,
        error: '加载数据失败'
      });
    }
  },

  reloadData: async () => {
    try {
      set({ isLoading: true, error: null });
      const data = await albumFileManager.getData();
      if (data.success) {
        const updates: Partial<AlbumStore> = { isLoading: false, isInitialized: true };
        if (data.albums.length > 0) {
          updates.albums = data.albums;
          updates.tracks = data.tracks;
        }
        if (Array.isArray(data.announcements)) {
          updates.announcements = data.announcements;
        }
        set(updates);
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('❌ 重新加载数据失败:', error);
      set({ isLoading: false, error: '重新加载数据失败' });
    }
  },

  addAlbum: async (album, addToAnnouncement = true) => {
    try {
      set({ isLoading: true, error: null });
      
      const newAlbum: Album = {
        ...album,
        createdAt: new Date().toISOString(),
        popularity: 0,
        isPublished: album.isPublished !== undefined ? album.isPublished : true,
      };

      const newAnnouncements: Announcement[] = addToAnnouncement
        ? [
            {
              id: `ann-${Date.now()}`,
              albumId: newAlbum.id,
              albumName: newAlbum.name,
              artist: newAlbum.artist,
              cover: newAlbum.cover,
              releaseDate: newAlbum.releaseDate,
              title: `${newAlbum.artist} 新专辑《${newAlbum.name}》发布！`,
            },
            ...get().announcements,
          ]
        : get().announcements;

      const newAlbums = [...get().albums, newAlbum];
      
      set((state) => ({
        albums: newAlbums,
        announcements: newAnnouncements,
        isLoading: false,
      }));

      await albumFileManager.saveData(newAlbums, get().tracks);
    } catch (err) {
      console.error('添加专辑失败:', err);
      set({ isLoading: false, error: '添加专辑失败' });
    }
  },

  addTrack: async (track) => {
    try {
      set({ isLoading: true, error: null });
      
      const newTracks = [...get().tracks, track];
      
      set((state) => ({
        tracks: newTracks,
        isLoading: false,
      }));

      await albumFileManager.saveData(get().albums, newTracks);
    } catch (err) {
      console.error('添加歌曲失败:', err);
      set({ isLoading: false, error: '添加歌曲失败' });
    }
  },

  updateAlbum: async (id, data, newTracks) => {
    try {
      const currentTracks = get().tracks;
      let finalTracks = currentTracks;
      
      // 如果提供了新的歌曲列表，先删除该专辑的所有旧歌曲，然后添加新歌曲
      if (newTracks) {
        const tracksWithoutOld = currentTracks.filter(t => t.albumId !== id);
        finalTracks = [...tracksWithoutOld, ...newTracks];
        set({ tracks: finalTracks });
      }
      
      const newAlbums = get().albums.map((album) =>
        album.id === id ? { ...album, ...data } : album
      );
      
      set({ albums: newAlbums });
      
      await albumFileManager.saveData(newAlbums, finalTracks);
    } catch (err) {
      console.error('更新专辑失败:', err);
      set({ error: '更新专辑失败' });
    }
  },

  deleteAlbum: async (id) => {
    try {
      if (!confirm('确定要删除这个专辑吗？此操作不可恢复。')) {
        return;
      }
      
      const newAlbums = get().albums.filter((album) => album.id !== id);
      const newTracks = get().tracks.filter((track) => track.albumId !== id);
      const newAnnouncements = get().announcements.filter((a) => a.albumId !== id);

      set({
        albums: newAlbums,
        tracks: newTracks,
        announcements: newAnnouncements,
      });

      await albumFileManager.saveData(newAlbums, newTracks);
      
      try {
        await albumFileManager.deleteAlbum(id);
      } catch (e) {
        console.error('删除文件失败:', e);
      }
    } catch (err) {
      console.error('删除专辑失败:', err);
      set({ error: '删除专辑失败' });
    }
  },

  togglePublish: async (id) => {
    try {
      const newAlbums = get().albums.map((album) =>
        album.id === id
          ? { ...album, isPublished: !album.isPublished }
          : album
      );

      const newAnnouncements = get().announcements.filter((a) => {
        const album = newAlbums.find((al) => al.id === a.albumId);
        return album ? album.isPublished : true;
      });

      set({
        albums: newAlbums,
        announcements: newAnnouncements,
      });

      await albumFileManager.saveData(newAlbums, get().tracks);
    } catch (err) {
      console.error('更新发布状态失败:', err);
      set({ error: '更新发布状态失败' });
    }
  },

  clearError: () => set({ error: null }),

  setSortBy: (sortBy) => set({ sortBy }),

  setSortOrder: (sortOrder) => set({ sortOrder }),

  // ===== 轮播图（公告）管理 =====
  addAnnouncement: async (announcement) => {
    try {
      const newAnnouncement: Announcement = {
        ...announcement,
        id: `ann-${Date.now()}`,
      };
      const prevList = get().announcements;
      const newList = [...prevList, newAnnouncement];
      set({ announcements: newList });
      const result = await albumFileManager.saveAnnouncements(newList);
      if (!result.success) {
        // 保存失败，回滚
        set({ announcements: prevList, error: '保存到服务器失败，请检查后端是否运行' });
        console.error('添加轮播图: 后端保存失败');
      }
    } catch (err) {
      console.error('添加轮播图失败:', err);
      set({ error: '添加轮播图失败' });
    }
  },

  updateAnnouncement: async (id, data) => {
    try {
      const prevList = get().announcements;
      const newList = prevList.map((a) =>
        a.id === id ? { ...a, ...data } : a
      );
      set({ announcements: newList });
      const result = await albumFileManager.saveAnnouncements(newList);
      if (!result.success) {
        set({ announcements: prevList, error: '保存到服务器失败，请检查后端是否运行' });
        console.error('更新轮播图: 后端保存失败');
      }
    } catch (err) {
      console.error('更新轮播图失败:', err);
      set({ error: '更新轮播图失败' });
    }
  },

  deleteAnnouncement: async (id) => {
    try {
      const prevList = get().announcements;
      const newList = prevList.filter((a) => a.id !== id);
      set({ announcements: newList });
      const result = await albumFileManager.saveAnnouncements(newList);
      if (!result.success) {
        set({ announcements: prevList, error: '保存到服务器失败，请检查后端是否运行' });
        console.error('删除轮播图: 后端保存失败');
      }
    } catch (err) {
      console.error('删除轮播图失败:', err);
      set({ error: '删除轮播图失败' });
    }
  },

  reorderAnnouncements: async (newList) => {
    try {
      const prevList = get().announcements;
      set({ announcements: newList });
      const result = await albumFileManager.saveAnnouncements(newList);
      if (!result.success) {
        set({ announcements: prevList, error: '保存到服务器失败，请检查后端是否运行' });
        console.error('排序轮播图: 后端保存失败');
      }
    } catch (err) {
      console.error('排序轮播图失败:', err);
      set({ error: '排序轮播图失败' });
    }
  },

  saveAnnouncements: async () => {
    try {
      const result = await albumFileManager.saveAnnouncements(get().announcements);
      if (!result.success) {
        set({ error: '保存到服务器失败，请检查后端是否运行' });
      }
    } catch (err) {
      console.error('保存轮播图失败:', err);
      set({ error: '保存轮播图失败' });
    }
  },

  getPublicAlbums: () => {
    const { albums, sortBy, sortOrder } = get();
    
    const publishedAlbums = albums.filter((album) => album.isPublished);
    
    return [...publishedAlbums].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case "releaseDate":
          comparison = new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
          break;
        case "popularity":
          comparison = b.popularity - a.popularity;
          break;
        case "createdAt":
          comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === "desc" ? comparison : -comparison;
    });
  },

  getSortedAlbums: () => {
    const { albums, sortBy, sortOrder } = get();
    
    return [...albums].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case "releaseDate":
          comparison = new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
          break;
        case "popularity":
          comparison = b.popularity - a.popularity;
          break;
        case "createdAt":
          comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === "desc" ? comparison : -comparison;
    });
  },
}));
