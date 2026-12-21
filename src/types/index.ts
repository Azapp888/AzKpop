export interface Track {
  id: string;
  name: string;
  artist: string;
  artistId: string;
  albumId: string;
  albumName: string;
  duration: number;
  audioUrl: string;
  cover: string;
}

export interface Album {
  id: string;
  name: string;
  artist: string;
  artistId: string;
  cover: string;
  releaseDate: string;
  type: "full" | "mini" | "single";
  tracks: Track[];
  description?: string;
  isPublished: boolean; // 是否发布，用于下架功能
  createdAt: string; // 创建时间，用于排序
  popularity: number; // 热度，用于排序
}

export interface Artist {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  fans: number;
  albums: Album[];
  mvs: MV[];
}

export interface MV {
  id: string;
  title: string;
  cover: string;
  videoUrl: string;
  /** bilibili 嵌入代码(iframe) */
  embedCode?: string;
  artistId?: string;
  artistName?: string;
  trackId?: string;
  trackName?: string;
  views: number;
}

export interface User {
  id: string;
  uid: string;
  nickname: string;
  avatar: string;
  tags: string[];
  isMember: boolean;
  memberExpiry?: string;
  memberLevel?: "standard" | "premium" | "ultimate";
  favorites: {
    tracks: string[];
    albums: string[];
    artists: string[];
  };
}

export interface Comment {
  id: string;
  userId: string;
  userNickname: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  likes: number;
  replies?: Comment[];
}

export interface SongRequest {
  id: string;
  userId: string;
  userNickname: string;
  songName: string;
  artist: string;
  album?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface UploadRequest {
  id: string;
  userId: string;
  userNickname: string;
  fileName: string;
  songName: string;
  artist: string;
  album?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface AdminStats {
  users: number;
  activeUsers: number;
  newUsersToday: number;
  totalPlays: number;
  playsToday: number;
  serverLoad: {
    cpu: number;
    memory: number;
    bandwidth: number;
  };
  topTracks: Track[];
  topArtists: Artist[];
}

export interface Announcement {
  id: string;
  albumId: string;
  albumName: string;
  artist: string;
  cover: string;
  releaseDate: string;
  title: string;
}
