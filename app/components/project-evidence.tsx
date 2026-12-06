import type { Locale } from '../data/site';
import { AudioToMidiEvidence } from './audio-to-midi-evidence';

export function ProjectEvidence({ locale }: { locale: Locale }) {
  return <details className="detail-disclosure project-experiment">
    <summary>{locale === 'ko' ? '드럼 전사 모델 평가 자세히 보기' : 'Drum transcription experiment'}</summary>
    <figure className="evidence-figure"><AudioToMidiEvidence locale={locale}/></figure>
  </details>;
}
