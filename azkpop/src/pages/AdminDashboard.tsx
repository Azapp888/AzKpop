import { useState, useEffect, useCallback } from "react";
import {
  Users,
  Music,
  TrendingUp,
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  Plus,
  Home,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X as Close,
  FileMusic,
  Image as ImageIcon,
  FileText,
  Database,
  RefreshCw,
  FolderOpen,
  Folder,
  Server,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useAlbumStore } from "@/stores";
import { AddAlbumModal } from "@/components/admin/AddAlbumModal";
import { MvsTab } from "@/components/admin/MvsTab";
import { AiSettingsTab } from "@/components/admin/AiSettingsTab";
import type { Artist, Album } from "@/types";
import { mockArtists } from "@/mocks";
import albumFileManager from "@/utils/albumFileManager";

type AdminTab = "dashboard" | "albums" | "users" | "artists" | "files" | "mvs" | "ai";
type SortBy = "releaseDate" | "popularity" | "createdAt";
type SortOrder = "asc" | "desc";

interface ServerStatusData {
  hostname: string;
  platform: string;
  arch: string;
  cpuModel: string;
  cpuCores: number;
  uptime: number;
  loadAvg: number[];
  cpu: { usage: number; cores: number };
  memory: {
    total: number; used: number; free: number; available: number;
    usage: number; formattedTotal: string; formattedUsed: string;
  };
  disk: Array<{
    path: string; total: number; used: number; free: number;
    usagePercent: number; formattedTotal: string;
    formattedUsed: string; formattedFree: string;
  }>;
  bandwidth: { usage: number };
  timestamp: number;
}

interface SystemStatsData {
  totalUsers: number;
  todayActive: number;
  totalPlays: number;
  albumCount: number;
}

export function AdminDashboard() {
  const { 
    getSortedAlbums, 
    deleteAlbum, 
    togglePublish, 
    sortBy, 
    sortOrder, 
    setSortBy, 
    setSortOrder,
    tracks 
  } = useAlbumStore();
  
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [showAddAlbum, setShowAddAlbum] = useState(false);
  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null);
  
  // 真实服务器状态数据
  const [serverStatus, setServerStatus] = useState<ServerStatusData | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStatsData | null>(null);
  const [loadingServerStatus, setLoadingServerStatus] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const [storageInfo, setStorageInfo] = useState<any>(null);
  const [albumFiles, setAlbumFiles] = useState<any[]>([]);
  const [albumList, setAlbumList] = useState<any[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [loadingFiles, setLoadingFiles] = useState(false);

  // 真实用户和歌手数据
  const [users, setUsers] = useState<any[]>([]);
  const [artists, setArtists] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingArtists, setLoadingArtists] = useState(false);

  const sortedAlbums = getSortedAlbums();

  // 加载真实服务器状态
  const loadServerStatus = useCallback(async () => {
    setLoadingServerStatus(true);
    setServerError(null);
    try {
      const [statusResult, statsResult] = await Promise.all([
        albumFileManager.getServerStatus(),
        albumFileManager.getSystemStats(),
      ]);
      
      if (statusResult.success && statusResult.data) {
        setServerStatus(statusResult.data);
      } else {
        setServerError("无法获取服务器状态");
      }
      
      if (statsResult.success && statsResult.data) {
        setSystemStats(statsResult.data);
      }
      
      setLastRefresh(new Date());
    } catch (error) {
      console.error("加载服务器状态失败:", error);
      setServerError("连接服务器失败，请稍后重试");
    } finally {
      setLoadingServerStatus(false);
    }
  }, []);

  // 初始加载和定时刷新
  useEffect(() => {
    loadServerStatus();
    const interval = setInterval(loadServerStatus, 30000); // 每30秒刷新
    return () => clearInterval(interval);
  }, [loadServerStatus]);

  useEffect(() => {
    if (activeTab === "files") {
      loadStorageInfo();
      loadAlbums();
    }
    if (activeTab === "users") {
      loadUsers();
    }
    if (activeTab === "artists") {
      loadArtists();
    }
  }, [activeTab]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const result = await albumFileManager.getUsers();
      if (result.success) {
        setUsers(result.users || []);
      }
    } catch (error) {
      console.error("加载用户列表失败:", error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadArtists = async () => {
    setLoadingArtists(true);
    try {
      const result = await albumFileManager.getArtists();
      if (result.success) {
        setArtists(result.artists || []);
      }
    } catch (error) {
      console.error("加载歌手列表失败:", error);
    } finally {
      setLoadingArtists(false);
    }
  };

  const loadStorageInfo = async () => {
    try {
      const info = await albumFileManager.getStorageInfo();
      setStorageInfo(info);
    } catch (error) {
      console.error("加载存储信息失败:", error);
    }
  };

  const loadAlbums = async () => {
    try {
      const result = await albumFileManager.getAlbums();
      if (result.success) {
        setAlbumList(result.albums);
      }
    } catch (error) {
      console.error("加载专辑列表失败:", error);
    }
  };

  const loadAlbumFiles = async (albumId: string) => {
    setLoadingFiles(true);
    try {
      const result = await albumFileManager.getAlbumFiles(albumId);
      if (result.success) {
        setAlbumFiles(result.files);
        setSelectedAlbumId(albumId);
      }
    } catch (error) {
      console.error("加载专辑文件失败:", error);
    } finally {
      setLoadingFiles(false);
    }
  };

  const handleDeleteAlbumFolder = async (albumId: string) => {
    if (confirm("确定要删除这个专辑文件夹吗？此操作不可恢复！")) {
      try {
        await albumFileManager.deleteAlbum(albumId);
        alert("专辑文件夹删除成功");
        loadAlbums();
        if (selectedAlbumId === albumId) {
          setSelectedAlbumId(null);
          setAlbumFiles([]);
        }
      } catch (error) {
        console.error("删除专辑失败:", error);
        alert("删除失败");
      }
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleDeleteAlbum = (albumId: string) => {
    if (confirm("确定要删除这个专辑吗？此操作不可恢复。")) {
      deleteAlbum(albumId);
    }
  };

  const handleTogglePublish = (albumId: string) => {
    const album = sortedAlbums.find((a) => a.id === albumId);
    if (album) {
      const action = album.isPublished ? "下架" : "重新发布";
      if (confirm(`确定要${action}这个专辑吗？`)) {
        togglePublish(albumId);
      }
    }
  };

  const handleEditAlbum = (albumId: string) => {
    const album = sortedAlbums.find((a) => a.id === albumId);
    if (album) {
      setEditingAlbum(album);
      setShowAddAlbum(true);
    }
  };

  const handleSaveArtist = () => {
    if (editingArtist) {
      const artistIndex = mockArtists.findIndex((a) => a.id === editingArtist.id);
      if (artistIndex >= 0) {
        mockArtists[artistIndex] = { ...editingArtist };
      }
      setEditingArtist(null);
    }
  };

  const handleSort = (newSortBy: SortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(newSortBy);
      setSortOrder("desc");
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">管理后台</h1>
          <p className="text-surface-500 mt-1">AZKPOP 平台管理系统</p>
        </div>
        <Link
          to="/"
          className="btn-secondary flex items-center gap-2"
        >
          <Home className="w-4 h-4" />
          返回首页
        </Link>
      </div>

      {/* 导航标签 */}
      <div className="flex gap-1 mb-6 bg-surface-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "dashboard"
              ? "bg-white text-primary-500 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          数据概览
        </button>
        <button
          onClick={() => setActiveTab("albums")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "albums"
              ? "bg-white text-primary-500 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          专辑管理
        </button>
        <button
          onClick={() => setActiveTab("artists")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "artists"
              ? "bg-white text-primary-500 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          歌手管理
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "users"
              ? "bg-white text-primary-500 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          用户管理
        </button>
        <button
          onClick={() => setActiveTab("files")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "files"
              ? "bg-white text-primary-500 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          文件管理
        </button>
        <button
          onClick={() => setActiveTab("mvs")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "mvs"
              ? "bg-white text-primary-500 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          MV 管理
        </button>
        <button
          onClick={() => setActiveTab("ai")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "ai"
              ? "bg-white text-primary-500 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          AI 与批量上传
        </button>
      </div>

      {/* 数据概览标签页 - 使用真实服务器数据 */}
      {activeTab === "dashboard" && (
        <>
          {/* 刷新按钮和状态指示 */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              {serverError && (
                <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 px-3 py-1.5 rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{serverError}</span>
                </div>
              )}
              {lastRefresh && !serverError && (
                <div className="flex items-center gap-2 text-surface-500 text-sm">
                  <Clock className="w-4 h-4" />
                  <span>上次更新: {lastRefresh.toLocaleTimeString('zh-CN')}</span>
                  {loadingServerStatus && <RefreshCw className="w-4 h-4 animate-spin" />}
                </div>
              )}
            </div>
            <button
              onClick={loadServerStatus}
              disabled={loadingServerStatus}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-surface-100 hover:bg-surface-200 disabled:opacity-50 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loadingServerStatus ? 'animate-spin' : ''}`} />
              刷新数据
            </button>
          </div>

          {/* 统计卡片 - 使用真实数据 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-card p-4">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-primary-400" />
                <span className="text-xs text-surface-400 font-medium">实时</span>
              </div>
              <p className="text-2xl font-bold text-surface-900">
                {systemStats ? systemStats.totalUsers.toLocaleString() : '--'}
              </p>
              <p className="text-sm text-surface-500">总用户数</p>
            </div>
            <div className="bg-white rounded-xl shadow-card p-4">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-8 h-8 text-primary-400" />
                <span className="text-xs text-surface-400 font-medium">今日</span>
              </div>
              <p className="text-2xl font-bold text-surface-900">
                {systemStats ? systemStats.todayActive.toLocaleString() : '--'}
              </p>
              <p className="text-sm text-surface-500">今日活跃</p>
            </div>
            <div className="bg-white rounded-xl shadow-card p-4">
              <div className="flex items-center justify-between mb-2">
                <Music className="w-8 h-8 text-primary-400" />
                <span className="text-xs text-surface-400 font-medium">统计</span>
              </div>
              <p className="text-2xl font-bold text-surface-900">
                {systemStats ? systemStats.totalPlays.toLocaleString() : '--'}
              </p>
              <p className="text-sm text-surface-500">总播放量</p>
            </div>
            <div className="bg-white rounded-xl shadow-card p-4">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-primary-400" />
                <span className="text-xs text-surface-400 font-medium">专辑</span>
              </div>
              <p className="text-2xl font-bold text-surface-900">
                {systemStats ? systemStats.albumCount : sortedAlbums.length}
              </p>
              <p className="text-sm text-surface-500">专辑数量</p>
            </div>
          </div>

          {/* 服务器状态 - 真实数据 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-surface-900 flex items-center gap-2">
                  <Server className="w-5 h-5 text-primary-500" />
                  服务器状态
                </h2>
                {serverStatus && (
                  <span className="text-xs text-surface-500 bg-surface-100 px-2 py-1 rounded">
                    {serverStatus.hostname}
                  </span>
                )}
              </div>
              
              {serverStatus ? (
                <>
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <span className="text-surface-500">系统:</span>
                      <span className="ml-1 text-surface-700">{serverStatus.platform} ({serverStatus.arch})</span>
                    </div>
                    <div>
                      <span className="text-surface-500">CPU:</span>
                      <span className="ml-1 text-surface-700">{serverStatus.cpuModel}</span>
                    </div>
                    <div>
                      <span className="text-surface-500">核心数:</span>
                      <span className="ml-1 text-surface-700">{serverStatus.cpuCores} 核</span>
                    </div>
                    <div>
                      <span className="text-surface-500">运行时间:</span>
                      <span className="ml-1 text-surface-700">
                        {formatUptime(serverStatus.uptime)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {/* CPU 使用率 */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Cpu className="w-5 h-5 text-surface-500" />
                          <span className="text-sm text-surface-700">CPU 使用率</span>
                        </div>
                        <span className="text-sm font-medium text-surface-900">
                          {serverStatus.cpu.usage}%
                        </span>
                      </div>
                      <div className="h-2 bg-surface-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            serverStatus.cpu.usage > 80 ? 'bg-red-500' :
                            serverStatus.cpu.usage > 60 ? 'bg-yellow-500' : 'bg-primary-400'
                          }`}
                          style={{ width: `${serverStatus.cpu.usage}%` }}
                        />
                      </div>
                    </div>

                    {/* 内存使用率 */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <HardDrive className="w-5 h-5 text-surface-500" />
                          <span className="text-sm text-surface-700">内存使用率</span>
                        </div>
                        <span className="text-sm font-medium text-surface-900">
                          {serverStatus.memory.usage}% ({serverStatus.memory.formattedUsed}/{serverStatus.memory.formattedTotal})
                        </span>
                      </div>
                      <div className="h-2 bg-surface-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            serverStatus.memory.usage > 80 ? 'bg-red-500' :
                            serverStatus.memory.usage > 60 ? 'bg-yellow-500' : 'bg-primary-400'
                          }`}
                          style={{ width: `${serverStatus.memory.usage}%` }}
                        />
                      </div>
                    </div>

                    {/* 带宽使用率 */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Wifi className="w-5 h-5 text-surface-500" />
                          <span className="text-sm text-surface-700">负载指数</span>
                        </div>
                        <span className="text-sm font-medium text-surface-900">
                          {serverStatus.bandwidth.usage}%
                        </span>
                      </div>
                      <div className="h-2 bg-surface-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            serverStatus.bandwidth.usage > 80 ? 'bg-red-500' :
                            serverStatus.bandwidth.usage > 60 ? 'bg-yellow-500' : 'bg-primary-400'
                          }`}
                          style={{ width: `${serverStatus.bandwidth.usage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-48 text-surface-400">
                  {loadingServerStatus ? (
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>加载中...</span>
                    </div>
                  ) : (
                    <span>等待服务器数据...</span>
                  )}
                </div>
              )}
            </div>

            {/* 磁盘使用情况 - 真实数据 */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-lg font-bold text-surface-900 mb-4 flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-primary-500" />
                磁盘使用情况
              </h2>
              
              {serverStatus && serverStatus.disk.length > 0 ? (
                <div className="space-y-4">
                  {serverStatus.disk.map((disk, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-surface-500" />
                          <span className="text-sm font-medium text-surface-700">
                            {disk.path}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-surface-900">
                            {disk.usagePercent}%
                          </span>
                          <span className="text-xs text-surface-500 ml-2">
                            {disk.formattedUsed} / {disk.formattedTotal}
                          </span>
                        </div>
                      </div>
                      <div className="h-2 bg-surface-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            disk.usagePercent > 80 ? 'bg-red-500' :
                            disk.usagePercent > 60 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${disk.usagePercent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-48 text-surface-400">
                  {loadingServerStatus ? '加载中...' : '暂无磁盘数据'}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 专辑管理标签页 */}
      {activeTab === "albums" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-surface-900">专辑列表</h2>
            <button
              onClick={() => setShowAddAlbum(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              添加专辑
            </button>
          </div>

          {/* 排序控制 */}
          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="flex items-center gap-4">
              <span className="text-sm text-surface-600">排序方式：</span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSort("releaseDate")}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    sortBy === "releaseDate"
                      ? "bg-primary-500 text-white"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                  }`}
                >
                  发行时间 {sortBy === "releaseDate" && (sortOrder === "desc" ? "↓" : "↑")}
                </button>
                <button
                  onClick={() => handleSort("popularity")}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    sortBy === "popularity"
                      ? "bg-primary-500 text-white"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                  }`}
                >
                  热度 {sortBy === "popularity" && (sortOrder === "desc" ? "↓" : "↑")}
                </button>
                <button
                  onClick={() => handleSort("createdAt")}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    sortBy === "createdAt"
                      ? "bg-primary-500 text-white"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                  }`}
                >
                  上传时间 {sortBy === "createdAt" && (sortOrder === "desc" ? "↓" : "↑")}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sortedAlbums.map((album) => (
              <div key={album.id} className="bg-white rounded-xl shadow-card overflow-hidden group">
                <div className="aspect-square relative">
                  <img
                    src={album.cover}
                    alt={album.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="p-3 bg-white rounded-full shadow-lg">
                      <PlayIcon className="w-5 h-5 text-primary-500" />
                    </div>
                  </div>
                  {!album.isPublished && (
                    <div className="absolute top-2 right-2 px-2 py-1 bg-red-500 text-white text-xs rounded-lg">
                      已下架
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-surface-900 truncate">{album.name}</h3>
                  <p className="text-sm text-surface-500 mt-1">{album.artist}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-surface-400">
                      {album.releaseDate}
                    </span>
                    <span className="px-2 py-1 text-xs bg-primary-100 text-primary-600 rounded-full">
                      {album.type === "full" ? "正规" : album.type === "mini" ? "迷你" : "单曲"}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-100">
                    <button
                      onClick={() => handleTogglePublish(album.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        album.isPublished
                          ? "text-surface-500 hover:bg-surface-100"
                          : "text-green-500 hover:bg-green-50"
                      }`}
                      title={album.isPublished ? "下架专辑" : "重新发布"}
                    >
                      {album.isPublished ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleEditAlbum(album.id)}
                      className="p-1.5 rounded-lg text-primary-500 hover:bg-primary-50 transition-colors"
                      title="编辑专辑"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteAlbum(album.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                      title="删除专辑"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 歌手管理标签页 */}
      {activeTab === "artists" && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-surface-900">歌手列表</h2>

          {editingArtist ? (
            <div className="bg-white rounded-xl shadow-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-surface-900">编辑歌手信息</h3>
                <button
                  onClick={() => setEditingArtist(null)}
                  className="p-2 rounded-lg text-surface-400 hover:bg-surface-100"
                >
                  <Close className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1">
                    歌手名称
                  </label>
                  <input
                    type="text"
                    value={editingArtist.name}
                    onChange={(e) =>
                      setEditingArtist({ ...editingArtist, name: e.target.value })
                    }
                    className="w-full input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1">
                    头像 URL
                  </label>
                  <input
                    type="text"
                    value={editingArtist.avatar}
                    onChange={(e) =>
                      setEditingArtist({ ...editingArtist, avatar: e.target.value })
                    }
                    className="w-full input"
                  />
                  {editingArtist.avatar && (
                    <img
                      src={editingArtist.avatar}
                      alt="预览"
                      className="w-20 h-20 rounded-full mt-2 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1">
                    简介
                  </label>
                  <textarea
                    value={editingArtist.bio}
                    onChange={(e) =>
                      setEditingArtist({ ...editingArtist, bio: e.target.value })
                    }
                    rows={4}
                    className="w-full input resize-none"
                    placeholder="请输入歌手简介"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4">
                  <button
                    onClick={() => setEditingArtist(null)}
                    className="btn"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveArtist}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    保存修改
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-card overflow-hidden">
              <table className="w-full">
                <thead className="bg-surface-50 border-b border-surface-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                      歌手
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                      简介
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                      粉丝数
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                      专辑数
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-surface-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-200">
                  {loadingArtists ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-surface-400">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>加载中...</span>
                        </div>
                      </td>
                    </tr>
                  ) : artists.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-surface-400">
                        暂无歌手数据
                      </td>
                    </tr>
                  ) : (
                    artists.map((artist) => (
                      <tr key={artist.id} className="hover:bg-surface-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            {artist.avatar ? (
                              <img
                                src={artist.avatar}
                                alt={artist.name}
                                className="w-10 h-10 rounded-full object-cover"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-500 font-semibold">
                                {artist.name.charAt(0)}
                              </div>
                            )}
                            <span className="font-medium text-surface-900">
                              {artist.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-surface-600 line-clamp-2 max-w-xs">
                            {artist.bio || "暂无简介"}
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-surface-600">
                          {(artist.fans || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-surface-600">
                          {artist.albumCount || artist.albums?.length || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <button
                            onClick={() => setEditingArtist(artist)}
                            className="p-2 rounded-lg text-primary-500 hover:bg-primary-50 transition-colors"
                            title="编辑歌手"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 用户管理标签页 */}
      {activeTab === "users" && (
        <div className="bg-white rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-surface-900">用户列表</h2>
            <button
              onClick={loadUsers}
              disabled={loadingUsers}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-surface-100 hover:bg-surface-200 disabled:opacity-50 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
              刷新
            </button>
          </div>
          <div className="space-y-3">
            {loadingUsers ? (
              <div className="text-center py-8 text-surface-400">
                <RefreshCw className="w-6 h-6 animate-spin inline-block mr-2" />
                <span>加载中...</span>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-surface-400">
                暂无用户数据
              </div>
            ) : (
              users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 bg-surface-50 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.nickname}
                        className="w-10 h-10 rounded-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-500 font-semibold">
                        {(user.nickname || user.account || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-surface-900">{user.nickname || user.account}</p>
                      <p className="text-xs text-surface-500">
                        UID: {user.id} {user.email && `· ${user.email}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {user.isAdmin && (
                      <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">
                        管理员
                      </span>
                    )}
                    <span className="text-sm text-surface-500">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString('zh-CN') : '-'}
                    </span>
                    <button className="px-3 py-1 text-xs bg-surface-200 text-surface-600 rounded-lg hover:bg-surface-300 transition-colors">
                      编辑
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 文件管理标签页 */}
      {activeTab === "files" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-surface-900">文件管理</h2>
              <p className="text-sm text-surface-500 mt-1">管理服务器本地存储的媒体文件</p>
            </div>
            <button
              onClick={loadStorageInfo}
              className="btn flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </button>
          </div>

          {storageInfo && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-card p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Server className="w-8 h-8 text-primary-500" />
                  <div>
                    <p className="text-sm text-surface-600">存储路径</p>
                    <p className="text-xs text-surface-500 break-all">{storageInfo.storagePath}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-card p-6">
                <div className="flex items-center gap-3 mb-3">
                  <HardDrive className="w-8 h-8 text-primary-500" />
                  <div>
                    <p className="text-sm text-surface-600">已用空间</p>
                    <p className="text-2xl font-bold text-surface-900">{storageInfo.formattedSize}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-card p-6">
                <div className="flex items-center gap-3 mb-3">
                  <FolderOpen className="w-8 h-8 text-primary-500" />
                  <div>
                    <p className="text-sm text-surface-600">专辑数量</p>
                    <p className="text-2xl font-bold text-surface-900">{storageInfo.albumCount}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 专辑列表 */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow-card overflow-hidden">
              <div className="bg-surface-50 px-4 py-3 border-b border-surface-200">
                <h3 className="font-semibold text-surface-900 flex items-center gap-2">
                  <Folder className="w-5 h-5" />
                  专辑文件夹
                </h3>
              </div>
              <div className="divide-y divide-surface-100 max-h-96 overflow-y-auto">
                {albumList.length === 0 ? (
                  <div className="p-8 text-center text-surface-500">
                    <FolderOpen className="w-12 h-12 mx-auto mb-2 text-surface-300" />
                    <p>暂无专辑文件夹</p>
                  </div>
                ) : (
                  albumList.map((album) => (
                    <div
                      key={album.albumId}
                      className={`p-3 hover:bg-surface-50 cursor-pointer transition-colors ${
                        selectedAlbumId === album.albumId ? "bg-primary-50" : ""
                      }`}
                      onClick={() => loadAlbumFiles(album.albumId)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-surface-900 truncate">
                            {album.albumId}
                          </p>
                          <p className="text-xs text-surface-500 mt-1">
                            {album.audioCount} 音频 | {album.imageCount} 图片
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAlbumFolder(album.albumId);
                          }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                          title="删除专辑"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 文件列表 */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-card overflow-hidden">
              <div className="bg-surface-50 px-4 py-3 border-b border-surface-200">
                <h3 className="font-semibold text-surface-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  文件列表
                  {selectedAlbumId && (
                    <span className="text-sm font-normal text-surface-500">
                      - {selectedAlbumId}
                    </span>
                  )}
                </h3>
              </div>
              <div className="overflow-x-auto">
                {!selectedAlbumId ? (
                  <div className="p-12 text-center text-surface-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-surface-300" />
                    <p>请选择左侧专辑查看文件</p>
                  </div>
                ) : loadingFiles ? (
                  <div className="p-12 text-center text-surface-500">
                    <div className="w-8 h-8 border-2 border-primary-400/30 border-t-primary-400 rounded-full animate-spin mx-auto mb-2" />
                    <p>加载中...</p>
                  </div>
                ) : albumFiles.length === 0 ? (
                  <div className="p-12 text-center text-surface-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-surface-300" />
                    <p>此专辑暂无文件</p>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-surface-50 border-b border-surface-200">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-surface-500 uppercase">
                          文件名
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-surface-500 uppercase">
                          类型
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-surface-500 uppercase">
                          大小
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-surface-500 uppercase">
                          上传时间
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-surface-500 uppercase">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-100">
                      {albumFiles.map((file, index) => (
                        <tr key={index} className="hover:bg-surface-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {file.type === "audio" ? (
                                <FileMusic className="w-5 h-5 text-primary-500" />
                              ) : file.type === "image" ? (
                                <ImageIcon className="w-5 h-5 text-primary-500" />
                              ) : (
                                <FileText className="w-5 h-5 text-primary-500" />
                              )}
                              <span className="text-sm text-surface-900 max-w-xs truncate">
                                {file.fileName}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              file.type === "audio" ? "bg-blue-100 text-blue-700" :
                              file.type === "image" ? "bg-green-100 text-green-700" :
                              "bg-gray-100 text-gray-700"
                            }`}>
                              {file.type.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-surface-600">
                            {formatBytes(file.fileSize)}
                          </td>
                          <td className="px-4 py-3 text-sm text-surface-600">
                            {new Date(file.createdAt).toLocaleString("zh-CN")}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => window.open(file.fileUrl, "_blank")}
                              className="p-1.5 text-surface-500 hover:bg-surface-100 rounded"
                              title="查看"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>

          <div className="bg-surface-50 rounded-xl p-4 border border-surface-200">
            <h3 className="font-medium text-surface-900 mb-2 flex items-center gap-2">
              <Database className="w-4 h-4 text-primary-500" />
              存储说明
            </h3>
            <ul className="text-sm text-surface-600 space-y-1">
              <li>• 文件存储在服务器本地的 <code className="bg-white px-2 py-0.5 rounded">public/assets/albums</code> 目录</li>
              <li>• 每个专辑有独立的文件夹，包含该专辑的所有音频和图片文件</li>
              <li>• 单个文件最大支持 50MB</li>
              <li>• 文件通过后端服务器提供访问</li>
            </ul>
          </div>
        </div>
      )}

      {/* MV 管理标签页 */}
      {activeTab === "mvs" && (
        <div className="space-y-6">
          <MvsTab />
        </div>
      )}

      {/* AI 与批量上传标签页 */}
      {activeTab === "ai" && (
        <div className="space-y-6">
          <AiSettingsTab />
        </div>
      )}

      <AddAlbumModal
        isOpen={showAddAlbum}
        onClose={() => {
          setShowAddAlbum(false);
          setEditingAlbum(null);
        }}
        editingAlbum={editingAlbum}
      />
    </div>
  );
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polygon points="5 3 19 12 5 21 5 3"></polygon>
    </svg>
  );
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) {
    return `${days}天 ${hours}小时 ${minutes}分钟`;
  } else if (hours > 0) {
    return `${hours}小时 ${minutes}分钟`;
  } else {
    return `${minutes}分钟`;
  }
}
