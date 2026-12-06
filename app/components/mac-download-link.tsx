'use client';

import { useState, type MouseEvent } from 'react';
import type { Locale, MacDownload } from '../data/site';

type ReleaseAsset = { name: string; browser_download_url: string };

export function MacDownloadLink({ download, href, label, locale, className }: {
  download: MacDownload;
  href: string;
  label: string;
  locale: Locale;
  className?: string;
}) {
  const [preparing, setPreparing] = useState(false);

  async function handleDownload(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (preparing) return;
    setPreparing(true);

    let installerUrl = href;
    try {
      const response = await fetch(`https://api.github.com/repos/${download.repository}/releases/latest`, {
        cache: 'no-cache',
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        const { assets }: { assets: ReleaseAsset[] } = await response.json();
        const releasePrefix = `https://github.com/${download.repository}/releases/download/`;
        const installer = assets.find(asset => asset.name.endsWith(download.assetSuffix) && asset.browser_download_url.startsWith(releasePrefix));
        installerUrl = installer?.browser_download_url ?? href;
      }
    } catch {
      // The link still works with the last verified installer when the API is unavailable.
    } finally {
      setPreparing(false);
    }
    window.location.assign(installerUrl);
  }

  return <a href={href} className={className} onClick={handleDownload} aria-busy={preparing || undefined}>
    {preparing ? (locale === 'ko' ? '다운로드 준비 중…' : 'Preparing download…') : label}
  </a>;
}
