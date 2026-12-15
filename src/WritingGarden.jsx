import React,{useEffect,useRef,useState} from 'react';
import {Volume2,RotateCcw} from 'lucide-react';
import {alphabet,strokes} from './writing-strokes';
import './writing.css';

const notebookLines=[12,35,62,88];
let pencilAudio;
let pencilNoise;
function startPencilSound(){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 if(!AudioContext)return null;
 try{
  pencilAudio??=new AudioContext();
  if(pencilAudio.state==='suspended')pencilAudio.resume().catch(()=>{});
  if(!pencilNoise){
   const length=pencilAudio.sampleRate*2;
   pencilNoise=pencilAudio.createBuffer(1,length,pencilAudio.sampleRate);
   const samples=pencilNoise.getChannelData(0);
   for(let i=0;i<length;i++)samples[i]=Math.random()*2-1;
  }
  const source=pencilAudio.createBufferSource();
  const filter=pencilAudio.createBiquadFilter();
  const gain=pencilAudio.createGain();
  source.buffer=pencilNoise;
  source.loop=true;
  filter.type='bandpass';filter.frequency.value=1100;filter.Q.value=.7;
  gain.gain.value=0;
  source.connect(filter).connect(gain).connect(pencilAudio.destination);
  source.start();
  return {source,gain};
 }catch{return null;}
}
function Notebook({children}){
 return <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="writing-notebook" aria-hidden="true">
  {notebookLines.map((y,i)=><line key={y} x1="0" x2="100" y1={y} y2={y} stroke={i===2?'#df7775':'#bacbd7'} strokeWidth={i===2?'1.15':'.85'}/>)}
  {children}
 </svg>;
}
function LetterModel({letter,kind,speak}){
 const [replay,setReplay]=useState(0);
 const paths=strokes[letter][kind==='upper'?0:1];
 const start=paths[0].match(/^M\s*([\d.]+)[ ,]+([\d.]+)/);
 const show=()=>{setReplay(n=>n+1);speak(letter);};
 return <div className="writing-cell writing-model">
  <span className="writing-cell-label">보고 들어요</span>
  <button type="button" className="writing-model-button" onClick={show} aria-label={`${kind==='upper'?'대문자':'소문자'} ${kind==='upper'?letter:letter.toLowerCase()} 이름 듣고 획순 보기`}>
   <Notebook/>
   <svg key={replay} viewBox="0 0 100 100" preserveAspectRatio="none" className="writing-glyph" aria-hidden="true">
    {paths.map((path,i)=><path key={i} d={path} pathLength="1" fill="none" stroke="#242824" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" className={replay?'writing-stroke-animated':''} style={replay?{'--stroke-delay':`${i*1.2}s`}:undefined}/>)}
    {start&&<circle cx={start[1]} cy={start[2]} r="2.7" fill="#db665f"/>}
   </svg>
   <span className="writing-play"><Volume2 size={15}/> 획순 보기</span>
  </button>
 </div>;
}
function WritingPad({letter,kind,guide,marks,setMarks}){
 const active=useRef(null);
 const sound=useRef(null);
 const quietTimer=useRef(null);
 const svg=useRef(null);
 const shape=strokes[letter][kind==='upper'?0:1];
 const endSound=()=>{
  clearTimeout(quietTimer.current);
  if(!sound.current)return;
  const {source,gain}=sound.current;
  const now=pencilAudio.currentTime;
  gain.gain.setTargetAtTime(0,now,.025);
  source.stop(now+.15);
  sound.current=null;
 };
 useEffect(()=>()=>{endSound();},[]);
 const point=event=>{
  const bounds=svg.current.getBoundingClientRect();
  return [(event.clientX-bounds.left)*100/bounds.width,(event.clientY-bounds.top)*100/bounds.height];
 };
 const start=event=>{
  if(active.current!==null)return;
  active.current=event.pointerId;
  event.currentTarget.setPointerCapture(event.pointerId);
  setMarks(existing=>[...existing,[point(event)]]);
  sound.current=startPencilSound();
 };
 const move=event=>{
  if(active.current!==event.pointerId)return;
  const incoming=(event.nativeEvent.getCoalescedEvents?.()||[event.nativeEvent]).map(point);
  setMarks(existing=>existing.map((mark,i)=>i===existing.length-1?[...mark,...incoming]:mark));
  if(sound.current){
   const gain=sound.current.gain.gain;
   gain.setTargetAtTime(.065,pencilAudio.currentTime,.018);
   clearTimeout(quietTimer.current);
   quietTimer.current=setTimeout(()=>gain.setTargetAtTime(0,pencilAudio.currentTime,.035),100);
  }
 };
 const end=()=>{active.current=null;endSound();};
 return <div className="writing-cell writing-pad">
  <span className="writing-cell-label">{guide?'따라 써요':'혼자 써요'}</span>
  <div className="writing-pad-surface">
   <Notebook/>
   <svg ref={svg} viewBox="0 0 100 100" preserveAspectRatio="none" className="writing-ink" role="img" aria-label={`${kind==='upper'?'대문자':'소문자'} ${kind==='upper'?letter:letter.toLowerCase()} ${guide?'따라 쓰기':'혼자 쓰기'} 공간`} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
    {guide&&shape.map((path,i)=><path key={i} d={path} fill="none" stroke="#b9c0bf" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" opacity=".72" pointerEvents="none"/>)}
    {marks.map((mark,i)=><polyline key={i} points={mark.map(p=>p.join(',')).join(' ')} fill="none" stroke="#34473b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none"/>)}
   </svg>
  </div>
 </div>;
}
function PracticeRow({letter,kind,speak}){
 const name=kind==='upper'?'대문자':'소문자';
 const [traceMarks,setTraceMarks]=useState([]);
 const [freeMarks,setFreeMarks]=useState([]);
 return <section className="writing-row" aria-label={`${letter} ${name} 연습`}>
  <h2>{name} <strong>{kind==='upper'?letter:letter.toLowerCase()}</strong></h2>
  <div className="writing-row-cells">
   <LetterModel key={`${letter}-${kind}-model`} letter={letter} kind={kind} speak={speak}/>
   <WritingPad letter={letter} kind={kind} guide marks={traceMarks} setMarks={setTraceMarks}/>
   <WritingPad letter={letter} kind={kind} marks={freeMarks} setMarks={setFreeMarks}/>
  </div>
  <button type="button" className="writing-clear" onClick={()=>{setTraceMarks([]);setFreeMarks([]);}} aria-label={`${name} 따라 쓰기와 혼자 쓰기 모두 지우기`}><RotateCcw size={14}/> 지우기</button>
 </section>;
}
export default function WritingGarden({speak}){
 const [letter,setLetter]=useState(null);
 return <div className="writing-garden">
  <span className="eyebrow">MY LITTLE WRITING GARDEN</span>
  <h1>쓰기 정원</h1>
  <p className="subheading">알파벳을 보고, 듣고, 손으로 써 봐요.</p>
  <div className="writing-alphabet" role="group" aria-label="연습할 알파벳 고르기">
   {alphabet.map(char=><button key={char} type="button" className={letter===char?'selected':''} aria-pressed={letter===char} onClick={()=>setLetter(char)}>{char}{char.toLowerCase()}</button>)}
  </div>
  {letter?<div className="writing-practice" key={letter}>
   <p className="writing-instruction"><strong>{letter}{letter.toLowerCase()}</strong> 첫 칸을 누르고 빨간 점에서 시작하는 쓰기 순서를 봐요.</p>
   <PracticeRow letter={letter} kind="upper" speak={speak}/>
   <PracticeRow letter={letter} kind="lower" speak={speak}/>
  </div>:<p className="writing-start">위에서 연습할 알파벳을 골라 주세요.</p>}
 </div>;
}
