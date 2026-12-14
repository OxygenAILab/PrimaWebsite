import { useEffect, useState } from "react";
import { siteConfig } from "../config";
import { useI18n } from "../i18n";

type Release = {
  id: string;
  platform: "windows";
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
    filename: "PrimaLauncher-26.1.0-alpha.5-x64.exe",
    bytes: 114_255_625,
    sha256: "f82ebc269dfbf837a99fc37dba2c2500d88ce87e7899be837b1baa47e74e06ce",
    available: true,
    download_path: "/download/api/files/windows",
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

    </main>
  );
}
