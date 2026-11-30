import React from 'react';
import {staticFile} from 'remotion';

export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const ink = '#161223';
const pale = '#dedce8';
const noir = '#302a3b';
const plate = ['estudio','biblioteca','sala','copa','entrada','janela'];
const colors = [['#302064','#160c33'],['#33246c','#1c1240'],['#492879','#24113b'],['#3d2c75','#261850'],['#34246c','#210e3c'],['#4c2e73','#211136']];

function roomCamera(scene: number, t: number) {
  const drift = Math.sin(t * .7 + scene) * 7;
  const push = ease(t / [6,6,12,13,10,13][scene]);
  return {drift, push, scale: 1.055 + .045 * push, vertical: Math.cos(t * .45) * 4};
}

export function Room({scene,t}: {scene:number;t:number}) {
  const [wall, floor] = colors[scene];
  const {drift, push, scale, vertical} = roomCamera(scene, t);
  const foreground = Math.sin(t * .72 + scene) * 13;
  return <>
    <defs>
      <linearGradient id="room-under" x2="0" y2="1"><stop stopColor={wall}/><stop offset="1" stopColor={floor}/></linearGradient>
      <linearGradient id="room-vignette" x2="0" y2="1"><stop stopColor="#120a2b" stopOpacity=".35"/><stop offset=".32" stopColor="#200e48" stopOpacity=".05"/><stop offset=".68" stopColor="#190d33" stopOpacity=".06"/><stop offset="1" stopColor="#170c2b" stopOpacity=".76"/></linearGradient>
      <radialGradient id="room-light"><stop stopColor={scene === 2 ? '#ff6e60' : '#ffd18c'} stopOpacity=".34"/><stop offset="1" stopColor="#ffad86" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="540" height="960" fill="url(#room-under)"/>
    <g transform={`translate(${270 + drift} ${480 + vertical}) scale(${scale}) translate(-270 -480)`}>
      <image href={staticFile(`sets/${plate[scene]}.webp`)} x="0" y="0" width="540" height="960" preserveAspectRatio="xMidYMid slice"/>
    </g>
    <ellipse cx={120 + drift * 2} cy={530 - 32 * push} rx="340" ry="470" fill="url(#room-light)" opacity={.27 + .11 * Math.sin(t *.85)}/>
    <rect width="540" height="960" fill="url(#room-vignette)"/>
    {scene === 3 && <g transform={`translate(${-Math.sin(t*.7)*6} ${4 - Math.sin(t*.4)*4})`}>
      <path d="M-50 681 Q265 625 590 692 L590 824H-50Z" fill="#3b1f5b"/>
      <path d="M-50 681 Q265 625 590 692 Q550 744 244 755 Q30 743 -50 714Z" fill="#7a49a6" stroke="#a265ba" strokeWidth="3"/>
      <path d="M-20 716 Q245 753 560 706" fill="none" stroke="#a06bbb" strokeWidth="3" opacity=".65"/>
    </g>}
    <g opacity={.2}>
      {[0,1,2,3,4,5].map(i => <circle key={i} cx={(([38,94,160,386,453,506][i] + Math.sin(t*.46+i)*11))} cy={(i*47+37)-t*(3+i*.4)} r={i%2 ? 1.7 : 1.1} fill={i%2 ? '#ffe3ae':'#d7cdff'}/>)}
    </g>
    {scene !== 3 && <g opacity={.62} transform={`translate(${foreground} ${Math.sin(t * .55)*6})`}>
      <path d="M-22 974C-13 888 17 872 73 874 48 916 12 927 2 968C23 912 59 919 96 925 73 951 40 963 5 981Z" fill="#2d4256"/>
      <path d="M-24 973C-5 929 15 905 39 898 26 924 14 953 -8 978Z" fill="#58784a"/>
    </g>}
  </>;
}

export type Mood = 'talk'|'tense'|'doubt'|'calm'|'sad'|'surprise';
export type Kind = 'host'|'friend'|'guest'|'goleman';
export type ActorProps = {x:number;y:number;scale?:number;flip?:boolean;kind?:Kind;mood?:Mood;t:number;speaking?:boolean;gesture?:number;seated?:boolean;gaze?:number;held?:'book'|'cup'|'phone'; step?:number;reach?:number;phoneTurn?:number;mouthOpen?:number;foot?:number};

const brows: Record<Mood,[string,string]> = {
  talk:['M-42 -26 Q-32 -40 -18 -30','M15 -32 Q29 -44 43 -28'],
  tense:['M-42 -31 Q-27 -33 -15 -18','M15 -18 Q29 -35 43 -31'],
  doubt:['M-42 -23 Q-29 -23 -17 -30','M17 -35 Q30 -48 42 -31'],
  calm:['M-41 -25 Q-31 -33 -18 -27','M15 -27 Q27 -34 42 -25'],
  sad:['M-42 -22 Q-27 -25 -17 -36','M15 -36 Q27 -24 41 -22'],
  surprise:['M-42 -33 Q-29 -48 -16 -33','M15 -33 Q29 -47 43 -33'],
};
const mouth:Record<Mood,string> = {
  talk:'M-14 29 Q0 43 17 28', tense:'M-13 32 Q0 22 14 29', doubt:'M-11 32 Q2 26 13 30',
  calm:'M-14 30 Q1 39 15 27',sad:'M-12 35 Q0 23 13 35',surprise:'M-7 31 Q1 22 10 31 Q11 42 0 42 Q-10 41 -7 31Z'
};

export function Character({x,y,scale=1,flip=false,kind='host',mood='calm',t,speaking=false,gesture=0,seated=false,gaze=0,held,step=0,reach=0,phoneTurn=0,mouthOpen,foot=seated?240:258}:ActorProps) {
  const breathe = Math.sin(t * 2.2) * 2;
  const activeGesture = clamp(gesture,-1,1);
  const rhythm = Math.sin(t*5.6 + .5);
  const handX = held ? 45 : 46 + 42 * activeGesture;
  const handY = held ? (held === 'phone' ? 123 + reach : 140) : 155 - 57 * activeGesture + (speaking ? rhythm*5 : 0);
  const handAngle = held ? 0 : -32 * activeGesture + rhythm * 3;
  const walking = Math.sin(t*9)*step;
  const blinkCycle = (t + (kind === 'host' ? .22 : .85)) % 3.37;
  const eye = Math.max(1, Math.min(12, Math.abs(blinkCycle - 2.8)*160));
  const tilt = (mood === 'doubt' ? -9 : mood === 'tense' ? 5 : mood === 'sad' ? -6 : 0) + Math.sin(t*2.4)*2;
  const phoneme = 2 + 15 * (mouthOpen ?? Math.pow(Math.abs(Math.sin(t * 22) * Math.cos(t * 13.9)), .68));
  const [left,right] = brows[mood];
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={seated?(flip?-38:38):0} cy={foot+2} rx={seated?38:48} ry="5" opacity=".21" fill="#14081e"/>
    <g transform={`scale(${flip?-1:1} 1)`} stroke={ink} strokeLinecap="round" strokeLinejoin="round">
      <g strokeWidth="7" fill="none">
        <path d={seated?`M-20 145 24 177 15 ${foot-2} 33 ${foot}`:`M-15 148 ${-24 + walking*15} 207 ${-30 + walking*31} 253 ${-18 + walking*31} 258`}/>
        <path d={seated?`M10 145 52 176 47 ${foot-2} 65 ${foot}`:`M14 148 ${22 - walking*16} 210 ${25 - walking*31} 253 ${40 - walking*31} 258`}/>
      </g>
      <path d={seated?'M-16 59 Q1 53 17 63 L34 145 Q9 159 -28 150Z':'M-15 58 Q0 51 17 59 L35 150 Q1 164 -33 150Z'} fill={kind==='goleman'?'#c7c4d2':'#d5d2df'} strokeWidth="5.5"/>
      <path d={seated?'M-15 76 -53 125 -16 164':'M-15 76 -48 124 -19 140'} fill="none" strokeWidth="6.4"/>
      <path d={seated?'M-24 161 Q-12 157 0 166 Q-4 177 -21 173Z':'M-26 139 Q-14 132 -2 138 Q2 146 -15 149Z'} fill={ink} strokeWidth="1"/>
      <path d={`M14 73 Q${32+activeGesture*14} 108 ${38+activeGesture*6} ${133-activeGesture*14} Q${handX-9} ${handY+8} ${handX} ${handY}`} fill="none" strokeWidth="6.4"/>
      <g transform={`translate(${handX} ${handY}) rotate(${handAngle})`}>
        {held==='book' && <g transform="translate(-30 -53) rotate(-8)"><rect width="48" height="65" rx="4" fill="#523775" strokeWidth="3"/><path d="M7 4 V61 H44" fill="none" stroke="#f1d79b" strokeWidth="2"/><path d="M14 25H37 M14 32H32" stroke="#f1d79b" strokeWidth="2.5"/></g>}
        {held==='cup' && <g transform="translate(-7 -20)"><path d="M19 4 Q36 3 31 14 Q28 21 19 18" fill="none" strokeWidth="2.5"/><path d="M-7 1 H23 L19 23 Q7 28 -3 23Z" fill="#ffe5bc" strokeWidth="2.5"/><ellipse cx="8" cy="1" rx="15" ry="4" fill="#b67358" strokeWidth="2"/></g>}
        {held==='phone' && <g transform={`rotate(${13+phoneTurn*69}) translate(-11 -30)`}><rect width="25" height="42" rx="5" fill="#29223d" stroke="#110b20" strokeWidth="3"/><circle cx="18" cy="8" r="2.5" fill="#9a8fb2" stroke="none"/></g>}
        <path d="M-8 5 Q-3 -3 0 -5 L6 -10 Q11 -12 10 -7 L8 -2 L20 -3 Q24 -1 20 2 L10 7 Q1 12 -8 5Z" fill={ink} stroke="none"/>
      </g>
      <g transform={`translate(0 ${breathe}) rotate(${tilt})`}>
        {kind==='host' && <path d="M-42 -47 Q-88 -75 -91 -32 Q-92 -6 -108 6 Q-82 15 -64 -4 L-43 -25Z" fill={noir} strokeWidth="5.5"/>}
        <ellipse cx="0" cy="-2" rx="62" ry="64" fill={pale} strokeWidth="5.5"/>
        {kind==='host' && <path d="M-60 -4 C-74 -51 -25 -82 16 -62 Q31 -58 41 -48 Q14 -51 -13 -24 Q-42 0 -60 -4Z" fill={noir} strokeWidth="4.5"/>}
        {kind==='friend' && <><path d="M4 -65 Q1 -79 -11 -82 M9 -64 Q17 -78 10 -86" fill="none" strokeWidth="4.4"/></>}
        {kind==='guest' && <path d="M-54 -34 Q-27 -59 -43 -66 Q-24 -69 -3 -61 Q31 -65 49 -37 Q13 -32 -4 -43 Q-37 -26 -54 -34Z" fill="#777187" strokeWidth="4"/>}
        {kind==='goleman' && <>
          <path d="M-48 -37 Q-63 -41 -64 -23 Q-75 -17 -64 -6 Q-72 9 -59 15 Q-58 28 -45 25 M48 -37 Q63 -41 64 -23 Q75 -17 64 -6 Q72 9 59 15 Q58 28 45 25" fill="#a9a5b8" strokeWidth="3.1"/>
          <path d="M-25 40 Q-19 59 -5 58 Q4 67 14 57 Q25 55 28 40 Q20 48 12 44 Q0 49 -9 43 Q-20 47 -25 40Z" fill="#a9a5b8" strokeWidth="2.8"/>
          <path d="M-21 23 Q-10 13 0 19 Q11 13 21 24 Q12 30 0 25 Q-10 30 -21 23Z" fill="#9e99ae" stroke="none"/>
          <circle cx="-24" cy="-8" r="21" fill="none" strokeWidth="2.9"/><circle cx="25" cy="-8" r="21" fill="none" strokeWidth="2.9"/><path d="M-3 -9 Q0 -12 4 -9" fill="none" strokeWidth="2.9"/>
        </>}
        <path d={left} fill="none" strokeWidth="3.5"/><path d={right} fill="none" strokeWidth="3.5"/>
        <ellipse cx={-24+gaze*4} cy="-5" rx="7" ry={eye} fill={ink} stroke="none"/><ellipse cx={24+gaze*4} cy="-5" rx="7" ry={eye} fill={ink} stroke="none"/>
        {kind==='host' && eye>5 && <path d="M-30 -12 Q-38 -12 -41 -18 M30 -12 Q38 -12 41 -18" strokeWidth="2.8" fill="none"/>}
        {speaking && kind!=='goleman' ? <><ellipse cx="1" cy="28" rx={7+phoneme*.6} ry={phoneme*.7} fill={ink} stroke="none"/>{phoneme > 11 && <ellipse cx="3" cy={28+phoneme*.27} rx="6" ry="2.7" fill="#918397" stroke="none"/>}</> : <path d={mouth[mood]} fill={mood==='surprise'?ink:'none'} strokeWidth="3.5"/>}
      </g>
    </g>
  </g>;
}

type SeatProps = Omit<ActorProps, 'x' | 'y' | 'seated' | 'foot'> & {
  room: 2 | 3;
  roomTime: number;
  seatX: number;
};

export function SeatedCharacter({room, roomTime, seatX, scale = 1, ...actor}: SeatProps) {
  const camera = roomCamera(room, roomTime);
  const seat = room === 3 ? 536 : 554;
  const floor = room === 3 ? 624 : 713;
  const x = 270 + camera.drift + (seatX - 270) * camera.scale;
  const y = 480 + camera.vertical + (seat - 480) * camera.scale;
  const actorScale = scale * camera.scale;
  return <>
    <ellipse cx={x} cy={y + 2} rx={29 * actorScale} ry={6 * actorScale} fill="#271632" opacity=".26"/>
    <Character {...actor} x={x} y={y - 148 * actorScale} scale={actorScale}
      seated foot={148 + (floor - seat) / scale}/>
  </>;
}
