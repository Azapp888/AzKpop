import { create } from "zustand";
import type { Track } from "@/types";

interface PlayerState {
  currentTrack: Track | null;
  playlist: Track[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: "off" | "all" | "one";
  showPlaylist: boolean;
  audioElement: HTMLAudioElement | null;
  isPlayerVisible: boolean;
  clickPosition: { x: number; y: number } | null;

  play: (track: Track, clickPosition?: { x: number; y: number }) => void;
  playAll: (tracks: Track[], clickPosition?: { x: number; y: number }) => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  addToPlaylist: (track: Track) => void;
  removeFromPlaylist: (trackId: string) => void;
  clearPlaylist: () => void;
  toggleShowPlaylist: () => void;
  initializeAudio: () => void;
  cleanupAudio: () => void;
  showPlayer: () => void;
  hidePlayer: () => void;
}

// Global audio element
let audioElement: HTMLAudioElement | null = null;

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  playlist: [],
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  isMuted: false,
  isShuffle: false,
  repeatMode: "off",
  showPlaylist: false,
  audioElement: null,
  isPlayerVisible: false,
  clickPosition: null,

  initializeAudio: () => {
    if (audioElement) return;

    audioElement = new Audio();
    audioElement.volume = 0.8;
    audioElement.crossOrigin = 'anonymous';

    // Loaded metadata
    audioElement.addEventListener("loadedmetadata", () => {
      console.log("Audio loaded metadata:", {
        duration: audioElement?.duration,
        src: audioElement?.src
      });
      set({ duration: audioElement?.duration || 0 });
    });

    // Can play event
    audioElement.addEventListener("canplay", () => {
      console.log("Audio can play");
    });

    // Time update
    audioElement.addEventListener("timeupdate", () => {
      set({ currentTime: audioElement?.currentTime || 0 });
    });

    // Ended
    audioElement.addEventListener("ended", () => {
      const { repeatMode, currentTrack, playlist, next } = get();
      if (repeatMode === "one" && currentTrack) {
        // Repeat one track
        audioElement?.play().catch((e) => console.error("Play error:", e));
      } else {
        next();
      }
    });

    // Error handling
    audioElement.addEventListener("error", (event) => {
      if (audioElement?.src) { // 只有在有 src 的时候才记录错误
        console.error("Audio error event:", event);
        console.error("Audio element:", audioElement);
        console.error("Audio element src:", audioElement.src);
        console.error("Audio error code:", audioElement.error?.code);
        console.error("Audio error message:", audioElement.error?.message);
        console.error("Current track:", get().currentTrack);
      }
      set({ isPlaying: false });
    });

    set({ audioElement });
  },

  cleanupAudio: () => {
    if (audioElement) {
      audioElement.pause();
      audioElement.src = "";
      audioElement = null;
    }
    set({ audioElement: null });
  },

  play: (track, clickPosition) => {
    console.log("Playing track:", track);
    console.log("Audio URL:", track.audioUrl);
    
    if (!audioElement) {
      get().initializeAudio();
    }

    const { playlist } = get();
    const trackExists = playlist.some((t) => t.id === track.id);
    
    if (audioElement) {
      // Check if same track is already playing
      const isSameTrack = get().currentTrack?.id === track.id;
      
      if (!isSameTrack && track.audioUrl) {
        audioElement.src = track.audioUrl;
        console.log("Set audio source:", audioElement.src);
      }
      
      // Only play if we have a valid audio URL
      if (track.audioUrl) {
        audioElement.play().catch((e) => {
          console.error("Play error:", e);
          console.error("Audio element state:", {
            src: audioElement?.src,
            currentTime: audioElement?.currentTime,
            duration: audioElement?.duration,
            paused: audioElement?.paused,
            error: audioElement?.error
          });
        });
      }
    }

    set({
      currentTrack: track,
      isPlaying: !!track.audioUrl, // Only set as playing if we have audio
      playlist: trackExists ? playlist : [...playlist, track],
      currentTime: 0,
      isPlayerVisible: true,
      clickPosition: clickPosition || null,
    });
  },

  playAll: (tracks, clickPosition) => {
    if (tracks.length === 0) return;
    if (!audioElement) {
      get().initializeAudio();
    }

    const firstTrack = tracks[0];
    
    if (audioElement && firstTrack.audioUrl) {
      audioElement.src = firstTrack.audioUrl;
      audioElement.play().catch((e) => console.error("Play error:", e));
    }

    set({
      currentTrack: firstTrack,
      playlist: tracks,
      isPlaying: !!firstTrack.audioUrl,
      currentTime: 0,
      isPlayerVisible: true,
      clickPosition: clickPosition || null,
    });
  },

  pause: () => {
    if (audioElement) {
      audioElement.pause();
    }
    set({ isPlaying: false });
  },

  resume: () => {
    const { currentTrack } = get();
    if (audioElement && currentTrack?.audioUrl) {
      audioElement.play().catch((e) => console.error("Play error:", e));
    }
    set({ isPlaying: true });
  },

  togglePlay: () => {
    const { isPlaying, pause, resume } = get();
    if (isPlaying) {
      pause();
    } else {
      resume();
    }
  },

  next: () => {
    const { currentTrack, playlist, isShuffle, repeatMode } = get();
    if (!currentTrack || playlist.length === 0) return;

    const currentIndex = playlist.findIndex((t) => t.id === currentTrack.id);

    let nextIndex: number;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= playlist.length) {
        if (repeatMode === "all") {
          nextIndex = 0;
        } else {
          set({ isPlaying: false });
          if (audioElement) audioElement.pause();
          return;
        }
      }
    }

    const nextTrack = playlist[nextIndex];
    
    if (audioElement && nextTrack.audioUrl) {
      audioElement.src = nextTrack.audioUrl;
      audioElement.play().catch((e) => console.error("Play error:", e));
    }

    set({ 
      currentTrack: nextTrack, 
      currentTime: 0,
      isPlaying: !!nextTrack.audioUrl
    });
  },

  prev: () => {
    const { currentTrack, playlist, currentTime } = get();
    if (!currentTrack || playlist.length === 0) return;

    if (currentTime > 3) {
      if (audioElement) {
        audioElement.currentTime = 0;
      }
      set({ currentTime: 0 });
      return;
    }

    const currentIndex = playlist.findIndex((t) => t.id === currentTrack.id);
    const prevIndex = currentIndex - 1 < 0 ? playlist.length - 1 : currentIndex - 1;
    const prevTrack = playlist[prevIndex];

    if (audioElement && prevTrack.audioUrl) {
      audioElement.src = prevTrack.audioUrl;
      audioElement.play().catch((e) => console.error("Play error:", e));
    }

    set({ 
      currentTrack: prevTrack, 
      currentTime: 0,
      isPlaying: !!prevTrack.audioUrl
    });
  },

  seek: (time) => {
    if (audioElement) {
      audioElement.currentTime = time;
    }
    set({ currentTime: time });
  },

  setVolume: (volume) => {
    if (audioElement) {
      audioElement.volume = volume;
      audioElement.muted = false;
    }
    set({ volume, isMuted: volume === 0 });
  },

  toggleMute: () => {
    const { isMuted, volume } = get();
    if (audioElement) {
      audioElement.muted = !isMuted;
      if (!isMuted && volume === 0) {
        audioElement.volume = 0.8;
        set({ volume: 0.8 });
      }
    }
    set((state) => ({ isMuted: !state.isMuted }));
  },

  toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),

  toggleRepeat: () => {
    set((state) => {
      const modes: Array<"off" | "all" | "one"> = ["off", "all", "one"];
      const currentIndex = modes.indexOf(state.repeatMode);
      const nextIndex = (currentIndex + 1) % modes.length;
      return { repeatMode: modes[nextIndex] };
    });
  },

  setCurrentTime: (time) => {
    set({ currentTime: time });
  },

  setDuration: (duration) => set({ duration }),

  addToPlaylist: (track) => {
    set((state) => {
      const exists = state.playlist.some((t) => t.id === track.id);
      return { playlist: exists ? state.playlist : [...state.playlist, track] };
    });
  },

  removeFromPlaylist: (trackId) => {
    set((state) => ({
      playlist: state.playlist.filter((t) => t.id !== trackId),
      currentTrack:
        state.currentTrack?.id === trackId
          ? state.playlist.find((t) => t.id !== trackId) || null
          : state.currentTrack,
    }));
  },

  clearPlaylist: () => {
    if (audioElement) {
      audioElement.pause();
      audioElement.src = "";
    }
    set({ playlist: [], currentTrack: null, isPlaying: false, currentTime: 0, duration: 0 });
  },

  toggleShowPlaylist: () => set((state) => ({ showPlaylist: !state.showPlaylist })),

  showPlayer: () => set({ isPlayerVisible: true }),
  hidePlayer: () => set({ isPlayerVisible: false }),
}));
