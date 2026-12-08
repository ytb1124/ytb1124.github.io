import type { Locale, ProjectResource } from '../data/site';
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
        method: 'I used a Yamaha DME7 and varied the source position, the speaker layout, and the Size setting. I logged the Smaart readings for each output in a spreadsheet.',
      },
      {
        name: 'L-ISA Studio',
        method: 'I turned off reverb and recorded the speaker outputs directly from L-ISA Studio as I varied Pan, Width, Distance, and Elevation.',
      },
    ],
    comparisonTitle: 'Where does the signal go when I move a sound?',
    comparisonIntro: 'I moved one sound across the virtual stage and measured how much of it reached each speaker output. Then I changed the speaker layout to see which panning rules still predicted what I measured.',
    comparisonLabel: 'Experiment step',
    researchLinksLabel: 'Reports and data',
    comparisonRows: [
      ['Input and measurement',
        ['Pink noise through a Yamaha DME7', 'I used Smaart to compare each speaker output with the input and recorded the gain in dB.'],
        ['2-second log sweep at −20 dBFS', 'I recorded the outputs by digital loopback at 48 kHz, then measured gain in the 1 kHz third-octave band and delay relative to a reference sweep.']],
      ['What changed when I moved the source',
        ['Moving toward speaker 2 raised its level', 'Near the center of the triangle, all three outputs were around −4.8 dB. When I moved toward speaker 2, its output rose from −4.78 to −1.52 dB while speaker 1 fell from −4.78 to −10.14 dB.'],
        ['The active pair changed', 'In Red Rocks, with Width set to zero, I moved Pan from 48% to 52%. The signal shifted from outputs 2 and 3 to 3 and 4. Output 3 stayed at −2.23 dB, while output 4 took over from output 2 at −16.79 dB.']],
      ['Which model fit the measurements',
        ['DBAP fit the gains inside the triangle', 'Distance-based amplitude panning gives more signal to closer speakers. With total output power held constant, its largest difference from the measured gains at 12 positions was 0.0046 dB.'],
        ['VBAP predicted which speakers played', 'In 2D, vector base amplitude panning uses the two speakers on either side of the source direction. It picked the right outputs at all 51 Pan positions in Red Rocks. DBAP predicted the wrong speakers at every position.']],
      ['What held up on a new layout',
        ['A rule based on coordinates alone failed', 'On a new five-speaker layout, swapping IDs 3 and 4 raised output 2 from −16.04 to −15.38 dB and output 5 from −2.41 to −1.98 dB. Both kept their positions and IDs. A model that projected the source onto the segment between speakers 2 and 3 was off by up to 9.29 dB.'],
        ['The model predicted the 2D arc more closely than the 3D layout', 'I kept the level correction from the first test and predicted the gains for a new arc of 16 speakers before measuring their outputs. The largest difference was 0.0058 dB. In a separate 3D test on Island B, the initial model picked the wrong outputs in 24 of 40 elevation conditions.']],
    ] as const,
    takeaway: 'For Sound xR Image, shifting the source in my calculations brought some predictions closer to the measurements. I still can’t predict when that shift is needed. In L-ISA Studio, the Island B results led me to test each speaker’s unique ID (UUID). Once I included those IDs, the largest gain error on a modified Island B layout was 0.027 dB.',
    widthTitle: 'When I widened the source',
    widthResults: [
      'In the triangle, raising Width from 10 to 100 changed output 2 from −3.09 to −4.75 dB.',
      'When I increased Width, part of the signal arrived 24 samples (0.5 ms) later. None of the three models I tested reproduced the measured gains. I still don’t know how the delayed signal is split between outputs.',
    ],
    comparisonNote: 'These tests measured electrical outputs. I did not run a listening test.',
  },
  ko: {
    outcomeTitle: 'Tutti 시연',
    outcomeWorkflow: '이 실험을 바탕으로 만든 공간음향 도구가 Tutti입니다. 브라우저에서 세션을 편집하고, Mac에서는 Tutti Bridge로 소리를 출력할 수 있습니다.',
    studies: [
      {
        name: 'Sound xR Image',
        method: 'Yamaha DME7에서 음원 위치와 스피커 배치, Size 설정을 바꿔 가며 실험했습니다. Smaart로 읽은 채널별 게인은 스프레드시트에 기록했습니다.',
      },
      {
        name: 'L-ISA Studio',
        method: '리버브를 끄고 Pan, Width, Distance, Elevation을 바꿔 가며 L-ISA Studio의 스피커 출력을 직접 녹음했습니다.',
      },
    ],
    comparisonTitle: '음원을 옮기면 어느 스피커의 소리가 커질까?',
    comparisonIntro: '가상 무대에서 음원 하나를 옮겨 가며 각 스피커로 가는 신호의 크기를 쟀습니다. 그런 다음 스피커 배치를 바꿔 봤습니다. 처음 측정할 때 잘 맞았던 패닝 모델이 새 배치에서도 맞을지 궁금했습니다.',
    comparisonLabel: '실험 단계',
    researchLinksLabel: '보고서와 실험 데이터',
    comparisonRows: [
      ['입력 신호와 측정',
        ['Yamaha DME7에 핑크 노이즈 입력', 'Smaart에서 입력 신호와 각 스피커 출력을 비교해 채널별 게인을 dB로 기록했습니다.'],
        ['−20 dBFS로 2초간 로그 스윕 재생', '각 채널의 출력을 48 kHz 디지털 루프백으로 녹음했습니다. 1 kHz를 중심으로 한 1/3옥타브 대역에서 게인을 재고, 기준 스윕보다 신호가 얼마나 늦게 도착했는지 확인했습니다.']],
      ['음원을 옮겼을 때',
        ['2번 스피커 쪽으로 옮기자 2번 출력이 커졌습니다', '음원이 삼각형 중앙에 가까울 때는 세 채널 모두 약 −4.8 dB였습니다. 음원을 옮긴 뒤 2번은 −4.78 dB에서 −1.52 dB로 올라갔고, 1번은 −4.78 dB에서 −10.14 dB로 내려갔습니다.'],
        ['3번 출력은 그대로였고, 2번에서 나던 신호가 4번으로 옮겨 갔습니다', 'Red Rocks 배치에서 Width를 0으로 두고 Pan을 48%에서 52%로 옮겼습니다. 두 위치 모두 3번은 −2.23 dB였습니다. 48%에서 2번으로 가던 −16.79 dB 신호가 52%에서는 4번으로 갔습니다.']],
      ['측정값을 설명한 모델',
        ['삼각형 안에서는 거리로 게인을 예측할 수 있었습니다', '거리 기반 진폭 패닝(DBAP)은 음원에 가까운 스피커에 더 큰 신호를 보냅니다. 전체 출력 전력이 일정하도록 계산한 뒤 삼각형 안의 12개 위치에서 측정값과 비교했습니다. 가장 큰 차이는 0.0046 dB였습니다.'],
        ['음원의 방향을 보면 어느 채널에서 신호가 나올지 알 수 있었습니다', '2D 벡터 기반 진폭 패닝(VBAP)은 음원 방향 양옆에 있는 스피커 두 대에 신호를 나눠 보냅니다. Red Rocks에서 시험한 Pan 위치 51곳 모두 실제로 신호가 나온 채널과 예측한 채널이 일치했습니다. 같은 위치에서 DBAP로 예측한 채널 조합은 한 번도 맞지 않았습니다.']],
      ['스피커 배치를 바꿨을 때',
        ['스피커는 그대로 두고 번호만 바꿔도 출력이 달라졌습니다', '스피커 다섯 대 중 3번과 4번의 번호를 맞바꿨습니다. 손대지 않은 2번 출력도 −16.04 dB에서 −15.38 dB로, 5번은 −2.41 dB에서 −1.98 dB로 올랐습니다. 음원에서 가장 가까운 점을 2번과 3번 사이의 선분 위에 잡고 게인을 계산해 봤지만, 측정값과 최대 9.29 dB 차이가 났습니다.'],
        ['평면 배치에서는 잘 맞았지만 높이를 바꾸자 예측이 빗나갔습니다', '앞서 구한 레벨 보정식을 그대로 써서 호 모양으로 배치한 스피커 16대의 게인을 먼저 계산했습니다. 실제로 재 보니 최대 오차는 0.0058 dB였습니다. 반면 3D 배치인 Island B에서 음원 높이를 바꿔 가며 시험했을 때는 40개 조건 중 24개에서 초기 모델이 예측한 채널과 실제 신호가 나온 채널이 달랐습니다.']],
    ] as const,
    takeaway: 'Sound xR Image는 계산에 쓰는 음원 위치를 조금 옮기면 일부 측정값과 더 잘 맞았습니다. 다만 언제 위치를 옮겨야 할지는 아직 모르겠습니다. L-ISA Studio에서는 Island B의 결과를 보고 스피커마다 부여된 고유 ID(UUID)를 살펴봤습니다. 이 ID를 계산에 반영한 뒤, 수정한 Island B 배치에서 다시 비교하니 게인 오차는 최대 0.027 dB였습니다.',
    widthTitle: '음원 폭을 넓혔을 때',
    widthResults: [
      '삼각형 배치에서 Width를 10에서 100으로 올리자 2번 출력이 −3.09 dB에서 −4.75 dB로 변했습니다.',
      'Width를 올리자 신호 일부가 24샘플(0.5 ms) 늦게 도착했습니다. 세 가지 모델로 계산해 봤지만 어느 것도 측정한 게인과 맞지 않았습니다. 이 늦은 신호가 각 채널에 얼마나 나뉘어 들어가는지는 아직 모르겠습니다.',
    ],
    comparisonNote: '표의 수치는 모두 렌더러의 출력 신호에서 측정한 값입니다. 별도의 청취 실험은 하지 않았습니다.',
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

export function RendererStudy({ locale, images, resources }: {
  locale: Locale;
  images: ProjectImage[];
  resources: ProjectResource[];
}) {
  const text = copy[locale];
  return <div className="renderer-study">
    <section className="renderer-explanation" id="renderer-comparison" aria-labelledby="renderer-comparison-title">
      <h2 id="renderer-comparison-title">{text.comparisonTitle}</h2>
      <p className="renderer-comparison-intro">{text.comparisonIntro}</p>
      <table className="renderer-comparison" role="table" aria-labelledby="renderer-comparison-title" aria-describedby="renderer-comparison-note">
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
      <p className="renderer-takeaway">{text.takeaway}</p>
      <p className="renderer-comparison-note" id="renderer-comparison-note">{text.comparisonNote}</p>
      <details className="detail-disclosure renderer-width">
        <summary>{text.widthTitle}</summary>
        <dl>{text.widthResults.map((result, index) => <div key={rendererNames[index]}>
          <dt>{rendererNames[index]}</dt>
          <dd>{result}</dd>
        </div>)}</dl>
      </details>
      <nav className="renderer-research-links" aria-label={text.researchLinksLabel}>
        {resources.filter(resource => !resource.primary && !resource.alternateLanguage).map(resource =>
          <a key={resource.href} className="text-link" href={resource.href}
            {...(!resource.localized ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>{resource.label[locale]}</a>)}
      </nav>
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
  </div>;
}
