const preferredNames=[
  /samantha/i,/ava/i,/allison/i,/karen/i,/moira/i,/siri.*female/i,
  /google us english.*female/i,/google us english 2/i,/microsoft.*(aria|jenny|zira|emma|ana|michelle)/i,
  /female/i,/woman/i,/victoria/i,/susan/i,/sandy/i,/tessa/i
];
export const voiceKey=voice=>`${voice.name}||${voice.lang}`;
export const englishVoices=voices=>Array.from(voices||[]).filter(v=>/^en(?:-|_)/i.test(v.lang));
export function chooseVoice(voices,savedKey=''){
  const available=englishVoices(voices);
  const saved=available.find(v=>voiceKey(v)===savedKey);
  if(saved)return saved;
  const american=available.filter(v=>/^en[-_]US$/i.test(v.lang));
  const candidates=american.length?american:available;
  for(const pattern of preferredNames){const match=candidates.find(v=>pattern.test(v.name));if(match)return match;}
  return candidates.find(v=>v.default)||candidates[0]||null;
}
export function makeUtterance(text,settings,voices){
  const utterance=new SpeechSynthesisUtterance(text);
  const voice=chooseVoice(voices,settings.voiceKey);
  utterance.lang=voice?.lang||'en-US';
  if(voice)utterance.voice=voice;
  utterance.rate=settings.rate;
  utterance.pitch=1.08;
  return utterance;
}
