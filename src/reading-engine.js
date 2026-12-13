export const READING_KEY='little-english.reading.v1';
export const emptyReading=()=>({version:1,attempts:[],seen:{},completed:[],lastUnit:'r002'});
export function validReading(s,catalog){
 const unitIds=new Set(catalog.units.map(u=>u.id));
 return !!s&&s.version===1&&Array.isArray(s.attempts)&&s.attempts.length<=10000&&s.attempts.every(a=>a&&unitIds.has(a.unitId)&&typeof a.itemId==='string'&&['sound','blend','segment','familiar','transfer','sentence','meaning'].includes(a.skill)&&['independent','assisted','retry'].includes(a.result)&&['parent','self','automatic'].includes(a.observer)&&Number.isFinite(a.at))&&s.seen&&typeof s.seen==='object'&&!Array.isArray(s.seen)&&Object.entries(s.seen).every(([w,t])=>catalog.words[w]&&Number.isFinite(t))&&Array.isArray(s.completed)&&s.completed.every(id=>unitIds.has(id))&&unitIds.has(s.lastUnit);
}
export function loadReading(storage,catalog){try{const s=JSON.parse(storage.getItem(READING_KEY));return validReading(s,catalog)?s:emptyReading();}catch{return emptyReading();}}
export function saveAttempt(state,a,at=Date.now()){
 const skill=a.skill==='transfer'&&!a.novel?'familiar':a.skill;
 const result=a.helped&&a.result==='independent'?'assisted':a.result;
 return {...state,attempts:[...state.attempts,{...a,skill,result,at}].slice(-10000)};
}
export function reviewItems(state){
 const latest=new Map();for(const a of state.attempts)latest.set(`${a.unitId}:${['familiar','transfer'].includes(a.skill)?'decode':a.skill}:${a.itemId}`,a);
 return [...latest.values()].filter(a=>a.result!=='independent').sort((a,b)=>b.at-a.at);
}
export function skillSummary(state,skill){const a=state.attempts.filter(a=>a.skill===skill);return {independent:a.filter(a=>a.result==='independent').length,assisted:a.filter(a=>a.result==='assisted').length,retry:a.filter(a=>a.result==='retry').length};}
export function ruleEvidence(state,catalog,rule){
 const attempts=state.attempts.filter(a=>catalog.words[a.itemId]?.requires.includes(rule)&&a.observer==='parent'&&a.result==='independent'&&!a.helped);
 return new Set(attempts.map(a=>a.itemId)).size>=2&&attempts.some(a=>a.skill==='transfer'&&a.novel)?'여러 단어 관찰 쌓임':'함께 더 살펴봐요';
}
export function audioReady(entry){return !!entry&&entry.status==='ready'&&/^\/audio\/reading\/[a-zA-Z0-9_-]+\.(mp3|wav|ogg)$/.test(entry.path||'')&&!!entry.reviewer&&!!entry.license;}
