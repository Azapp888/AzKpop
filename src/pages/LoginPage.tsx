import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/stores";

// AzappLogin 授权页地址(生产域名;本地可用 VITE_LOGIN_PUBLIC_BASE 指向 http://127.0.0.1:8001)
const OAUTH_AUTHORIZE_BASE =
  import.meta.env.VITE_LOGIN_PUBLIC_BASE || "https://azapplogin.azayu.top";
// AZKPOP 在 AzappLogin 注册的 OAuth 客户端
const OAUTH_CLIENT_ID = "azkpop";

export function LoginPage() {
  const navigate = useNavigate();
  const isLoggedIn = useUserStore((s) => s.isLoggedIn);

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/", { replace: true });
    }
  }, [isLoggedIn, navigate]);

  const redirectUri = `${window.location.origin}/oauth/callback`;
  const authorizeUrl =
    `${OAUTH_AUTHORIZE_BASE}/api/oauth/authorize?response_type=code` +
    `&client_id=${OAUTH_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=read`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/icon.png" alt="AZKPOP" className="h-24 mx-auto mb-4 rounded-2xl" />
          <h1 className="text-3xl font-bold text-surface-900 tracking-tight">AZKPOP</h1>
          <p className="text-sm text-surface-500 mt-1">KPOP 音乐分享平台 · 统一账号登录</p>
        </div>

        <div className="bg-white rounded-2xl shadow-card p-8">
          <a
            href={authorizeUrl}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-primary-300 to-primary-400 text-white text-sm font-semibold transition-colors hover:from-primary-400 hover:to-primary-500"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            通过 Azapp 账号授权登录
          </a>
          <p className="text-xs text-surface-400 text-center mt-4 leading-relaxed">
            使用 Azapp 统一用户中心账号登录，一处登录，全平台通用
          </p>
        </div>

        <p className="text-center text-xs text-surface-400 mt-6">
          账号由 Azapp 统一用户中心提供 · 一处登录，全平台通用
        </p>
      </div>
    </div>
  );
}
