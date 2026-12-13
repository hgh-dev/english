export const STORAGE_KEY='little-english.progress.v1';
export const INTERVALS=[0,1,3,7,14,30];
export const DAY=86400000;
export const initialState=()=>({schemaVersion:1,profile:{name:'Seol-a',nameKo:'설아',age:7},records:{},attempts:[],sessions:[],unitCompletion:{},settings:{rate:1,voiceKey:'',voiceKeyB:'',parentRole:'mom',dailyMinutes:10},lastUnit:'u01'});
export const shuffle=(items,rng=Math.random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export function loadState(storage){try{const raw=JSON.parse(storage.getItem(STORAGE_KEY));if(!raw)return initialState();if(raw.schemaVersion!==1||!raw.records||!Array.isArray(raw.attempts))throw Error('unsupported');return {...initialState(),...raw,profile:{...initialState().profile,...raw.profile},settings:{...initialState().settings,...raw.settings}};}catch{return initialState();}}
export function learnItem(state,id,now=Date.now()){const prev=state.records[id]||{};return {...state,records:{...state.records,[id]:{...prev,learnedAt:prev.learnedAt||now,stage:prev.stage||1,dueAt:prev.dueAt??now,interval:prev.interval||0,recognition:prev.recognition||0,recall:prev.recall||0,application:prev.application||0,delayed:prev.delayed||0}}};}
export function recordAnswer(state,{id,correct,mode='recognition',scoring='automatic',unitId='',testId='',review=false},now=Date.now()){
 const s=learnItem(state,id,now),old=s.records[id],r={...old,lastAt:now};
 if(correct){r[mode]=(r[mode]||0)+1;if(review&&now-(old.learnedAt||now)>=DAY&&now>=(old.dueAt||0))r.delayed=(r.delayed||0)+1;r.interval=Math.min((old.interval||0)+1,INTERVALS.length-1);}else{r.interval=0;}
 r.dueAt=now+(correct?INTERVALS[r.interval]*DAY:10*60*1000);
 r.stage=r.recognition>=1?2:1;
 if(r.recall>=2)r.stage=3;
 if(r.recall>=2&&r.application>=2)r.stage=4;
 if(r.stage===4&&r.delayed>=2&&now-r.learnedAt>=7*DAY)r.stage=5;
 r.lastCorrect=correct;
 return {...s,records:{...s.records,[id]:r},attempts:[...s.attempts,{id,correct,mode,scoring,unitId,testId,review,at:now}].slice(-10000)};
}
export function finishSession(state,{unitId,correct,total,kind='memory'},now=Date.now()) {return {...state,sessions:[...state.sessions,{unitId,correct,total,kind,at:now,basicComplete:kind==='memory'&&total>0&&correct/total>=.8}].slice(-2000)};}
export const dueItems=(state,now=Date.now())=>Object.entries(state.records).filter(([,r])=>r.learnedAt&&r.dueAt<=now).map(([id])=>id);
export function materialize(text,profile){return text.replaceAll('{name}',profile.name).replaceAll('{nameKo}',profile.nameKo).replaceAll('{age}',String(profile.age));}
export const eligibleApplication=(a,state)=>a.prerequisites.vocabIds.every(id=>state.records[id]?.learnedAt)&&a.prerequisites.patternIds.every(id=>state.records[id]?.learnedAt);
export function latestMistakes(state) {
 const latest=new Map();
 for(const attempt of state.attempts)latest.set(attempt.id,attempt);
 return [...latest.values()].filter(attempt=>!attempt.correct).sort((a,b)=>b.at-a.at);
}
const functionWordPartsOfSpeech = new Set(['pron', 'det', 'prep', 'conj', 'modal']);
// The catalog tags auxiliaries as verbs and some dependent particles as adverbs.
const contextOnlyHeadwords = new Set([
 'be', 'do', 'let', 'not', 'so', 'very', 'how', 'where', 'why', 'yet', 'rather', 'up', 'off',
]);
export function isStandaloneVocabulary(word){
 return !functionWordPartsOfSpeech.has(word.pos)&&!contextOnlyHeadwords.has(word.en.toLowerCase().trim());
}
export function generateQuestions(data,state,{unitId='u01',level=null,type='mixed',scope='unit',limit=10,wrongOnly=false,reviewOnly=false},rng=Math.random){
 const units=data.units.filter(u=>scope==='all'||(scope==='level'?u.level<=Number(level):u.id===unitId));
 const sentenceIds=new Set(units.flatMap(u=>u.sentenceIds));
 const vocabIds=new Set(units.flatMap(u=>[...u.newVocabIds,...u.reviewVocabIds]));
 const patternIds=new Set(units.flatMap(u=>[...u.newPatternIds,...u.reviewPatternIds]));
 const sentences=data.sentences.filter(s=>sentenceIds.has(s.id));
 const vocabulary=data.vocabulary.filter(v=>vocabIds.has(v.id)&&isStandaloneVocabulary(v));
 const pictureReady=v=>v.imageStatus==='ready'&&v.image&&v.pictureQuizEligible!==false;
 let items=sentences;
 if(type==='mixed')items=[...sentences,...vocabulary];
 if(type==='word-meaning'||type==='word-speak')items=vocabulary;
 if(type==='picture-word'||type==='listen-picture')items=vocabulary.filter(pictureReady);
 if(type==='application')items=data.applications.filter(a=>eligibleApplication(a,state)&&a.patternIds.some(id=>patternIds.has(id)));
 if(reviewOnly&&type==='mixed'){
  items=[...items,...data.patterns.filter(p=>patternIds.has(p.id)).map(p=>({...p,en:p.base,ko:p.meaning,patternIds:[p.id],vocabIds:p.vocabIds,reviewPattern:true}))];
 }
 if(wrongOnly){
  const wrong=new Set(latestMistakes(state).map(attempt=>attempt.id));
  items=items.filter(item=>wrong.has(item.id));
 }
 if(reviewOnly){
  const due=new Set(dueItems(state));
  items=items.filter(item=>due.has(item.id));
 }
 const recency=new Map(state.attempts.map(a=>[a.id,a.at]));
 items=shuffle(items,rng).sort((a,b)=>(recency.get(a.id)||0)-(recency.get(b.id)||0)).slice(0,limit);
 return items.map((s,i)=>{
  let kind=type==='mixed'?(s.pos?'word-speak':s.reviewPattern?'speak':['meaning','situation','order','blank','speak'][i%5]):type;
  const pool=(s.pos?vocabulary:sentences).filter(x=>x.id!==s.id&&x.ko!==s.ko&&x.en!==s.en&&(kind!=='listen-picture'||pictureReady(x)));
  let options=shuffle([s,...shuffle(pool,rng).slice(0,3)],rng);
  if(['meaning','word-meaning','situation','listen','blank','listen-picture','picture-word'].includes(kind)&&options.length<2)kind='speak';
  const dialogue=data.dialogues.find(d=>units.some(u=>u.id===d.unitId)&&d.turns.some((t,j)=>j>0&&t.sentenceId===s.id));
  if(kind==='dialogue'&&!dialogue)kind='speak';
  if(kind==='blank'&&new Set(options.map(x=>x.en.replace(/[.!?]$/,'').split(' ').at(-1))).size<2)kind='speak';
  return {id:s.id,item:s,type:kind,options,tokens:shuffle(s.en.replace(/[.!?]$/,'').split(' ').map((text,i)=>({text,key:i})),rng),dialogue:dialogue?dialogue.turns.slice(0,dialogue.turns.findIndex(t=>t.sentenceId===s.id)+1):null,mode:['speak','word-speak','order','blank'].includes(kind)?'recall':['application','dialogue'].includes(kind)?'application':'recognition',scoring:['speak','word-speak','application','dialogue'].includes(kind)?'self':'automatic'};
 });
}
export function validateContent(data){
 const errors=[];const groups=['levels','units','vocabulary','sentences','patterns','applications','dialogues','chunks'];
 if(!data||data.schemaVersion!==1)return ['지원하지 않는 콘텐츠 형식입니다.'];
 for(const k of groups)if(!Array.isArray(data[k]))errors.push(`${k}: 배열이 필요합니다.`);
 if(errors.length)return errors;
 const ids=new Set();for(const k of groups)for(const item of data[k]){if(!item||typeof item.id!=='string'&&k!=='levels'){errors.push(`${k}: ID가 없습니다.`);continue;}if(ids.has(item.id))errors.push(`중복 ID: ${item.id}`);ids.add(item.id);}
 const sets=Object.fromEntries(groups.map(k=>[k,new Set(data[k].map(x=>x.id))]));
 if(data.contextualVocabulary!==undefined){
  if(!Array.isArray(data.contextualVocabulary))errors.push('contextualVocabulary: 배열이 필요합니다.');
  else for(const word of data.contextualVocabulary){
   if(!word||typeof word.id!=='string'||ids.has(word.id)||!sets.vocabulary.has(word.baseId)||!sets.units.has(word.firstUnit)||
      !Array.isArray(word.forms)||['en','ko','exampleEn','exampleKo'].some(key=>typeof word[key]!=='string'||!word[key].trim())){
    errors.push('문장 속 단어: 기본형, 단원 또는 예문 오류');
   }else ids.add(word.id);
  }
 }
 const check=(id,list,key)=>{if(!Array.isArray(list)){errors.push(`${id}: ${key} 목록 오류`);return;}for(const ref of list)if(!sets[key].has(ref))errors.push(`${id}: ${key} 참조 ${ref} 없음`);};
 for(const s of [...data.sentences,...data.applications]){if(!s.en?.trim()||!s.ko?.trim())errors.push(`${s.id}: 영어/번역 누락`);check(s.id,s.vocabIds,'vocabulary');check(s.id,s.patternIds,'patterns');if(!sets.units.has(s.firstUnit))errors.push(`${s.id}: 최초 단원 오류`);if(!s.prerequisites||!Array.isArray(s.prerequisites.vocabIds)||!Array.isArray(s.prerequisites.patternIds))errors.push(`${s.id}: 선행 학습 누락`);else {check(s.id,s.prerequisites.vocabIds,'vocabulary');check(s.id,s.prerequisites.patternIds,'patterns');}}
 for(const u of data.units){if(!u.title||!u.context||!sets.levels.has(u.level))errors.push(`${u.id}: 단원 정보 오류`);for(const [field,key] of [['sentenceIds','sentences'],['productiveSentenceIds','sentences'],['receptiveSentenceIds','sentences'],['newVocabIds','vocabulary'],['reviewVocabIds','vocabulary'],['newPatternIds','patterns'],['reviewPatternIds','patterns'],['prerequisiteUnitIds','units']])check(u.id,u[field],key);if(!sets.dialogues.has(u.dialogueId))errors.push(`${u.id}: 대화 누락`);}
 for(const v of data.vocabulary){if(!v.en||!v.ko||!v.pos||!Array.isArray(v.forms)||!sets.units.has(v.firstUnit))errors.push(`${v.id}: 어휘 정보 오류`);check(v.id,v.unitIds,'units');}
 for(const p of data.patterns){if(!p.label||!p.meaning||!p.base||!sets.units.has(p.firstUnit))errors.push(`${p.id}: 패턴 정보 오류`);check(p.id,p.applicationIds,'applications');}
 for(const d of data.dialogues){if(!sets.units.has(d.unitId)||!Array.isArray(d.turns)||d.turns.length<2){errors.push(`${d.id}: 대화 오류`);continue;}for(const t of d.turns)if(!['A','B'].includes(t.speaker)||!t.en||!t.ko||t.sentenceId&&!sets.sentences.has(t.sentenceId))errors.push(`${d.id}: 발화 오류`);}
 for(const key of ['sentences','vocabulary']){const text=new Set();for(const x of data[key]){const v=x.en?.toLowerCase().trim()+(key==='vocabulary'?x.pos:'');if(text.has(v))errors.push(`${key}: 중복 표현 ${x.en}`);text.add(v);}}
 return errors;
}
