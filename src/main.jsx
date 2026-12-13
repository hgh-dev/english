import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Sprout,House,BookOpen,Shapes,MessageCircle,ChartNoAxesCombined,Settings,ChevronRight,ChevronLeft,ArrowRight,Volume2,Star,Leaf,Sun,RotateCcw,Search,X,Play,Pause,Headphones,Speech,PencilLine,Trash2,Download,Upload,CheckCircle2,CalendarDays,Heart,Menu,Info} from 'lucide-react';
import initialContent from './content.json';
import {STORAGE_KEY,initialState,loadState,recordAnswer,finishSession,dueItems,materialize,generateQuestions,latestMistakes,eligibleApplication,isStandaloneVocabulary,validateContent,shuffle} from './engine';
import {sortedEnglishVoices,voiceKey,chooseVoice,chooseSpeakerVoice,isChildVoice,makeUtterance} from './voice';
import Illustration from './Illustration';
import {InstallApp,registerServiceWorker} from './pwa';
import Modal from './Modal';
import StudyGuide from './StudyGuide';
import RecallRecorder from './RecallRecorder';
import './style.css';
import ReadingGarden from './ReadingGarden';
import WritingGarden from './WritingGarden';
const icons={home:House,learn:Speech,writing:PencilLine,reading:BookOpen,patterns:Shapes,dialogue:MessageCircle,dictionary:Search,records:ChartNoAxesCombined};
const labels={home:'나의 정원',learn:'말하기 정원',writing:'쓰기 정원',reading:'읽기 정원',patterns:'문장 놀이터',dialogue:'이야기 친구',dictionary:'나의 영어 사전',records:'성장 기록'};
const stages=['미학습','인식','암기','활용','숙달'];
const STEPS=['상황 듣기','단어 만나기','문장 듣기','기억해 말하기','문장 놀이터','역할 대화','암기 테스트','응용 테스트','복습 약속'];
const assetUrl=path=>import.meta.env.BASE_URL+path.replace(/^\//,'');
const keyContent='little-english.content.v1';
function getContent(){try{const d=JSON.parse(localStorage.getItem(keyContent));return d&&validateContent(d).length===0?d:initialContent;}catch{return initialContent;}}
function GardenArt({small=false}){return <svg viewBox="0 0 500 320" className={small?'garden-art small':'garden-art'} role="img" aria-label="사과나무 아래에서 쉬는 토끼와 작은 새싹"><defs><pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#87916b" opacity=".1"/></pattern></defs><ellipse cx="272" cy="285" rx="202" ry="25" fill="#dfe5c9"/><path d="M355 278 Q355 160 337 96" fill="none" stroke="#927755" strokeWidth="17"/><path d="M351 208 L404 162 M346 163 L301 131" stroke="#927755" strokeWidth="9" fill="none"/><path d="M291 162 C215 164 227 82 271 66 C256 11 340 5 365 43 C431 14 473 91 433 117 C466 176 392 195 368 164 C336 187 305 187 291 162" fill="#a2b57c"/><path d="M291 162 C215 164 227 82 271 66 C256 11 340 5 365 43 C431 14 473 91 433 117 C466 176 392 195 368 164 C336 187 305 187 291 162" fill="url(#dots)"/><g fill="#dc8268"><circle cx="285" cy="100" r="14"/><circle cx="370" cy="79" r="15"/><circle cx="408" cy="143" r="14"/><circle cx="328" cy="145" r="13"/></g><g stroke="#617945" strokeWidth="3" strokeLinecap="round"><path d="M284 87 l2 -9 M370 64 l2 -8 M407 129 l2 -9 M328 132 l2 -8"/></g><path d="M101 276 Q103 234 127 218 Q144 209 161 222 Q190 242 179 278" fill="#f4eee2" stroke="#b9ac91" strokeWidth="2"/><ellipse cx="119" cy="174" rx="12" ry="44" transform="rotate(-13 119 174)" fill="#fffaf0" stroke="#b9ac91" strokeWidth="2"/><ellipse cx="152" cy="172" rx="12" ry="45" transform="rotate(9 152 172)" fill="#fffaf0" stroke="#b9ac91" strokeWidth="2"/><ellipse cx="119" cy="171" rx="5" ry="29" transform="rotate(-13 119 171)" fill="#e7bbb0"/><ellipse cx="152" cy="170" rx="5" ry="30" transform="rotate(9 152 170)" fill="#e7bbb0"/><ellipse cx="139" cy="214" rx="43" ry="37" fill="#fffaf0" stroke="#b9ac91" strokeWidth="2"/><circle cx="125" cy="211" r="3" fill="#4d4e3e"/><circle cx="152" cy="211" r="3" fill="#4d4e3e"/><path d="M135 220 q4 6 8 0 M139 224 v4" stroke="#867265" strokeWidth="2" fill="none"/><ellipse cx="113" cy="223" rx="8" ry="4" fill="#ebc4b7"/><ellipse cx="164" cy="223" rx="8" ry="4" fill="#ebc4b7"/><path d="M113 247 Q139 258 169 245 L164 265 Q142 276 118 263" fill="#d99b66"/><path d="M191 283 Q210 251 229 276 M224 283 Q240 247 254 277" stroke="#7c985d" strokeWidth="5" fill="none"/><path d="M60 270 v-30 M60 253 Q35 228 34 249 Q41 263 60 263 M60 249 Q85 225 84 244 Q79 256 60 258" fill="#91a66a" stroke="#91a66a" strokeWidth="3"/><g fill="#c9a559"><path d="M206 69 l4 9 10 2 -9 5 -1 10 -6 -8 -10 1 6 -8 -4 -9z"/><circle cx="76" cy="140" r="4"/><circle cx="453" cy="239" r="4"/></g><path d="M180 112 q10 -16 20 0 q10 -16 20 0" fill="none" stroke="#a4ad8c" strokeWidth="3" strokeLinecap="round"/></svg>}
function App(){
 useEffect(()=>{
  const preventContextMenu=event=>event.preventDefault();
  document.addEventListener('contextmenu',preventContextMenu);
  return ()=>document.removeEventListener('contextmenu',preventContextMenu);
 },[]);
 const [data,setData]=useState(getContent),[state,setState]=useState(()=>loadState(localStorage)),[page,setPage]=useState('home'),[unitId,setUnitId]=useState(()=>loadState(localStorage).lastUnit||'u01'),[level,setLevel]=useState(1),[step,setStep]=useState(0),[card,setCard]=useState(0),[modal,setModal]=useState(null),[settingsOpen,setSettingsOpen]=useState(false),[toast,setToast]=useState(''),[menu,setMenu]=useState(false),[search,setSearch]=useState(''),[hidden,setHidden]=useState(false),[enHidden,setEnHidden]=useState(false),[turn,setTurn]=useState(0),[revealed,setRevealed]=useState(false),[playing,setPlaying]=useState(false),[test,setTest]=useState(null),[testType,setTestType]=useState('mixed'),[testScope,setTestScope]=useState('unit'),[wrongOnly,setWrongOnly]=useState(false),[selected,setSelected]=useState([]),[feedback,setFeedback]=useState(null),[patternId,setPatternId]=useState('p01'),[variant,setVariant]=useState(0),[expansion,setExpansion]=useState('horizontal'),[pending,setPending]=useState(null),[voices,setVoices]=useState([]);
 const [activeChunk,setActiveChunk]=useState(null);
 const [sidebarExpanded,setSidebarExpanded]=useState(true);
 const mobileMenuButton=useRef(null);
 const [resultDismissed,setResultDismissed]=useState(false);
 const [progressAction,setProgressAction]=useState(null);
 const audioToken=useRef(0),toastTimer=useRef(null),fileInput=useRef(null),contentInput=useRef(null);
 const sayText=t=>materialize(t,state.profile);const unit=data.units.find(u=>u.id===unitId)||data.units[0];const sentenceList=unit.sentenceIds.map(id=>data.sentences.find(s=>s.id===id));
 const standaloneWords=data.vocabulary.filter(isStandaloneVocabulary);
 const standaloneById=new Map(standaloneWords.map(word=>[word.id,word]));
 const contextualWords=data.contextualVocabulary||[];
 const contextByUnit=new Map();
 const contextByMeaning=new Map();
 for(const word of contextualWords){
  if(!contextByUnit.has(word.firstUnit))contextByUnit.set(word.firstUnit,[]);
  contextByUnit.get(word.firstUnit).push(word);
  const key=`${word.baseId}:${word.ko}`;
  if(!contextByMeaning.has(key))contextByMeaning.set(key,word);
 }
 const lessonWords=lesson=>[
  ...[...lesson.newVocabIds,...lesson.reviewVocabIds].map(id=>standaloneById.get(id)).filter(Boolean),
  ...(contextByUnit.get(lesson.id)||[]),
 ];
 const words=lessonWords(unit);
 const dictionaryContexts=[...contextByMeaning.values()];

 const dialogue=data.dialogues.find(d=>d.id===unit.dialogueId);const due=dueItems(state);const learned=Object.values(state.records).filter(r=>r.learnedAt).length;const studiedSentences=data.sentences.filter(s=>state.records[s.id]?.learnedAt).length;const finishedUnits=new Set(state.sessions.filter(s=>s.basicComplete).map(s=>s.unitId));
 for(const [id,complete] of Object.entries(state.unitCompletion||{})){
  if(complete)finishedUnits.add(id);
  else finishedUnits.delete(id);
 }
 function notify(text){setToast(text);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),4200);}
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{notify('저장 공간이 부족해요. 부모님 화면에서 기록을 내려받아 주세요.');}},[state]);
 useEffect(()=>{if(!window.speechSynthesis)return;const synth=window.speechSynthesis;const refresh=()=>setVoices(sortedEnglishVoices(synth.getVoices()));refresh();synth.addEventListener?.('voiceschanged',refresh);return ()=>{synth.removeEventListener?.('voiceschanged',refresh);audioToken.current++;synth.cancel();};},[]);
 function stop(){setActiveChunk(null);audioToken.current++;window.speechSynthesis?.cancel();setPlaying(false);}
 function speak(text,onEnd,speaker='A'){stop();const token=audioToken.current;if(!window.speechSynthesis){notify('이 기기에서는 음성 읽기를 지원하지 않아요. 영어 문장을 함께 읽어 주세요.');return;}const utterance=makeUtterance(sayText(text),state.settings,window.speechSynthesis.getVoices(),speaker);if(!utterance){notify('사용할 수 있는 일반 영어 목소리가 없어요. 기기에 영어 음성을 추가해 주세요.');return;}utterance.onend=()=>{if(audioToken.current!==token)return;setPlaying(false);onEnd?.();};utterance.onerror=()=>{if(audioToken.current!==token)return;setPlaying(false);notify('영어 음성을 재생하지 못했어요. 기기의 영어 음성 설정을 확인해 주세요.');};setPlaying(true);window.speechSynthesis.speak(utterance);}
 function playDialogue(){if(playing){stop();return;}stop();const token=audioToken.current;function next(i){if(i>=dialogue.turns.length)return;const t=dialogue.turns[i];setTurn(i);if(!window.speechSynthesis){notify('이 기기는 음성 재생을 지원하지 않아요.');return;}const utterance=makeUtterance(sayText(t.en),state.settings,window.speechSynthesis.getVoices(),t.speaker);if(!utterance){notify('사용할 수 있는 일반 영어 목소리가 없어요. 기기에 영어 음성을 추가해 주세요.');return;}utterance.onend=()=>{if(audioToken.current===token){if(i+1<dialogue.turns.length)next(i+1);else setPlaying(false);}};utterance.onerror=()=>{setPlaying(false);notify('음성 재생을 확인해 주세요.');};setPlaying(true);window.speechSynthesis.speak(utterance);}next(0);}
 function closeMobileMenu(){
  setMenu(false);
  mobileMenuButton.current?.focus();
 }
 useEffect(()=>{
  if(!menu)return;
  const dismiss=event=>{if(event.key==='Escape')closeMobileMenu();};
  window.addEventListener('keydown',dismiss);
  return ()=>window.removeEventListener('keydown',dismiss);
 },[menu]);
 function openSettings(){stop();setMenu(false);setSettingsOpen(true);}
 function closeSettings(){stop();setSettingsOpen(false);}
 function nav(p){stop();setPage(p);setMenu(false);setSearch('');setTest(null);setModal(null);setRevealed(false);}
 function openUnit(id,st=0,firstCard=0){stop();setUnitId(id);setState(s=>({...s,lastUnit:id}));setStep(st);setCard(firstCard);setTurn(0);setRevealed(false);setTest(null);setPage('lesson');}
 function changeStep(n){stop();setStep(n);setCard(0);setTurn(0);setRevealed(false);setTest(null);setSelected([]);setFeedback(null);}
 function startTest(opts={}){const config={unitId,level:unit.level,type:testType,scope:testScope,wrongOnly,...opts};const qs=generateQuestions(data,state,config);if(!qs.length){notify(config.wrongOnly?'이 범위에 다시 풀 오답이 없어요.':['listen-picture','picture-word'].includes(config.type)?'이 유형에 필요한 검수된 삽화가 아직 없어요. 듣기·뜻 찾기로 연습해 주세요.':'이 범위에 출제할 표현이 아직 없어요.');return;}setTest({questions:qs,index:0,correct:0,done:false,kind:config.kind||(config.type==='application'?'application':config.wrongOnly?'mistakes':'memory'),review:config.kind==='review'||!!config.reviewOnly,scope:config.scope,id:crypto.randomUUID()});setFeedback(null);setSelected([]);setRevealed(false);stop();return true;}
 function reviewUnit(unit){
  if(!startTest({unitId:unit.id,level:unit.level,scope:'unit',type:'mixed',kind:'review',wrongOnly:false}))return;
  setUnitId(unit.id);
  setStep(6);
  setPage('lesson');
  setState(current=>({...current,lastUnit:unit.id}));
 }
 function setUnitCompletion(id,complete){
  setState(current=>({...current,unitCompletion:{...current.unitCompletion,[id]:complete}}));
 }
 function applyProgressAction(){
  if(progressAction.type==='reset'){
   stop();
   setState(current=>({...initialState(),profile:current.profile,settings:current.settings,lastUnit:data.units[0].id}));
   setUnitId(data.units[0].id);
   setLevel(data.units[0].level);
   changeStep(0);
   setPage('home');
   setSettingsOpen(false);
   notify('학습 기록을 초기화했어요.');
  }else{
   setState(current=>({...current,sessions:current.sessions.filter(session=>session!==progressAction.session)}));
   notify('테스트 기록에서 삭제했어요.');
  }
  setProgressAction(null);
 }
 function answer(correct){if(feedback!==null)return;stop();setResultDismissed(false);const q=test.questions[test.index];setState(s=>{let n=recordAnswer(s,{id:q.id,correct,mode:q.mode,scoring:q.scoring,unitId,testId:test.id,review:test.review});if(q.mode==='recall'&&correct&&['order','blank'].includes(q.type)){for(const pid of q.item.patternIds||[])n=recordAnswer(n,{id:pid,correct,mode:'recall',scoring:q.scoring,unitId,testId:test.id,review:test.review});}if(q.mode==='application'&&correct){for(const pid of [...(q.item.patternIds||[]),...(q.item.vocabIds||[])])n=recordAnswer(n,{id:pid,correct,mode:'application',scoring:q.scoring,unitId,testId:test.id,review:test.review});}return n;});setFeedback(correct);setTest(t=>({...t,correct:t.correct+(correct?1:0)}));}
 function nextQuestion(){if(test.index+1===test.questions.length){setState(s=>finishSession(s,{unitId:test.kind==='mistakes'?'':unitId,correct:test.correct,total:test.questions.length,kind:test.kind}));setTest(t=>({...t,done:true}));}else{setTest(t=>({...t,index:t.index+1}));setFeedback(null);setSelected([]);setRevealed(false);}stop();}
 function download(obj,name){const blob=new Blob([typeof obj==='string'?obj:JSON.stringify(obj,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function importFile(e,kind){try{const f=e.target.files[0];if(!f)return;if(f.size>10*1024*1024)throw Error('파일은 10MB 이하여야 합니다.');const d=JSON.parse(await f.text());if(kind==='content'){const errors=validateContent(d);if(errors.length)throw Error(errors.slice(0,5).join('\n'));const oldIds=[...data.vocabulary,...data.sentences,...data.patterns,...data.applications].map(x=>x.id);const newIds=new Set([...d.vocabulary,...d.sentences,...d.patterns,...d.applications].map(x=>x.id));const missing=oldIds.filter(id=>state.records[id]&&!newIds.has(id));if(missing.length)throw Error('학습 기록이 있는 항목을 삭제할 수 없습니다: '+missing.slice(0,3).join(', '));setPending({kind,data:d});}else{if(d.schemaVersion!==1||!d.records||!Array.isArray(d.attempts)||!Array.isArray(d.sessions)||!d.profile||!d.settings)throw Error('올바른 학습 기록 파일이 아닙니다.');for(const r of Object.values(d.records))if(!r||!Number.isFinite(r.stage)||r.stage<1||r.stage>5||!Number.isFinite(r.dueAt))throw Error('학습 기록 값이 올바르지 않습니다.');setPending({kind,data:d});}}catch(err){notify(err.message);}e.target.value='';}
 function applyImport(){try{if(pending.kind==='content'){localStorage.setItem(keyContent,JSON.stringify(pending.data));setData(pending.data);setUnitId(pending.data.units[0].id);setPage('home');setTest(null);}else setState(pending.data);setPending(null);notify('검증한 파일을 적용했어요.');}catch{notify('저장에 실패했어요. 기존 데이터는 유지됩니다.');}}
 const parentLabel=state.settings.parentRole==='dad'?'아빠':'엄마';const selectedVoice=chooseSpeakerVoice(voices,state.settings,'A');const secondVoice=chooseSpeakerVoice(voices,state.settings,'B');
 const audioButton=(text,large=false,speaker='A')=><button className={large?'audio large':'audio'} onClick={()=>speak(text,undefined,speaker)} aria-label="영어 듣기"><Volume2 size={large?24:18} aria-hidden="true"/></button>;
 const spoken=(text,speaker='A',children)=><button type="button" className="spoken-english" lang="en" onClick={()=>speak(text,undefined,speaker)}>{children??sayText(text)}<Volume2 size={20} aria-hidden="true"/></button>;

 function lessonHeader(){return <><div className="eyebrow">LEVEL {unit.level} <span>·</span> LESSON {String(unit.number).padStart(2,'0')}</div><div className="page-heading"><div><h1>{unit.title}</h1><p>{unit.context}</p></div><button className="quiet" onClick={()=>nav('learn')}>전체 단원 <X size={18}/></button></div><div className="steps">{STEPS.map((s,i)=><button key={s} className={step===i?'active':''} aria-current={step===i?'step':undefined} onClick={()=>changeStep(i)}><b>{i+1}</b><span>{s}</span></button>)}</div></>}
 function renderDialogue(){
  return <div className="dialogue-layout">
   <Illustration path={dialogue.image} alt={dialogue.imageAlt} status={dialogue.imageStatus} fallback={unit.emoji} className="dialogue-hero"/>
   <div className="dialogue-side dialogue-controls">
    <p className="dialogue-instruction">역할을 나누어 말해보세요</p>
    <button className="primary" onClick={playDialogue}>
     {playing?<Pause size={18}/>:<Play size={18}/>} {playing?'듣기 멈추기':'대화 전체 듣기'}
    </button>
    <div className="toggles">
     <label><input type="checkbox" checked={hidden} onChange={e=>setHidden(e.target.checked)}/> 한국어 가리기</label>
     <label><input type="checkbox" checked={enHidden} onChange={e=>setEnHidden(e.target.checked)}/> 영어 가리기</label>
    </div>
   </div>
   <div className="bubbles">
    {dialogue.turns.map((line,index)=><div key={index} className={`bubble ${line.speaker==='B'?'mine':''} ${playing&&turn===index?'current':''}`}>
     <span className="speaker">{line.speaker==='A'?parentLabel:'아이'}</span>
     <div>{enHidden?<>영어를 떠올려 봐요 {audioButton(line.en,false,line.speaker)}</>:spoken(line.en,line.speaker)}</div>
     {!hidden&&<p>{sayText(line.ko)}</p>}
    </div>)}
   </div>
  </div>;
 }
 function renderPattern(){
  const available=page==='lesson'
   ?data.patterns.filter(p=>unit.newPatternIds.includes(p.id)||unit.reviewPatternIds.includes(p.id))
   :data.patterns;
  const pattern=available.find(p=>p.id===patternId)||available[0];
  if(!pattern)return <Empty title="이번 단원에서는 익숙한 표현을 연습해요." text="문장 듣기와 역할 대화를 먼저 해 보세요."/>;
  const apps=pattern.applicationIds.map(id=>data.applications.find(a=>a.id===id));
  const index=apps.length?variant%apps.length:0;
  const current=apps[index];
  const savedPattern=initialContent.patterns.find(p=>p.id===pattern.id&&p.label===pattern.label);
  const examples=(pattern.expansions||savedPattern?.expansions)?.[expansion]||[];
  function patternPicture(example,className){
   const image=example.imageStatus==='ready'?example:data.sentences.find(s=>s.en===example.en&&s.imageStatus==='ready')
    ||apps.find(a=>a.en===example.en&&a.imageStatus==='ready');
   if(image)return <Illustration key={image.id} path={image.image} alt={sayText(image.imageAlt||example.ko)} status={image.imageStatus} className={className}/>;
   return example.emoji?<span className="pattern-example-emoji" aria-hidden="true">{example.emoji}</span>:null;
  }
  return <>
   <div className="pattern-controls">
    <select aria-label="문장 패턴" value={pattern.id} onChange={e=>{setPatternId(e.target.value);setVariant(0);stop();}}>
     {available.map(p=><option key={p.id} value={p.id}>{p.label} · {p.meaning}</option>)}
    </select>
    <div className="segmented">
     {[['horizontal','바꿔 말하기'],['vertical','길게 말하기'],['structural','다르게 말하기']].map(([id,text])=>
      <button className={expansion===id?'active':''} aria-pressed={expansion===id} onClick={()=>{setExpansion(id);stop();}} key={id}>{text}</button>)}
    </div>
   </div>
   {expansion==='horizontal'&&current?<div className="pattern-board">
    <span className="eyebrow">작은 표현이 더 큰 문장으로</span>
    <h2>{pattern.meaning}</h2>
    <p className="pattern-label">{pattern.label.split(/\+|…/).map((part,i)=><span className={i?'variable':'fixed'} key={i}>{part||'새로운 말'}</span>)}</p>
    {patternPicture(current,'pattern-illustration')}
    <h2 className="english">{spoken(current.en)}</h2>
    <p>{sayText(current.ko)}</p>
    <div className="row center wrap pattern-pages">
     <button className="outline" disabled={index===0} onClick={()=>{setVariant(index-1);stop();}} aria-label="이전 표현"><ChevronLeft size={18}/></button>
     <span className="learning-card-counter" role="status">{index+1} / {apps.length}</span>
     <button className="outline" disabled={apps.length<2} onClick={()=>{setVariant(index+1);stop();}}>다른 표현 <ChevronRight size={18}/></button>
    </div>
    {!eligibleApplication(current,state)&&<p className="fine">응용 테스트를 열려면 암기 테스트에서 관련 단어와 표현 틀을 연습해 보세요.</p>}
   </div>:examples.length?<div className="expansion-list">
    {examples.map((example,i)=><div key={example.en}>
     <span className="num">{i+1}</span>
     {patternPicture(example,'expansion-illustration')}
     <div><strong>{spoken(example.en)}</strong><p>{sayText(example.ko)}</p></div>
    </div>)}
   </div>:<Empty title="이 패턴의 예문이 없어요" text="다른 패턴을 선택해 보세요."/>}
  </>;
 }
 function renderTest(){if(!test)return <div className="test-setup panel"><div className="round-icon"><Shapes size={30}/></div><h2>{step===7?'새로운 문장도 만들어 볼까요?':'얼마나 기억하는지 만나 볼까요?'}</h2><p>{step===7?'배운 표현을 조합해서 새 문장을 만들어요.':'단어 만나기에 나오는 단어와 문장이 출제 대상이에요. 한 번에 최대 10문제를 풀어요.'}</p><div className="form-grid"><label>문제 종류<select value={testType} onChange={e=>setTestType(e.target.value)}>{[['mixed','여러 가지 골고루'],['listen','영어 듣고 뜻 찾기'],['meaning','영어 뜻 찾기'],['word-meaning','단어 뜻 찾기'],['word-speak','단어 떠올리기'],['situation','상황에 맞는 문장'],['order','단어 순서 만들기'],['blank','빈칸 채우기'],['speak','스스로 말하기'],['application','새 문장 만들기'],['dialogue','대화에 대답하기'],['listen-picture','듣고 그림 선택'],['picture-word','그림 보고 단어']].map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label><label>출제 범위<select value={testScope} onChange={e=>setTestScope(e.target.value)}><option value="unit">이번 단원</option><option value="level">Level {unit.level}까지 누적</option></select></label></div><label className="check-label"><input type="checkbox" checked={wrongOnly} onChange={e=>setWrongOnly(e.target.checked)}/> 최근에 틀린 표현만 다시</label><button className="primary" onClick={()=>startTest(step===7?{type:'application'}:{})}>가볍게 시작하기 <ArrowRight size={18}/></button><p className="fine">말하기는 녹음해서 들어보고, 정답을 확인한 뒤 스스로 평가해요. 녹음은 임시로 보관해요.</p></div>;
 if(test.done){const percent=Math.round(test.correct/test.questions.length*100);return <div className="complete panel"><div className="scene-emoji">🌼</div><span className="eyebrow">오늘도 한 뼘 자랐어요</span><h2>{test.questions.length}개 중 {test.correct}개를 해냈어요!</h2><p>{percent>=80?'배운 표현을 잘 기억했어요. 시간이 지난 뒤 다시 만나 봐요.':percent>=60?'조금 헷갈린 표현만 한 번 더 만나 볼까요?':'괜찮아요. 문장을 듣고 천천히 다시 해 봐요.'}</p><div className="result-stats"><div><b>{test.questions.filter(q=>q.scoring==='automatic').length}</b><span>자동 채점 문항</span></div><div><b>{test.questions.filter(q=>q.scoring==='self').length}</b><span>자기평가 문항</span></div></div><div className="row center"><button className="primary" onClick={()=>changeStep(8)}>복습 약속하기 <ArrowRight size={18}/></button><button className="outline" onClick={()=>nav('records')}>성장 기록에서 오답 보기</button></div></div>;}
 const q=test.questions[test.index],item=q.item;const en=sayText(item.en),tokens=en.replace(/[.!?]$/,'').split(' ');const blankIndex=tokens.length-1;return <div className="quiz panel"><div className="row between"><span className="badge">{q.scoring==='self'?'내가 평가하는 말하기':'생각하고 골라 봐요'}</span><span>{test.index+1} / {test.questions.length}</span></div><div className="progress"><i style={{width:`${test.index/test.questions.length*100}%`}}/></div><h2>{({listen:'듣고 알맞은 뜻을 찾아요',meaning:'이 말은 무슨 뜻일까요?','word-meaning':'이 단어는 무슨 뜻일까요?','word-speak':'이 뜻을 영어 단어로 말해요',situation:'이럴 때 어떻게 말할까요?',order:'말 조각을 순서대로 놓아요',blank:'빠진 말을 찾아요',speak:'뜻을 보고 영어로 말해요',application:'배운 말로 새 문장을 만들어요',dialogue:'친구의 말에 대답해요','listen-picture':'듣고 알맞은 그림을 골라요','picture-word':'그림을 보고 영어 단어를 찾아요'})[q.type]}</h2>{['listen','listen-picture'].includes(q.type)?audioButton(item.en,true):['meaning','word-meaning'].includes(q.type)?<h2 className="english">{spoken(item.en)}</h2>:q.type==='picture-word'?<img className="quiz-image" src={assetUrl(item.imageUrl)} alt="문제 그림"/>:<p className="prompt">{sayText(item.ko)}</p>}
 {q.type==='dialogue'&&q.dialogue?.length>1&&<button className="audio large" onClick={()=>speak(q.dialogue[q.dialogue.length-2].en)}><Headphones size={22}/> 친구 질문 듣기</button>}
 {['meaning','word-meaning','listen','situation'].includes(q.type)&&<div className="quiz-options">{q.options.map(o=>q.type==='situation'?<div className="spoken-option" key={o.id}>{spoken(o.en)}<button className={feedback!==null&&o.id===item.id?'correct':''} disabled={feedback!==null} onClick={()=>answer(o.id===item.id)}>선택</button></div>:<button disabled={feedback!==null} key={o.id} onClick={()=>answer(o.id===item.id)} className={feedback!==null&&o.id===item.id?'correct':''}>{sayText(o.ko)}</button>)}</div>}
 {['listen-picture','picture-word'].includes(q.type)&&<div className="quiz-options picture-options">{q.options.map(o=>q.type==='listen-picture'?<button disabled={feedback!==null} key={o.id} onClick={()=>answer(o.id===item.id)}><img src={assetUrl(o.imageUrl)} alt="선택 그림"/></button>:<div className="spoken-option" key={o.id}>{spoken(o.en)}<button disabled={feedback!==null} onClick={()=>answer(o.id===item.id)}>선택</button></div>)}</div>}
 {q.type==='order'&&<><div className="word-tray">{selected.length?selected.map(k=><button key={k} disabled={feedback!==null} onClick={()=>{speak(q.tokens.find(t=>t.key===k).text);setSelected(selected.filter(x=>x!==k));}}>{sayText(q.tokens.find(t=>t.key===k).text)} <Volume2 size={14} aria-hidden="true"/></button>):<span>아래 조각을 눌러 문장을 만들어요</span>}</div><div className="word-bank">{q.tokens.filter(t=>!selected.includes(t.key)).map(t=><button key={t.key} disabled={feedback!==null} onClick={()=>{speak(t.text);setSelected([...selected,t.key]);}}>{sayText(t.text)} <Volume2 size={14} aria-hidden="true"/></button>)}</div><button className="primary" disabled={selected.length!==q.tokens.length||feedback!==null} onClick={()=>answer(selected.map(k=>sayText(q.tokens.find(t=>t.key===k).text)).join(' ')===tokens.join(' '))}>확인하기</button></>}
 {q.type==='blank'&&<><h3 className="english">{blankIndex>0?spoken(tokens.slice(0,blankIndex).join(' ')):null} ____</h3><div className="quiz-options">{[...new Set([tokens[blankIndex],...q.options.filter(x=>x.id!==item.id).map(x=>sayText(x.en).replace(/[.!?]$/,'').split(' ').at(-1))])].sort().map(t=><div className="spoken-option" key={t}>{spoken(t)}<button disabled={feedback!==null} onClick={()=>answer(t===tokens[blankIndex])}>선택</button></div>)}</div></>}
 {q.scoring==='self'&&<div className="quiz-speaking">
  {feedback===null&&<RecallRecorder key={test.id+':'+test.index} onStart={stop}/>}
  {!revealed&&<button className="outline" onClick={()=>setRevealed(true)}>정답 확인</button>}
  {revealed&&<div className="answer-example">
   <h3>{spoken(item.en)}</h3>
   <p>뜻이 통하는 다른 자연스러운 표현도 괜찮아요.</p>
   <div className="row center wrap">
    <button disabled={feedback!==null} className="primary" onClick={()=>answer(true)}>스스로 말했어요</button>
    <button disabled={feedback!==null} className="outline" onClick={()=>answer(false)}>다시 연습할래요</button>
   </div>
  </div>}
 </div>}
 {feedback!==null&&<>
  {resultDismissed&&<button className="outline" onClick={()=>setResultDismissed(false)}>채점 결과 다시 보기</button>}
  <Modal open={!resultDismissed} onDismiss={()=>setResultDismissed(true)} className="settings-dialog quiz-result-dialog" label="채점 결과">
   <div className="settings-dialog-header">
    <h2>채점 결과</h2>
    <button className="quiet" onClick={()=>setResultDismissed(true)} aria-label="채점 결과 닫기"><X size={22}/></button>
   </div>
   <div className="settings-dialog-body quiz-result-body">
    <h3>{feedback?'잘했어요! 정답이에요.':'괜찮아요. 이 표현을 다시 만나 봐요.'}</h3>
    <div className="english">{spoken(item.en)}</div>
    <p>{sayText(item.ko)}</p>
    <button className="primary" autoFocus onClick={nextQuestion}>
     {test.index+1===test.questions.length?'결과 보기':'다음 문제'} <ArrowRight size={17}/>
    </button>
   </div>
  </Modal>
 </>}</div>;
 }
 function renderLesson(){
  if(test?.kind==='mistakes'&&test.scope==='all')return <section className="lesson-view"><div className="page-heading"><h1>오답 다시 풀기</h1><button className="quiet" onClick={()=>nav('records')}>성장 기록 <X size={18}/></button></div>{renderTest()}</section>;
  const s=sentenceList[card%sentenceList.length],word=words[card%words.length];return <section className="lesson-view unit-lesson">{lessonHeader()}<div className="lesson-activity">{step===0?<div className="scene-card"><div className="scene-copy"><span className="badge">먼저 듣고 느껴요</span><h2>{unit.context}</h2><p>친구는 어떤 말을 할까요?<br/>글자를 몰라도 괜찮아요. 먼저 귀 기울여 봐요.</p><button className="primary" onClick={playDialogue}><Headphones size={20}/> 이야기 들어 보기</button><button className="quiet" onClick={()=>setRevealed(!revealed)}>{revealed?'표현 가리기':'무슨 말인지 볼까요?'} <ChevronRight size={16}/></button>{revealed&&<div className="answer-example"><b>{spoken(sentenceList[0].en)}</b><p>{sayText(sentenceList[0].ko)}</p></div>}</div><div className={unit.coverImageStatus==='ready'&&unit.coverImage?'scene-visual scene-visual-ready':'scene-visual'}><Illustration path={unit.coverImage} alt={unit.coverImageAlt} status={unit.coverImageStatus} fallback={unit.emoji}/><div className="scene-caption">오늘의 작은 이야기</div></div></div>:step===1?(word?<LearningCard index={card%words.length} count={words.length} label={word.baseId?'문장 속 단어':word.firstUnit===unit.id?'처음 만나는 말':'다시 만나는 말'} onChange={n=>{setCard(n);stop();}}><Illustration key={word.id} path={word.image} alt={word.imageAlt} status={word.imageStatus} fallback={unit.emoji} className="word-illustration"/><div className="learning-copy"><h2 className="word-en">{spoken(word.en)}</h2><p className="word-ko">{word.ko}</p><div className="word-context">{word.baseId?<><small>이 문장에서 이렇게 써요</small><p>{spoken(word.exampleEn)}</p><p>{word.exampleKo}</p></>:word.sentenceIds.length?<><small>문장 속에서 만나요</small><p>{spoken(data.sentences.find(s=>s.id===word.sentenceIds[0]).en)}</p></>:<><small>문장 속에서 먼저 들어요</small><p>{spoken(word.contextExamples?.[0]?.en||word.en)}</p><p>{word.contextExamples?.[0]?.ko||word.ko}</p></>}</div></div></LearningCard>:<Empty title="이 단원에서는 표현을 문장으로 만나요" text="다음 활동에서 문장을 들어 보세요."/>):step===2||step===3?<LearningCard index={card%sentenceList.length} count={sentenceList.length} label={unit.receptiveSentenceIds.includes(s.id)?'먼저 듣는 표현':'내가 말할 표현'} onChange={n=>{setCard(n);setRevealed(false);stop();}}><Illustration path={s.image} alt={s.imageAlt} status={s.imageStatus} fallback={unit.emoji} className="sentence-illustration"/><div className="learning-copy">{step===2||revealed?<><h2 className="english">{step===2?<span className="sentence-listening">
 <span className="spoken-chunks" lang="en">{s.chunks.map((chunk,index)=><button key={index} type="button" className={playing&&activeChunk===index?'is-playing':undefined} onClick={()=>{speak(chunk);setActiveChunk(index);}}>{sayText(chunk)}</button>)}</span>
 <button type="button" className="audio" aria-label="전체 문장 듣기" onClick={()=>speak(s.en)}><Volume2 size={20} aria-hidden="true"/></button>
 </span>:spoken(s.en,'A',<span className="spoken-chunks">{s.chunks.map((chunk,index)=><span key={index}>{sayText(chunk)}</span>)}</span>)}</h2><p className="word-ko">{sayText(s.ko)}</p>{step===2&&<p className="fine">말 덩어리를 눌러 따라 말해요. 오른쪽 스피커를 누르면 문장 전체를 들을 수 있어요.</p>}</>:<><h2>{sayText(s.ko)}</h2><p>영어로 어떻게 말할까요?</p></>}{step===3&&<RecallRecorder key={unit.id+':'+s.id} onStart={stop}/>}{step===3&&!revealed&&<button className="outline" onClick={()=>setRevealed(true)}>정답 보기</button>}</div></LearningCard>:step===4?renderPattern():step===5?renderDialogue():step===6||step===7?renderTest():<div className="complete panel"><div className="scene-emoji">🌱</div><h2>조금씩, 오래 기억해요</h2><p>배운 표현은 오늘부터 다시 만나요.<br/>잘 기억하면 다음 만남까지 조금 더 길게 쉬어요.</p><div className="review-days">{['오늘','1일','3일','7일','14일','30일'].map((d,i)=><div key={d}><span>{i+1}</span>{d}</div>)}</div><p>지금 복습할 표현 <b>{due.length}개</b></p><button className="primary" onClick={()=>{setStep(6);startTest({scope:'level',level:7,reviewOnly:true,type:'mixed'});}}>오늘의 복습 <RotateCcw size={18}/></button><button className="quiet" onClick={()=>openUnit(data.units[Math.min(unit.number,78)].id)}>다음 이야기 만나기 <ArrowRight size={16}/></button></div>}{step<8&&!test&&<div className="lesson-footer"><button className="quiet" disabled={step===0} onClick={()=>changeStep(step-1)}><ChevronLeft size={18}/> 이전 활동</button><span>짧게 배우고, 함께 이야기해요</span><button className="primary" onClick={()=>changeStep(step+1)}>다음 활동 <ArrowRight size={18}/></button></div>}</div></section>}
 function renderHome(){const today=new Date().toDateString();const dailyAttempts=state.attempts.filter(a=>new Date(a.at).toDateString()===today).length;return <><div className="home-intro"><div><span className="eyebrow"><Sun size={15}/> LITTLE STEPS, BIG WORLD</span><h1>{state.profile.nameKo}야, 오늘도 반가워 <span className="wave">☀</span></h1><p>작은 말 한마디가 자라는, 나만의 영어 정원</p></div><div className="date-pill"><CalendarDays size={16}/>{new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'long'}).format(new Date())}</div></div><section className="hero"><div className="hero-content"><span className="hero-kicker"><span/> 오늘의 작은 모험</span><h2>마음에서 시작하는<br/><em>첫 영어 한마디.</em></h2><p>배고플 때, 기쁠 때, 함께 놀고 싶을 때.<br/>설아의 하루가 영어가 되는 시간이에요.</p><button className="primary" onClick={()=>openUnit(state.lastUnit||'u01')}>오늘의 이야기 시작 <ArrowRight size={18}/></button><div className="hero-meta"><Headphones size={14}/> 듣고 <span>·</span> 말하고 <span>·</span> 조금씩 기억해요</div></div><GardenArt/><span className="hero-stamp">LITTLE<br/><b>by little</b><span>매일 한 뼘씩</span></span></section><section className="daily-grid"><button className="daily-card" onClick={()=>{setUnitId('u79');setPage('lesson');setStep(6);setTestScope('level');const qs=generateQuestions(data,state,{scope:'level',level:7,reviewOnly:true});if(qs.length)setTest({questions:qs,index:0,correct:0,done:false,kind:'memory',review:true,id:crypto.randomUUID()});else notify('아직 복습할 표현이 없어요. 오늘의 이야기부터 시작해요.');}}><span className="icon-tile peach"><RotateCcw size={24}/></span><div><span>다시 만나면 더 반가운</span><h3>오늘의 복습 <b>{due.length}</b></h3></div><ChevronRight size={18}/></button><div className="daily-card"><span className="icon-tile green"><Sprout size={25}/></span><div><span>차곡차곡 자라는 나의 말</span><h3>배운 문장 <b>{studiedSentences}<small> / 500</small></b></h3></div><div className="tiny-bars">{[20,30,23,39,49].map((h,i)=><i key={i} style={{height:h,opacity:studiedSentences?1:.3}}/>)}</div></div><div className="daily-card"><span className="icon-tile yellow"><Sun size={24}/></span><div><span>오늘도 부담 없이 조금씩</span><h3>하루 {state.settings.dailyMinutes}분의 약속</h3><small>{dailyAttempts?`오늘 ${dailyAttempts}번 생각해 봤어요`:'준비되면 시작해요'}</small></div></div></section><section className="journey"><div className="section-title"><div><span className="eyebrow">MY LEARNING JOURNEY</span><h2>나의 영어 성장길</h2><p>듣고 느끼는 작은 씨앗에서, 내 생각을 말하는 나무까지</p></div><button className="text-link" onClick={()=>nav('learn')}>전체 79개 이야기 <ArrowRight size={16}/></button></div><div className="level-tabs">{data.levels.map(l=><button className={level===l.id?'active':''} onClick={()=>setLevel(l.id)} key={l.id}><span>{l.emoji}</span><small>LEVEL {l.id}</small><strong>{l.title}</strong><span className="level-line"><i style={{width:`${l.unitIds.filter(id=>finishedUnits.has(id)).length/l.unitIds.length*100}%`}}/></span></button>)}</div><div className="unit-row">{data.units.filter(u=>u.level===level).slice(0,3).map((u,i)=><article className={`unit-card ${u.id===state.lastUnit?'current':''}`} key={u.id}><button className="unit-card-open" onClick={()=>openUnit(u.id)} aria-label={u.title}><div className={`unit-visual tint-${i}`}><span>{u.emoji}</span><small>{finishedUnits.has(u.id)?'학습 완료':u.id===state.lastUnit?'여기서 시작해요':'새로운 이야기'}</small><span className="visual-spark">✧</span></div><div className="unit-detail"><span className="eyebrow">STORY {String(u.number).padStart(2,'0')}</span><h3>{u.title} <span className="circle-arrow"><ArrowRight size={16}/></span></h3></div></button><div className="unit-preview"><p>{spoken(data.sentences.find(s=>s.id===u.sentenceIds[0]).en)}</p><div className="unit-count"><Headphones size={13}/> 문장 {u.sentenceIds.length}개 <span>·</span> 역할 대화</div></div></article>)}</div></section><section className="parent-note"><span className="note-flower">✿</span><div><h3>정답보다, 함께 나누는 한마디</h3><p>바로 말하지 않아도 괜찮아요. 충분히 듣고, 그림과 상황을 느끼며 아이의 속도로 자라요.</p></div><button className="text-link" onClick={()=>setModal('guide')}>부모님 가이드 <ArrowRight size={16}/></button></section></>}
 function renderLearn(){
  const visibleUnits=data.units.filter(u=>(search||u.level===level)&&u.title.includes(search));
  return <>
   <span className="eyebrow">ONE LITTLE STORY AT A TIME</span>
   <h1>말하기 정원</h1>
   <p className="subheading">설아의 하루를 닮은 79가지 이야기</p>
   <div className="filter-row">
    <select aria-label="학습 단계" value={level} onChange={e=>setLevel(Number(e.target.value))}>
     {data.levels.map(l=><option value={l.id} key={l.id}>Level {l.id} · {l.title}</option>)}
    </select>
    <div className="search"><Search size={18}/><input placeholder="이야기 찾기" aria-label="이야기 찾기" value={search} onChange={e=>setSearch(e.target.value)}/></div>
   </div>
   <div className="all-units">
    {visibleUnits.map(u=><article className="unit-list-card" key={u.id}>
     <button className="unit-list-open" onClick={()=>openUnit(u.id)}>
      <span className="unit-symbol">{u.emoji}</span>
      <span>
       <small>LEVEL {u.level} · STORY {String(u.number).padStart(2,'0')}</small>
       <h3>{u.title}</h3><p>{u.context}</p>
       <small>새 단어 {u.newVocabIds.filter(id=>standaloneById.has(id)).length} · 복습 단어 {u.reviewVocabIds.filter(id=>standaloneById.has(id)).length}{contextByUnit.has(u.id)&&<> · 문장 속 단어 {contextByUnit.get(u.id).length}</>} · 문장 {u.sentenceIds.length}</small>
      </span>
     </button>
     <div className="unit-list-actions">
      <label className="unit-completion">
       <input type="checkbox" checked={finishedUnits.has(u.id)} onChange={e=>setUnitCompletion(u.id,e.target.checked)} aria-label={`${u.title} 학습 완료`}/> 학습 완료
      </label>
      <button className="outline" disabled={!finishedUnits.has(u.id)} onClick={()=>reviewUnit(u)} aria-label={`${u.title} 복습`}><RotateCcw size={16}/> 복습</button>
     </div>
    </article>)}
   </div>
  </>;
 }
 function renderDictionary(){const entries=[...standaloneWords,...dictionaryContexts].filter(v=>v.en.toLowerCase().includes(search.trim().toLowerCase())||v.ko.includes(search.trim()));return <><span className="eyebrow">MY LITTLE WORD COLLECTION</span><h1>나의 영어 사전</h1><p className="subheading">단어는 문장 속에서 더 잘 기억해요. 기본형 {standaloneWords.length}개{dictionaryContexts.length>0&&<> · 문장 속 뜻 {dictionaryContexts.length}개</>} · 청크 {data.chunks.length}개</p><div className="search full"><Search size={20}/><input aria-label="단어 검색" placeholder="영어 또는 뜻으로 찾아보세요" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="dictionary-grid">{entries.map(v=><div className="word-card" key={v.id}><div className="dictionary-word-copy"><div className="row between"><small>LEVEL {v.level} · {v.baseId?'문장 속 단어':state.records[v.id]?.learnedAt?'배운 말':'새로운 말'}</small></div><h3>{spoken(v.en)}</h3><p>{v.ko}</p>{v.baseId&&<div className="fine">{spoken(v.exampleEn)}<p>{v.exampleKo}</p></div>}<div className="fine">{v.forms.length>0&&<>다른 모습: {v.forms.map(form=><React.Fragment key={form}>{spoken(form)} </React.Fragment>)}</>}</div><button className="text-link" onClick={()=>{
  const lesson=data.units.find(u=>u.id===v.firstUnit);
  openUnit(v.firstUnit,1,Math.max(0,lessonWords(lesson).findIndex(word=>word.id===v.id)));
 }}>{v.baseId?'이 단원에서 보기':'처음 만나는 이야기'} <ChevronRight size={14}/></button></div>{v.image&&v.imageStatus==='ready'&&<Illustration path={v.image} alt={v.imageAlt||v.ko} status={v.imageStatus} className="dictionary-thumbnail"/>}</div>)}</div>{!entries.length&&<Empty title="찾는 말이 없어요" text="다른 영어 단어나 한국어 뜻으로 찾아보세요."/>}</>}
 function renderMistakes(){
  const content=new Map([...data.vocabulary,...data.sentences].map(item=>[item.id,item]));
  const mistakes=latestMistakes(state).filter(attempt=>content.has(attempt.id));
  function practiceMistakes(){
   if(startTest({scope:'all',type:'mixed',wrongOnly:true})){setPage('lesson');setStep(6);}
  }
  return <section className="panel mistake-panel">
   <h2>오답 모아보기 <small>{mistakes.length}개</small></h2>
   {mistakes.length===0?<p>테스트에서 틀린 단어와 문장을 여기에서 다시 볼 수 있어요.</p>:<>
    <p>최근에 틀린 표현을 다시 듣고 연습해요. 다시 맞히면 목록에서 빠져요.</p>
    <button className="primary" onClick={practiceMistakes}>오답 다시 풀기 <ArrowRight size={16}/></button>
    <ul>{mistakes.map(attempt=>{
     const item=content.get(attempt.id);
     return <li key={item.id}>{spoken(item.en)} <span>{sayText(item.ko)}</span></li>;
    })}</ul>
   </>}
  </section>;
 }
 function renderRecords(){const counts=[1,2,3,4,5].map(n=>Object.values(state.records).filter(r=>r.stage===n).length);return <><span className="eyebrow">GROW AT YOUR OWN PACE</span><h1>조금씩 자라는 {state.profile.nameKo}</h1><p className="subheading">잘한 날도, 다시 해 본 날도 모두 소중해요.</p>{renderMistakes()}<div className="record-summary"><div><Sprout/><b>{learned}</b><span>만난 학습 항목</span></div><div><CheckCircle2/><b>{finishedUnits.size}</b><span>학습 완료 단원</span></div><div><RotateCcw/><b>{due.length}</b><span>지금 복습할 항목</span></div></div><div className="panel"><h2>내 표현은 어디까지 자랐을까요?</h2><div className="stage-grid">{stages.map((s,i)=><div key={s}><span>{['🌰','🌱','🌿','🌳','🌼'][i]}</span><strong>{s}</strong><b>{counts[i]}개</b></div>)}</div><p className="fine">미학습에는 배웠지만 아직 평가하지 않은 항목이 포함돼요. 숙달은 인출·응용과 7일 이상 지난 복습 기록이 있어야 올라가요.</p></div><div className="section-title"><h2>테스트 기록</h2></div>{!state.sessions.length?<Empty title="아직 테스트 기록이 없어요" text="이야기를 배우고 시험을 마치면 여기에 기록돼요."/>:<div className="history">{[...state.sessions].reverse().map((s,i)=><div key={i}><span className="icon-tile green"><Leaf size={20}/></span><div><strong>{data.units.find(u=>u.id===s.unitId)?.title||'누적 학습'}</strong><p>{new Date(s.at).toLocaleDateString('ko-KR')} · {s.kind==='review'?'단원 복습':s.kind==='mistakes'?'오답 복습':s.kind==='application'?'응용 시험':'암기 시험'}</p></div><b>{s.correct} / {s.total}</b><button type="button" className="outline" onClick={()=>setProgressAction({type:'delete',session:s})}><Trash2 size={16}/> 삭제</button></div>)}</div>}<div className="row between fine"><span>객관식 채점 {state.attempts.filter(a=>a.scoring==='automatic').length}회</span></div></>}
 function renderSettings(){const errors=validateContent(data);return <><div className="parent-grid"><div className="panel"><h2>우리 아이 설정</h2><div className="form-grid"><label>한국어 이름<input maxLength="20" value={state.profile.nameKo} onChange={e=>setState(s=>({...s,profile:{...s.profile,nameKo:e.target.value}}))}/></label><label>영어 이름<input maxLength="30" value={state.profile.name} onChange={e=>setState(s=>({...s,profile:{...s.profile,name:e.target.value}}))}/></label><label>나이<input type="number" min="3" max="18" value={state.profile.age} onChange={e=>setState(s=>({...s,profile:{...s.profile,age:Math.max(3,Math.min(18,Number(e.target.value)))}}))}/></label><label>하루 약속<select value={state.settings.dailyMinutes} onChange={e=>setState(s=>({...s,settings:{...s.settings,dailyMinutes:Number(e.target.value)}}))}><option value="5">5분</option><option value="10">10분</option><option value="15">15분</option></select></label></div><label>대화 속 부모님<select aria-label="대화 속 부모님" value={state.settings.parentRole||'mom'} onChange={e=>{stop();setState(s=>({...s,settings:{...s.settings,parentRole:e.target.value,voiceKey:''}}));}}><option value="mom">엄마와 아이</option><option value="dad">아빠와 아이</option></select></label><label>{parentLabel} 목소리<select aria-label="영어 목소리" value={state.settings.voiceKey&&voices.some(v=>voiceKey(v)===state.settings.voiceKey)?state.settings.voiceKey:''} onChange={e=>setState(s=>({...s,settings:{...s.settings,voiceKey:e.target.value}}))}><option value="">일반 영어 목소리 자동 선택</option>{voices.map(v=><option key={voiceKey(v)} value={voiceKey(v)}>{v.name} ({v.lang})</option>)}</select></label><p className="fine">현재 목소리: {selectedVoice?.name||'사용 가능한 음성 없음'} · 목소리를 선택한 뒤 아래 버튼으로 들어 보세요.</p><label>아이 목소리 (B)<select aria-label="아이 목소리" value={state.settings.voiceKeyB&&voices.some(v=>voiceKey(v)===state.settings.voiceKeyB)?state.settings.voiceKeyB:''} onChange={e=>setState(s=>({...s,settings:{...s.settings,voiceKeyB:e.target.value}}))}><option value="">아이 음성 우선 자동 선택</option>{voices.map(v=><option key={voiceKey(v)} value={voiceKey(v)}>{v.name} ({v.lang})</option>)}</select></label><p className="fine">{parentLabel}: {selectedVoice?.name||'사용 가능한 음성 없음'} · 아이: {secondVoice?.name||'사용 가능한 음성 없음'}</p>{!isChildVoice(secondVoice)&&<p className="fine">현재 아이 역할은 대체 목소리로 읽어요. 이 기기에 아이 영어 음성이 제공되면 목록에서 선택할 수 있어요. 음높이를 억지로 바꾸지는 않아요.</p>}<label>영어 읽기 속도 <b>{Number(state.settings.rate).toFixed(2)}×</b><input type="range" min="0.65" max="1.4" step="0.05" value={state.settings.rate} onChange={e=>setState(s=>({...s,settings:{...s.settings,rate:Number(e.target.value)}}))}/></label><div className="speed-presets">{[[0.7,'느리게'],[1,'보통'],[1.3,'빠르게']].map(([rate,label])=><button key={rate} className={Math.abs(state.settings.rate-rate)<.01?'active':''} onClick={()=>setState(s=>({...s,settings:{...s.settings,rate}}))}>{label}</button>)}</div><button className="outline" onClick={()=>speak('Hello! Let\'s learn together.')}><Volume2 size={18}/> {parentLabel} 목소리 들어 보기</button><button className="outline" onClick={()=>speak('Hello! Let\'s learn together.',undefined,'B')}><Volume2 size={18}/> 아이 목소리 들어 보기</button><p className="fine">미국식 영어 음성을 우선 사용합니다. 기기에 설치된 목소리에 따라 선택지와 소리가 달라집니다. 원하는 목소리가 목록에 없다면 기기의 영어 음성을 추가해 주세요. 목소리가 하나뿐이면 A와 B가 같게 들립니다. 일부 기기 음성 엔진은 속도 변경을 거의 반영하지 않을 수 있습니다. 녹음·음성 인식·유료 API는 사용하지 않습니다.</p></div><div className="panel"><h2>기록을 안전하게 보관해요</h2><p>듣기·말하기 기록은 이 브라우저에 저장돼요. 다른 기기로 옮길 때 백업 파일을 사용하세요. 읽기 기록은 읽기 정원의 부모님 화면에서 따로 백업할 수 있어요.</p><div className="stack"><button className="outline" onClick={()=>download(state,'seola-progress.json')}><Download size={18}/> 학습 기록 백업</button><button className="outline" onClick={()=>fileInput.current.click()}><Upload size={18}/> 학습 기록 가져오기</button></div><input hidden ref={fileInput} type="file" accept=".json" onChange={e=>importFile(e,'progress')}/><button className="outline progress-danger" onClick={()=>setProgressAction({type:'reset'})}><Trash2 size={16}/> 학습 기록 초기화</button><div className="hint"><Heart size={18}/><span>아이와 짧게, 자주 이야기해 주세요.<br/>‘따라 말하기’를 강요하지 않아도 괜찮아요.</span></div><button className="text-link" onClick={()=>setModal('guide')}>교육 방식과 성취도 정책 읽기 <ArrowRight size={16}/></button></div></div><div className="panel content-panel"><div className="section-title"><div><h2>교육과정 관리</h2><p>원본은 안정적인 ID로 연결되어 있습니다. 가져오기 전 구조와 참조를 검사합니다.</p></div><span className="badge">{errors.length?`오류 ${errors.length}개`:'구조 검사 통과'}</span></div><div className="content-stats">{[['단계',data.levels.length],['단원',data.units.length],['기본 어휘',data.vocabulary.length],['필수 문장',data.sentences.length],['문장 패턴',data.patterns.length],['응용 문장',data.applications.length],['대화',data.dialogues.length]].map(([t,n])=><div key={t}><b>{n}</b><span>{t}</span></div>)}</div><div className="table-wrap"><table><thead><tr><th>단계</th><th>단원</th><th>새 어휘</th><th>필수 문장</th><th>새 패턴</th></tr></thead><tbody>{data.levels.map(l=><tr key={l.id}><td>Level {l.id} · {l.title}</td><td>{l.unitIds.length}</td><td>{data.vocabulary.filter(v=>v.level===l.id).length}</td><td>{data.sentences.filter(s=>s.level===l.id).length}</td><td>{data.patterns.filter(p=>p.level===l.id).length}</td></tr>)}</tbody></table></div><div className="row wrap"><button className="outline" onClick={()=>download(data,'little-english-content.json')}><Download size={16}/> 전체 콘텐츠 JSON</button><button className="outline" onClick={()=>contentInput.current.click()}><Upload size={16}/> 수정한 콘텐츠 가져오기</button><button className="outline" onClick={()=>download(data.units.map(u=>({단원:u.title,새어휘:u.newVocabIds.map(id=>data.vocabulary.find(v=>v.id===id)?.en),복습어휘:u.reviewVocabIds.map(id=>data.vocabulary.find(v=>v.id===id)?.en),문장:u.sentenceIds.map(id=>data.sentences.find(s=>s.id===id))})),'curriculum-review.json')}>단원 검토 자료</button></div><input hidden ref={contentInput} type="file" accept=".json" onChange={e=>importFile(e,'content')}/><div className="row wrap deliverable-links"><a className="outline" href={assetUrl('/downloads/little-english-source.zip')} download>앱 소스 다운로드</a><a className="outline" href={assetUrl('/downloads/CURRICULUM_REVIEW.md')} download>전체 교육과정 검토 보고서</a><a className="outline" href={assetUrl('/downloads/READING_GARDEN_GUIDE.md')} download>읽기 정원 5단원 안내</a><a className="outline" href={assetUrl('/downloads/README.md')} download>실행 방법과 제한사항</a></div><div className="illustration-admin"><h3>삽화 현황</h3><div className="content-stats">{[['단어',data.vocabulary,'image'],['문장',data.sentences,'image'],['단원',data.units,'coverImage'],['대화',data.dialogues,'image']].map(([label,items,field])=><div key={label}><b>{items.filter(x=>x[field]).length}</b><span>{label} 삽화</span></div>)}<div><b>{[...data.vocabulary,...data.sentences,...data.units,...data.dialogues].filter(x=>!x.image&&!x.coverImage).length}</b><span>미등록</span></div></div><details><summary>미등록 삽화 목록과 파일 경로 보기</summary><div className="missing-media-list">{[['word',data.vocabulary,'image','words'],['sentence',data.sentences,'image','sentences'],['unit',data.units,'coverImage','units'],['dialogue',data.dialogues,'image','dialogues']].flatMap(([kind,items,field,folder])=>items.filter(x=>!x[field]).map(x=><div key={kind+x.id}><strong>{kind} · {x.id}</strong><span>{x.ko||x.title||x.en}</span><code>/illustrations/{folder}/{x.id}.webp</code></div>))}</div></details><button className="outline" onClick={()=>download([...data.vocabulary.map(x=>({type:'word',id:x.id,text:x.en,meaning:x.ko,path:`/illustrations/words/${x.id}.webp`,status:x.imageStatus})),...data.sentences.map(x=>({type:'sentence',id:x.id,text:x.en,meaning:x.ko,path:`/illustrations/sentences/${x.id}.webp`,status:x.imageStatus})),...data.units.map(x=>({type:'unit',id:x.id,text:x.title,meaning:x.context,path:`/illustrations/units/${x.id}.webp`,status:x.coverImageStatus})),...data.dialogues.map(x=>({type:'dialogue',id:x.id,text:x.title,path:`/illustrations/dialogues/${x.id}.webp`,status:x.imageStatus}))].filter(x=>x.status!=='ready'),'missing-illustrations.json')}>미등록 목록 JSON 다운로드</button></div><div className="editorial-note"><Info size={20}/><div><b>사람의 교육 콘텐츠 검토가 필요합니다</b><p>자동 검사는 문법과 교육 적합성을 보증하지 않습니다. 원어민 자연스러움, 번역, 선행 학습 범위와 대화 연결을 검토해 주세요. 기본 어휘는 상황별 표현을 빠뜨리지 않도록 목표 500개보다 확장한 606개입니다.</p><p>삽화는 Level 1부터 순차적으로 제작하고 있습니다. 이모지는 탐색 보조이며, 그림 기반 시험은 준비된 삽화가 있는 항목에만 출제됩니다.</p><a href={assetUrl('/media-manifest.json')} download>미제작 삽화 목록과 제작 프롬프트 내려받기</a></div></div></div></>}
 return <div className={sidebarExpanded?'app':'app sidebar-compact'}>
  <aside id="app-sidebar" className={menu?'sidebar open':'sidebar'}>
   <button type="button" className="sidebar-toggle desktop-sidebar-toggle"
    aria-controls="app-sidebar" aria-expanded={sidebarExpanded}
    aria-label={sidebarExpanded?'사이드바 접기':'사이드바 펼치기'}
    onClick={()=>setSidebarExpanded(value=>!value)}>
    <Menu size={22} aria-hidden="true"/>
   </button>
   <button type="button" className="sidebar-toggle mobile-sidebar-close"
    aria-controls="app-sidebar" aria-expanded={menu}
    aria-label="사이드바 접기" onClick={closeMobileMenu}>
    <Menu size={22} aria-hidden="true"/>
   </button>
   <nav aria-label="주 메뉴">
    {Object.entries(labels).map(([id,label])=>{
     const Icon=icons[id];
     const active=page===id||id==='learn'&&page==='lesson';
     return <React.Fragment key={id}>
      {(id==='learn'||id==='patterns'||id==='records')&&<hr className="sidebar-divider"/>}
      <button title={label} className={active?'active':''} aria-current={active?'page':undefined} onClick={()=>nav(id)}>
       <Icon size={20} aria-hidden="true"/><span className="sidebar-label">{label}</span>
      </button>
     </React.Fragment>;
    })}
   </nav>
   <div className="sidebar-bottom">
    <div className="tiny-note"><span>🌱</span><p>서두르지 않아도 괜찮아.<br/><strong>우리는 매일 자라고 있어!</strong></p></div>
    <div className="sidebar-actions">
     <button className="parent-button" title="학습방법" aria-haspopup="dialog" onClick={()=>{stop();setModal('study-guide');}}><BookOpen size={18}/> <span className="sidebar-label">학습방법</span> <ChevronRight size={16}/></button>
     <button className="parent-button" title="설정" onClick={openSettings}><Settings size={18}/> <span className="sidebar-label">설정</span> <ChevronRight size={16}/></button>
    </div>
   </div>
  </aside>
  {menu&&<button className="scrim" aria-label="메뉴 닫기" onClick={closeMobileMenu}/>}
  <div className="main-shell">
   <header className="topbar">
    <div className="topbar-leading">
     <button ref={mobileMenuButton} type="button" className="mobile-menu sidebar-toggle"
      aria-label="메뉴 열기" aria-controls="app-sidebar" aria-expanded={menu}
      onClick={()=>setMenu(true)}><Menu size={22} aria-hidden="true"/></button>
     <button className="brand" aria-label="little by little, 나의 정원으로" onClick={()=>nav('home')}>
      <span className="brand-mark"><Sprout size={24} aria-hidden="true"/></span>
      <span>little by little<small>설아의 영어 정원</small></span>
     </button>
     {page!=='home'&&<div className="breadcrumb"><ChevronRight size={13} aria-hidden="true"/><span>{labels[page==='lesson'?'learn':page]}</span></div>}
    </div>
    <div className="top-actions"><span className="soft-pill"><Leaf size={16}/> 나만의 속도로</span><button className="profile-dot" aria-label="설정 열기" onClick={openSettings}>S</button></div>
   </header>
   <main>{page==='home'?renderHome():page==='learn'?renderLearn():page==='lesson'?renderLesson():page==='writing'?<WritingGarden speak={speak}/>:page==='patterns'?<><span className="eyebrow">PLAY WITH YOUR WORDS</span><h1>문장 놀이터</h1><p className="subheading">알고 있는 말을 바꾸고, 덧붙이고, 이어 봐요.</p>{renderPattern()}</>:page==='dialogue'?<><span className="eyebrow">LET'S TALK TOGETHER</span><h1>이야기 친구</h1><p className="subheading">대화를 듣고 함께 말해요.</p><select className="dialogue-select" value={unitId} onChange={e=>{setUnitId(e.target.value);setTurn(0);setRevealed(false);stop();}}>{data.units.map(u=><option key={u.id} value={u.id}>{u.number}. {u.title}</option>)}</select>{renderDialogue()}<div className="row between"><button className="quiet" disabled={unit.number===1} onClick={()=>{setUnitId(data.units[unit.number-2].id);setTurn(0);stop();}}><ChevronLeft size={18}/> 이전 이야기</button><button className="quiet" disabled={unit.number===79} onClick={()=>{setUnitId(data.units[unit.number].id);setTurn(0);stop();}}>다음 이야기 <ChevronRight size={18}/></button></div></>:page==='dictionary'?renderDictionary():page==='reading'?<ReadingGarden data={data} speak={speak} stop={stop}/>:renderRecords()}<footer><Sprout size={14}/><span>little by little</span><span>작은 시작, 커다란 세상.</span></footer></main></div><StudyGuide open={modal==='study-guide'} onDismiss={()=>setModal(null)}/><Modal open={settingsOpen} onDismiss={closeSettings} label="설정" className="settings-dialog">
 <div className="settings-dialog-header">
  <h2>설정</h2>
  <button className="quiet" onClick={closeSettings} aria-label="설정 닫기" autoFocus><X size={22}/></button>
 </div>
 <div className="settings-dialog-body">
  <InstallApp active={settingsOpen}/>
  {settingsOpen&&renderSettings()}
  {toast&&<div className="toast" role="status"><Leaf size={18}/>{toast}<button onClick={()=>setToast('')} aria-label="알림 닫기"><X size={16}/></button></div>}
 </div>
</Modal>{!settingsOpen&&toast&&<div className="toast" role="status"><Leaf size={18}/>{toast}<button onClick={()=>setToast('')} aria-label="알림 닫기"><X size={16}/></button></div>}<Modal open={modal==='guide'} onDismiss={()=>setModal(null)} className="modal" label="부모님 가이드"><button className="modal-close" onClick={()=>setModal(null)} aria-label="닫기"><X/></button><span className="eyebrow">함께 자라는 영어</span><h2>먼저 듣고, 마음이 준비되면 말해요.</h2><p>모국어 습득에서 힌트를 얻은 상황·반복 중심 학습입니다. 앱이 실제 사람과의 상호작용을 대신하거나 모국어와 동일한 습득을 보장하지는 않습니다.</p><ol><li><b>상황 속에서 들어요.</b> 배고프거나 목마를 때 배운 말을 함께 써 보세요.</li><li><b>말 덩어리로 익혀요.</b> 문법 용어보다 “I want”처럼 쓸 수 있는 표현을 만나요.</li><li><b>정답 없이 떠올려요.</b> 대답할 시간을 주고, 답을 본 뒤 스스로 평가해요.</li><li><b>간격을 두고 다시 만나요.</b> 당일·1·3·7·14·30일 간격으로 복습합니다. 틀리면 10분 뒤 다시 나옵니다.</li></ol><p>기본 시험 60% 미만은 재학습, 60~79%는 오답 연습, 80% 이상은 기본 학습 완료입니다. 인출 2회와 응용 2회, 학습 7일 이후를 포함한 지연 복습 2회가 있어야 숙달로 평가합니다.</p><p className="fine">시간 목표는 부모와 아이의 약속이며 화면 사용을 자동 제한하지 않습니다. 저장은 현재 브라우저에만 이루어집니다.</p><button className="primary" onClick={()=>setModal(null)}>함께 시작해요 <Heart size={18}/></button></Modal><Modal open={!!progressAction} onDismiss={()=>setProgressAction(null)} className="modal" label="학습 기록 삭제 확인">
 <h2>{progressAction?.type==='reset'?'학습 기록을 초기화할까요?':'이 테스트 기록을 삭제할까요?'}</h2>
 <p>{progressAction?.type==='reset'?'단원 완료 표시, 테스트와 오답, 복습 기록을 모두 지워요. 이름과 음성 등 설정은 유지돼요.':'선택한 결과가 테스트 기록에서 삭제돼요. 단어와 문장의 오답·복습 기록은 남아요.'}</p>
 <div className="row wrap">
  <button className="outline" onClick={()=>setProgressAction(null)} autoFocus>취소</button>
  <button className="outline progress-danger" onClick={applyProgressAction}>{progressAction?.type==='reset'?'초기화':'삭제'}</button>
 </div>
 </Modal><Modal open={!!pending} onDismiss={()=>setPending(null)} className="modal" label="가져오기 확인">{pending&&<><h2>검증한 파일을 적용할까요?</h2><p>{pending.kind==='content'?`${pending.data.units.length}개 단원과 ${pending.data.sentences.length}개 문장의 콘텐츠로 바뀝니다. 기존 학습 기록은 유지됩니다.`:'현재 학습 기록이 가져온 기록으로 바뀝니다. 먼저 현재 기록을 백업할 수 있어요.'}</p><div className="row wrap"><button className="outline" onClick={()=>download(state,'before-import-progress.json')}>현재 기록 백업</button><button className="primary" onClick={applyImport}>적용하기</button><button className="quiet" onClick={()=>setPending(null)}>취소</button></div></>}</Modal></div>
}
function LearningCard({index,count,label,onChange,children}){
 const start=useRef(null);
 const swiped=useRef(false);
 const move=direction=>{
  const next=index+direction;
  if(next>=0&&next<count)onChange(next);
 };
 return <div className="flashcard panel learning-card"
  onPointerDown={()=>{swiped.current=false;}}
  onTouchStart={event=>{
   swiped.current=false;
   start.current=event.touches.length===1?[event.touches[0].clientX,event.touches[0].clientY]:null;
  }}
  onTouchCancel={()=>{start.current=null;}}
  onTouchEnd={event=>{
   const origin=start.current;
   start.current=null;
   if(!origin||event.touches.length)return;
   const {clientX,clientY}=event.changedTouches[0];
   const dx=clientX-origin[0],dy=clientY-origin[1];
   if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.4)return;
   swiped.current=true;
   move(dx<0?1:-1);
  }}
  onClickCapture={event=>{
   if(swiped.current&&event.detail>0){swiped.current=false;event.preventDefault();event.stopPropagation();}
  }}>
  <button className="outline card-arrow card-arrow-prev" disabled={index===0} onClick={()=>move(-1)} aria-label="이전 카드"><ChevronLeft size={22}/></button>
  <div className="learning-card-heading">
   <span className="badge">{label}</span>
   <span className="learning-card-counter" role="status" aria-label={`${count}페이지 중 ${index+1}페이지`}>{index+1} / {count}</span>
  </div>
  {children}
  <button className="outline card-arrow card-arrow-next" disabled={index>=count-1} onClick={()=>move(1)} aria-label="다음 카드"><ChevronRight size={22}/></button>
 </div>;
}
function Empty({title,text}){return <div className="empty"><Sprout size={38}/><h3>{title}</h3><p>{text}</p></div>}
createRoot(document.getElementById('root')).render(<App/>);
registerServiceWorker();
