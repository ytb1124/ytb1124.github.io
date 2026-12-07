import { type Locale } from '../data/site';
import { ProjectFigure, type ProjectImage } from './project-figures';

const demoVideoId = 'GkepjVnSrog';

const copy = {
  en: {
    outcomeTitle: 'Tutti in use',
    outcomeWorkflow: 'The browser-based Session Editor works without installation; live audio on a Mac requires the Tutti Bridge app.',
    studies: [
      {
        name: 'Sound xR Image',
        method: 'On a Yamaha DME7, I changed the source position, speaker layout, and Size setting. I used Smaart to measure how much signal each speaker channel received.',
      },
      {
        name: 'L-ISA Studio',
        method: 'In L-ISA Studio, I moved the source and changed its width. I recorded the speaker outputs directly from the software and compared their levels and timing.',
      },
    ],
    comparisonTitle: 'What changed at the speaker outputs?',
    comparisonLabel: 'Aspect',
    modelLabel: 'Panning model',
    models: [
      { name: 'DBAP', basis: 'Distance-Based Amplitude Panning', description: 'Speakers closer to the virtual sound source get more signal.' },
      { name: 'VBAP', basis: 'Vector Base Amplitude Panning', description: 'The direction of the sound determines which two speakers in 2D, or three in 3D, share the signal.' },
    ],
    comparisonRows: [
      ['Source position', 'A distance-based model matched some measured levels. The fit depended on the speaker layout and settings.', 'With Width at zero, the direction-based model predicted which speakers carried the direct sound.'],
      ['Source size or width', 'Changing Size altered the levels sent to the speakers.', 'Increasing Width added a short, delayed signal.'],
    ],
    comparisonNote: 'These findings apply to the speaker layouts and settings tested.',
  },
  ko: {
    outcomeTitle: 'Tutti 사용 데모',
    outcomeWorkflow: '브라우저의 Session Editor는 설치 없이 사용할 수 있고, Mac에서 실제 오디오를 출력하려면 Tutti Bridge 앱이 필요합니다.',
    studies: [
      {
        name: 'Sound xR Image',
        method: 'Yamaha DME7에서 음원 위치, 스피커 배치, Size 설정을 바꿨습니다. 각 스피커 채널에 신호가 얼마나 들어오는지 Smaart로 측정했습니다.',
      },
      {
        name: 'L-ISA Studio',
        method: 'L-ISA Studio에서 음원 위치와 폭을 바꿨습니다. 스피커로 보내는 신호를 소프트웨어에서 직접 녹음해 크기와 타이밍을 비교했습니다.',
      },
    ],
    comparisonTitle: '스피커로 보내는 신호는 어떻게 달라졌을까?',
    comparisonLabel: '비교 항목',
    modelLabel: '패닝 모델',
    models: [
      { name: 'DBAP', basis: '거리 기반 진폭 패닝', description: '가상 음원에 가까운 스피커에 더 큰 신호를 보냅니다.' },
      { name: 'VBAP', basis: '벡터 기반 진폭 패닝', description: '소리의 방향에 따라 평면에서는 스피커 두 대, 입체 배치에서는 세 대를 골라 신호를 나눠 보냅니다.' },
    ],
    comparisonRows: [
      ['음원 위치', '거리 기반 모델은 일부 측정값과 잘 맞았습니다. 스피커 배치와 설정에 따라 모델이 맞는 정도가 달랐습니다.', 'Width가 0일 때 방향 기반 모델로 어느 스피커에 직접음이 전달되는지 예측할 수 있었습니다.'],
      ['음원 크기 또는 폭', 'Size를 바꾸면 스피커별 신호 크기가 달라졌습니다.', 'Width를 늘리면 짧게 지연된 신호가 더해졌습니다.'],
    ],
    comparisonNote: '시험한 스피커 배치와 설정에서 확인한 결과입니다.',
  },
};

export function RendererDemo({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return <section className="renderer-outcome" aria-labelledby="renderer-outcome-title">
    <h2 id="renderer-outcome-title">{text.outcomeTitle}</h2>
    <iframe src={`https://www.youtube.com/embed/${demoVideoId}?playsinline=1&rel=0`}
      title={text.outcomeTitle} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>
    <p>{text.outcomeWorkflow}</p>
  </section>;
}

export function RendererStudy({ locale, images }: {
  locale: Locale;
  images: ProjectImage[];
}) {
  const text = copy[locale];
  return <div className="renderer-study">
    <section className="project-depth project-process" id="process" aria-labelledby="process-title">
      <h2 id="process-title">{locale === 'ko' ? '측정 과정' : 'Measurement process'}</h2>
      <div className="project-process-steps">
        {text.studies.map((study, index) => {
          const image = images[index];
          return <section className="project-process-step" key={study.name}>
            <div className="project-process-copy">
              <h3>{study.name}</h3>
              <p>{study.method}</p>
            </div>
            {image && <ProjectFigure image={image} sizes="(min-width: 1200px) 534px, (min-width: 900px) 44.5vw, (min-width: 667px) 94vw, calc(100vw - 40px)"/>}
          </section>;
        })}
      </div>
    </section>
    <section className="renderer-explanation">
      <h2 id="renderer-comparison-title">{text.comparisonTitle}</h2>
      <table className="renderer-comparison" aria-labelledby="renderer-comparison-title">
        <thead><tr><th scope="col">{text.comparisonLabel}</th><th scope="col">Sound xR Image</th><th scope="col">L-ISA Studio</th></tr></thead>
        <tbody>
          <tr>
            <th scope="row">{text.modelLabel}</th>
            {text.models.map(model => <td key={model.name}>
              <strong className="renderer-panning-model">{model.name}</strong>
              <span className="renderer-panning-basis">{model.basis}</span>
              {model.description}
            </td>)}
          </tr>
          {text.comparisonRows.map(([label, soundxr, lisa]) => <tr key={label}><th scope="row">{label}</th><td>{soundxr}</td><td>{lisa}</td></tr>)}
        </tbody>
      </table>
      <p className="renderer-comparison-note">{text.comparisonNote}</p>
    </section>
  </div>;
}
