export const voiceKey=voice=>`${voice.name}||${voice.lang}`;
export const englishVoices=voices=>Array.from(voices||[]).filter(v=>/^en(?:-|_)/i.test(v.lang));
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
export function chooseSpeakerVoice(voices,settings,speaker='A'){
  const available=sortedEnglishVoices(voices);
  const first=chooseVoice(available,settings.voiceKey);
  if(speaker!=='B'||!first)return first;
  const chosen=available.find(v=>voiceKey(v)===settings.voiceKeyB);
  if(chosen)return chosen;
  return available.find(v=>voiceKey(v)!==voiceKey(first))||first;
}
export function makeUtterance(text,settings,voices,speaker='A'){
  const utterance=new SpeechSynthesisUtterance(text);
  const voice=chooseSpeakerVoice(voices,settings,speaker);
  utterance.lang=voice?.lang||'en-US';
  if(voice)utterance.voice=voice;
  utterance.rate=settings.rate;
  // The voice's own pitch and intonation sound more natural than a forced high pitch.
  return utterance;
}
