import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initialState,learnItem,recordAnswer,finishSession,generateQuestions,eligibleApplication,validateContent,materialize,dueItems,DAY,loadState,isStandaloneVocabulary} from '../src/engine.js';
const data=JSON.parse(fs.readFileSync(new URL('../src/content.json',import.meta.url)));
test('catalog has all units, unique IDs and valid references',()=>{assert.deepEqual(validateContent(data),[]);assert.equal(data.units.length,79);assert.equal(data.sentences.length,500);assert.equal(data.patterns.length,50);assert.equal(data.dialogues.length,79);assert.ok(data.vocabulary.length>=500);assert.ok(data.units.every(u=>u.sentenceIds.length>=5));});
test('invalid imported data is rejected without altering original',()=>{const d=structuredClone(data);d.sentences[0].vocabIds.push('nonexistent');d.units.push({...d.units[0]});assert.ok(validateContent(d).length>=2);assert.deepEqual(validateContent(data),[]);});
test('viewing/learning does not grant recognition or mastery',()=>{const s=learnItem(initialState(),'s01-1',1000);assert.equal(s.records['s01-1'].stage,1);assert.equal(s.records['s01-1'].dueAt,1000);assert.equal(s.attempts.length,0);});
test('single correct choice only reaches recognition',()=>{const s=recordAnswer(initialState(),{id:'s01-1',correct:true},1000);assert.equal(s.records['s01-1'].stage,2);assert.equal(s.records['s01-1'].dueAt,1000+DAY);});
test('mastery requires recall, application and delayed reviews',()=>{let s=initialState();for(const mode of ['recall','recall','application','application'])s=recordAnswer(s,{id:'s01-1',correct:true,mode,scoring:'self'},1000);assert.equal(s.records['s01-1'].stage,4);s=recordAnswer(s,{id:'s01-1',correct:true,review:true},1000+14*DAY);assert.equal(s.records['s01-1'].stage,4);s=recordAnswer(s,{id:'s01-1',correct:true,review:true},1000+44*DAY);assert.equal(s.records['s01-1'].stage,5);});
test('incorrect answers schedule near review and preserve evidence',()=>{let s=recordAnswer(initialState(),{id:'s01-1',correct:true},1000);s=recordAnswer(s,{id:'s01-1',correct:false},2000);assert.equal(s.records['s01-1'].dueAt,602000);assert.equal(s.records['s01-1'].interval,0);assert.equal(s.attempts.length,2);});
test('fresh profiles are tested on lesson words and sentences in the selected unit',()=>{
 const unit=data.units.find(u=>u.receptiveSentenceIds.length);
 const standaloneIds=new Set(data.vocabulary.filter(isStandaloneVocabulary).map(v=>v.id));
 const expected=new Set([...unit.sentenceIds,...[...unit.newVocabIds,...unit.reviewVocabIds].filter(id=>standaloneIds.has(id))]);
 const questions=generateQuestions(data,initialState(),{unitId:unit.id,limit:1000});
 assert.deepEqual(new Set(questions.map(q=>q.id)),expected);
});
test('function words do not appear as questions or distractors in memory tests',()=>{
 for(const type of ['mixed','word-meaning','word-speak','listen-picture','picture-word']){
  const questions=generateQuestions(data,initialState(),{scope:'level',level:7,type,limit:1000},()=>0.5);
  for(const question of questions){
   if(question.item.pos)assert.ok(isStandaloneVocabulary(question.item),`${type}: ${question.item.en}`);
   for(const option of question.options)if(option.pos)assert.ok(isStandaloneVocabulary(option),`${type} option: ${option.en}`);
  }
 }
});
test('application requires every known vocabulary and pattern prerequisite',()=>{const a=data.applications[0];let s=initialState();assert.equal(eligibleApplication(a,s),false);for(const id of a.prerequisites.vocabIds)s=learnItem(s,id);assert.equal(eligibleApplication(a,s),false);for(const id of a.prerequisites.patternIds)s=learnItem(s,id);assert.equal(eligibleApplication(a,s),true);});
test('small pools shrink without using distractors from other units',()=>{
 const one={...data,units:[{...data.units[0],sentenceIds:['s01-1']}]};
 const q=generateQuestions(one,initialState(),{type:'meaning'});
 assert.equal(q.length,1);assert.equal(q[0].type,'speak');
});
test('cumulative tests include earlier levels without learning registration',()=>{const s=initialState();const q=generateQuestions(data,s,{scope:'level',level:2,limit:1000});assert.ok(q.some(x=>x.item.level===1));assert.ok(q.some(x=>x.item.level===2));assert.ok(q.every(x=>x.item.level<=2));});
test('spaced review includes word and pattern records',()=>{let s=initialState();for(const id of ['v-apple','p01','s01-1'])s=learnItem(s,id,1000);const q=generateQuestions(data,s,{scope:'level',level:7,reviewOnly:true});assert.deepEqual(new Set(q.map(x=>x.id)),new Set(['v-apple','p01','s01-1']));});
test('image tests work before study registration and use only ready illustrations',()=>{
 const q=generateQuestions(data,initialState(),{type:'listen-picture'});
 assert.ok(q.length>=2);
 assert.ok(q.every(x=>x.type==='listen-picture'&&x.options.every(o=>o.imageStatus==='ready'&&o.image)));
});
test('profile values, safe storage loading and completion threshold',()=>{assert.equal(materialize("I'm {age}. My name is {name}.",{age:6,name:'Lily'}),"I'm 6. My name is Lily.");assert.equal(loadState({getItem:()=>'{broken'}).schemaVersion,1);let s=finishSession(initialState(),{unitId:'u01',correct:8,total:10});assert.equal(s.sessions[0].basicComplete,true);s=finishSession(initialState(),{unitId:'u01',correct:8,total:10,kind:'application'});assert.equal(s.sessions[0].basicComplete,false);});
test('fresh randomized order tokens preserve repeated words',()=>{let s=learnItem(initialState(),'s01-2');const q=generateQuestions(data,s,{type:'order'})[0];assert.equal(new Set(q.tokens.map(x=>x.key)).size,q.tokens.length);assert.deepEqual(q.tokens.slice().sort((a,b)=>a.key-b.key).map(x=>x.text),q.item.en.replace(/[.!?]$/,'').split(' '));});
test('mistake practice draws from all units and removes an item after a correct answer',()=>{
 const wrongWord='v-apple', wrongSentence='s21-1', resolved='s01-1';
 let state=initialState();
 for(const id of [wrongWord,wrongSentence,resolved])state=recordAnswer(state,{id,correct:false});
 state=recordAnswer(state,{id:resolved,correct:true});
 assert.deepEqual(new Set(generateQuestions(data,state,{scope:'all',wrongOnly:true}).map(q=>q.id)),new Set([wrongWord,wrongSentence]));
 const unitOnly=generateQuestions(data,state,{unitId:'u01',wrongOnly:true});
 assert.deepEqual(unitOnly.map(q=>q.id),[wrongWord]);
});

test('learning chunks preserve the original text and reviewed meaning boundaries', () => {
  for (const sentence of data.sentences) {
    assert.ok(sentence.chunks.every(chunk => chunk.length > 0));
    assert.equal(sentence.chunks.join(' '), sentence.en, sentence.id);
  }
  const chunksByText = new Map(data.sentences.map(({en, chunks}) => [en, chunks]));
  assert.deepEqual(chunksByText.get("I'm hungry."), ["I'm hungry."]);
  assert.deepEqual(chunksByText.get('I want to eat.'), ['I want', 'to eat.']);
  assert.deepEqual(chunksByText.get('I want an apple.'), ['I want', 'an apple.']);
  assert.deepEqual(chunksByText.get('I need to pee.'), ['I need', 'to pee.']);
  assert.deepEqual(chunksByText.get('I need a cup.'), ['I need', 'a cup.']);
  assert.deepEqual(chunksByText.get('Would you like to join us?'), ['Would you like', 'to join us?']);
  assert.deepEqual(chunksByText.get("It's time to get up."), ["It's time", 'to get up.']);
  assert.deepEqual(chunksByText.get("It's time for dinner."), ["It's time", 'for dinner.']);
  assert.deepEqual(chunksByText.get('How do I get to the park?'), ['How do I get', 'to the park?']);
  assert.deepEqual(chunksByText.get('I get out of bed.'), ['I get out of bed.']);
  assert.deepEqual(chunksByText.get('I will see you on Friday.'), ['I will', 'see you', 'on Friday.']);
  assert.deepEqual(chunksByText.get("I'm going to make a cake."), ["I'm going to", 'make a cake.']);
  assert.deepEqual(chunksByText.get("I don't like spicy food."), ["I don't like", 'spicy food.']);
  assert.deepEqual(chunksByText.get("I'm drinking water because I'm thirsty."), [
    "I'm drinking water", "because I'm thirsty.",
  ]);
  assert.deepEqual(chunksByText.get('The chair is next to the desk.'), [
    'The chair is', 'next to the desk.',
  ]);
});

test('each playground pattern has distinct practice sentences and its own expansions', () => {
  const byId = new Map(data.applications.map(item => [item.id, item]));
  for (const pattern of data.patterns) {
    const apps = pattern.applicationIds.map(id => byId.get(id));
    assert.ok(apps.length >= 5, pattern.id);
    assert.equal(new Set(apps.map(item => item.en)).size, apps.length, pattern.id);
    assert.ok(apps.every(item => item.patternIds.includes(pattern.id)), pattern.id);
    for (const mode of ['vertical', 'structural']) {
      const examples = pattern.expansions[mode];
      assert.ok(examples.length >= 2, `${pattern.id}: ${mode}`);
      assert.equal(new Set(examples.map(item => item.en)).size, examples.length, pattern.id);
      assert.ok(examples.every(item => item.en.trim() && item.ko.trim()), pattern.id);
    }
  }
  const ability = data.patterns.find(pattern => pattern.id === 'p29');
  const sentences = new Set(ability.applicationIds.map(id => byId.get(id).en));
  for (const action of ['run', 'swim', 'sing', 'draw', 'dance', 'read', 'write', 'ride a bike']) {
    assert.ok(sentences.has(`I can ${action}.`), action);
  }
});
