import { useEffect, useState } from "react";
import { siteConfig } from "../config";
import { useI18n } from "../i18n";

type Release = {
  id: string;
  platform: "windows" | "linux" | "android";
  format: string;
  filename: string;
  bytes: number;
  sha256: string;
  available: boolean;
  download_path: string;
};

type GateStatus = {
  open: boolean;
  open_at: string;
  server_time: string;
  releases: Release[];
};

const FALLBACK_RELEASES: Release[] = [
  {
    id: "windows",
    platform: "windows",
    format: "Launcher EXE",
    filename: "PrimaLauncher-26.1.0-alpha.3-x64.exe",
    bytes: 114_251_972,
    sha256: "eda0b25b451b47dd06988496341ec549c9cb087b214e0e85aba15a52600fc568",
    available: true,
    download_path: "/download/api/files/windows",
  },
  {
    id: "linux-appimage",
    platform: "linux",
    format: "AppImage",
    filename: "PrimaApp-0.1.0.AppImage",
    bytes: 555_615_541,
    sha256: "c40129709a487aa1d11beda8374d926f36b177f2dc870076ef10f97e4f6cc090",
    available: true,
    download_path: "/download/api/files/linux-appimage",
  },
  {
    id: "linux-deb",
    platform: "linux",
    format: "DEB",
    filename: "primaapp_0.1.0_amd64.deb",
    bytes: 469_462_332,
    sha256: "7c8dd4ceb510a068547607f3f2c23dc9450d33a5550c8f79ca289e6c5b8059e1",
    available: true,
    download_path: "/download/api/files/linux-deb",
  },
  {
    id: "android",
    platform: "android",
    format: "APK",
    filename: "primaapp-0.1.0-release.apk",
    bytes: 4_714_041,
    sha256: "26a0db31e785791d1ce9802e541495011f57de26d8090ca3521b5648b93cd730",
    available: false,
    download_path: "/download/api/files/android",
  },
];

// Git Hub@OxygenAI Lab | OxygenAILab@Starsai lsClover
export default function Download() {
  const { pick } = useI18n();
  const [status, setStatus] = useState<GateStatus | null>(null);

  const loadStatus = async () => {
    try {
      const response = await fetch("/download/api/status", {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const next = (await response.json()) as GateStatus;
      setStatus(next);
    } catch {
      // Keep the last known state; the public download page still has direct links.
    }
  };

  useEffect(() => {
    void loadStatus();
    const refresh = window.setInterval(() => void loadStatus(), 20_000);
    return () => window.clearInterval(refresh);
  }, []);

  const open = Boolean(status?.open || (!status && Date.now() >= Date.parse(siteConfig.alphaOpenAt)));

  const releases = status?.releases.length ? status.releases : FALLBACK_RELEASES;
  const desktopRelease = releases.find((release) => release.platform === "windows");

  return (
    <main id="main" className="download-page download-showcase-page">
      <section className="container download-stage" aria-labelledby="download-desktop-title">
        <div className="download-stage-grid">
          <div className="download-visual download-visual-desktop" aria-hidden="true" />
          <div className="download-stage-copy">
            <p className="eyebrow">Prima Alpha Test</p>
            <h1 id="download-desktop-title">
              {pick({ zh: "下载 Prima 桌面版。", en: "Download Prima for desktop." })}
            </h1>
            <p className="lead">
              {pick({
                zh: "把项目、文件与长期任务带入桌面。Prima 在不同的修改与验证之间保留约束、决策和失败教训，让长任务不必每次从零开始。",
                en: "Bring projects, files, and long-running work to the desktop. Prima keeps constraints, decisions, and lessons across edits and verification so long tasks do not restart from zero.",
              })}
            </p>
            <div className="download-actions">
              {desktopRelease && open && desktopRelease.available ? (
                <a className="button primary download-button" href={desktopRelease.download_path}>
                  {pick({ zh: "下载 Windows 版", en: "Download for Windows" })}
                </a>
              ) : (
                <button className="button primary download-button" type="button" disabled>
                  {pick({ zh: "Windows 构建同步中", en: "Windows build is syncing" })}
                </button>
              )}
            </div>
            <p className="download-action-note">
              {pick({
                zh: "Windows 10/11 · x64。下载无需登录，安装前请核对文件哈希。",
                en: "Windows 10/11 · x64. No sign-in is required; verify the file hash before installing.",
              })}
            </p>
          </div>
        </div>
      </section>

      <section className="container download-stage download-stage-reverse" aria-labelledby="download-mobile-title">
        <div className="download-stage-grid">
          <div className="download-stage-copy">
            <p className="eyebrow">Prima on mobile</p>
            <h2 id="download-mobile-title">
              {pick({ zh: "下载移动版 Prima。", en: "Download Prima for mobile." })}
            </h2>
            <p className="lead">
              {pick({
                zh: "离开桌面时继续查看长任务、补充上下文，并接收关键进展。移动端仍在 Alpha 测试中，能力和平台支持会逐步扩展。",
                en: "Keep an eye on long tasks, add context, and receive key progress while away from your desk. Mobile remains in Alpha, with capabilities and platform support expanding over time.",
              })}
            </p>
            <div className="download-mobile-actions">
              <button className="button primary download-button" type="button" disabled>
                {pick({ zh: "Android APK 暂未开放", en: "Android APK coming later" })}
              </button>
              <button className="button ghost" type="button" disabled>
                {pick({ zh: "iOS 暂未开放", en: "iOS coming later" })}
              </button>
            </div>
            <p className="download-action-note">
              {pick({
                zh: "Android APK 与 iOS 版本目前均未开放下载。",
                en: "Android APK and iOS releases are not available for download yet.",
              })}
            </p>
          </div>
          <div className="download-visual download-visual-mobile" aria-hidden="true" />
        </div>
      </section>

    </main>
  );
}
