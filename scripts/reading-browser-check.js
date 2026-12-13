import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';

const url=process.env.READING_TEST_URL||'http://127.0.0.1:3000/';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
 const errors=[];
 page.on('pageerror', error=>errors.push(error.message));
 await page.addInitScript(()=>{
  window.testSpokenWords=[];
  window.testWordVoices=[];
  window.testAudioFiles=[];
  const NativeAudio=window.Audio;
  window.Audio=function(src){
   window.testAudioFiles.push(src);
   return new NativeAudio(src);
  };
  window.SpeechSynthesisUtterance=class {
   constructor(text){this.text=text;}
  };
  Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>[{name:'Guy Natural',lang:'en-US'},{name:'Samantha',lang:'en-US'}],
   cancel(){},
   speak(utterance){window.testSpokenWords.push(utterance.text); window.testWordVoices.push(utterance.voice.name); utterance.onend?.();},
  }});
 });
 await page.goto(url);
 await page.getByRole('button',{name:'메뉴 열기'}).click();
 const navItems=await page.locator('#app-sidebar nav').locator(':scope > *').evaluateAll(items=>
  items.map(item=>item.tagName==='HR'?'|':item.textContent.trim())
 );
 assert.deepEqual(navItems,[
  '나의 정원','|','말하기 정원','읽기 정원','|','문장 놀이터','이야기 친구','나의 영어 사전','|','성장 기록',
 ]);
 await page.getByRole('button',{name:'읽기 정원',exact:true}).click();
 const garden=page.locator('.reading-garden');
 assert.equal(await garden.locator('.reading-chapter').count(),5);

 async function open(title){
  const back=garden.getByRole('button',{name:'전체 단원'});
  if(await back.count()) await back.click();
  await garden.getByRole('button',{name:new RegExp(title)}).click();
 }
 async function plays(filename, action) {
  await Promise.all([
   page.waitForResponse(r=>r.url().endsWith('/audio/reading/'+filename)&&r.ok()),
   action(),
  ]);
 }
 await open('알파벳 한 바퀴');
 const alphabet=garden.locator('.reading-alphabet > button');
 assert.equal(await alphabet.count(),26);
 assert.equal((await alphabet.allTextContents()).map(text=>text[0]).join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
 await plays('sound-230.wav',()=>alphabet.first().click());
 await plays('sound-108-light.wav',()=>alphabet.nth(11).click());
 await plays('sound-122.wav',()=>alphabet.last().click());

 await open('자음과 모음');
 await garden.getByRole('button',{name:'Q',exact:true}).click();
 assert.equal(await garden.locator('.reading-word').count(),3);
 assert.equal(await garden.locator('.reading-word .reading-highlight').first().textContent(),'q');
 await garden.getByRole('button',{name:'모음 (Vowel)',exact:true}).click();
 const cat=garden.locator('article').filter({has:page.getByRole('button',{name:'cat 전체 듣기'})});
 assert.equal(await cat.locator('.reading-highlight').textContent(),'a');
 assert(await cat.getByRole('img',{name:'고양이'}).count());
 await plays('sound-107.wav',()=>cat.getByRole('button',{name:'c 소리 듣기'}).click());
 await cat.getByRole('button',{name:'cat 전체 듣기'}).click();
 assert.deepEqual(await page.evaluate(()=>window.testSpokenWords),['cat']);

 await open('자음이 만나면');
 const fish=garden.locator('article').filter({has:page.getByRole('button',{name:'fish 전체 듣기'})});
 assert.equal(await fish.locator('.reading-highlight').textContent(),'sh');
 await plays('sound-643.mp3',()=>fish.getByRole('button',{name:'sh 소리 듣기'}).click());
 await open('마법의 글자 e');
 const cape=garden.locator('article').filter({has:page.getByRole('button',{name:'cape 전체 듣기'})});
 assert.deepEqual(await cape.locator('.reading-highlight').allTextContents(),['a','e']);
 await cape.getByRole('button',{name:'cap',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>window.testSpokenWords),['cat','cap']);
 await cape.getByRole('button',{name:'e 소리 없음',exact:true}).click();
 await garden.getByText('이 글자는 여기서 소리가 나지 않아요.',{exact:true}).waitFor();
 await plays('sound-101-618.wav',()=>cape.getByRole('button',{name:'a 소리 듣기',exact:true}).click());
 await open('모음이 만나면');
 await garden.getByRole('button',{name:'ai',exact:true}).click();
 const rain=garden.locator('article').filter({has:page.getByRole('button',{name:'rain 전체 듣기',exact:true})});
 await rain.getByRole('button',{name:'ai 소리 듣기',exact:true}).click();
 assert((await page.evaluate(()=>window.testAudioFiles.at(-1))).endsWith('/audio/reading/sound-101-618.wav'));
 assert.deepEqual(await page.evaluate(()=>window.testSpokenWords),['cat','cap']);
 await rain.getByRole('button',{name:'rain 전체 듣기',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>window.testSpokenWords),['cat','cap','rain']);
 assert.deepEqual(await page.evaluate(()=>window.testWordVoices),['Samantha','Samantha','Samantha']);
 const vowelCases=[
  ['igh','sound-97-618.wav'], ['oa','sound-111-650.wav'],
  ['oi','sound-596-618.wav'], ['ou','sound-97-650.wav'],
  ['ir','sound-605.wav'],
 ];
 for(const [name,file] of vowelCases){
  await garden.getByRole('button',{name,exact:true}).click();
  await plays(file,()=>garden.locator('.reading-focus').getByRole('button',{name:'소리 듣기',exact:true}).click());
  assert.deepEqual(await page.evaluate(()=>window.testSpokenWords),['cat','cap','rain']);
 }
 await garden.getByRole('button',{name:'oi',exact:true}).click();
 const newPicture=garden.getByRole('img',{name:'동전',exact:true});
 await newPicture.scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>[...document.images].some(img=>img.alt==='동전'&&img.complete&&img.naturalWidth>0));
 await garden.getByRole('button',{name:'oo 두 번째 소리',exact:true}).click();
 const book=garden.locator('article').filter({has:page.getByRole('button',{name:'book 전체 듣기'})});
 await plays('sound-650.mp3',()=>book.getByRole('button',{name:'oo 소리 듣기',exact:true}).click());

 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.setViewportSize({width:1440,height:1000});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await garden.getByRole('button',{name:'전체 단원'}).click();
 await garden.getByText('부모님 자료',{exact:true}).click();
 const download=page.waitForEvent('download');
 await garden.getByRole('button',{name:'이전 읽기 기록 백업'}).click();
 assert.equal((await download).suggestedFilename(),'seola-reading-progress.json');
 const guide=await page.request.get(new URL('downloads/READING_GARDEN_GUIDE.md',url).href);
 assert(guide.ok());
 assert.deepEqual(errors,[]);
 console.log('Five reading units, sound and word playback, highlighting, reused images, archive and mobile layout passed.');
} finally {
 await browser.close();
}
