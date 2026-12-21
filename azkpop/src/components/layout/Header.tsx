import { Link, useLocation } from "react-router-dom";
import { Search, Bell } from "lucide-react";
import { useState } from "react";
import { mockArtists } from "@/mocks";
import { useUserStore } from "@/stores";
import { Sidebar } from "./Sidebar";

const navItems = [
  { path: "/", label: "首页" },
  { path: `/artist/${mockArtists[0]?.id || "artist-1"}`, label: "艺人" },
  { path: "/album", label: "专辑" },
  { path: "/ranking", label: "排行榜" },
  // 管理后台入口已隐藏，仍可通过 /admin 路径直接访问
];

export function Header() {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { user, isLoggedIn } = useUserStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/95 backdrop-blur-md border-b border-surface-200 shadow-sm">
      <div className="h-full max-w-[1800px] mx-auto px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 group">
            <img 
              src="/icon.png" 
              alt="AZKPOP Logo" 
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary-50 text-primary-500"
                      : "text-surface-600 hover:bg-surface-100 hover:text-surface-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              placeholder="搜索歌曲、艺人、专辑..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-48 md:w-64 pl-10 pr-4 py-2 rounded-full bg-surface-100 border-none text-sm text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:bg-white transition-all"
            />
          </div>
          {/* 用户/登录 */}
          {isLoggedIn && user ? (
            <Link
              to="/user"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-surface-600 hover:bg-surface-100 hover:text-surface-900 transition-all duration-200"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                <img src={user.avatar} alt={user.nickname} className="w-full h-full object-cover" />
              </div>
              <span className="hidden md:inline">{user.nickname}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-primary-300 to-primary-400 text-white text-sm font-semibold shadow-md shadow-primary-200/40 hover:from-primary-400 hover:to-primary-500 transition-all duration-200"
            >
              登录
            </Link>
          )}

          <button className="p-2 rounded-lg text-surface-600 hover:bg-surface-100 transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary-400 rounded-full"></span>
          </button>

          <Sidebar />
        </div>
      </div>
    </header>
  );
}
