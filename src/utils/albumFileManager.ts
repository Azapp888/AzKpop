import type { Album, Track, Announcement } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://192.168.101.69:8000';

export interface ScannedTrack {
  fileName: string;
  fileSize: number;
  title: string;
  artist: string;
  duration: number;
  trackNumber: number | null;
}

export interface ScannedAlbum {
  folderPath: string;
  folderName: string;
  albumName: string;
  artist: string;
  releaseDate: string;
  coverFileName: string;
  hasEmbeddedCover: boolean;
  trackCount: number;
  tracks: ScannedTrack[];
}

interface ServerStatus {
  hostname: string;
  platform: string;
  arch: string;
  cpuModel: string;
  cpuCores: number;
  uptime: number;
  loadAvg: number[];
  cpu: {
    usage: number;
    cores: number;
  };
  memory: {
    total: number;
    used: number;
    free: number;
    available: number;
    usage: number;
    formattedTotal: string;
    formattedUsed: string;
  };
  disk: Array<{
    path: string;
    total: number;
    used: number;
    free: number;
    usagePercent: number;
    formattedTotal: string;
    formattedUsed: string;
    formattedFree: string;
  }>;
  bandwidth: {
    usage: number;
  };
  timestamp: number;
}

interface SystemStats {
  totalUsers: number;
  todayActive: number;
  totalPlays: number;
  albumCount: number;
}

class AlbumFileManager {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  private getAuthHeaders(): Record<string, string> {
    try {
      const token = localStorage.getItem("azkpop_token");
      if (token) {
        return { Authorization: `Bearer ${token}` };
      }
    } catch {}
    return {};
  }

  private mergeHeaders(headers: Record<string, string> = {}): Record<string, string> {
    return { ...this.getAuthHeaders(), ...headers };
  }

  private async fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
    const headers = this.mergeHeaders(options.headers as Record<string, string> || {});
    return fetch(url, { ...options, headers });
  }

  // 获取服务器真实状态
  async getServerStatus(): Promise<{ success: boolean; data?: ServerStatus; message?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/system/status`);
      if (!response.ok) {
        throw new Error(`获取服务器状态失败! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取服务器状态失败:', error);
      return { success: false, message: '获取服务器状态失败' };
    }
  }

  // 获取系统统计数据
  async getSystemStats(): Promise<{ success: boolean; data?: SystemStats; message?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/system/stats`);
      if (!response.ok) {
        throw new Error(`获取统计数据失败! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取统计数据失败:', error);
      return { success: false, message: '获取统计数据失败' };
    }
  }

  async createAlbum() {
    try {
      const response = await this.fetchWithAuth(`${this.baseUrl}/api/albums`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('创建专辑失败:', error);
      throw error;
    }
  }

  async uploadFile(albumId: string, file: File) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await this.fetchWithAuth(`${this.baseUrl}/api/albums/${albumId}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`上传失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('文件上传失败:', error);
      throw error;
    }
  }

  async deleteFile(albumId: string, fileName: string) {
    try {
      const response = await this.fetchWithAuth(
        `${this.baseUrl}/api/albums/${albumId}/files/${fileName}`,
        { method: 'DELETE' }
      );

      if (!response.ok) {
        throw new Error(`删除失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('删除文件失败:', error);
      throw error;
    }
  }

  async deleteAlbum(albumId: string) {
    try {
      const response = await this.fetchWithAuth(`${this.baseUrl}/api/albums/${albumId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`删除专辑失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('删除专辑失败:', error);
      throw error;
    }
  }

  async getAlbums() {
    try {
      const response = await fetch(`${this.baseUrl}/api/albums`);
      
      if (!response.ok) {
        throw new Error(`获取专辑列表失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取专辑列表失败:', error);
      throw error;
    }
  }

  async getAlbumFiles(albumId: string) {
    try {
      const response = await fetch(`${this.baseUrl}/api/albums/${albumId}/files`);
      
      if (!response.ok) {
        throw new Error(`获取文件列表失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取文件列表失败:', error);
      throw error;
    }
  }

  async getStorageInfo() {
    try {
      const response = await fetch(`${this.baseUrl}/api/system/storage`);
      
      if (!response.ok) {
        throw new Error(`获取存储信息失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data; // 返回 data 字段内容
    } catch (error) {
      console.error('获取存储信息失败:', error);
      throw error;
    }
  }

  // 获取真实用户列表
  async getUsers() {
    try {
      const response = await fetch(`${this.baseUrl}/api/system/users`);
      if (!response.ok) {
        throw new Error(`获取用户列表失败! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取用户列表失败:', error);
      return { success: false, users: [] };
    }
  }

  // 获取真实歌手列表
  async getArtists() {
    try {
      const response = await fetch(`${this.baseUrl}/api/system/artists`);
      if (!response.ok) {
        throw new Error(`获取歌手列表失败! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取歌手列表失败:', error);
      return { success: false, artists: [] };
    }
  }

  async getData() {
    try {
      const response = await fetch(`${this.baseUrl}/api/data`);
      
      if (!response.ok) {
        throw new Error(`获取数据失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取数据失败:', error);
      throw error;
    }
  }

  async saveData(albums: Album[], tracks: Track[], announcements?: Announcement[]) {
    try {
      const body: { albums: Album[]; tracks: Track[]; announcements?: Announcement[] } = { albums, tracks };
      if (announcements !== undefined) {
        body.announcements = announcements;
      }
      const response = await this.fetchWithAuth(`${this.baseUrl}/api/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`保存数据失败! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('保存数据失败:', error);
      throw error;
    }
  }

  // 获取轮播图数据
  async getAnnouncements(): Promise<{ success: boolean; announcements: Announcement[] }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/announcements`);
      if (!response.ok) {
        throw new Error(`获取轮播图数据失败! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取轮播图数据失败:', error);
      return { success: false, announcements: [] };
    }
  }

  // 保存轮播图数据
  async saveAnnouncements(announcements: Announcement[]): Promise<{ success: boolean }> {
    try {
      const response = await this.fetchWithAuth(`${this.baseUrl}/api/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ announcements }),
      });
      if (!response.ok) {
        throw new Error(`保存轮播图数据失败! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('保存轮播图数据失败:', error);
      return { success: false };
    }
  }

  // 扫描本地文件夹
  async scanFolder(folderPath: string): Promise<{
    success: boolean;
    albums?: ScannedAlbum[];
    total?: number;
    message?: string;
  }> {
    try {
      const response = await this.fetchWithAuth(`${this.baseUrl}/api/albums/scan-folder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderPath }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `扫描失败! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('扫描文件夹失败:', error);
      return { success: false, message: error instanceof Error ? error.message : '扫描失败' };
    }
  }

  // 批量导入专辑
  async batchImport(albums: ScannedAlbum[]): Promise<{
    success: boolean;
    importedCount?: number;
    trackCount?: number;
    errors?: string[];
    message?: string;
  }> {
    try {
      const response = await this.fetchWithAuth(`${this.baseUrl}/api/albums/batch-import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ albums }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `导入失败! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('批量导入失败:', error);
      return { success: false, message: error instanceof Error ? error.message : '导入失败' };
    }
  }

  getFileUrl(filePath) {
    return `${this.baseUrl}${filePath}`;
  }
}

export const albumFileManager = new AlbumFileManager();
export default albumFileManager;
