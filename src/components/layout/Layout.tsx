import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { PlayerBar } from "@/components/player/PlayerBar";
import { useUserStore } from "@/stores";

export function Layout() {
  const { authChecked, checkAuth } = useUserStore();

  useEffect(() => {
    if (!authChecked) {
      checkAuth();
    }
  }, [authChecked, checkAuth]);

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />
      {/* 移动端为底部导航(56px)+迷你播放栏预留空间;桌面端仅需播放栏空间 */}
      <div className="pt-16 pb-40 md:pb-28">
        <main className="max-w-[1800px] mx-auto px-4 sm:px-6">
          <Outlet />
        </main>
      </div>
      <PlayerBar />
      <MobileNav />
    </div>
  );
}
