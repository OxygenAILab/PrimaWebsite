import { useEffect, useState } from "react";
import { siteConfig } from "../config";
import { useI18n } from "../i18n";

type Release = {
  id: string;
  platform: "windows" | "linux";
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
    filename: "PrimaLauncher-26.1.0-alpha.8-b20261219-x64.exe",
    bytes: 114_258_380,
    sha256: "b244a063b099fd5cd2bb121cbed1ef31a9fae74e5b8cc66b43a8a0792797dc40",
    available: true,
    download_path: "/download/api/files/windows",
  },
  {
    id: "linux",
    platform: "linux",
    format: "Launcher tar.gz",
    filename: "PrimaLauncher-26.1.0-alpha.8-linux-x64.tar.gz",
    bytes: 125_657_131,
    sha256: "7c74be0d5982636e987780d08244ede2c4754af542baa82bc50a8fa55acdedf1",
    available: true,
    download_path: "/download/api/files/linux",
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
  const linuxRelease = releases.find((release) => release.platform === "linux");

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

      <section className="container download-stage download-linux-stage" aria-labelledby="download-linux-title">
        <div className="download-stage-grid download-linux-grid">
          <div className="download-stage-copy download-linux-copy">
            <p className="eyebrow">Linux Preview</p>
            <h2 id="download-linux-title">
              {pick({ zh: "在 Linux 上使用 Prima。", en: "Prima on Linux." })}
            </h2>
            <p className="lead">
              {pick({
                zh: "Linux x64 预览版已提供 PrimaLauncher 与配套 Core。安装后登录并激活 Beta Key，即可按提示获取并启动 Linux 版 Core。",
                en: "The Linux x64 preview ships PrimaLauncher and its matching Core. Sign in, activate your Beta Key, and follow the prompt to install and launch the Linux Core.",
              })}
            </p>
            <div className="download-actions">
              {linuxRelease && open && linuxRelease.available ? (
                <a className="button ghost download-button" href={linuxRelease.download_path}>
                  {pick({ zh: "下载 Linux 版（tar.gz）", en: "Download for Linux (tar.gz)" })}
                </a>
              ) : (
                <button className="button ghost download-button" type="button" disabled>
                  {pick({ zh: "Linux 构建同步中", en: "Linux build is syncing" })}
                </button>
              )}
            </div>
            <p className="download-action-note">
              {pick({
                zh: "Linux x64 · Preview。支持常见桌面发行版，暂不支持应用内自动更新；下载无需登录，安装前请核对文件哈希。",
                en: "Linux x64 · Preview. For common desktop distributions; in-app auto-update is not yet available. No sign-in is required; verify the file hash before installing.",
              })}
            </p>
          </div>

          <aside
            className="download-linux-guide"
            aria-label={pick({ zh: "Linux 安装步骤", en: "Linux installation steps" })}
          >
            <p className="download-linux-guide-title">
              {pick({ zh: "安装步骤", en: "Install" })}
            </p>
            <ol className="download-linux-steps">
              <li>
                {pick({
                  zh: "解压下载的 tar.gz 压缩包。",
                  en: "Extract the downloaded tar.gz archive.",
                })}
              </li>
              <li>
                {pick({
                  zh: "在解压目录运行 ",
                  en: "Run ",
                })}
                <code>./install.sh</code>
                {pick({
                  zh: "，将 PrimaLauncher 安装到用户目录。",
                  en: " in the extracted directory to install PrimaLauncher under your user account.",
                })}
              </li>
              <li>
                {pick({
                  zh: "运行 ",
                  en: "Run ",
                })}
                <code>prima-launcher</code>
                {pick({
                  zh: "，登录并激活 Beta Key，随后按提示安装 Core。",
                  en: ", sign in, activate your Beta Key, and follow the prompt to install Core.",
                })}
              </li>
            </ol>
            <p className="download-linux-note">
              {pick({
                zh: "若系统未启用用户命名空间沙箱，启动脚本会自动使用 --no-sandbox。",
                en: "If unprivileged user-namespace sandboxing is unavailable, the launcher wrapper falls back to --no-sandbox automatically.",
              })}
            </p>
          </aside>
        </div>
      </section>
    </main>
  );
}
