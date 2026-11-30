import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Character, Room, clamp, ease} from './art';
import {Middle} from './Middle';
import timeline from './captions.json';
import voiceEnvelope from './voice-envelope.json';

const cuts = [0, 6, 12, 24, 37, 47, 60];
const cream = '#fff3d4';
const amber = '#ffd186';
const coral = '#ff8c83';
const cyan = '#a4ebff';
const dark = '#251442';

const normalize = (word: string) => word.toLocaleLowerCase('pt-BR').replace(/[.,?!:‘’“”]/g, '');
const cue = (scene: number, word: string, fallback: number) =>
  timeline.find(item => item.scene === scene && normalize(item.text) === word)?.start ?? cuts[scene] + fallback;
const rise = (time: number, start: number, width = .34) => ease((time-start)/width);
const hookCut = cue(0,'reagiu',2.05);
const voicePose = (time: number) => voiceEnvelope[Math.round(time * 30)] ?? 0;

const chunks: (typeof timeline)[] = [];
for (const word of timeline) {
  const group = chunks.at(-1);
  const first = group?.[0];
  const last = group?.at(-1);
  if (!group || !first || !last || first.scene !== word.scene ||
      group.length >= 3 || group.map(it=>it.text.length).reduce((a,b)=>a+b,0) + word.text.length > 23 ||
      /[.?!:]$/.test(last.text) || word.start - last.end > .33) {
    chunks.push([word]);
  } else {
    group.push(word);
  }
}

function Caption({time}: {time: number}) {
  const chunk = chunks.find((group, index) => {
    const last = group.at(-1)!;
    const next = chunks[index+1]?.[0]?.start ?? 60;
    return time >= group[0].start - .015 && time < Math.min(next -.016, last.end + .13);
  });
  if (!chunk) return null;
  const active = [...chunk].reverse().find(item => time >= item.start - .016);
  return <g aria-hidden="true">
    <text x="260" y="798" textAnchor="middle" fontFamily="Open Sans, DejaVu Sans, sans-serif"
      fontWeight="800" fontSize={chunk.map(item=>item.text).join(' ').length > 21 ? 32 : 36}
      fill="#fffaf2" stroke="#1c102a" strokeWidth="7" paintOrder="stroke fill" strokeLinejoin="round">
      {chunk.map((item,i)=><tspan key={item.start} fill={item===active?amber:'#fffaf2'}>{(i?' ':'')+item.text}</tspan>)}
    </text>
  </g>;
}

function TextCard({x,y, t, label, detail, accent=amber, width=275}: {
  x:number;y:number;t:number;label:string;detail?:string;accent?:string;width?:number;
}) {
  return <g opacity={t} transform={`translate(${x} ${y+12*(1-t)})`}>
    <rect x="0" y="5" width={width} height={detail?65:48} rx="17" fill="#180c32" opacity=".49"/>
    <rect width={width} height={detail?65:48} rx="17" fill={dark} stroke={accent} strokeWidth="1.6"/>
    <rect x="14" y="14" width="4" height={detail?36:20} rx="2" fill={accent}/>
    <text x="30" y={detail?28:31} fill={cream} fontFamily="Open Sans, sans-serif" fontWeight="800" fontSize="19">{label}</text>
    {detail && <text x="30" y="48" fill={accent} fontFamily="Open Sans, sans-serif" fontWeight="600" fontSize="12">{detail}</text>}
  </g>;
}

function Hook({t,speaking}: {t:number;speaking:boolean}) {
  if (t < hookCut) {
    return <Character x={269} y={378+5*Math.sin(t*1.85)} scale={2.46} t={t} mood="doubt" speaking={speaking} mouthOpen={voicePose(t)}
      gesture={.32 + .38 * rise(t, .22) - .2 * rise(t, 1.95)}/>;
  }
  const aftermath=rise(t,cue(0,'percebeu',3.9),.40);
  const motion=rise(t,hookCut-.04,.25)*(1-rise(t,cue(0,'impulso',2.8)+.13,.5));
  const exit=rise(t,cue(0,'existe',4.65),.58);
  return <>
    <Character x={146+13*motion} y={315+12*aftermath} scale={1.51} t={t}
      seated mood={aftermath>.35?'doubt':'tense'} gaze={.78} speaking={speaking && motion > .34} mouthOpen={voicePose(t)}
      gesture={.87*motion+.2*(1-exit)}/>
    <Character x={397+aftermath*17} y={331+aftermath*6} scale={1.40} t={t+.37}
      kind="friend" seated mood={aftermath>.25?'sad':motion>.35?'surprise':'calm'} gaze={.83} gesture={.13*(1-aftermath)}/>
  </>;
}

function Context({t,speaking}: {t:number;speaking:boolean}) {
  const enter=rise(t,Math.max(.08,cue(1,'goleman',.7)-6-.23),.5);
  const book=rise(t,cue(1,'livro',3.2)-6,.45);
  return <>
    <ellipse cx="383" cy="622" rx={77*enter} ry="15" fill="#ffb16b" opacity={enter*.18}/>
    <Character x={149} y={320+8*Math.sin(t*.95)} scale={1.72} t={t} mood="talk" speaking={speaking} mouthOpen={voicePose(t+6)}
      gesture={.25+.45*enter-.27*book} gaze={.31*enter}/>
    <g opacity={enter}>
      <Character x={391+43*(1-enter)} y={353} scale={1.48} kind="goleman" mood="calm" t={t} flip
        gaze={.5} held="book" gesture={.15*book}/>
    </g>
    <TextCard x={206} y={67} t={enter} label="Daniel Goleman" detail="Coautor" width={218}/>
    <TextCard x={94} y={141} t={book} label="O Poder da Inteligência Emocional"
      detail="Daniel Goleman, Richard Boyatzis e Annie McKee" width={355} accent={cyan}/>
  </>;
}

function Contagion({t,absolute}: {t:number;absolute:number}) {
  const response=rise(absolute,cue(4,'responde',3.9),.36);
  const passed=rise(absolute,cue(4,'fecha',6.2),.37);
  const notices=rise(absolute,cue(4,'clima',7.8),.47);
  const walk=rise(t,1.1,6.3);
  const guestX=479-78*walk;
  const guestFeet=465+157*walk;
  const guestScale=.87+.39*walk;
  const step=walk>0 && walk<.97 ? .68 : 0;
  const gesture=response*(1-rise(absolute,cue(4,'atravessado',4.5)+.52,.4));
  return <>
    <g opacity={(.16*passed+.16*notices)}><rect width="540" height="960" fill="#401347"/></g>
    <Character x={107+6*gesture} y={290+8*passed} scale={1.28} t={t} mood={response>.15&&!passed?'tense':'doubt'}
      gaze={.8} gesture={.12+.75*gesture} speaking={gesture>.44}/>
    <Character x={276+11*passed} y={322+13*passed} scale={1.24} kind="friend" t={t+.21}
      flip gaze={notices>.4?-.8:.7} mood={passed>.4?'sad':response>.4?'surprise':'talk'} gesture={.18*(1-passed)}/>
    <Character x={guestX} y={guestFeet-258*guestScale-Math.abs(Math.sin(t*9))*step*4}
      scale={guestScale} kind="guest" t={t} flip gaze={.82} mood={notices>.4?'doubt':'talk'} held="cup" step={step}/>
    {notices > 0 && <g opacity={notices} transform={`translate(${guestX+43} ${281-9*notices})`}>
      <path d="M0 0L11 -10 M11 10L25 5" fill="none" stroke={amber} strokeWidth="3" strokeLinecap="round"/>
    </g>}
  </>;
}

function Reflection({t,absolute,speaking}: {t:number;absolute:number;speaking:boolean}) {
  const pause=rise(absolute,cue(5,'pausa',1.0),.59);
  const question=rise(absolute,cue(5,'parte',2.5),.40);
  const assumption=rise(absolute,cue(5,'supondo',5.7)-.39,.42);
  const angle=rise(absolute,cue(5,'e',7.1)+1.7,.6);
  const closing=rise(absolute,cue(5,'conta',11.4)-.13,.43);
  const comparison=question*(1-closing);
  const lowering=ease(pause+.07);
  const hostY=398+13*(1-pause)-20*closing;
  const settled=rise(lowering,.8,.15);
  const phoneX=176;
  const phoneY=684;
  const gaze=-.67*(1-pause);
  return <>
    <Character x={278+5*Math.sin(t*.55)} y={hostY} scale={1.92 + .15*closing} t={t} mood={pause>.42?'calm':'doubt'}
      seated flip gaze={gaze} held={lowering < .95 ? 'phone' : undefined} reach={26*lowering} phoneTurn={lowering}
      gesture={.32*angle+.13*closing} speaking={speaking && pause >.4} mouthOpen={voicePose(absolute)}/>
    <path d="M-10 721 Q260 674 550 726 L550 965 L-10 965Z" fill="#462c69"/>
    <path d="M-10 693 Q269 654 550 704 L550 752 Q269 738 -10 758Z" fill="#7749a0" stroke="#ac79bc" strokeWidth="3"/>
    <ellipse cx={phoneX} cy={phoneY+7} rx="37" ry="6" fill="#1a102a" opacity={.26*pause}/>
    <g opacity={settled} transform={`translate(${phoneX} ${phoneY}) rotate(-8)`}>
      <rect x="-36" y="-12" width="72" height="18" rx="5" fill="#31273d" stroke="#21172c" strokeWidth="3"/>
      <circle cx="-25" cy="-5" r="2.1" fill="#a899b9"/>
    </g>
    <TextCard x={57} y={159} t={comparison} label="O que aconteceu?" width={196} accent={cyan}/>
    <TextCard x={282} y={159} t={comparison*assumption} label="O que eu supus?" width={196} accent={coral}/>
  </>;
}

export function Film() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const scene = Math.max(0, cuts.findIndex((start,i) => i<cuts.length-1 && time>=start && time<cuts[i+1]));
  const local = time - cuts[scene];
  const speaking = timeline.some(word=>word.scene===scene && time>=word.start-.025 && time<=word.end+.06);
  const cutPulse=scene>0 ? Math.exp(-local*10)*.17 : 0;
  const mainCamera = scene===0 && local<hookCut ? ease(local/hookCut)*.07 :
    scene===1 ? .015*Math.sin(local*.8) :
    scene===4 ? .027*ease(local/8) : .011*Math.sin(local*.56);
  const closeReaction = scene === 2 && time >= cue(2,'pensamento',10.3);
  const tensionCut = scene === 2 && time >= cue(2,'forte',3.2) && time < cue(2,'responde',5.1);
  const zoom = mainCamera + (closeReaction ? .43 : tensionCut ? .14 : 0);
  const axisX = closeReaction ? 152 : tensionCut ? 224 : 270;
  return <AbsoluteFill style={{backgroundColor:'#211238'}}>
    <Audio src={staticFile('audio/mix.mp3')}/>
    <svg viewBox="0 0 540 960" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs><style>{`@font-face{font-family:"Open Sans";src:url("${staticFile('fonts/OpenSans-ExtraBold.ttf')}") format("truetype");font-weight:800}`}</style></defs>
      <g transform={`translate(${axisX} 427) scale(${1+zoom}) translate(${-axisX} -427)`}>
        <Room scene={scene===0 && time>=hookCut ? 2 : scene} t={local}/>
        {scene===0 && <Hook t={time} speaking={speaking}/>}
        {scene===1 && <Context t={local} speaking={speaking}/>}
        {(scene===2||scene===3) && <Middle scene={scene} local={local} beat={Math.floor(local/2.4)}/>}
        {scene===4 && <Contagion t={local} absolute={time}/>}
        {scene===5 && <Reflection t={local} absolute={time} speaking={speaking}/>}
      </g>
      <rect width="540" height="960" fill={scene===2?coral:'#cfbfff'} opacity={cutPulse} pointerEvents="none"/>
      <Caption time={time}/>
    </svg>
  </AbsoluteFill>;
}
