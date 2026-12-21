interface StoredFile {
  id: string;
  name: string;
  type: string;
  data: string; // Base64 encoded data
  size: number;
  createdAt: string;
}

const FILE_DB_KEY = 'azkpop-file-storage';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

class FileStorageManager {
  static instance: FileStorageManager;
  files: Map<string, StoredFile>;

  constructor() {
    this.files = new Map();
    this.loadFiles();
  }

  static getInstance(): FileStorageManager {
    if (!FileStorageManager.instance) {
      FileStorageManager.instance = new FileStorageManager();
    }
    return FileStorageManager.instance;
  }

  loadFiles(): void {
    try {
      const stored = localStorage.getItem(FILE_DB_KEY);
      if (stored) {
        const data = JSON.parse(stored) as StoredFile[];
        data.forEach(file => this.files.set(file.id, file));
      }
    } catch (error) {
      console.error('Failed to load stored files:', error);
    }
  }

  saveFiles(): void {
    try {
      const data = Array.from(this.files.values());
      localStorage.setItem(FILE_DB_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save files:', error);
    }
  }

  async storeFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (file.size > MAX_FILE_SIZE) {
        reject(new Error('File too large. Maximum size is 50MB.'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Data = e.target?.result as string;
        const fileId = 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        
        const storedFile: StoredFile = {
          id: fileId,
          name: file.name,
          type: file.type,
          data: base64Data,
          size: file.size,
          createdAt: new Date().toISOString(),
        };

        this.files.set(fileId, storedFile);
        this.saveFiles();
        resolve(fileId);
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  getFileUrl(fileId: string): string | null {
    const file = this.files.get(fileId);
    if (!file) return null;
    return file.data;
  }

  getFile(fileId: string): StoredFile | null {
    return this.files.get(fileId) || null;
  }

  deleteFile(fileId: string): void {
    this.files.delete(fileId);
    this.saveFiles();
  }

  getAllFiles(): StoredFile[] {
    return Array.from(this.files.values());
  }

  getStorageSize(): number {
    const data = localStorage.getItem(FILE_DB_KEY);
    return data ? new Blob([data]).size : 0;
  }

  clearAll(): void {
    this.files.clear();
    this.saveFiles();
  }
}

const fileStorage = FileStorageManager.getInstance();

const isValidAudioFile = (type: string): boolean => {
  const validTypes = ['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/mp4', 'audio/ogg', 'audio/wave'];
  return validTypes.includes(type);
};

const isValidImageFile = (type: string): boolean => {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'];
  return validTypes.includes(type);
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export { fileStorage, isValidAudioFile, isValidImageFile, formatFileSize };
