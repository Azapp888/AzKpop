import { Link, useLocation } from "react-router-dom";
import { Home, Disc3, BarChart3, Mic2, User } from "lucide-react";

const items = [
  { path: "/", label: "首页", icon: Home, match: (p: string) => p === "/" },
  { path: "/album", label: "专辑", icon: Disc3, match: (p: string) => p.startsWith("/album") },
  { path: "/ranking", label: "排行", icon: BarChart3, match: (p: string) => p.startsWith("/ranking") },
  { path: "/artist/artist-1", label: "艺人", icon: Mic2, match: (p: string) => p.startsWith("/artist") },
  { path: "/user", label: "我的", icon: User, match: (p: string) => p.startsWith("/user") },
];

/** 移动端底部导航（桌面端隐藏） */
export function MobileNav() {
  const location = useLocation();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-surface-200 shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
      <div className="grid grid-cols-5 h-14">
        {items.map((item) => {
          const isActive = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive ? "text-primary-500" : "text-surface-400 hover:text-surface-600"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
