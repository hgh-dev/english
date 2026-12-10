export const voiceKey=voice=>`${voice.name}||${voice.lang}`;
const noveltyVoice=/\b(albert|bad[ -]?news|bahh|bells|boing|bubbles|cellos|derby|good[ -]?news|hysterical|jester|junior|organ|pipe[ -]?organ|princess|ralph|trinoids|whisper|wobble|zarvox|superstar|robot|alien|monster|espeak|festival|flite)\b/i;
const standardVoice=/\b(samantha|ava|allison|karen|moira|victoria|susan|sandy|tessa|daniel|alex|aaron|tom|lee|serena|oliver|stephanie|nicky|evan|zoe|siri)\b/i;
export const isAllowedVoice=voice=>!noveltyVoice.test(voice.name)&&(/google|microsoft|samsung/i.test(voice.name)||standardVoice.test(voice.name));
export const englishVoices=voices=>Array.from(voices||[]).filter(v=>/^en(?:-|_)/i.test(v.lang)&&isAllowedVoice(v));
const naturalFemale=/\b(aria|jenny|ava|emma|michelle|samantha|allison|karen|moira|victoria|susan|sandy|tessa|female|woman)\b/i;
export function voiceScore(voice){
  const name=voice.name||'';
  let score=/^en[-_]US$/i.test(voice.lang)?30:0;
  if(/natural|neural|enhanced|premium/i.test(name))score+=100;
  if(/microsoft.*(aria|jenny|ava|emma|michelle)/i.test(name))score+=45;
  if(/google us english/i.test(name))score+=40;
  if(naturalFemale.test(name))score+=15;
  if(/compact|espeak|festival|flite|basic/i.test(name))score-=75;
  return score;
}
export const sortedEnglishVoices=voices=>englishVoices(voices).sort((a,b)=>voiceScore(b)-voiceScore(a));
export function chooseVoice(voices,savedKey=''){
  const available=sortedEnglishVoices(voices);
  return available.find(v=>voiceKey(v)===savedKey)||available[0]||null;
}
// Ana is a child-style Microsoft voice; generic names are not treated as children.
export const isChildVoice=voice=>!!voice&&(/\b(child|kid|boy|girl)\b/i.test(voice.name)||/microsoft.*\bana\b/i.test(voice.name));
const maleVoice=/\b(guy|davis|andrew|brian|ryan|christopher|eric|roger|david|mark|daniel|alex|aaron|fred|male|man)\b/i;
export function chooseSpeakerVoice(voices,settings,speaker='A'){
  const available=sortedEnglishVoices(voices);
  const adults=available.filter(v=>!isChildVoice(v));
  const parentPattern=settings.parentRole==='dad'?maleVoice:naturalFemale;
  const first=available.find(v=>voiceKey(v)===settings.voiceKey)||adults.find(v=>parentPattern.test(v.name))||adults[0]||available[0]||null;
  if(speaker!=='B'||!first)return first;
  const chosen=available.find(v=>voiceKey(v)===settings.voiceKeyB);
  if(chosen)return chosen;
  return available.find(v=>isChildVoice(v)&&voiceKey(v)!==voiceKey(first))||available.find(v=>voiceKey(v)!==voiceKey(first))||first;
}
export function makeUtterance(text,settings,voices,speaker='A'){
  const utterance=new SpeechSynthesisUtterance(text);
  const voice=chooseSpeakerVoice(voices,settings,speaker);
  if(!voice)return null;
  utterance.lang=voice.lang;
  if(voice)utterance.voice=voice;
  utterance.rate=settings.rate;
  // The voice's own pitch and intonation sound more natural than a forced high pitch.
  return utterance;
}
