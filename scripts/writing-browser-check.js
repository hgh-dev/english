import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {alphabet,strokes} from '../src/writing-strokes.js';

assert.equal(alphabet.length,26);
for(const letter of alphabet){
 assert.equal(strokes[letter].length,2);
 assert(strokes[letter].every(paths=>paths.length>0&&paths.every(path=>path.startsWith('M'))));
}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try{
 for(const width of [390,1024]){
  const page=await browser.newPage({viewport:{width,height:844}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
   window.testSpeech=[];
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{name:'Test English',lang:'en-US'}],cancel(){},speak(utterance){window.testSpeech.push(utterance.text);utterance.onend?.();}}});
  });
  await page.goto('http://127.0.0.1:3000/');
  if(width===390)await page.getByRole('button',{name:'메뉴 열기'}).click();
  await page.getByRole('button',{name:'쓰기 정원',exact:true}).click();
  const garden=page.locator('.writing-garden');
  assert.equal(await garden.locator('.writing-alphabet button').count(),26);
  await garden.getByRole('button',{name:'Aa',exact:true}).click();
  assert.equal(await garden.locator('.writing-row').count(),2);
  assert.equal(await garden.locator('.writing-pad-surface').count(),4);
  assert.equal(await garden.locator('.writing-notebook line[stroke="#df7775"]').count(),6);
  await garden.getByRole('button',{name:'대문자 A 이름 듣고 획순 보기'}).click();
  assert.deepEqual(await page.evaluate(()=>window.testSpeech),['A']);
  assert(await garden.locator('.writing-model').first().locator('.writing-stroke-animated').count()>0);
  const ink=garden.locator('.writing-ink').first();
  const box=await ink.boundingBox();
  await page.mouse.move(box.x+box.width*.3,box.y+box.height*.4);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.6,box.y+box.height*.55,{steps:5});
  await page.mouse.up();
  assert.equal(await ink.locator('polyline').count(),1);
  await garden.getByRole('button',{name:'따라 쓰기 지우기'}).first().click();
  assert.equal(await ink.locator('polyline').count(),0);
  await garden.getByRole('button',{name:'Zz',exact:true}).click();
  assert.equal(await garden.locator('.writing-row').count(),2);
  assert.equal(await garden.locator('.writing-ink polyline').count(),0);
  assert.equal(errors.length,0,errors.join('\n'));
  await page.screenshot({path:`/tmp/writing-${width}.png`,fullPage:true});
  await page.close();
 }
 console.log('Writing garden browser checks passed');
}finally{await browser.close();}
