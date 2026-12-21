import { Link } from "react-router-dom";
import { useState } from "react";
import { User, Music, Disc, Users, Crown, LogIn, Download } from "lucide-react";
import { useUserStore } from "@/stores";

const AZAPP_OAUTH_URL = "http://192.168.101.69:3001/api/oauth/authorize?response_type=code&client_id=azkpop&redirect_uri=" + encodeURIComponent(window.location.origin + "/oauth/callback") + "&scope=read&state=" + Math.random().toString(36).slice(2);
import { mockTracks, mockAlbums, mockArtists } from "@/mocks";

export function UserCenterPage() {
  const { user, addFavoriteTrack, addFavoriteAlbum, addFavoriteArtist } = useUserStore();
  const [azmusicUrl, setAzmusicUrl] = useState("http://192.168.101.69:8004");
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState("");

  /** 从 AZMUSIC 导入收藏(按 歌名+歌手 匹配本地曲库) */
  const importFromAzmusic = async () => {
    if (!user) return;
    setImporting(true);
    setImportResult("");
    try {
      const res = await fetch(
        `/api/import/azmusic-favorites?base=${encodeURIComponent(azmusicUrl.trim())}&userId=${encodeURIComponent(user.uid)}`
      );
      const data = await res.json();
      if (!data.success) {
        setImportResult("❌ " + (data.message || "导入失败"));
        return;
      }
      const favIds = new Set(data.favorites?.tracks || []);
      const favAlbumIds = new Set(data.favorites?.albums || []);
      const favArtistIds = new Set(data.favorites?.artists || []);
      // 匹配曲目
      const norm = (s: string) => (s || "").toLowerCase().trim();
      let matchedTracks = 0;
      const azmusicTrackIds = new Set(data.azmusicTracks?.map((t: any) => t.id) || []);
      // 匹配收藏歌曲 id -> 名称
      const idToName = new Map<string, { name: string; artist: string }>();
      for (const t of data.azmusicTracks || []) {
        idToName.set(t.id, t);
      }
      for (const id of favIds) {
        const info = idToName.get(id);
        if (!info) continue;
        // 在 azkpop 本地曲库中查找同名同歌手
        const hit = mockTracks.find(
          (t) => norm(t.name) === norm(info.name) && norm(t.artist) === norm(info.artist)
        );
        if (hit) {
          addFavoriteTrack(hit.id);
          matchedTracks++;
        }
      }
      // 专辑/艺人:按名称匹配
      let matchedAlbums = 0;
      for (const albumId of favAlbumIds) {
        const albumInfo = data.azmusicTracks?.find((t: any) => t.albumId === albumId);
        const hit = mockAlbums.find((a) => a.id === albumId || (albumInfo && norm(a.name) === norm(albumInfo.albumName)));
        if (hit) { addFavoriteAlbum(hit.id); matchedAlbums++; }
      }
      let matchedArtists = 0;
      for (const artistId of favArtistIds) {
        const hit = mockArtists.find((a) => a.id === artistId);
        if (hit) { addFavoriteArtist(hit.id); matchedArtists++; }
      }
      setImportResult(
        `✅ 导入完成: 匹配歌曲 ${matchedTracks} 首, 专辑 ${matchedAlbums} 张, 艺人 ${matchedArtists} 位` +
        (matchedTracks === 0 ? "（AZMUSIC 收藏的歌曲可能不在本平台曲库中）" : "")
      );
    } catch (e: any) {
      setImportResult("❌ 导入失败: " + (e?.message || "网络错误"));
    } finally {
      setImporting(false);
    }
  };

  if (!user) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-bold text-surface-900">请先登录</h2>
        <Link to="/" className="text-primary-500 hover:underline mt-2 block">
          返回首页
        </Link>
      </div>
    );
  }

  const favoriteTracks = mockTracks.filter((t) =>
    user.favorites.tracks.includes(t.id)
  );
  const favoriteAlbums = mockAlbums.filter((a) =>
    user.favorites.albums.includes(a.id)
  );
  const favoriteArtists = mockArtists.filter((a) =>
    user.favorites.artists.includes(a.id)
  );

  return (
    <div className="p-6">
      <div className="bg-white rounded-xl shadow-card p-6 mb-8">
        <div className="flex items-start gap-6">
          <img
            src={user.avatar}
            alt={user.nickname}
            className="w-24 h-24 rounded-full object-cover border-4 border-primary-200"
          />
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-surface-900">
                {user.nickname}
              </h1>
              {user.isMember && (
                <span className="px-2 py-1 text-xs bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-full font-medium flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  {user.memberLevel === "premium" ? "高级会员" : "会员"}
                </span>
              )}
            </div>
            <p className="text-surface-500 text-sm mb-3">UID: {user.uid}</p>
            <div className="flex flex-wrap gap-2">
              {user.tags.map((tag) => (
                <span key={tag} className="tag-primary">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-card p-4 text-center">
          <Music className="w-8 h-8 text-primary-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-surface-900">
            {favoriteTracks.length}
          </p>
          <p className="text-sm text-surface-500">收藏歌曲</p>
        </div>
        <div className="bg-white rounded-xl shadow-card p-4 text-center">
          <Disc className="w-8 h-8 text-primary-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-surface-900">
            {favoriteAlbums.length}
          </p>
          <p className="text-sm text-surface-500">收藏专辑</p>
        </div>
        <div className="bg-white rounded-xl shadow-card p-4 text-center">
          <Users className="w-8 h-8 text-primary-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-surface-900">
            {favoriteArtists.length}
          </p>
          <p className="text-sm text-surface-500">关注艺人</p>
        </div>
      </div>

      {/* 从 AZMUSIC 导入收藏 */}
      <div className="bg-white rounded-xl shadow-card p-5 mb-8">
        <h2 className="text-lg font-bold text-surface-900 mb-1 flex items-center gap-2">
          <Download className="w-5 h-5 text-primary-400" />
          从 AZMUSIC 导入收藏
        </h2>
        <p className="text-sm text-surface-500 mb-4">
          把你在 AZMUSIC 上收藏的 KPOP 歌曲一键同步过来（按歌名与歌手匹配本平台曲库）
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={azmusicUrl}
            onChange={(e) => setAzmusicUrl(e.target.value)}
            placeholder="AZMUSIC 后端地址，如 http://192.168.101.69:8004"
            className="input flex-1"
          />
          <button
            onClick={importFromAzmusic}
            disabled={importing}
            className="btn-primary flex-shrink-0 disabled:opacity-50"
          >
            {importing ? "导入中..." : "立即导入"}
          </button>
        </div>
        {importResult && (
          <p className="text-sm mt-3 text-surface-700">{importResult}</p>
        )}
      </div>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-surface-900 mb-4">收藏的歌曲</h2>
        {favoriteTracks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-card p-8 text-center text-surface-500">
            暂无收藏的歌曲
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-card overflow-hidden">
            {favoriteTracks.map((track, index) => (
              <div
                key={track.id}
                className="flex items-center gap-4 p-4 border-b border-surface-100 last:border-0"
              >
                <span className="text-surface-400 w-6 text-right">
                  {index + 1}
                </span>
                <img
                  src={track.cover}
                  alt={track.name}
                  className="w-12 h-12 rounded object-cover"
                />
                <div className="flex-1">
                  <p className="font-medium text-surface-900">{track.name}</p>
                  <p className="text-sm text-surface-500">{track.artist}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-surface-900 mb-4">收藏的专辑</h2>
        {favoriteAlbums.length === 0 ? (
          <div className="bg-white rounded-xl shadow-card p-8 text-center text-surface-500">
            暂无收藏的专辑
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {favoriteAlbums.map((album) => (
              <Link
                key={album.id}
                to={`/album/${album.id}`}
                className="group card-interactive p-3"
              >
                <div className="aspect-square rounded-lg overflow-hidden mb-3">
                  <img
                    src={album.cover}
                    alt={album.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <h3 className="font-medium text-sm text-surface-900 truncate">
                  {album.name}
                </h3>
                <p className="text-xs text-surface-500">{album.artist}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold text-surface-900 mb-4">关注的艺人</h2>
        {favoriteArtists.length === 0 ? (
          <div className="bg-white rounded-xl shadow-card p-8 text-center text-surface-500">
            暂无关注的艺人
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {favoriteArtists.map((artist) => (
              <Link
                key={artist.id}
                to={`/artist/${artist.id}`}
                className="group card-interactive p-4 text-center"
              >
                <img
                  src={artist.avatar}
                  alt={artist.name}
                  className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-primary-200 group-hover:border-primary-400 transition-colors"
                />
                <h3 className="font-medium text-sm text-surface-900">
                  {artist.name}
                </h3>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
