import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseVoice,englishVoices,voiceKey,sortedEnglishVoices} from '../src/voice.js';
const voices=[{name:'Daniel',lang:'en-US',default:true},{name:'Samantha',lang:'en-US'},{name:'Microsoft Aria Online (Natural)',lang:'en-US'},{name:'Kyoko',lang:'ja-JP'}];
test('prioritizes a natural English voice over a basic female voice',()=>assert.equal(chooseVoice(voices).name,'Microsoft Aria Online (Natural)'));
test('explicit choice persists by name and language',()=>assert.equal(chooseVoice(voices,voiceKey(voices[1])).name,'Samantha'));
test('avoids basic engines when better voices exist',()=>assert.equal(chooseVoice([{name:'eSpeak US',lang:'en-US'},{name:'Google US English',lang:'en-US'}]).name,'Google US English'));
test('keeps only English voices and falls back safely',()=>{assert.equal(englishVoices(voices).length,3);assert.equal(sortedEnglishVoices(voices)[0].name,'Microsoft Aria Online (Natural)');assert.equal(chooseVoice([{name:'Kyoko',lang:'ja-JP'}]),null);});
