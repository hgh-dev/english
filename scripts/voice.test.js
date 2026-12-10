import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseVoice,englishVoices,voiceKey} from '../src/voice.js';
const voices=[{name:'Daniel',lang:'en-US',default:true},{name:'Samantha',lang:'en-US'},{name:'Kyoko',lang:'ja-JP'}];
test('prefers a gentle English voice over default',()=>assert.equal(chooseVoice(voices).name,'Samantha'));
test('explicit choice persists by name and language',()=>assert.equal(chooseVoice(voices,voiceKey(voices[0])).name,'Daniel'));
test('keeps only English voices and falls back safely',()=>{assert.equal(englishVoices(voices).length,2);assert.equal(chooseVoice([{name:'Kyoko',lang:'ja-JP'}]),null);});
