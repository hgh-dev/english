import React,{useEffect,useRef,useState} from 'react';
import {Volume2,ChevronLeft,ArrowRight,Leaf} from 'lucide-react';
import catalog from './reading-content.json';
import Illustration from './Illustration';
import RecallRecorder from './RecallRecorder';
import {READING_KEY,loadReading,validReading,saveAttempt,reviewItems,skillSummary,ruleEvidence,audioReady} from './reading-engine';
import './reading.css';
const asset=p=>import.meta.env.BASE_URL+p.replace(/^\//,'');
const skillNames={sound:'글자 소리',blend:'소리 연결',segment:'나누기·조합',familiar:'익숙한 단어',transfer:'새 단어 적용',sentence:'문장 읽기',meaning:'뜻 이해'};
function SoundButton({id, play, label, ariaLabel, compact=false}){
 const entry=catalog.audio[id];
 const context=catalog.audio[entry?.contextAudioId];
 const selected=audioReady(entry)?entry:context;
 const ready=audioReady(selected);
 const text=selected?.kind==='context-example'?'단어 속 소리 듣기':entry?.paced?'소리 차례로 듣기':ready?label:`${label} · 준비 중`;
 const accessibleName=ready&&ariaLabel?(text===label?ariaLabel:`${ariaLabel} (${text})`):text;
 return <button className={compact?undefined:'outline'} aria-label={accessibleName}
   disabled={!ready} onClick={()=>play(selected.id)}>
  <Volume2 size={16}/>{compact?<small>{text}</small>:text}
 </button>;
}
function download(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export default function ReadingGarden({data,speak,stop}){
 const [progress,setProgress]=useState(()=>loadReading(localStorage,catalog));
 const [level,setLevel]=useState(()=>catalog.units.find(u=>u.id===progress.lastUnit)?.level||1);
 const [unitId,setUnitId]=useState(null),[activity,setActivity]=useState('review'),[index,setIndex]=useState(0),[message,setMessage]=useState(''),[parent,setParent]=useState(false);
 const audio=useRef(null),generation=useRef(0),file=useRef(null);
 const stopAudio=()=>{generation.current++;audio.current?.pause();audio.current=null;stop();};
 useEffect(()=>()=>{generation.current++;audio.current?.pause();stop();},[]);
 useEffect(()=>{try{localStorage.setItem(READING_KEY,JSON.stringify(progress));}catch{setMessage('읽기 기록을 저장하지 못했어요. 백업을 내려받아 주세요.');}},[progress]);
 const unit=catalog.units.find(u=>u.id===unitId);
 const markSeen=w=>setProgress(p=>p.seen[w]?p:{...p,seen:{...p.seen,[w]:Date.now()}});
 const record=a=>setProgress(p=>saveAttempt(p,{...a,unitId:unit.id}));
 async function play(id,{onTime,onEnded,from=0}={}){
  stopAudio();
  const entry=catalog.audio[id];
  if(!audioReady(entry)){
   setMessage('검수된 소리 음원을 준비하고 있어요.');
   return false;
  }
  setMessage('');
  const token=generation.current;
  const clip=new Audio(asset(entry.path));
  audio.current=clip;
  if(from>0)clip.currentTime=from;
  const isCurrent=()=>token===generation.current;
  if(onTime)clip.ontimeupdate=()=>{if(isCurrent())onTime(clip.currentTime);};
  if(onEnded)clip.onended=()=>{if(isCurrent())onEnded();};
  try{
   await clip.play();
   return isCurrent();
  }catch{
   if(isCurrent())setMessage('음원을 재생하지 못했어요.');
   return false;
  }
 }
 function open(id){stopAudio();const u=catalog.units.find(x=>x.id===id);setLevel(u.level);setUnitId(id);setActivity(u.kind==='oral'?'oral':u.reviewRules.length||u.reviewWords.length?'review':'introduce');setIndex(0);setMessage('');setProgress(p=>({...p,lastUnit:id}));}
 function switchActivity(id){stopAudio();setActivity(id);setIndex(0);setMessage('');}
 function visibleActivities(u){if(u.kind==='oral')return [{id:'oral',title:'귀로 소리 놀이',prompt:'귀를 기울여 봐요.'},u.activities.at(-1)];return u.activities.filter(a=>({review:u.reviewRules.length+u.reviewWords.length,introduce:u.newRules.length,listen:u.newRules.some(r=>hasQuizSound(r)),blend:u.practice.length,segment:u.practice.length,change:u.change.length,read:u.practice.length,sentence:u.sentences.length,challenge:u.challenge.length,finish:1})[a.id]);}
 async function importProgress(e){try{const f=e.target.files[0];if(!f)return;if(f.size>4*1024*1024)throw Error('읽기 기록 파일이 너무 커요.');const s=JSON.parse(await f.text());if(!validReading(s,catalog))throw Error('올바른 읽기 기록 파일이 아니에요.');setProgress(s);setMessage('읽기 기록을 가져왔어요.');}catch(err){setMessage(err.message);}e.target.value='';}
 const dynamicWord=id=>{const w=catalog.words[id];const linked=data.vocabulary.find(v=>v.id===w.vocabularyId&&v.en.toLowerCase()===id);return linked?{...w,image:linked.image,imageStatus:linked.imageStatus}:w;};
 function parentPanel(){const due=reviewItems(progress);return <section className="panel reading-parent"><h2>부모님과 함께 살펴봐요</h2><p>화면 완료와 읽기 능력은 달라요. 자동 발음 판정은 하지 않아요. 기기 내 녹음을 함께 듣고 관찰해 주세요. 읽기 기록은 듣기·말하기 기록과 별도로 저장돼요.</p><div className="table-wrap"><table><thead><tr><th>관찰 항목</th><th>혼자</th><th>함께</th><th>다시</th></tr></thead><tbody>{Object.entries(skillNames).map(([k,n])=>{const s=skillSummary(progress,k);return <tr key={k}><td>{n}</td><td>{s.independent}</td><td>{s.assisted}</td><td>{s.retry}</td></tr>;})}</tbody></table></div><h3>다시 만날 친구</h3>{due.length?<div className="row wrap">{due.slice(0,12).map(a=><button className="outline" key={`${a.unitId}:${a.skill}:${a.itemId}`} onClick={()=>open(a.unitId)}>{a.itemId} · {skillNames[a.skill]}</button>)}</div>:<p>아직 다시 연습할 항목이 없어요.</p>}<details><summary>규칙별 관찰 기록</summary>{[...new Set(progress.attempts.flatMap(a=>catalog.words[a.itemId]?.requires||[]))].map(r=><p key={r}>{catalog.rules[r]?.label||r}: {ruleEvidence(progress,catalog,r)}</p>)}</details><div className="row wrap"><button className="outline" onClick={()=>download(progress,'seola-reading-progress.json')}>읽기 기록 백업</button><button className="outline" onClick={()=>file.current.click()}>읽기 기록 가져오기</button><input type="file" accept=".json" hidden ref={file} onChange={importProgress}/><a className="outline" href={asset('/downloads/READING_CURRICULUM_REVIEW.md')} download>단원별 상세 보고서</a><a className="outline" href={asset('/reading-audio-manifest.json')} download>음원 목록</a><a className="outline" href="https://github.com/purplecomputerorg/openlettersounds">기본 글자 소리 출처</a><a className="outline" href={asset('/audio/reading/SOURCES.md')} download>추가 음원 출처</a></div><p className="fine">가져오기는 읽기 기록만 대체합니다. 기존 듣기·말하기 백업에는 읽기 기록이 포함되지 않으므로 두 파일을 따로 보관해 주세요.</p><details><summary>최근 관찰 내역</summary>{progress.attempts.slice(-12).reverse().map((a,i)=><p key={i}>{a.itemId} · {skillNames[a.skill]} · {a.result==='independent'?'혼자':a.result==='assisted'?'함께':'다시'} · {a.observer==='parent'?'부모 관찰':a.observer==='automatic'?'글자·뜻 선택 확인':'자기 관찰'}</p>)}</details></section>;}
 const activities=unit?visibleActivities(unit):[];
 let body=null;
 if(unit){
 const words=activity==='review'?unit.reviewWords:activity==='challenge'?unit.challenge:unit.practice;
 const current=words[index];
 if(activity==='oral')body=<ListeningGame activities={unit.oralActivities} play={play} stop={stopAudio} record={record}/>;
 else if(activity==='introduce'||activity==='review'&&!words.length){const rs=activity==='review'?unit.reviewRules:unit.newRules;body=<RuleCard key={`${unit.id}:${activity}:${index}`} rule={catalog.rules[rs[index]]} speak={speak} play={play} word={catalog.rules[rs[index]]?.kind==='heart'?catalog.words[catalog.rules[rs[index]].label.toLowerCase()]:Object.values(catalog.words).find(w=>w.requires.includes(rs[index]))} record={record}/>;}
 else if(activity==='listen')body=<SoundChoice key={unit.id} unit={unit} play={play} record={record}/>;
 else if(activity==='change')body=<ChangeCard key={unit.id} ids={unit.change} word={dynamicWord} speak={speak} seen={markSeen}/>;
 else if(activity==='sentence')body=<ReadCard key={`${unit.id}:sentence:${index}`} text={unit.sentences[index]} words={unit.sentences[index].match(/[A-Za-z]+/g).map(w=>w.toLowerCase())} speak={speak} stop={stopAudio} markSeen={markSeen} record={record} skill="sentence" question={index===unit.sentences.length-1?unit.question:null} note={index===unit.sentences.length-1?unit.note:''}/>;
 else if(activity==='finish')body=<div className="panel reading-card"><Leaf size={40}/><h2>오늘도 한 뼘 자랐어요</h2><p>{unit.practice.length?`오늘 만난 단어: ${unit.practice.join(', ')}`:'새 글자 친구를 만났어요.'}</p><p>조금 쉬어도 괜찮아. 다음에도 함께 읽자!</p><button className="primary" onClick={()=>{setProgress(p=>({...p,completed:[...new Set([...p.completed,unit.id])]}));setMessage('둘러본 단원으로 기록했어요. 읽기 능력은 관찰 기록으로 따로 살펴봐요.');}}>오늘 활동 마치기</button><button className="outline" onClick={()=>switchActivity(activities[0].id)}>다시 만나기</button></div>;
 else if(current){const w=dynamicWord(current);body=['blend','segment'].includes(activity)?<BuildCard stop={stopAudio} key={`${unit.id}:${activity}:${current}`} word={w} activity={activity} play={play} speak={speak} markSeen={markSeen} record={record}/>:<ReadCard key={`${unit.id}:${activity}:${current}`} word={w} text={w.en} words={[w.id]} speak={speak} stop={stopAudio} markSeen={markSeen} record={record} skill={activity==='challenge'?'transfer':'familiar'} novel={!progress.seen[current]}/>;}
 }
 let count=0;
 if(unit)count=activity==='introduce'?unit.newRules.length:activity==='review'?(unit.reviewWords.length||unit.reviewRules.length):activity==='sentence'?unit.sentences.length:activity==='challenge'?unit.challenge.length:['blend','segment','read'].includes(activity)?unit.practice.length:0;
 return <div className="reading-garden"><div className="page-heading"><div><span className="eyebrow">LITTLE READING GARDEN</span><h1>읽기 정원</h1><p>소리를 만나고, 모으고, 스스로 읽어요. 하루 5~10분부터.</p></div><button className="outline" aria-expanded={parent} onClick={()=>setParent(!parent)}>읽기 기록 · 부모님</button></div><div className="reading-notice"><Volume2 size={22}/><div><b>듣고, 소리를 모아 봐요</b><p>Level 1의 첫 단원에서는 귀로만 듣는 놀이를 할 수 있어요. 단어 카드에서는 소리가 나는 글자를 따라 읽어 봐요.</p></div></div>{message&&<p role="status" className="reading-feedback">{message}</p>}{parent&&parentPanel()}{!unit?<><div className="reading-levels" aria-label="읽기 단계">{catalog.levels.map(l=><button key={l.id} className={level===l.id?'active':''} aria-pressed={level===l.id} onClick={()=>setLevel(l.id)}><span>Level {l.id}</span>{l.title}</button>)}</div><div className="section-title"><div><h2>{catalog.levels[level-1].title}</h2><p>앞의 글자부터 차근차근. 익숙해질 때까지 다시 만나도 좋아요.</p></div><button className="outline" onClick={()=>open(progress.lastUnit)}>이어서 살펴보기</button></div><div className="reading-units">{catalog.units.filter(u=>u.level===level).map(u=><button className="panel reading-unit" key={u.id} onClick={()=>open(u.id)}><span className="badge">{u.id.slice(1)} · {progress.completed.includes(u.id)?'둘러봤어요':'만나 볼까요'}</span><h3>{u.title}</h3><p>{u.goal}</p><span className="reading-link">친구 만나기 <ArrowRight size={16}/></span></button>)}</div></>:<><button className="quiet" onClick={()=>{stopAudio();setUnitId(null);}}><ChevronLeft size={18}/> 단원 목록</button><h2>{unit.title}</h2>{unit.prerequisites.length>0&&!progress.completed.includes(unit.prerequisites[0])&&<p className="fine">먼저 만나면 좋아요: <button className="text-link" onClick={()=>open(unit.prerequisites[0])}>{catalog.units.find(u=>u.id===unit.prerequisites[0]).title}</button></p>}<div className="reading-steps" aria-label="읽기 활동">{activities.map(a=><button key={a.id} aria-current={a.id===activity?'step':undefined} className={a.id===activity?'active':''} onClick={()=>switchActivity(a.id)}>{a.title}</button>)}</div><p className="reading-prompt">{activities.find(a=>a.id===activity)?.prompt}</p>{body}{count>1&&<div className="row between reading-pagination"><button className="outline" disabled={!index} onClick={()=>{stopAudio();setIndex(index-1);}}>이전 카드</button><span aria-live="polite">{index+1} / {count}</span><button className="outline" disabled={index>=count-1} onClick={()=>{stopAudio();setIndex(index+1);}}>다음 카드</button></div>}<div className="reading-next"><button className="quiet" onClick={()=>{stopAudio();setUnitId(null);}}>여기서 쉬어 가기</button>{activity!=='finish'&&<button className="primary" onClick={()=>switchActivity(activities[activities.findIndex(a=>a.id===activity)+1]?.id||'finish')}>다음 활동 <ArrowRight size={16}/></button>}</div></>}</div>;
}
function Observation({record,itemId,skill,helped=false,novel=false}){
 const [observer,setObserver]=useState('parent'),[done,setDone]=useState(false);
 return <div className="reading-observation">{done?<p role="status">기록했어요. 조금씩 다시 만나도 좋아요.</p>:<><label>누가 살펴봤나요? <select value={observer} onChange={e=>setObserver(e.target.value)}><option value="parent">부모님이 확인했어요</option><option value="self">내가 돌아봤어요</option></select></label><div className="row wrap">{[['independent','혼자 읽었어요'],['assisted','함께 읽었어요'],['retry','다시 연습해요']].map(([result,label])=><button key={result} className="outline" disabled={helped&&result==='independent'} onClick={()=>{record({itemId,skill,result,observer,helped,novel});setDone(true);}}>{label}</button>)}</div><p className="fine">발음을 자동으로 채점하지 않아요.{helped?' 도움을 받았으므로 함께 읽기로 기록해요.':''}</p></>}</div>;
}
function ReadCard({word,text,words,speak,stop,markSeen,record,skill,novel=false,question,note}){
 const [attempt,setAttempt]=useState(null),[reveal,setReveal]=useState(false),[answer,setAnswer]=useState(null);
 const [firstSeen]=useState(novel);
 useEffect(()=>{words.forEach(markSeen);},[]);
 return <section className="panel reading-card" aria-label="혼자 읽기 카드"><span className="badge">{skill==='transfer'?(firstSeen?'처음 만난 읽기 단어':'다시 만난 읽기 단어'):skill==='sentence'?'문장 읽기':'나 혼자 읽기'}</span><p className="reading-text" lang="en">{text}</p>{!attempt?<><p>먼저 소리 내어 읽어 볼래?</p><RecallRecorder onStart={stop}/><div className="row wrap reading-center"><button className="primary" onClick={()=>setAttempt('independent')}>혼자 읽어 봤어요</button><button className="outline" onClick={()=>{setAttempt('assisted');setReveal(true);}}>도움이 필요해요</button></div></>:!reveal?<button className="primary" onClick={()=>setReveal(true)}>읽었으니 소리와 뜻 확인하기</button>:<><button className="outline" onClick={()=>speak(text)}><Volume2 size={20}/> {word?'단어':'문장'} 듣기</button>{word&&<><Segments word={word}/><Illustration key={word.id} path={word.image} status={word.imageStatus} alt={word.ko} className="reading-illustration"/><p className="reading-meaning">{word.ko}</p><p className="fine">{word.vocabularyId?'상황별 학습에서 만난 단어예요.':'읽기 정원에서 새로 만난 단어예요.'}</p></>}<Observation record={record} itemId={word?.id||text} skill={skill} helped={attempt==='assisted'} novel={firstSeen}/>{word&&<MeaningCheck key={word.id} word={word} record={record}/>}</>}{attempt&&question&&<div className="reading-comprehension"><h3>{question.text}</h3><div className="row wrap reading-center">{question.options.map((o,i)=><button key={o} disabled={answer!==null} className="outline" onClick={()=>{setAnswer(i);record({itemId:text,skill:'meaning',result:i===question.answer?'independent':'retry',observer:'automatic',helped:attempt==='assisted'});}}>{o}</button>)}</div>{answer!==null&&<p role="status">{answer===question.answer?'이야기를 잘 살펴봤구나!':'괜찮아. 이야기를 다시 살펴보자.'}</p>}</div>}{attempt&&note&&<p>{note}</p>}</section>;
}
function MeaningCheck({word,record}){const [done,setDone]=useState(false);return <div className="reading-comprehension"><p>이 말의 뜻도 알고 있나요?</p>{done?<p>뜻 이해 관찰도 따로 남겼어요.</p>:<div className="row wrap reading-center">{[['independent','뜻을 알고 있었어요'],['assisted','뜻을 함께 배웠어요']].map(([result,label])=><button className="outline" key={result} onClick={()=>{record({itemId:word.id,skill:'meaning',result,observer:'parent',helped:result==='assisted'});setDone(true);}}>{label}</button>)}</div>}</div>;}
function Segments({word,play,active=-1}){return <div className="reading-segments" aria-label="글자와 소리 단위">{word.segments.map((p,i)=><div key={i} className={`reading-segment ${p.rule==='silent'?'silent':''} ${p.rule.includes('_e')?'long-vowel':''} ${active===i?'active':''}`}><span lang="en">{p.text}</span>{p.rule==='silent'?<small>쉬는 e</small>:play?<SoundButton id={p.soundId} play={play} label="소리 듣기" ariaLabel={`${p.text} 소리 듣기`} compact/>:null}{p.phonemes.length>1&&<small>{p.phonemes.length}개 소리</small>}</div>)}</div>;}
function RuleCard({rule,speak,play,word,record}){
 if(!rule)return <div className="panel reading-card"><p>이전에 만난 단어를 다시 읽어요.</p></div>;
 const parts=word?.segments.filter(p=>p.rule===rule.id)||[];
 return <section className="panel reading-card"><p className="reading-text" lang="en">{rule.kind==='letter'?`${rule.label.toUpperCase()} ${rule.label}`:rule.label}</p><p>{rule.child}</p><div className="row wrap reading-center">{rule.kind==='letter'&&<button className="outline" onClick={()=>speak(rule.label.toUpperCase())}>글자 이름 듣기</button>}<SoundButton id={rule.soundId||parts[0]?.soundId} play={play} label="글자 소리 듣기"/></div>{rule.kind==='heart'&&<><p>특별한 부분은 색으로 살펴봐요.</p><div className="reading-segments">{word?.segments.map((p,i)=><span key={i} className={`reading-segment ${p.rule.startsWith('heart-')?'long-vowel':''}`}>{p.text}</span>)}</div><button className="outline" onClick={()=>speak(rule.label)}>단어 소리 듣기</button><p>{word?.ko}</p></>}<p className="fine">글자의 이름과 읽을 때 나는 소리를 비교해 봐요.</p><Observation record={record} itemId={rule.id} skill="sound"/></section>;
}
function BuildCard({word,activity,play,stop,speak,markSeen,record}){
 const [active,setActive]=useState(-1),[selected,setSelected]=useState([]),[checked,setChecked]=useState(false),[helped,setHelped]=useState(false),[message,setMessage]=useState('');
 const [tiles]=useState(()=>word.segments.map((s,i)=>({...s,index:i})).reverse());
 useEffect(()=>markSeen(word.id),[]);
 const correct=selected.map(i=>tiles[i].text).join('')===word.id;
 const model=catalog.audio[word.modelAudioId];
 const [whole,setWhole]=useState(false);
 const [followingModel,setFollowingModel]=useState(false);
 async function modelReading(){
  setHelped(true);
  setFollowingModel(true);
  setWhole(false);
  setActive(model.starts.findIndex(start=>start!==null));
  const started=await play(model.id,{
   onTime:time=>{
    const readingWhole=time>=model.wholeAt;
    setWhole(readingWhole);
    setActive(readingWhole?-1:model.starts.findLastIndex(start=>start!==null&&start<=time));
   },
   onEnded:()=>{setFollowingModel(false);setActive(-1);setWhole(false);}
  });
  if(!started){setFollowingModel(false);setActive(-1);setWhole(false);}
 }
 return <section className="panel reading-card"><span className="badge">{activity==='blend'?'소리를 모아요':'소리를 나누고 글자로 만들어요'}</span>{activity==='blend'?<><Segments word={word} play={id=>{setFollowingModel(false);setWhole(false);setActive(-1);play(id);}} active={active}/><div className="row wrap reading-center"><button className="outline" onClick={()=>{stop();setFollowingModel(false);setWhole(false);setActive(n=>(n+1)%word.segments.length);}}>왼쪽부터 글자 짚기</button><SoundButton id={model.id} play={modelReading} label="소리 이어 읽기"/></div><p className={whole?"reading-text reading-model-whole":"reading-text"} lang="en">{word.en}</p><button className="outline" onClick={()=>{stop();setFollowingModel(false);setWhole(false);setActive(-1);setHelped(true);if(audioReady(model))play(model.id,{from:model.wholeAt});else speak(word.en);}}>전체 단어 듣기</button><p className="fine">{audioReady(model)?"한 소리씩 듣고, 마지막에 단어를 이어 말해 봐요.":"글자 카드의 소리를 들어 봐요. 이 단어의 이어 읽기 시범은 준비 중이에요."}</p>{followingModel&&model.promptOnly?.includes(active)&&<p className="reading-feedback" role="status">이 소리는 내가 말해 볼 차례!</p>}<Observation record={record} itemId={word.id} skill="blend" helped={helped}/></>:<><p>단어를 듣고 글자 카드를 놓아 봐요.</p><button className="outline" onClick={()=>speak(word.en)}>단어 듣기</button><div className="reading-answer" aria-live="polite">{selected.length?selected.map(i=>tiles[i].text).join(''):'여기에 글자를 놓아요'}</div><div className="reading-segments">{tiles.map((p,i)=><button className="reading-tile" key={i} disabled={selected.includes(i)||checked} onClick={()=>setSelected(a=>[...a,i])}>{p.text}</button>)}</div><div className="row wrap reading-center"><button className="outline" disabled={checked} onClick={()=>setSelected(a=>a.slice(0,-1))}>하나 되돌리기</button><button className="primary" disabled={checked||selected.length!==tiles.length} onClick={()=>{setChecked(true);setMessage(correct?'글자들이 모였어요!':'괜찮아. 소리와 글자를 다시 살펴보자.');record({itemId:word.id,skill:'segment',result:correct?(helped?'assisted':'independent'):'retry',observer:'automatic',helped});}}>만든 단어 확인</button><button className="outline" onClick={()=>setHelped(true)}>도움 받기</button></div>{(helped||checked)&&<Segments word={word} play={play}/>}<p role="status">{message}</p><p className="fine">글자 조합 결과를 기록해요. 입으로 소리를 나누는 능력은 부모님이 따로 살펴봐 주세요.</p></>}{word.chunks.length>0&&<p className="reading-chunks">작게 나누면: <span lang="en">{word.chunks.join(' · ')}</span></p>}</section>;
}
function ChangeCard({ids,word,speak,seen}){const [index,setIndex]=useState(0);const w=word(ids[index]);useEffect(()=>seen(w.id),[w.id]);const prev=index?word(ids[index-1]):null;return <section className="panel reading-card"><h3>어떤 글자가 바뀌었니?</h3>{prev&&<p className="reading-before" lang="en">{prev.en} →</p>}<div className="reading-segments">{[...w.en].map((c,i)=><span key={i} className={`reading-segment ${prev?.en[i]!==c&&prev?'long-vowel':''}`}>{c}</span>)}</div><Segments word={w}/><button className="outline" onClick={()=>speak(w.en)}>지금 단어 듣기</button>{prev&&<button className="outline" onClick={()=>speak(prev.en)}>바뀌기 전 듣기</button>}<p>{w.ko}</p><div className="row wrap reading-center"><button className="outline" disabled={!index} onClick={()=>setIndex(index-1)}>이전 단어</button><button className="primary" disabled={index>=ids.length-1} onClick={()=>setIndex(index+1)}>글자 바꾸기</button></div></section>;}
function hasQuizSound(ruleId){
 const entry=catalog.audio[catalog.rules[ruleId].soundId];
 return audioReady(entry)&&!entry.paced;
}
function SoundChoice({unit,play,record}){
 const target=unit.newRules.find(hasQuizSound);
 const soundId=catalog.rules[target].soundId;
 const alternatives=[];
 const usedSounds=new Set([soundId]);
 for(const id of [...unit.reviewRules,...unit.availableRules]){
  const candidate=catalog.rules[id].soundId;
  if(unit.newRules.includes(id)||!hasQuizSound(id)||usedSounds.has(candidate))continue;
  alternatives.push(id);
  usedSounds.add(candidate);
 }
 const options=[target,...alternatives.slice(0,2)].sort();
 const ready=audioReady(catalog.audio[soundId]);
 const [heard,setHeard]=useState(false),[answer,setAnswer]=useState(null);
 const canChoose=heard&&answer===null&&options.length>1;
 return <section className="panel reading-card">
  <h2>{options.length>1?'어떤 글자의 소리일까?':'소리를 듣고 따라 해요'}</h2>
  <SoundButton id={soundId} label="문제 소리 듣기" play={async()=>setHeard(await play(soundId))}/>
  <div className="reading-segments">{options.map(id=>options.length===1
   ?<span className="reading-segment" key={id} lang="en">{catalog.rules[id].label}</span>
   :<button className="reading-tile" key={id} disabled={!canChoose} lang="en" onClick={()=>{
    setAnswer(id);
    record({itemId:target,skill:'sound',result:id===target?'independent':'retry',observer:'automatic',helped:false});
   }}>{catalog.rules[id].label}</button>)}</div>
  <p role="status">{answer?(answer===target?'소리를 찾았어요!':'괜찮아. 소리를 다시 들어 보자.'):!ready?'검수된 음원이 준비되면 시작할 수 있어요.':''}</p>
 </section>;
}

function ListeningGame({activities,play,stop,record}){
 const [round,setRound]=useState(0);
 const [heard,setHeard]=useState(false);
 const [heardOptions,setHeardOptions]=useState([]);
 const [answer,setAnswer]=useState(null);
 const activity=activities[round];
 const audioChoices=activity.options[0].startsWith('oral-option-');
 function goTo(next){
  stop();
  setRound(next);
  setHeard(false);
  setHeardOptions([]);
  setAnswer(null);
 }
 function choose(index){
  setAnswer(index);
  record({itemId:activity.title,skill:'sound',result:index===activity.answer?'independent':'retry',observer:'automatic',helped:false});
 }
 return <section className="panel reading-card">
  <span className="badge">{round+1} / {activities.length}</span>
  <h2>{activity.title}</h2>
  <p>{activity.prompt}</p>
  <SoundButton id={activity.audioId} label="문제 듣기" play={id=>{
   setHeard(false);
   return play(id,{onEnded:()=>setHeard(true)});
  }}/>
  <div className="row wrap reading-center reading-segments">
   {activity.options.map((option,index)=>audioChoices
    ?<div key={option} className="reading-listen-option">
      <button className="outline" disabled={!heard} aria-pressed={heardOptions.includes(index)} onClick={()=>play(option,{
       onEnded:()=>setHeardOptions(previous=>[...new Set([...previous,index])])
      })}>선택지 {index+1} 듣기</button>
      <button className="primary" disabled={!heard||heardOptions.length!==activity.options.length||answer!==null}
       onClick={()=>choose(index)}>{index+1}번 고르기</button>
     </div>
    :<button className="outline" key={option} disabled={!heard||answer!==null} onClick={()=>choose(index)}>{option}</button>)}
  </div>
  {answer!==null&&<p role="status">{answer===activity.answer?'잘 들었어요!':`다시 들어 봐요. 정답은 ${audioChoices?`${activity.answer+1}번`:activity.options[activity.answer]}이에요.`}</p>}
  <div className="row wrap reading-center">
   <button className="outline" disabled={round===0} onClick={()=>goTo(round-1)}>이전 문제</button>
   <button className="outline" disabled={round===activities.length-1} onClick={()=>goTo(round+1)}>다음 문제</button>
  </div>
 </section>;
}
