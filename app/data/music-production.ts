import musicProductionDocument from '../../content/music-production.json';
import { localizedPath, type Locale } from './site';

export type LocalizedText = { en: string; ko: string };

export type MusicProductionContent = {
  selectedProjects: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    projects: {
      id: string;
      slug?: string;
      situation?: LocalizedText;
      galleryCaptions?: LocalizedText[];
      galleryTitles?: LocalizedText[];
      year: string;
      category: LocalizedText;
      title: string;
      titleKo?: string;
      description: LocalizedText;
      question: LocalizedText;
      image: string;
      gallery: string[];
      galleryKo?: Record<string, string>;
      videoUrl?: string;
      videoTitle?: LocalizedText;
      websiteUrl?: string;
      websiteUrlKo?: string;
      body: { en: string[]; ko: string[] };
      videoLabel: LocalizedText;
      reports: LocalizedText | null;
      reportLabel: LocalizedText | null;
      sources: { label: string; labelKo?: string; href: string }[];
    }[];
  };
  software: ({
    name: string;
    image: string;
    description: LocalizedText;
  } & SoftwareLink)[];
  studio: {
    eyebrow: LocalizedText;
    title: string;
    cover: string;
    coverAlt: string;
    credit: LocalizedText;
    albumTitle: string;
    meta: string;
    tracks: { title: string; duration: string }[];
    note: LocalizedText;
    playlistUrl: string;
    listenLabel: LocalizedText;
  };
  mixing: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    description: LocalizedText;
    thumbnail: string;
    linkLabel: LocalizedText;
    playlistUrl: string;
  };
  credits: {
    eyebrow: LocalizedText;
    title: string;
  };
};

type SoftwareLink = { projectSlug: string; href?: never } | { href: string; projectSlug?: never };

export function musicProjectPath(slug: string) {
  return `/music-production/${slug}/`;
}

export function softwareHref(tool: SoftwareLink, locale: Locale) {
  return tool.href ?? localizedPath(locale, musicProjectPath(tool.projectSlug));
}

export const musicProduction = musicProductionDocument as MusicProductionContent;

export type ProductionWork = MusicProductionContent['selectedProjects']['projects'][number];

export function productionPath(work: ProductionWork) {
  return musicProjectPath(work.slug ?? work.id);
}
