import type { Album, Track } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://192.168.101.69:8000';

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
      const response = await fetch(`${this.baseUrl}/api/albums`, {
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

      const response = await fetch(`${this.baseUrl}/api/albums/${albumId}/upload`, {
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
      const response = await fetch(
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
      const response = await fetch(`${this.baseUrl}/api/albums/${albumId}`, {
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

  async saveData(albums: Album[], tracks: Track[]) {
    try {
      const response = await fetch(`${this.baseUrl}/api/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ albums, tracks }),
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

  getFileUrl(filePath) {
    return `${this.baseUrl}${filePath}`;
  }
}

export const albumFileManager = new AlbumFileManager();
export default albumFileManager;
