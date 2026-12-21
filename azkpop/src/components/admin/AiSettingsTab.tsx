// 管理后台 - AI 设置(DeepSeek 专辑整理) + 批量上传

import { useState } from "react";
import { Sparkles, Upload, RefreshCw } from "lucide-react";
import { useAlbumStore } from "@/stores";
import { getAiApiKey, saveAiApiKey, organizeAlbumsWithAI } from "@/utils/ai";

const API_BASE = import.meta.env.VITE_API_URL || "";

export function AiSettingsTab() {
  const { albums, tracks, updateAlbum } = useAlbumStore();
  const [apiKey, setApiKey] = useState(getAiApiKey());
  const [organizing, setOrganizing] = useState(false);
  const [aiMsg, setAiMsg] = useState("");

  // 批量上传状态
  const [targetAlbumId, setTargetAlbumId] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  const runAiOrganize = async () => {
    if (!apiKey.trim()) { setAiMsg("请先填写 DeepSeek API Key"); return; }
    saveAiApiKey(apiKey.trim());
    const input = albums.map((a) => ({
      id: a.id,
      name: a.name,
      artist: a.artist,
      tracks: (a.tracks || []).map((t) => t.name),
    }));
    if (input.length === 0) { setAiMsg("曲库中没有专辑数据"); return; }
    setOrganizing(true);
    setAiMsg("AI 整理中...");
    try {
      const results = await organizeAlbumsWithAI(input, apiKey.trim());
      if (!results || results.length === 0) {
        setAiMsg("❌ AI 调用失败（检查 API Key 或网络）");
        return;
      }
      let renamed = 0;
      for (const r of results) {
        const album = albums.find((a) => a.id === r.id);
        if (album && r.name && r.name !== album.name) {
          await updateAlbum(r.id, { name: r.name });
          renamed++;
        }
      }
      setAiMsg(`✅ 整理完成：修正 ${renamed} 张专辑名称（颜色建议见 AI 输出）`);
    } finally {
      setOrganizing(false);
    }
  };

  const doBatchUpload = async () => {
    if (!targetAlbumId) { setUploadMsg("请先选择目标专辑"); return; }
    if (files.length === 0) { setUploadMsg("请选择音频文件"); return; }
    setUploading(true);
    setUploadMsg("上传中...");
    try {
      const formData = new FormData();
      for (const f of files) formData.append("files", f);
      const res = await fetch(`${API_BASE}/api/albums/${targetAlbumId}/batch-upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setUploadMsg(`✅ 上传成功：${data.count} 个文件已加入专辑`);
        setFiles([]);
      } else {
        setUploadMsg("❌ " + (data.message || "上传失败"));
      }
    } catch (e: any) {
      setUploadMsg("❌ 上传失败: " + (e?.message || "网络错误"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* AI 专辑整理 */}
      <div className="bg-white rounded-xl shadow-card p-6">
        <h2 className="text-lg font-bold text-surface-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary-400" />
          AI 专辑整理（DeepSeek）
        </h2>
        <p className="text-sm text-surface-500 mt-1 mb-4">
          自动推断正确的专辑名称（杜绝"未命名专辑"），并推荐封面主题渐变色
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="password"
            className="input flex-1"
            placeholder="DeepSeek API Key（sk-...）"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <button onClick={runAiOrganize} disabled={organizing} className="btn-primary flex-shrink-0 disabled:opacity-50">
            {organizing ? <RefreshCw className="w-4 h-4 mr-1 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1" />}
            {organizing ? "整理中..." : "开始 AI 整理"}
          </button>
        </div>
        {aiMsg && <p className="text-sm mt-3 text-surface-700">{aiMsg}</p>}
      </div>

      {/* 批量上传 */}
      <div className="bg-white rounded-xl shadow-card p-6">
        <h2 className="text-lg font-bold text-surface-900 flex items-center gap-2">
          <Upload className="w-5 h-5 text-primary-400" />
          批量上传歌曲
        </h2>
        <p className="text-sm text-surface-500 mt-1 mb-4">
          一次选择多个音频文件（mp3/flac/m4a/ogg 等，单文件 ≤50MB），自动加入目标专辑
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          <select
            className="input sm:flex-1"
            value={targetAlbumId}
            onChange={(e) => setTargetAlbumId(e.target.value)}
          >
            <option value="">选择目标专辑</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>{a.name || a.id}（{a.artist || "未命名"}）</option>
            ))}
          </select>
          <input
            type="file"
            multiple
            accept="audio/*,.mp3,.flac,.m4a,.ogg,.wav"
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            className="block w-full text-sm text-surface-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary-500 file:font-medium hover:file:bg-primary-100"
          />
          <button onClick={doBatchUpload} disabled={uploading} className="btn-primary flex-shrink-0 disabled:opacity-50">
            {uploading ? "上传中..." : `上传 ${files.length > 0 ? files.length + " 个文件" : ""}`}
          </button>
        </div>
        {uploadMsg && <p className="text-sm text-surface-700">{uploadMsg}</p>}
      </div>
    </div>
  );
}
