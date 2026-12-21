// AI 专辑整理(DeepSeek)：推断专辑名 + 推荐封面渐变色(参照 AZMUSIC 的 aiOrganize)

const AI_KEY_LS = "azkpop_ai_api_key";

export function getAiApiKey(): string {
  try { return localStorage.getItem(AI_KEY_LS) || ""; } catch { return ""; }
}
export function saveAiApiKey(key: string) {
  try { localStorage.setItem(AI_KEY_LS, key); } catch { /* ignore */ }
}
export function getAiEndpoint(): string {
  return "https://api.deepseek.com/chat/completions";
}
export function getAiModel(): string {
  return "deepseek-chat";
}

export interface AlbumOrganizeInput {
  id: string;
  name: string;
  artist: string;
  tracks: string[]; // 歌名列表
}

export interface AlbumOrganizeResult {
  id: string;
  name: string; // AI 修正后的专辑名
  colors: [string, string]; // 封面主题渐变色(#RRGGBB)
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const DEFAULT_COLORS: [string, string] = ["#4FC3F7", "#0D47A1"];

export async function organizeAlbumsWithAI(
  albums: AlbumOrganizeInput[],
  apiKey: string,
): Promise<AlbumOrganizeResult[] | null> {
  if (albums.length === 0 || !apiKey) return null;
  try {
    const res = await fetch(getAiEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: getAiModel(),
        messages: [
          {
            role: "system",
            content:
              "你是音乐专辑数据整理助手。根据专辑内的歌曲名和歌手,推断正确的专辑名称(严禁使用'未命名专辑''未知专辑'等占位名),并为每张专辑推荐两个十六进制颜色(#RRGGBB)作为封面渐变色。只返回 JSON,格式: {\"results\":[{\"id\":\"专辑id\",\"name\":\"专辑名\",\"colors\":[\"#xxxxxx\",\"#xxxxxx\"]}]},与输入专辑一一对应,不要遗漏任何一张。",
          },
          { role: "user", content: JSON.stringify({ albums }) },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 3000,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content);
    const results = parsed.results || parsed.albums || [];
    if (!Array.isArray(results)) return null;
    return results
      .filter((r: any) => r && r.id)
      .map((r: any) => ({
        id: String(r.id),
        name: String(r.name || "").trim(),
        colors: [
          HEX_RE.test(String(r.colors?.[0] || "")) ? String(r.colors[0]) : DEFAULT_COLORS[0],
          HEX_RE.test(String(r.colors?.[1] || "")) ? String(r.colors[1]) : DEFAULT_COLORS[1],
        ] as [string, string],
      }));
  } catch {
    return null;
  }
}
