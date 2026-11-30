import React from 'react';
import {Character, SeatedCharacter} from './art';
import captions from './captions.json';
import cuts from './cuts.json';

const when = (scene: number, token: string, fallback: number) =>
  (captions.find(item => item.scene === scene &&
    item.text.toLocaleLowerCase('pt-BR').replace(/[.,?!:]/g, '') === token)?.start ?? cuts[scene] + fallback) - cuts[scene];

type MiddleProps = {scene: 2 | 3; local: number; beat: number};

const phase = (time: number, start: number, end: number) => {
  const progress = Math.min(1, Math.max(0, (time - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
};

const purple = '#251644';
const coral = '#ff806e';
const cyan = '#9aedff';

function Clock({time, x, y}: {time: number; x: number; y: number}) {
  return <g transform={`translate(${x} ${y})`}>
    <circle cy="5" r="31" fill="#1a1847" opacity=".28"/>
    <circle r="30" fill="#dfedff" stroke="#806fdf" strokeWidth="4"/>
    <circle r="22" fill="none" stroke="#424070" strokeWidth="2.6" strokeDasharray="2 9.5"/>
    <path d="M0 0 L12 6" stroke={purple} strokeWidth="3" strokeLinecap="round"/>
    <path d="M0 0 V-16" transform={`rotate(${time * 74 - 10})`} stroke="#d75d73" strokeWidth="3" strokeLinecap="round"/>
    <circle r="2.4" fill={purple}/>
  </g>;
}

function Message({time}: {time: number}) {
  const message = when(3, 'mensagem', 3);
  const reveal = phase(time, message, message+.37);
  const secondRead = when(3, 'necessariamente', 5);
  const finalRead = phase(time, secondRead, secondRead+.65);
  const x = 281 - 33 * finalRead;
  const y = 163 + 17 * finalRead - 13 * (1 - reveal);
  return <g transform={`translate(${x} ${y}) scale(${0.92 + 0.08 * reveal})`} opacity={reveal}>
    <rect x="9" y="13" width="199" height="99" rx="28" fill="#20103f" opacity=".3"/>
    <rect width="199" height="96" rx="26" fill="#f5f0ff"/>
    <rect x="21" y="14" width="16" height="11" rx="3" fill="none" stroke="#705397" strokeWidth="1.5"/>
    <path d="m22 16 7 5 7-5" fill="none" stroke="#705397" strokeWidth="1.5"/>
    <text x="44" y="24" fontSize="11" fontWeight="800" fill="#614982">Mensagem</text>
    <text x="100" y="66" fill={purple} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="34" fontWeight="800">Tá bom.</text>
  </g>;
}

function WallLight({cool, hot}: {cool: number; hot: number}) {
  return <>
    <defs>
      <radialGradient id="middle-cool-light" cx="70%" cy="35%" r="75%">
        <stop stopColor="#5148a9" stopOpacity="0"/>
        <stop offset="1" stopColor="#141136" stopOpacity=".82"/>
      </radialGradient>
      <radialGradient id="middle-hot-light" cx="35%" cy="48%" r="80%">
        <stop stopColor="#ff7b64" stopOpacity=".04"/>
        <stop offset="1" stopColor="#b83273" stopOpacity=".66"/>
      </radialGradient>
    </defs>
    <rect width="540" height="960" fill="url(#middle-cool-light)" opacity={cool}/>
    <rect width="540" height="960" fill="url(#middle-hot-light)" opacity={hot}/>
  </>;
}

function ImpulsePaths({time, strength}: {time: number; strength: number}) {
  const quick = phase(time, 2.96, 4.18);
  const pause = phase(time, 3.35, 6.18);
  const flare = phase(time, 3.72, 4.2) * (1 - phase(time, 4.38, 5.11));
  return <g opacity={strength}>
    <defs>
      <linearGradient id="middle-speed-panel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop stopColor="#242150"/>
        <stop offset="1" stopColor="#442155"/>
      </linearGradient>
      <radialGradient id="middle-impulse-halo">
        <stop stopColor="#ff826d" stopOpacity=".4"/>
        <stop offset="1" stopColor="#ff826d" stopOpacity="0"/>
      </radialGradient>
      <clipPath id="middle-quick-reveal"><rect x="71" y="112" width={396 * quick} height="81"/></clipPath>
      <clipPath id="middle-pause-reveal"><rect x="71" y="175" width={396 * pause} height="82"/></clipPath>
    </defs>
    <g transform={`translate(0 ${-22 - 17 * (1 - strength)})`}>
      <rect x="24" y="94" width="492" height="188" rx="36" fill="#110c2b" opacity=".39" transform="translate(0 9)"/>
      <rect x="24" y="94" width="492" height="188" rx="36" fill="url(#middle-speed-panel)" stroke="#9c79c8" strokeWidth="2"/>
      <path d="M77 187 L136 187 L175 140 L230 177 L274 140 L317 156 L376 132 L460 164" stroke="#b87390" strokeWidth="3" fill="none" strokeDasharray="3 7" opacity=".59"/>
      <path d="M77 187 C167 192 154 239 245 239 H348 Q412 239 460 193" stroke="#aaa8e5" strokeWidth="2.4" fill="none" strokeDasharray="3 8" opacity=".55"/>
      <path clipPath="url(#middle-quick-reveal)" d="M77 187 L136 187 L175 140 L230 177 L274 140 L317 156 L376 132 L460 164" stroke={coral} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path clipPath="url(#middle-pause-reveal)" d="M77 187 C167 192 154 239 245 239 H348 Q412 239 460 193" stroke={cyan} strokeWidth="4" fill="none" strokeLinecap="round"/>
      <circle cx="77" cy="187" r="8" fill="#fbdfb7"/>
      <g fontFamily="Open Sans, sans-serif" fontWeight="800" fontSize="14">
        <text x="82" y="131" fill={coral} opacity={quick}>IMPULSO</text>
        <text x="82" y="259" fill={cyan} opacity={pause}>PAUSA</text>
      </g>
      <circle cx="460" cy="164" r={36 + 13 * flare} fill="url(#middle-impulse-halo)" opacity={quick} />
      <path d="M448 144 H475 Q483 144 483 153 V171 Q483 180 475 180 H460 L447 189 L450 180 H448 Q440 180 440 172 V153 Q440 144 448 144Z" fill={coral} opacity={quick}/>
      <path d="M460 151 V163 M460 170 H460.1" fill="none" stroke="#43223b" strokeWidth="4" strokeLinecap="round" opacity={quick}/>
      <circle cx="317" cy="239" r="14" fill="#213351" stroke={cyan} strokeWidth="2.5" opacity={pause}/>
      <path d="M313 233 V245 M321 233 V245" stroke={cyan} strokeWidth="3" strokeLinecap="round" opacity={pause}/>
    </g>
  </g>;
}

function Reaction({time, beat}: {time: number; beat: number}) {
  const reacts = when(2, 'reagir', 1.2);
  const intense = when(2, 'intensas', 4);
  const named = when(2, 'sequestro', 7);
  const tension = phase(time, reacts-.2, reacts+.47) * (1 - phase(time, named, named+.7));
  const explain = phase(time, intense-.08, intense+.34) * (1 - phase(time, named-.5, named));
  const sharp = phase(time, reacts-.06, reacts+.26) * (1 - phase(time, reacts+.57, reacts+1.22));
  const regret = phase(time, named-.4, named+.3);
  const lean = sharp * 19 - regret * 9;
  return <>
    <WallLight cool={explain * .57} hot={tension * .5}/>
    <SeatedCharacter room={2} roomTime={time} seatX={156 + lean*.45} scale={1.36} t={time} kind="host"
      gaze={.82} mood={regret > .45 ? 'doubt' : 'tense'} speaking={sharp > .23}
      gesture={sharp * (.86 + Math.sin(time * 16) * .15) + .12 * tension}/>
    <SeatedCharacter room={2} roomTime={time} seatX={389 + 5 * sharp} scale={1.34} t={time + .31}
      kind="friend" flip gaze={.8} mood={sharp > .45 ? 'surprise' : regret > .3 || beat > 3 ? 'sad' : 'doubt'}
      gesture={.09 * (1 - regret)}/>
    <ImpulsePaths time={3.1+(time-intense)*1.8} strength={explain}/>
  </>;
}

function HurryingSender({time, factor}: {time: number; factor: number}) {
  const progress = phase(time, .15, 1.4);
  const x = 384 + progress * 50;
  const stride = phase(time, .1, .6);
  const y = 459 - Math.abs(Math.sin(time * 9)) * 7 * stride;
  return <g opacity={factor}>
    <defs><clipPath id="middle-hurry-clip"><rect x="304" y="319" width="209" height="330" rx="36"/></clipPath></defs>
    <rect x="304" y="319" width="209" height="330" rx="36" fill="#243857" opacity=".88"/>
    <g clipPath="url(#middle-hurry-clip)">
      <path d="M492 354 H516 V649 H492Z" fill="#6193ab" opacity=".77"/>
      <path d="M304 601 Q399 578 513 596 V649 H304Z" fill="#293952"/>
      <path d="M330 338 V620 H346 V327 M484 375 V575" fill="none" stroke="#7788bd" strokeWidth="3" opacity=".62"/>
      <path d="M338 467 l-19 3 M350 492 l-27 6 M355 530 l-16 3" fill="none" stroke={cyan} strokeWidth="3" strokeLinecap="round" opacity={.5 * stride}/>
      <Character x={x} y={y} scale={.73} kind="friend" mood="surprise" t={time} gaze={.7} gesture={.25 + Math.sin(time * 9) * .2 * stride} step={.72 * stride}/>
    </g>
    <Clock time={time} x={456} y={359}/>
  </g>;
}

function FeelingAndFact({time}: {time: number}) {
  const feeling = when(3, 'sentimentos', 1.2);
  const evidence = when(3, 'fatos', 2);
  const message = when(3, 'mensagem', 3);
  const heart = phase(time, feeling, feeling+.24);
  const fact = phase(time, evidence, evidence+.20);
  const mix = phase(time, evidence-.14, evidence+.15) * (1 - phase(time, message-.6, message-.29));
  const exit = 1 - phase(time, message-.36, message);
  return <g opacity={exit}>
    <g opacity={fact} transform={`translate(${336 - 19 * mix} 223)`}>
      <rect x="-44" y="-44" width="88" height="88" rx="24" fill="#24435f" stroke="#7bc9ed" strokeWidth="2.5"/>
      <path d="M-17 -23 H6 L18 -11 V25 H-17Z M6 -23 V-10 H18 M-10 2 H11 M-10 12 H9" stroke={cyan} fill="none" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <g opacity={heart} transform={`translate(${236 + 23 * mix} 223) rotate(${mix * 14})`}>
      <rect x="-44" y="-44" width="88" height="88" rx="24" fill="#5b2c59" stroke="#dc8aa6" strokeWidth="2.5"/>
      <path d="M0 20 C-2 19 -25 5 -25 -8 Q-25 -22 -12 -22 Q-4 -22 0 -14 Q4 -22 12 -22 Q25 -22 25 -8 C25 5 2 19 0 20Z" fill={coral}/>
    </g>
  </g>;
}

function Distortion({time, beat}: {time: number; beat: number}) {
  const message = when(3, 'mensagem', 3);
  const dry = when(3, 'seca', 3.8);
  const caveat = when(3, 'necessariamente', 5.4);
  const firstReading = phase(time, dry, dry+.30) * (1 - phase(time, caveat, caveat+.43));
  const imagined = phase(time, dry+.15, dry+.5) * (1 - phase(time, caveat, caveat+.35));
  const explained = phase(time, caveat+.27, caveat+.67);
  const reframe = phase(time, caveat+.25, caveat+.83);
  const phonePulse = phase(time, message-.24, message+.1) * (1 - phase(time, message+.3, message+.7));
  return <>
    <WallLight cool={.44 * firstReading} hot={.72 * firstReading}/>
    <defs>
      <clipPath id="middle-table-mask"><path d="M0 0 H540 V680 Q274 626 0 674Z"/></clipPath>
      <clipPath id="middle-imagined-mask"><rect x="304" y="319" width="209" height="330" rx="36"/></clipPath>
    </defs>
    <g opacity={imagined} transform={`translate(${(1 - imagined) * 20} 0)`} clipPath="url(#middle-imagined-mask)">
      <rect x="304" y="319" width="209" height="330" rx="36" fill="#51233f" opacity=".86"/>
      <path d="M358 407 L370 402 M469 411 L480 415 M364 375 L371 382 M465 373 L459 382" fill="none" stroke={coral} strokeWidth="3" strokeLinecap="round"/>
      <Character x={410} y={457} scale={.76} kind="friend" mood="tense" t={time} gaze={.76} flip gesture={.18}/>
    </g>
    <HurryingSender factor={explained} time={time-caveat-.27}/>
    <g clipPath="url(#middle-table-mask)">
      <SeatedCharacter room={3} roomTime={time} seatX={298 - 4 * firstReading + 3 * reframe}
        scale={1.20} kind="host" mood={reframe > .5 || beat > 4 ? 'calm' : imagined > .44 ? 'tense' : 'doubt'}
        t={time} gaze={.92} held="phone"/>
      <circle cx="351" cy="500" r={29 + phonePulse * 16} fill="none" stroke={cyan} strokeWidth="2" opacity={phonePulse * .55}/>
    </g>
    <g transform={`translate(${415 - Math.sin(time * .7) * 6} ${682 - Math.sin(time * .4) * 4})`}>
      <ellipse cx="5" cy="16" rx="27" ry="8" fill="#311b53" opacity=".33"/>
      <path d="M12 -13 C38 -23 38 5 13 5" fill="none" stroke="#eab98b" strokeWidth="6"/>
      <path d="M-17 -19 H19 L17 10 Q0 20 -14 9Z" fill="#f8cf99" stroke="#f4bf8a" strokeWidth="2.3"/>
      <ellipse cy="-19" rx="18" ry="5" fill="#ffdeb4"/>
      <ellipse cy="-19" rx="13" ry="2.6" fill="#b87858"/>
      <path d={`M-6 -26 Q${-18 + Math.sin(time * 2.3) * 5} -38 -5 -48 T-8 -63`} fill="none" stroke="#fff0ce" strokeWidth="2" strokeLinecap="round" opacity={.25 + Math.sin(time * 1.55) * .1}/>
    </g>
    <FeelingAndFact time={time}/>
    <Message time={time}/>
  </>;
}

export function Middle({scene, local, beat}: MiddleProps) {
  return scene === 2 ? <Reaction time={local} beat={beat}/> : <Distortion time={local} beat={beat}/>;
}
