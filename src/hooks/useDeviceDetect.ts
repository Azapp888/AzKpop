import { useState, useEffect } from "react";

export type DeviceType = "mobile" | "desktop";

/**
 * 设备类型检测 hook
 * 通过 UA 字符串和屏幕宽度综合判断访问设备是手机端还是电脑端
 */
export function useDeviceDetect(): DeviceType {
  const [device, setDevice] = useState<DeviceType>(() => {
    if (typeof window === "undefined") return "desktop";
    return detectDevice();
  });

  useEffect(() => {
    const handleChange = () => setDevice(detectDevice());
    window.addEventListener("resize", handleChange);
    window.addEventListener("orientationchange", handleChange);
    return () => {
      window.removeEventListener("resize", handleChange);
      window.removeEventListener("orientationchange", handleChange);
    };
  }, []);

  return device;
}

function detectDevice(): DeviceType {
  const ua = navigator.userAgent || "";
  const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isNarrowScreen = window.innerWidth < 768;
  return isMobileUA || isNarrowScreen ? "mobile" : "desktop";
}
