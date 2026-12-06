import type { Locale } from '../data/site';
import { PortfolioImage } from './portfolio-image';

export type ProjectImage = { src: string; alt: string; caption?: string; width?: number; height?: number };

export function ProjectFigure({ image, sizes, eager }: { image: ProjectImage; sizes: string; eager?: boolean }) {
  return <figure className="project-figure">
    <a href={image.src} target="_blank" rel="noopener noreferrer">
      <PortfolioImage src={image.src} alt={image.alt} width={image.width ?? 1200} height={image.height ?? 750}
        loading={eager ? 'eager' : 'lazy'} sizes={sizes}/>
    </a>
    {image.caption && <figcaption>{image.caption}</figcaption>}
  </figure>;
}

export function ProjectPhotoGallery({ images, locale }: { images: ProjectImage[]; locale: Locale }) {
  if (!images.length) return null;
  return <section className="project-depth project-photo-gallery" aria-labelledby="project-gallery-title">
    <h2 id="project-gallery-title">{locale === 'ko' ? '사진과 화면' : 'Photos and screenshots'}</h2>
    <ProjectImageGrid images={images} sizes="(max-width: 899px) 45vw, 440px"/>
  </section>;
}

export function ProjectImageGrid({ images, sizes }: { images: ProjectImage[]; sizes: string }) {
  return <div className="project-image-grid">
    {images.map(image => <ProjectFigure key={image.src} image={image} sizes={sizes}/>)}
  </div>;
}
