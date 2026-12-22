import type { Locale, ProjectResource } from '../data/site';
import { VideoPoster } from './video-poster';
import { ProjectMore } from './project-more';
import { ProjectFigure, type ProjectImage } from './project-figures';

const demoVideoId = 'GkepjVnSrog';
const rendererNames = ['Sound xR Image', 'L-ISA Studio'];

const copy = {
  en: {
    outcomeTitle: 'Tutti demo',
    outcomeWorkflow: 'I used the panning results to build Tutti. You can edit a session in the browser and run live audio on a Mac with Tutti Bridge.',
    studies: [
      {
        name: 'Sound xR Image',
        method: 'I changed the source position, speaker layout and Size setting on the Yamaha DME7 by hand. At each step I read the level of each output in Smaart and entered it in Excel.',
      },
      {
        name: 'L-ISA Studio',
        method: 'With reverb off, a Python script stepped through Pan, Width, Distance and Elevation settings and logged the level and delay at each output.',
      },
    ],
    comparisonTitle: 'Where does the signal go when I move a sound?',
    comparisonIntro: 'I moved one sound across the virtual stage and measured how much of it reached each speaker output. Then I changed the speaker layout to see which panning rules still predicted what I measured.',
    comparisonLabel: 'Experiment step',
    researchLinksLabel: 'Reports and data',
    comparisonRows: [
      ['Input and measurement',
        ['Pink noise through a Yamaha DME7', 'I used the magnitude trace in Smaart’s transfer function view to read how much each output had changed in level relative to the original pink noise.'],
        ['2-second log sweep at −20 dBFS', 'A Python script measured how much louder or quieter each output was than the input around 1 kHz. It also logged the delay relative to a reference sweep.']],
      ['What changed when I moved the source',
        ['The signal shifted toward the nearer speaker', 'Near the middle of the triangle, the three speakers received about the same level. When I moved the source toward one corner, the speaker at that corner received more signal and one farther away received less.'],
        ['The main and extension speakers could work as a pair', 'I moved the source across Red Rocks, a 7.1 template in L-ISA Studio, with Width at zero. When the source was between the leftmost main speaker and the extension speaker beside it, both received the signal even though they belonged to different speaker groups.']],
      ['Which model fit the measurements',
        ['DBAP fit the gains inside the triangle', 'Distance-based amplitude panning sends more signal to speakers closer to the source. With total output power held constant, the model reproduced the measured levels at all 12 positions.'],
        ['VBAP predicted which speakers received the signal', 'Vector base amplitude panning (VBAP) looks for the speakers that bracket the source direction. It identified the active outputs at all 51 positions I tested. To match the measured levels, I applied the same level correction to both outputs in each pair.']],
      ['What held up on a new layout',
        ['Changing the speaker numbers changed the output', 'For example, I left all 5 speakers in place and swapped the numbers assigned to two of them. Even a speaker I hadn’t renumbered changed level. In a six-speaker test, the levels returned to their earlier values when I restored the numbers. I did not find the rule behind the change.'],
        ['The model worked on new layouts, with one exception', 'Using the same level correction, I predicted the output levels for a new arc of 16 speakers. The measured levels matched the predictions. It also held on 9.1.6, a 3D layout. On part of an 18.1.4 layout, I predicted the wrong speakers when the source was high. The renderer had used the speakers’ internal IDs (UUIDs), which my model did not include.']],
    ] as const,
  },
  ko: {
    outcomeTitle: 'Tutti 시연',
    outcomeWorkflow: '이 실험을 바탕으로 만든 공간음향 도구가 Tutti입니다. 브라우저에서 세션을 편집하고, Mac에서는 Tutti Bridge로 소리를 출력할 수 있습니다.',
    studies: [
      {
        name: 'Sound xR Image',
        method: 'Yamaha DME7에서 음원 위치와 스피커 배치, Size 값을 직접 바꿨습니다. 설정을 바꿀 때마다 Smaart에서 채널별 값을 읽어 엑셀에 하나씩 적었습니다.',
      },
      {
        name: 'L-ISA Studio',
        method: '리버브를 끈 상태에서 Python 스크립트로 측정을 자동화했습니다. 스크립트가 Pan, Width, Distance, Elevation 설정을 차례로 바꾸면서 채널별 레벨과 지연 시간을 기록했습니다.',
      },
    ],
    comparisonTitle: '음원을 옮기면 어느 스피커의 소리가 커질까?',
    comparisonIntro: '가상 무대에서 음원 하나를 옮겨 가며 각 스피커로 가는 신호의 크기를 쟀습니다. 그런 다음 스피커 배치를 바꿔 봤습니다. 처음 측정할 때 잘 맞았던 패닝 모델이 새 배치에서도 맞을지 궁금했습니다.',
    comparisonLabel: '실험 단계',
    researchLinksLabel: '보고서와 실험 데이터',
    comparisonRows: [
      ['입력 신호와 측정',
        ['Yamaha DME7에 핑크 노이즈 입력', 'Smaart의 전달함수(TF) 화면에서 Magnitude를 읽었습니다. 원래 넣은 핑크 노이즈에 비해 각 채널의 출력이 얼마나 커지거나 작아졌는지를 보여주는 값입니다.'],
        ['−20 dBFS로 2초간 로그 스윕 재생', 'Python으로 1 kHz 부근에서 각 채널의 출력이 입력보다 얼마나 커지거나 작아졌는지 측정했습니다. 신호가 기준 스윕보다 얼마나 늦게 도착했는지도 기록했습니다.']],
      ['음원을 옮겼을 때',
        ['가까워진 스피커의 출력이 커졌습니다', '음원이 삼각형 중앙에 가까울 때는 세 스피커에 비슷한 크기의 신호가 갔습니다. 음원을 한 꼭짓점 쪽으로 옮기자 그쪽 스피커의 출력은 커지고, 멀어진 스피커의 출력은 작아졌습니다.'],
        ['서로 다른 그룹의 스피커에도 신호가 함께 갔습니다', 'L-ISA Studio의 7.1 배치 예제인 Red Rocks에서 음원 폭을 0으로 두고 음원을 옮겼습니다. 왼쪽 끝 메인 스피커와 그 옆의 확장 스피커 사이에 음원을 놓자, 서로 다른 그룹에 속한 두 스피커에 신호가 함께 갔습니다.']],
      ['측정값을 설명한 모델',
        ['삼각형 안에서는 거리로 게인을 예측할 수 있었습니다', '거리 기반 진폭 패닝(DBAP)은 음원에 가까운 스피커에 더 큰 신호를 보냅니다. 전체 출력 전력이 일정하도록 계산한 모델로 삼각형 안의 12곳에서 스피커별 출력 레벨을 재현할 수 있었습니다.'],
        ['음원 방향을 기준으로 신호가 갈 채널을 예측했습니다', '벡터 기반 진폭 패닝(VBAP)으로 음원 방향 양옆의 스피커를 찾으니, 시험한 51곳 모두 예측한 채널에서 신호가 나왔습니다. 실제 출력 레벨까지 맞추려면 두 채널에 같은 보정을 적용해야 했습니다.']],
      ['스피커 배치를 바꿨을 때',
        ['스피커 번호를 바꾸자 출력도 달라졌습니다', '예를 들어, 스피커 5대를 그대로 두고 그중 2대의 번호만 맞바꾸자 번호를 바꾸지 않은 스피커의 출력까지 달라졌습니다. 스피커 6대 실험에서는 번호를 되돌리자 출력도 원래 값으로 돌아왔습니다. 번호에 따라 출력이 바뀌는 규칙은 찾지 못했습니다.'],
        ['새 배치에서도 대부분 출력 레벨을 예측할 수 있었습니다', '앞서 구한 레벨 보정식으로 호 모양으로 배치한 스피커 16대의 출력을 예측했고, 측정값과도 잘 맞았습니다. 3D인 9.1.6 배치에서도 예측이 맞았습니다. 18.1.4 배치 일부에서는 음원을 높였을 때 신호가 갈 스피커를 잘못 예측했습니다. 스피커의 내부 ID(UUID)에 따라 출력이 달라지는데, 처음 모델에는 이를 넣지 않았습니다.']],
    ] as const,
  },
};

export function RendererDemo({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return <section className="renderer-outcome" aria-labelledby="renderer-outcome-title">
    <h2 id="renderer-outcome-title">{text.outcomeTitle}</h2>
    <div className="video-frame">
      <VideoPoster src={`https://www.youtube.com/embed/${demoVideoId}?playsinline=1&rel=0`} title={text.outcomeTitle} locale={locale}/>
    </div>
    <p>{text.outcomeWorkflow}</p>
  </section>;
}

export function RendererStudy({ locale, images, resources }: {
  locale: Locale;
  images: ProjectImage[];
  resources: ProjectResource[];
}) {
  const text = copy[locale];
  return <div className="renderer-study">
    <nav className="renderer-research-links" aria-label={text.researchLinksLabel}>
      {resources.filter(resource => !resource.primary && !resource.alternateLanguage).map(resource =>
        <a key={resource.href} className="text-link" href={resource.href}
          {...(!resource.localized ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>{resource.label[locale]}</a>)}
    </nav>
    <ProjectMore title={locale === 'ko' ? '실험 비교와 측정 과정' : 'Experiment comparison and measurement process'}>
      <section className="renderer-explanation" id="renderer-comparison" aria-labelledby="renderer-comparison-title">
        <h2 id="renderer-comparison-title">{text.comparisonTitle}</h2>
        <p className="renderer-comparison-intro">{text.comparisonIntro}</p>
        <table className="renderer-comparison" role="table" aria-labelledby="renderer-comparison-title">
          <thead role="rowgroup"><tr role="row">
            <th scope="col" role="columnheader">{text.comparisonLabel}</th>
            {rendererNames.map(name => <th scope="col" role="columnheader" key={name}>{name}</th>)}
          </tr></thead>
          <tbody role="rowgroup">
            {text.comparisonRows.map(([label, ...results]) => <tr key={label} role="row">
              <th scope="row" role="rowheader">{label}</th>
              {results.map(([finding, detail], index) => <td key={rendererNames[index]} role="cell">
                <span className="renderer-mobile-name" aria-hidden="true">{rendererNames[index]}</span>
                <strong className="renderer-finding">{finding}</strong>
                {detail}
              </td>)}
            </tr>)}
          </tbody>
        </table>
      </section>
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
    </ProjectMore>
  </div>;
}
