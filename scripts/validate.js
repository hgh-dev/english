import fs from 'node:fs';
import path from 'node:path';
import {validateContent} from '../src/engine.js';
const root=path.resolve(import.meta.dirname,'..');
const d=JSON.parse(fs.readFileSync(path.join(root,'src/content.json'),'utf8'));
const errors=validateContent(d);
for(const [k,n] of [['levels',7],['units',79],['sentences',500],['patterns',50],['dialogues',79]])if(d[k].length!==n)errors.push(`${k}: expected ${n}, got ${d[k].length}`);
if(d.vocabulary.length<500)errors.push('vocabulary below 500');
for(const u of d.units){if(!u.sentenceIds.length||!u.newVocabIds.length&&!u.reviewVocabIds.length)errors.push(`${u.id}: missing content`);if(!d.dialogues.find(x=>x.unitId===u.id)?.turns.length)errors.push(`${u.id}: missing dialogue`);}
const unused=d.vocabulary.filter(v=>!v.sentenceIds.length&&!v.contextExamples?.length);
const report=[];
report.push('# 설아의 영어 정원 · 콘텐츠 검토 자료','',`자동 구조 검사: ${errors.length?'실패':'통과'} (${errors.length}개 오류)`,`기본 어휘 ${d.vocabulary.length}개 / 필수 문장 ${d.sentences.length}개 / 패턴 ${d.patterns.length}개 / 응용 ${d.applications.length}개 / 대화 ${d.dialogues.length}개`,'','## 검토가 필요한 사항','- 모든 영어 문장·번역의 원어민 및 어린이 영어 교육 전문가 검토가 필요합니다.','- 단어 벡터 삽화 6개 제작. 나머지 삽화와 녹음 음원 미제작. media-manifest.json에 대상과 프롬프트를 기록했습니다. TTS는 기기 의존입니다.',`- 필수 문장에 직접 등장하지 않는 확장 어휘 ${unused.length}개는 단어 카드에서 먼저 다룹니다. 이 어휘의 문장/대화 맥락을 추가 검토해 주세요.`,'- 순서상 나중에 배울 핵심 패턴을 포함한 문장은 수용적 표현으로 표시하여 해당 단원 암기 시험에서 제외했습니다.','- 어휘 재사용 비율은 강제하지 않았습니다. 초기 기능어 도입과 주제별 명사 확장에 따라 달라집니다.','- 부모의 학습 완료 버튼은 노출 이력입니다. 객관식/자기평가 기록은 별도이며 자동 발음 평가는 없습니다.','','## 단계별 수량','| 단계 | 단원 | 신규 어휘 | 필수 문장 | 신규 패턴 | 대화 |','|---|---:|---:|---:|---:|---:|');
for(const l of d.levels)report.push(`| ${l.id}. ${l.title} | ${l.unitIds.length} | ${d.vocabulary.filter(v=>v.level===l.id).length} | ${d.sentences.filter(s=>s.level===l.id).length} | ${d.patterns.filter(p=>p.level===l.id).length} | ${l.unitIds.length} |`);
report.push('','## 전체 단원 및 신규·복습 어휘');
for(const u of d.units)report.push(`### ${u.id} · ${u.title}`,u.context,`- 신규 어휘: ${u.newVocabIds.map(id=>d.vocabulary.find(v=>v.id===id).en).join(', ')}`,`- 복습 어휘: ${u.reviewVocabIds.map(id=>d.vocabulary.find(v=>v.id===id).en).join(', ')}`,`- 새 패턴: ${u.newPatternIds.join(', ')||'없음'}`,`- 듣기로 먼저 노출: ${u.receptiveSentenceIds.join(', ')||'없음'}`,'');
report.push('## 전체 기본 어휘','| ID | 기본형 | 뜻 | 품사 | 첫 단원 | 등장 단원 |','|---|---|---|---|---|---|');
for(const v of d.vocabulary)report.push(`| ${v.id} | ${v.en} | ${v.ko} | ${v.pos} | ${v.firstUnit} | ${v.unitIds.join(', ')} |`);
report.push('','## 전체 필수 문장','| ID | 영어 | 뜻 | 패턴 | 청크 |','|---|---|---|---|---|');
for(const s of d.sentences)report.push(`| ${s.id} | ${s.en} | ${s.ko} | ${s.patternIds.join(', ')} | ${s.chunks.join(' / ')} |`);
report.push('','## 핵심 패턴 및 응용');for(const p of d.patterns){report.push(`### ${p.id} ${p.label}`,`- 의미: ${p.meaning} / 첫 단원 ${p.firstUnit}`,`- 기본: ${p.base}`);for(const id of p.applicationIds){const a=d.applications.find(a=>a.id===id);report.push(`- ${a.en} — ${a.ko}`);}}
report.push('','## 전체 대화');for(const x of d.dialogues){report.push(`### ${x.id} ${x.title}`);for(const t of x.turns)report.push(`- ${t.speaker}: ${t.en} — ${t.ko} (${t.mode})`);}
report.push('','## 구조 검사 오류',...(errors.length?errors:['없음']));
fs.mkdirSync(path.join(root,'reports'),{recursive:true});fs.writeFileSync(path.join(root,'reports/CURRICULUM_REVIEW.md'),report.join('\n'));
console.log(JSON.stringify({errors,counts:Object.fromEntries(['levels','units','vocabulary','sentences','patterns','applications','dialogues'].map(k=>[k,d[k].length])),contextExpansionNeeded:unused.length},null,2));
if(errors.length)process.exitCode=1;
