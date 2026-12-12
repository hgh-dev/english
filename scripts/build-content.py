from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
raw=(root/'content/content.txt').read_text().strip().split('\n\n')
limits=[11,20,31,44,56,68,79]
names=['나의 욕구와 감정','나와 주변 사람','나의 일상생활','주변 세계의 이해','행동과 능력','사회생활과 대화','시간과 생각']
icons=['🌱','🌷','🌿','🌳','🦋','🌈','⭐']
def level(n):return next(i+1 for i,v in enumerate(limits) if n<=v)
def uid(n):return f'u{n:02}'
def norm(s):return s.lower().replace('’',"'").strip()
forms={'be':['am','is','are','was','were',"I'm","it's","that's","you're","they're","we're"], 'eat':['eats','eating','ate','eaten'],'go':['goes','going','went','gone'],'have':['has','having','had'],'do':['does','doing','did','done',"don't"], 'get':['gets','getting','got'],'make':['makes','making','made'],'take':['takes','taking','took'],'come':['comes','coming','came'],'write':['writes','writing','wrote'],'run':['runs','running','ran'],'swim':['swims','swimming','swam'],'sit':['sits','sitting','sat'],'put':['puts','putting'],'see':['sees','seeing','saw'],'drink':['drinks','drinking','drank'],'wake':['wakes','waking','woke'],'give':['gives','giving','gave'],'read':['reads','reading'],'foot':['feet'],'tooth':['teeth'],'leaf':['leaves'],'strawberry':['strawberries'],'story':['stories'],'big':['bigger','biggest'],'small':['smaller'],'heavy':['heavier'],'tall':['taller'],'soft':['softer','softly'],'fast':['faster'],'short':['shorter'],'good':['better','best'],'can':["can't"],'will':["won't"],'I':["I'm","I'd","I'll"],'you':["you're"],'we':["we're"],'it':["it's"],'that':["that's"],'what':["what's"],'they':["they're"],'a':['an'],'shelf':['shelves'],'knife':['knives'],'scarf':['scarves'],'potato':['potatoes'],'tomato':['tomatoes'],'person':['people'],'sheep':[],'catch':['catches','caught','catching'],'ride':['rides','riding','rode'],'hide':['hides','hiding','hid'],'hold':['holds','holding','held'],'bring':['brings','bringing','brought'],'fall':['falls','falling','fell'],'cry':['cries','crying','cried'],'try':['tries','trying','tried'],'fly':['flies','flying','flew']}
vocab=[];seen=set()
for line in (root/'content/vocab.txt').read_text().splitlines():
 n,entries=line.split('|'); n=int(n)
 for entry in entries.split():
  en,ko,pos=entry.split(':'); key=(en.lower(),pos)
  if key in seen:continue
  seen.add(key)
  variants=forms.get(en,[])
  if en not in forms:
   if pos=='n':variants=[en+'es' if en.endswith(('s','sh','ch','x')) else en[:-1]+'ies' if en.endswith('y') and en[-2] not in 'aeiou' else en+'s']
   if pos=='v':variants=[en+'s',en+'ed' if not en.endswith('e') else en+'d',en[:-1]+'ing' if en.endswith('e') else en+'ing']
  # Explicit overrides are canonical; mass nouns have no plural flashcard.
  if en in ['water','milk','rice','bread','food','music','soap','ice','grass','juice','meat','homework','glue','pants','pajamas','scissors','police','money','weather','tennis','basketball','soccer','art','permission','tea','lemonade','yogurt','toothpaste']:variants=[]
  vocab.append(dict(id='v-'+en.lower().replace("'",''),en=en,ko=ko,pos=pos,forms=variants,firstUnit=uid(n),level=level(n),unitIds=[],sentenceIds=[],patternIds=[],difficulty=level(n),imageStatus='context-only' if pos not in ['n','adj','v'] else 'not-produced',pronunciation={'engine':'browser-tts','lang':'en-US','recorded':False}))
compiled_refs={v['id']:re.compile(r'(?<![a-z])(?:'+'|'.join(re.escape(norm(x)) for x in [v['en']]+v['forms'])+r')(?![a-z])') for v in vocab}
def refs(text):
 text=' '+norm(text)+' '
 result=[]
 for v in vocab:
  if compiled_refs[v['id']].search(text):result.append(v['id'])
 return result
# Keep the two original applications first so the existing IDs and illustrations stay valid.
def playground_rows(filename, columns):
 rows={}
 for line in (root/'content'/filename).read_text().splitlines():
  fields=line.split('|')
  if len(fields)!=columns or fields[0] in rows:
   raise ValueError(f'Invalid or duplicate playground row: {line}')
  rows[fields[0]]=fields[1:]
 return rows
def playground_examples(line):
 return [dict(en=en,ko=ko) for en,ko in (pair.split('~') for pair in line.split(';'))]
extra_apps=playground_rows('playground-applications.txt',2)
expansions=playground_rows('playground-expansions.txt',3)
patterns=[];applications=[]
for i,line in enumerate((root/'content/patterns.txt').read_text().splitlines(),1):
 n,label,meaning,base,second,apps=line.split('|');n=int(n);pid=f'p{i:02}'
 p=dict(id=pid,label=label,meaning=meaning,firstUnit=uid(n),level=level(n),base=base,examples=[base,second],applicationIds=[],sentenceIds=[],vocabIds=[],unitIds=[])
 vertical,structural=expansions.pop(pid)
 p['expansions']={'vertical':playground_examples(vertical),'structural':playground_examples(structural)}
 examples=(apps+';'+extra_apps.pop(pid)[0]).split(';')
 if len(examples)<5 or len({norm(a.split('~')[0]) for a in examples})!=len(examples):
  raise ValueError(f'{pid}: expected at least 5 distinct applications')
 for j,a in enumerate(examples,1):
  en,ko,emoji=a.split('~'); aid=f'a{i:02}-{j}'
  applications.append(dict(id=aid,en=en,ko=ko,emoji=emoji,patternIds=[pid],vocabIds=refs(en),firstUnit=uid(n),essential=False,kind='application',prerequisites={'patternIds':[pid],'vocabIds':refs(en)}));p['applicationIds'].append(aid)
 patterns.append(p)
if extra_apps or expansions:raise ValueError('Playground rows refer to unknown patterns')
# Conservative recognizers: a sentence can have several patterns; supportive expressions need none.
regexes=[r"^I'm (?:hungry|thirsty|sleepy|tired|sick|happy|excited|sad|angry|upset|scared|cold|hot|full|safe|so happy)",r'^I want (?!to )',r'^I want to ',r'^I need ',r'^Are you ',r'^My .+ hurts',r'^My name is ',r'^This is ',r'^(He|She) is (?!\w+ing)',r'^I like (?!\w+ing)',r'^I love ',r'^I have ',r'^What(?: is|\x27s) ',r'^I (wake|wash|brush|put|eat|drink|go|come|take|clean|open|close|sit|use|dry|rinse|pack|walk|live|read|stretch|pick)\b',r"^I don't ",r'^Do you ',r'^(Open|Close|Turn|Wash|Put|Read|Sleep|Be|Zip|Listen|Please|Go|Wait)\b',r"^Let's ",r"^It's time to ",r'^That is ',r"^It's (red|small|cold|sunny|windy|sweet)",r'^(These|Those) are ',r'^How many ',r'^There (is|are) ',r'^Where (is|are) ',r'^(The|My).+ (is|are) (in|on|under|behind|next to|between) ',r'^(He|She|It) has ',r'^What color is ',r'^I can ',r"^I can't ",r'^Can you ',r"^I'm \w+ing\b",r'^(He|She) is \w+ing\b',r'^I like \w+ing\b',r'^What are you doing',r'^Can I (?!have)',r'^Can I have ',r'^Would you like ',r"^I'd like ",r'^How much is ',r'^Which .+ do you want',r'^How do I get to ',r'^What do you want to ',r'^I (ate|went|saw|drank|made|played|stayed)\b',r'^Did you ',r'^I will ',r"^I'm going to ",r'\bthan\b',r'\bbecause\b',r'^I think ']
# Editorial boundaries are keyed by the exact source sentence, including punctuation.
# New sentences are read as a whole until their boundaries are reviewed.
sentence_chunks={}
for line in (root/'content/sentence-chunks.txt').read_text().splitlines():
 if not line.strip() or line.startswith('#'):continue
 parts=[part.strip() for part in line.split('|')]
 sentence=' '.join(parts)
 if len(parts)<2 or any(not part for part in parts) or sentence in sentence_chunks:
  raise ValueError(f'Invalid or duplicate sentence chunks: {line}')
 sentence_chunks[sentence]=parts
sentences=[];units=[];senmap={}
for n,block in enumerate(raw,1):
 lines=block.splitlines();title,emoji,context=lines[0].split('|'); ids=[]
 for j,line in enumerate(lines[1:],1):
  en,ko=line.split('|');key=norm(en)
  if key in senmap:ids.append(senmap[key]);continue
  sid=f's{n:02}-{j}';senmap[key]=sid;ids.append(sid)
  pids=[f'p{i+1:02}' for i,r in enumerate(regexes) if re.search(r,en)]
  chunks=sentence_chunks.pop(en,[en])
  sentences.append(dict(id=sid,en=en,ko=ko,chunks=chunks,vocabIds=refs(en),patternIds=pids,firstUnit=uid(n),unitIds=[uid(n)],level=level(n),essential=True,kind='essential',difficulty=level(n),audio={'engine':'browser-tts','lang':'en-US'},imageStatus='not-produced',prerequisites={'patternIds':pids,'vocabIds':refs(en)}))
 units.append(dict(id=uid(n),number=n,level=level(n),title=title,emoji=emoji,context=context,goal=title+' 상황에서 의미를 이해하고 내 말로 표현해요.',sentenceIds=ids,newVocabIds=[],reviewVocabIds=[],newPatternIds=[],reviewPatternIds=[],dialogueId=f'd{n:02}',prerequisiteUnitIds=[uid(n-1)] if n>1 else [],imageStatus='not-produced'))
if sentence_chunks:
 raise ValueError(f'Chunk entries do not match the source text: {list(sentence_chunks)}')
for s in sentences:
 for v in vocab:
  if v['id'] in s['vocabIds']:
   v['sentenceIds'].append(s['id']);v['unitIds'].extend(s['unitIds'])
   if s['firstUnit']<v['firstUnit']:v['firstUnit']=s['firstUnit'];v['level']=level(int(s['firstUnit'][1:]))
 for pid in s['patternIds']:
  p=next(p for p in patterns if p['id']==pid);p['sentenceIds'].append(s['id']);p['unitIds']+=s['unitIds'];p['vocabIds']+=s['vocabIds']
for v in vocab:
 v['unitIds']=sorted(set(v['unitIds']+[v['firstUnit']]))
 v['patternIds']=[p['id'] for p in patterns if v['id'] in p['vocabIds']]
for p in patterns:
 p['unitIds']=sorted(set(p['unitIds']+[p['firstUnit']]));p['vocabIds']=sorted(set(p['vocabIds']))
for u in units:
 u['newVocabIds']=[v['id'] for v in vocab if v['firstUnit']==u['id']]
 u['reviewVocabIds']=[v['id'] for v in vocab if u['id'] in v['unitIds'] and v['firstUnit']<u['id']]
 # In the opening lesson, be and to are introduced only inside full sentences.
 if u['id']=='u01':
  u['newVocabIds']=[id for id in u['newVocabIds'] if id not in {'v-be','v-to'}]
 u['newPatternIds']=[p['id'] for p in patterns if p['firstUnit']==u['id']]
 u['reviewPatternIds']=[p['id'] for p in patterns if u['id'] in p['unitIds'] and p['firstUnit']<u['id']]
 u['receptiveSentenceIds']=[s['id'] for s in sentences if s['id'] in u['sentenceIds'] and any(next(p for p in patterns if p['id']==pid)['firstUnit']>u['id'] for pid in s['patternIds'])]
 u['productiveSentenceIds']=[s for s in u['sentenceIds'] if s not in u['receptiveSentenceIds']]
dialogues=[]
for i,line in enumerate((root/'content/dialogues.txt').read_text().splitlines(),1):
 turns=[]
 for j,t in enumerate(line.split('|')):
  en,ko=t.split('~');turns.append(dict(speaker='A' if j%2==0 else 'B',en=en,ko=ko,sentenceId=senmap.get(norm(en)),mode='productive' if norm(en) in senmap else 'receptive',alternatives=(["Yes, I'm hungry."] if en=="I'm hungry." else [])))
 dialogues.append(dict(id=f'd{i:02}',unitId=uid(i),title=units[i-1]['title'],turns=turns,imageStatus='not-produced'))
chunks=[{'id':f'c{i+1:02}','en':en,'ko':ko,'countAsVocabulary':False} for i,(en,ko) in enumerate([('wake up','잠에서 깨다'),('get up','일어나다'),('put on','입다'),('take off','벗다'),('next to','~옆에'),('some water','물 조금'),('a red apple','빨간 사과 하나'),('I want to','~하고 싶어요'),('Can I have','~을 주실 수 있나요'),("It's time to",'~할 시간이에요')])]
context_examples=[]
for i,line in enumerate((root/'content/contexts.txt').read_text().splitlines(),1):
 en,ko=line.split('|');context_examples.append(dict(id=f'context-{i:03}',en=en,ko=ko,vocabIds=refs(en),mode='receptive',essential=False))
for v in vocab:
 v['contextExamples']=[x for x in context_examples if v['id'] in x['vocabIds']]
# Keep legacy imageUrl for old records while assigning stable media paths.
legacy=root/'public/illustrations'
for folder in ['words','sentences','units','dialogues','applications']:(legacy/folder).mkdir(parents=True,exist_ok=True)
for v in vocab:
 old=legacy/f"{v['en']}.svg";new=legacy/'words'/f"{v['id']}.svg"
 if old.exists() and not new.exists():new.write_bytes(old.read_bytes())
items=[('word',vocab,'image','imageAlt','imageStatus','words'),('sentence',sentences,'image','imageAlt','imageStatus','sentences'),('unit',units,'coverImage','coverImageAlt','coverImageStatus','units'),('dialogue',dialogues,'image','imageAlt','imageStatus','dialogues'),('application',applications,'image','imageAlt','imageStatus','applications')]
expansion_examples=[
 dict(example,id=f'{pattern["id"]}-{mode}-{index}')
 for pattern in patterns
 for mode,examples in pattern['expansions'].items()
 for index,example in enumerate(examples,1)
]
items.append(('expansion',expansion_examples,'image','imageAlt','imageStatus','playground'))
def illustration_key(en):
 return norm(en).rstrip('.!?')
generated_playground=json.loads((root/'content/playground-illustrations.json').read_text())
sentence_art={}
assets=[]
for kind,group,pathfield,altfield,statusfield,folder in items:
 for x in group:
  expected=f'/illustrations/{folder}/{x["id"]}.webp'
  existing=next((f for ext in ['webp','svg','png'] if (legacy/folder/f'{x["id"]}.{ext}').is_file() for f in [f'/illustrations/{folder}/{x["id"]}.{ext}']),None)
  if kind in {'sentence','application','expansion'}:
   key=illustration_key(x['en'])
   existing=existing or sentence_art.get(key) or generated_playground.get(key)
   if existing:sentence_art.setdefault(key,existing)
  x[pathfield]=existing
  x[altfield]=x.get('ko') or x.get('context') or x.get('title') or ''
  x[statusfield]='ready' if existing else 'missing'
  if kind=='word':
   x['imageUrl']=existing
   # Context illustrations do not identify these expressions in isolation.
   x['pictureQuizEligible']=x['en'].lower() not in {'i','you','a','some','be','my','your','to','so','here','today','not','yes','no','need','want','feel','use','pee','safe','down','time','name','what','this','nice','he','she','have','and','like','good','how','fine','see','later','for','that','very','of','welcome','okay','late','it','now','these','year','favorite','color','early','get','out','up','do','yet','turn','on','off','little','every','day','after','put','take','wear','indoors','let','we','at','home','live','go','leave','with','in','come','away','warm','careful','body','me','story','please','well'}
   # Calendar and time vocabulary use context illustrations that cannot identify the word on their own.
   if x['id'] in {'v-monday','v-tuesday','v-wednesday','v-thursday','v-friday','v-saturday','v-sunday','v-yesterday','v-tomorrow','v-may','v-weekend','v-week','v-month','v-date','v-hour','v-minute','v-oclock','v-last','v-will','v-before','v-because','v-soon','v-why','v-reason','v-than','v-yours'}:
    x['pictureQuizEligible']=False
  assets.append(dict(targetId=x['id'],type=kind,en=x.get('en',x.get('title','')),ko=x.get('ko',x.get('context','')),recommendedFileName=f'{x["id"]}.webp',path=existing or expected,status=x[statusfield],priority={'word':1,'unit':2,'dialogue':3,'sentence':4,'application':5,'expansion':5}[kind],prompt=f'Child-friendly consistent soft watercolor illustration, no text or letters. Depict: {x.get("en",x.get("context",x.get("title","")))}'))
expansion_art={example['id']:example for example in expansion_examples}
for pattern in patterns:
 for mode,examples in pattern['expansions'].items():
  pattern['expansions'][mode]=[expansion_art[f'{pattern["id"]}-{mode}-{i}'] for i in range(1,len(examples)+1)]
# A function word is shown only with an explicitly selected sense and example.
contextual_vocabulary=[]
context_ids=set()
units_by_id={unit['id']:unit for unit in units}
sentences_by_id={sentence['id']:sentence for sentence in sentences}
vocab_by_id={word['id']:word for word in vocab}
for line in (root/'content/contextual-vocabulary.txt').read_text().splitlines():
 if not line.strip() or line.startswith('#'):continue
 unit_id,word_id,meaning,sentence_id,*example=line.split('|')
 word=vocab_by_id[word_id]
 sentence=sentences_by_id[sentence_id]
 entry_id=f'{unit_id}-{word_id}'
 if entry_id in context_ids or sentence_id not in units_by_id[unit_id]['sentenceIds'] or len(example) not in {0,2}:
  raise ValueError(f'Invalid contextual vocabulary entry: {line}')
 en,ko=example or (sentence['en'],sentence['ko'])
 if not re.search(r'\b'+re.escape(word['en'])+r'\b',en,re.IGNORECASE):
  raise ValueError(f'Context example is missing its headword: {line}')
 context_ids.add(entry_id)
 contextual_vocabulary.append(dict(id=entry_id,baseId=word_id,firstUnit=unit_id,level=units_by_id[unit_id]['level'],
  en=word['en'],ko=meaning,forms=[],exampleEn=en,exampleKo=ko,image=sentence['image'],
  imageAlt=sentence['imageAlt'],imageStatus=sentence['imageStatus']))
data=dict(schemaVersion=1,contentVersion='2026.12.2',levels=[{'id':i+1,'title':x,'emoji':icons[i],'unitIds':[u['id'] for u in units if u['level']==i+1]} for i,x in enumerate(names)],units=units,vocabulary=vocab,contextualVocabulary=contextual_vocabulary,sentences=sentences,patterns=patterns,applications=applications,dialogues=dialogues,chunks=chunks,mediaPolicy={'voice':'en-US device TTS; voice availability depends on device','illustrations':'Missing images use explicit placeholders.','recording':False},reviewStatus='editorial-review-required')
(root/'src/content.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
(root/'public/media-manifest.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
print({k:len(data[k]) for k in ['levels','units','vocabulary','sentences','patterns','applications','dialogues','chunks']})
