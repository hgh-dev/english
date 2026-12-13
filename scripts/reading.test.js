import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {emptyReading,validReading,loadReading,saveAttempt,reviewItems,ruleEvidence,audioReady,READING_KEY} from '../src/reading-engine.js';
const root=path.resolve(import.meta.dirname,'..');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'src/reading-content.json')));
const original=JSON.parse(fs.readFileSync(path.join(root,'src/content.json')));
const wordsIn=s=>s.match(/[A-Za-z]+/g)?.map(w=>w.toLowerCase())||[];
test('all seven levels have ordered prerequisites, decodable words, sentences, and taught exceptions',()=>{
 const ids=new Set(),known=new Set();
 assert.deepEqual(catalog.levels.map(l=>l.id),[1,2,3,4,5,6,7]);
 for(const u of catalog.units){
  assert(!ids.has(u.id));assert(u.prerequisites.every(id=>ids.has(id)));ids.add(u.id);
  for(const r of u.newRules){assert(catalog.rules[r],`${u.id}: unknown ${r}`);known.add(r);}
  assert.deepEqual([...known].sort(),u.availableRules);
  if(u.kind==='oral')continue;
  for(const w of [...u.practice,...u.challenge,...u.change,...u.reviewWords,...u.sentences.flatMap(wordsIn)]){
   assert(catalog.words[w],`${u.id}: missing ${w}`);
   for(const r of catalog.words[w].requires)assert(known.has(r),`${u.id}: ${w} requires untaught ${r}`);
  }
  assert(u.goal.length<100);assert(u.activities.every(a=>a.prompt.length<60));
 }
});
test('novel probes have never appeared in earlier reading content and are not current practice',()=>{
 const exposed=new Set();
 for(const u of catalog.units){if(u.kind==='oral')continue;
  const practiced=[...u.practice,...u.change,...u.reviewWords,...u.sentences.flatMap(wordsIn)];
  for(const w of u.challenge){assert(!exposed.has(w),`${u.id}: seen ${w}`);assert(!practiced.includes(w),`${u.id}: practice leakage ${w}`);}
  [...practiced,...u.challenge].forEach(w=>exposed.add(w));
 }
});
test('all word spellings reassemble, meaningful glosses exist, and sound units have explicit metadata',()=>{
 for(const [id,w] of Object.entries(catalog.words)){
  assert.equal(w.segments.map(p=>p.text).join('').toLowerCase(),id);
  assert(w.ko.trim(),id);
  for(const p of w.segments){assert(p.rule==='silent'||catalog.rules[p.rule]);assert(p.rule==='silent'||p.phonemes.length>0,`${id}/${p.text}`);if(p.soundId)assert(catalog.audio[p.soundId]);}
 }
 assert.deepEqual(catalog.words.ship.segments.map(p=>p.text),['sh','i','p']);
 assert.deepEqual(catalog.words.stop.segments.map(p=>p.text),['s','t','o','p']);
 assert.deepEqual(catalog.words.box.segments.at(-1).phonemes,['k','s']);
 assert.deepEqual(catalog.words.quit.segments[0].phonemes,['k','w']);
 assert.equal(catalog.words.cape.segments[1].rule,'a_e');assert.deepEqual(catalog.words.cape.segments.at(-1).phonemes,[]);
 assert.notDeepEqual(catalog.words.moon.segments[1].phonemes,catalog.words.book.segments[1].phonemes);
 assert.notDeepEqual(catalog.words.thin.segments[0].phonemes,catalog.words.this.segments[0].phonemes);
 assert.notDeepEqual(catalog.words.jumped.segments.at(-1).phonemes,catalog.words.played.segments.at(-1).phonemes);
});
test('reused illustrations match existing headword IDs and files; missing audio cannot masquerade as ready',()=>{
 for(const w of Object.values(catalog.words)){
  if(!w.vocabularyId){assert(!w.image);continue;}
  const existing=original.vocabulary.find(v=>v.id===w.vocabularyId);
  assert(existing);assert.equal(existing.en.toLowerCase(),w.id);assert.equal(existing.image,w.image);
  if(w.image)assert(fs.existsSync(path.join(root,'public',w.image)));
 }
 for(const a of Object.values(catalog.audio)){if(a.status==='ready'){assert(audioReady(a));assert(fs.existsSync(path.join(root,'public',a.path)));}else assert(!audioReady(a));}
 assert(!audioReady({status:'ready',path:'/audio/reading/s.mp3'}));
});
test('assisted and repeated probes never count as independent transfer; review is skill-specific',()=>{
 let s=emptyReading();s=saveAttempt(s,{unitId:'r005',itemId:'sap',skill:'transfer',result:'independent',observer:'parent',helped:true,novel:true},10);
 assert.equal(s.attempts[0].result,'assisted');assert.equal(reviewItems(s).length,1);
 s=saveAttempt(s,{unitId:'r005',itemId:'sap',skill:'transfer',result:'independent',observer:'parent',helped:false,novel:false},20);
 assert.equal(s.attempts.at(-1).skill,'familiar');assert.equal(reviewItems(s).length,0);
 assert.equal(ruleEvidence(s,catalog,'a'),'함께 더 살펴봐요');
});
test('reading storage/import validation is separate and rejects malformed observations',()=>{
 const s=emptyReading();assert(validReading(s,catalog));
 assert(!validReading({...s,attempts:[{unitId:'r002'}]},catalog));
 assert(!validReading({...s,seen:{fake:1}},catalog));
 assert(!validReading({...s,lastUnit:'not-a-unit'},catalog));
 const storage={getItem:key=>key===READING_KEY?JSON.stringify(s):JSON.stringify({speaking:'untouched'})};
 assert.deepEqual(loadReading(storage,catalog),s);
 assert.deepEqual(loadReading({getItem:()=>'{invalid'},catalog),emptyReading());
});

test('every reading word has a playable model; unsupported isolated vowels have whole-word examples',()=>{
 for(const word of Object.values(catalog.words)){
  const model=catalog.audio[word.modelAudioId];
  assert(audioReady(model),word.id);
  assert.equal(model.starts.length,word.segments.length,word.id);
  for(const [index,part] of word.segments.entries()){
   assert.equal(model.starts[index]===null,part.soundId===null);
   if(part.soundId&&!audioReady(catalog.audio[part.soundId])){
    assert(model.promptOnly?.includes(index),word.id);
    const example=catalog.audio[catalog.audio[part.soundId].contextAudioId];
    assert(audioReady(example),part.soundId);
    assert.equal(example.kind,'context-example');
   }
  }
 }
});

test('the five-unit curriculum presents playable, correctly highlighted examples', async()=>{
 const {chapters,letters,vowels,consonantPairs,magicE,vowelPairs,lessonWord,highlights}=await import('../src/reading-lessons.js');
 const extras=JSON.parse(fs.readFileSync(path.join(root,'src/reading-example-audio.json')));
 const illustrations=JSON.parse(fs.readFileSync(path.join(root,'src/reading-illustrations.json')));
 const groups=[[letters,'letters'],[vowels,'letters'],[consonantPairs,'consonants'],[magicE,'magic-e'],[vowelPairs,'vowels']];
 assert.deepEqual(chapters.map(chapter=>chapter.id),['alphabet','letters','consonants','magic-e','vowels']);
 for(const [rows,chapter] of groups){
  for(const row of rows){
   assert.equal(new Set(row.words).size,3,row.label);
   if(chapter==='vowels'){
    const sound=catalog.audio[catalog.rules[row.rule].soundId];
    assert(audioReady(sound)&&sound.kind!=='context-example',row.rule);
   }
   for(const name of row.words){
    const word=lessonWord(name,catalog);
    assert.equal(word.segments.map(segment=>segment.text).join(''),name);
    assert(word.segments.some((segment,index)=>highlights(segment,row,chapter,index===word.segments.length-1)),name);
    assert(word.ko||original.vocabulary.some(item=>item.en.toLowerCase()===word.id&&item.ko),name);
    const vocabulary=original.vocabulary.find(item=>item.en.toLowerCase()===word.id);
    const illustration=(vocabulary?.imageStatus==='ready'&&vocabulary.image)
     || (word.imageStatus==='ready'&&word.image) || illustrations[word.id];
    assert(illustration&&fs.existsSync(path.join(root,'public',illustration)),name+' illustration');
    assert(audioReady(catalog.audio['model-'+word.id])||extras[name],name);
    for(const segment of word.segments){
     if(segment.rule.startsWith('silent'))continue;
     assert(segment.soundId==='voiced-x'||audioReady(catalog.audio[segment.soundId]),name+' / '+segment.text);
    }
   }
  }
 }
 for(const file of Object.values(extras)) assert(fs.existsSync(path.join(root,'public',file)),file);
});
