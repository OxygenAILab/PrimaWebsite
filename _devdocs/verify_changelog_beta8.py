import json
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent
URL = "https://prima.oxygenai.top/changelog/"


def inspect_page(browser, name, width, height):
    context = browser.new_context(
        viewport={"width": width, "height": height},
        locale="zh-CN",
    )
    page = context.new_page()
    console_errors = []
    page.on(
        "console",
        lambda message: console_errors.append(message.text)
        if message.type == "error"
        else None,
    )
    page.on("pageerror", lambda error: console_errors.append(str(error)))
    page.goto(URL, wait_until="networkidle", timeout=60_000)
    page.wait_for_selector(".software-release", timeout=30_000)

    result = page.evaluate(
        """
        () => {
          const releases = [...document.querySelectorAll('.software-release')];
          const specs = releases.flatMap((release) =>
            [...release.querySelectorAll('.software-release-specs dd')]
              .map((node) => node.textContent.trim())
          );
          const text = document.body.innerText;
          const links = [...document.querySelectorAll('a')]
            .map((link) => link.href)
            .filter(Boolean);
          return {
            title: document.title,
            releaseCount: releases.length,
            specs,
            changeCount: document.querySelectorAll('.software-change-list li').length,
            heading: document.querySelector('.software-release-copy h3')?.textContent.trim(),
            oldMarkers: {
              primaLauncher: text.includes('PrimaLauncher'),
              alphaVersion: text.includes('26.1.0-alpha'),
              primaService: text.includes('Prima Service'),
              coreRelease: text.includes('Prima 核心发布'),
            },
            hasReleaseLink: links.includes('https://oxygenai.top/news/prima-beta-8/'),
            hasMnemosyneLink: links.some((href) =>
              href.includes('oxygenai.top/index/introducing-mnemosyne/')
            ),
            overflow: document.documentElement.scrollWidth > window.innerWidth,
          };
        }
        """
    )
    result["consoleErrors"] = console_errors
    screenshot = ROOT / f"changelog-beta8-{name}.png"
    page.screenshot(path=str(screenshot), full_page=True)
    result["screenshot"] = str(screenshot)
    context.close()
    return result


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    try:
        results = {
            "desktop": inspect_page(browser, "desktop", 1440, 1000),
            "mobile": inspect_page(browser, "mobile", 390, 844),
        }
    finally:
        browser.close()

print(json.dumps(results, ensure_ascii=False, indent=2))
