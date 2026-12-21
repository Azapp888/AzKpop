// 管理后台 - MV 管理(嵌入代码/歌曲关联/歌手关联)

import { useEffect, useState } from "react";
import { Plus, Trash2, X, Save, PlayCircle } from "lucide-react";
import { useAlbumStore } from "@/stores";
import { mockArtists } from "@/mocks";
import type { MV } from "@/types";

const API_BASE = import.meta.env.VITE_API_URL || "";

export function MvsTab() {
  const { tracks } = useAlbumStore();
  const [mvs, setMvs] = useState<MV[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [isNew, setIsNew] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/mvs`);
      const data = await res.json();
      if (data.success) setMvs(data.mvs || []);
    } catch { /* ignore */ }
  };
  useEffect(() => { load(); }, []);

  const startNew = () => {
    setEditing({ title: "", artistId: "", artistName: "", trackId: "", trackName: "", embedCode: "", cover: "", views: 0 });
    setIsNew(true);
    setMsg("");
  };

  const save = async () => {
    if (!editing || !editing.title || !editing.embedCode) { setMsg("标题与嵌入代码为必填项"); return; }
    const body = { ...editing, cover: editing.cover || "", views: Number(editing.views) || 0 };
    const res = await fetch(`${API_BASE}/api/mvs${isNew ? "" : "/" + editing.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (data.success) {
      setMsg(isNew ? "✅ 已新增 MV" : "✅ 已更新 MV");
      setEditing(null);
      setIsNew(false);
      load();
    } else {
      setMsg("❌ " + (data.message || "保存失败"));
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("确定删除该 MV?")) return;
    await fetch(`${API_BASE}/api/mvs/${id}`, { method: "DELETE" });
    load();
  };

  // 选择歌手/歌曲后自动填充关联名称
  const pickArtist = (artistId: string) => {
    const a = mockArtists.find((x) => x.id === artistId);
    setEditing((e: any) => ({ ...e, artistId, artistName: a ? a.name : "" }));
  };
  const pickTrack = (trackId: string) => {
    const t = tracks.find((x) => x.id === trackId);
    setEditing((e: any) => ({ ...e, trackId, trackName: t ? t.name : "", artistName: t ? t.artist : (e.artistName || "") }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-surface-900">MV 管理</h2>
          <p className="text-sm text-surface-500 mt-1">
            支持 B 站等 iframe 嵌入代码，可关联歌手与歌曲
          </p>
        </div>
        <button onClick={startNew} className="btn-primary">
          <Plus className="w-4 h-4 mr-1" /> 新增 MV
        </button>
      </div>

      {msg && <p className="text-sm text-surface-700">{msg}</p>}

      {editing && (
        <div className="bg-white rounded-xl shadow-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-surface-900">{isNew ? "新增 MV" : "编辑 MV"}</h3>
            <button onClick={() => { setEditing(null); setIsNew(false); }} className="p-1.5 rounded-lg text-surface-400 hover:bg-surface-100">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className="input" placeholder="MV 标题 *" value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            <input className="input" placeholder="封面图 URL" value={editing.cover || ""} onChange={(e) => setEditing({ ...editing, cover: e.target.value })} />
            <select className="input" value={editing.artistId || ""} onChange={(e) => pickArtist(e.target.value)}>
              <option value="">选择关联歌手</option>
              {mockArtists.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <select className="input" value={editing.trackId || ""} onChange={(e) => pickTrack(e.target.value)}>
              <option value="">选择关联歌曲</option>
              {tracks.map((t) => <option key={t.id} value={t.id}>{t.name} - {t.artist}</option>)}
            </select>
            <input className="input" placeholder="播放量" type="number" value={editing.views ?? 0} onChange={(e) => setEditing({ ...editing, views: e.target.value })} />
          </div>
          <div>
            <p className="text-xs text-surface-500 mb-1">嵌入代码(iframe) *</p>
            <textarea
              className="input font-mono text-xs"
              rows={3}
              placeholder='<iframe src="//player.bilibili.com/player.html?bvid=..." allowfullscreen="true"></iframe>'
              value={editing.embedCode || ""}
              onChange={(e) => setEditing({ ...editing, embedCode: e.target.value })}
            />
          </div>
          <button onClick={save} className="btn-primary">
            <Save className="w-4 h-4 mr-1" /> 保存
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mvs.map((mv) => (
          <div key={mv.id} className="bg-white rounded-xl shadow-card overflow-hidden">
            <div className="aspect-video bg-surface-100">
              {mv.embedCode ? (
                <div
                  className="w-full h-full [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0"
                  dangerouslySetInnerHTML={{ __html: mv.embedCode }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-surface-400">
                  <PlayCircle className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="p-4">
              <h4 className="font-bold text-surface-900 truncate">{mv.title}</h4>
              <p className="text-xs text-surface-500 mt-1">
                {mv.artistName || "未关联歌手"}
                {mv.trackName ? ` · ${mv.trackName}` : ""} · {mv.views || 0} 次播放
              </p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => { setEditing({ ...mv }); setIsNew(false); setMsg(""); }} className="btn-secondary flex-1 !py-1.5 text-xs">
                  编辑
                </button>
                <button onClick={() => remove(mv.id)} className="btn-ghost flex-1 !py-1.5 text-xs text-red-500 hover:bg-red-50">
                  <Trash2 className="w-3.5 h-3.5 mr-1" /> 删除
                </button>
              </div>
            </div>
          </div>
        ))}
        {mvs.length === 0 && (
          <div className="col-span-full bg-white rounded-xl shadow-card p-10 text-center text-surface-500">
            暂无 MV，点击右上角"新增 MV"添加（例如粘贴 B 站嵌入代码）
          </div>
        )}
      </div>
    </div>
  );
}
