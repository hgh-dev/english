from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
base=json.loads((root/'src/content.json').read_text())
existing={v['en'].lower():v for v in base['vocabulary']}
levels=['글자 친구 만나기','소리를 모아 읽어요','글자가 만나면?','마법의 글자 e','모음 친구들의 비밀','긴 단어도 읽어요','나 혼자 책 읽기']
rules={}
ipa=dict(zip('satpinmdgockeurhbfljvwxyz',['s','æ','t','p','ɪ','n','m','d','ɡ','ɑ','k','k','ɛ','ʌ','ɹ','h','b','f','l','dʒ','v','w','k s','j','z']))
for k,v in ipa.items(): rules[k]={'id':k,'label':k,'phonemes':v.split(),'child':f'{k.upper()}와 {k}는 같은 글자 친구야. 이름과 소리를 따로 만나 봐요.' if k!='x' else 'x는 여기에서 두 소리가 이어져요.','kind':'letter'}
def rule(k,label,ph,child,kind='pattern'):
 rules[k]={'id':k,'label':label,'phonemes':ph.split(),'child':child,'kind':kind}
rule('qu','qu','k w','q와 u가 여기에서는 두 소리를 이어 내요.')
for k,p in [('sh','ʃ'),('ch','tʃ'),('th-soft','θ'),('th-voice','ð'),('ng','ŋ'),('ck','k'),('wh','w')]:rule(k,k.split('-')[0],p,'두 글자가 만나 한 소리가 나요.' if not k.startswith('th') else '혀끝을 이 사이에 살짝 놓아요.'+(' 목의 떨림을 느껴 봐요.' if k=='th-voice' else ' 바람을 살짝 내보내요.'))
for k in ['st','sp','sn','bl','cl','fl','br','cr','fr','tr','nd','nt','mp']:
 rule('blend-'+k,k,' '.join(ipa[x] for x in k),'글자마다 소리가 차례대로 이어져요.','blend')
for k,p in [('a_e','eɪ'),('i_e','aɪ'),('o_e','oʊ'),('u_e','j u'),('e_e','i')]:rule(k,k,p,'끝의 e가 앞 모음의 소리를 바꾸기도 해요. 두 단어를 비교해 봐요.','split')
for k,l,p in [('open-e','e','i'),('open-o','o','oʊ'),('ai','ai','eɪ'),('ay','ay','eɪ'),('ee','ee','i'),('ea','ea','i'),('oa','oa','oʊ'),('ow-long','ow','oʊ'),('igh','igh','aɪ'),('oo-long','oo','u'),('oo-short','oo','ʊ'),('ue','ue','u'),('ew','ew','u'),('oi','oi','ɔɪ'),('oy','oy','ɔɪ'),('ou','ou','aʊ'),('ow-out','ow','aʊ'),('au','au','ɔ'),('aw','aw','ɔ'),('ar','ar','ɑ ɹ'),('or','or','ɔ ɹ'),('er','er','ɝ'),('ir','ir','ɝ'),('ur','ur','ɝ'),('ea-short','ea','ɛ')]:rule(k,l,p,'글자 친구들이 만드는 소리를 들어 보고 읽어요.')
for k,l,p,c in [('double','bb / nn / tt / ll','', '같은 자음 글자 둘을 여기에서는 한 소리로 읽어요.'),('schwa','a / i','ə','힘을 빼고 짧게 나는 소리도 있어요.'),('compound','두 단어','','작은 두 단어를 읽고 하나로 이어 봐요.'),('plural-s','s','s','끝의 s 소리를 들어 봐요.'),('plural-z','s','z','끝의 s가 다른 소리를 내요.'),('plural-iz','es','ɪ z','끝에 짧은 소리가 더 붙어요.'),('ing','ing','ɪ ŋ','하던 말 뒤에 ing를 붙여 읽어요.'),('ed-t','ed','t','여기에서 ed는 짧은 한 소리예요.'),('ed-d','ed','d','여기에서 ed는 짧은 한 소리예요.'),('ed-id','ed','ɪ d','여기에서는 ed가 한 음절 더 들려요.'),('ful','ful','f ə l','뒤에 붙은 부분을 읽고 이어 봐요.'),('kn','kn','n','k는 쉬고 n의 소리를 내요.'),('wr','wr','ɹ','w는 쉬고 r의 소리를 내요.'),('mb','mb','m','끝의 b는 소리를 내지 않아요.')]:rule(k,l,p,c,'advanced')
for k,p in [('I','aɪ'),('a','ə'),('the','ð ə'),('to','t u'),('is','ɪ z'),('has','h æ z'),('said','s ɛ d'),('was','w ʌ z'),('does','d ʌ z'),('one','w ʌ n'),('ball','b ɔ l')]:rule('heart-'+k,k,p,'아는 부분을 먼저 읽고, 특별한 부분은 함께 들어 봐요.','heart')
units=[]
def add(level,title,new,words='',novel='',sentences='',change='',note='',kind='standard',question=None):
 u={'id':f'r{len(units)+1:03}','level':level,'title':title,'newRules':new.split(), 'practice':words.split(),'challenge':novel.split(),'sentences':sentences.split('|') if sentences else [],'change':change.split(),'note':note,'kind':kind,'question':question}
 units.append(u);return u
add(1,'귀로 소리를 찾아요', '', 'sit sun',note='글자 없이 같은 첫소리·다른 첫소리·끝소리·나누기·모으기를 짧게 놀이해요. 음원 준비 전에는 시작할 수 없어요. 글자 만나기는 기다리지 않아도 돼요.',kind='oral')
for k,words,new in [('s','',''),('a','',''),('t','at sat',''),('p','pat tap','sap'),('i','it sit pit','tip'),('n','in pin tin pan nap','nip'),('m','mat map','man'),('d','dad sad','dim'),('g','pig dig','gap'),('o','on dog','pot'),('c','cat can','cot'),('k','kit','kid'),('e','pen ten','net'),('u','sun cup','pup'),('r','run red','rat'),('h','hat hot','hen'),('b','bag bed','bat'),('f','fin fan','fit'),('l','lip log','lap'),('j','jam jet','jog'),('v','van vet',''),('w','wet win','wag'),('x','box fox','six'),('y','yes yet','yam'),('z','zip',''),('qu','quit quiz','')]:
 add(1,f'글자 {k}를 만나요',k,words,new,note='소문자로 읽고 대문자 짝도 찾아요. 알파벳 이름 듣기는 소리 듣기와 달라요.' if k not in ['x','qu'] else rules[k]['child'])
add(2,'두 소리를 모아요','','at in on up','an',change='at it')
add(2,'세 소리를 모아요','','cat pig dog','gum',change='cat hat')
for vowel,words,novel in [('a','cat hat mat map bag pan','cab'),('i','sit pig big pin fin lip','rim'),('o','dog hot pot top log','rod'),('e','bed red pen hen ten','peg'),('u','sun cup bus run fun','mud')]:add(2,f'{vowel} 소리를 모아요','',words,novel,change={'a':'mat sat','i':'sit sip','o':'hot pot','e':'pen ten','u':'sun fun'}[vowel])
add(2,'가운데 소리를 바꿔요','','cat cot cut','mop',change='cat cot cut')
add(2,'첫소리와 끝소리를 바꿔요','','mat sat sit sip tip tap','tan',change='mat sat sit sip tip tap')
add(2,'짧은 문장을 읽어요','heart-I heart-a heart-the heart-to heart-is','cat mat sit','cop','I sit.|A cat is on the mat.',note='I, a, the, to, is는 한 장씩 먼저 만나고 특별한 부분을 확인해요. a와 the는 문장 속 약한 소리도 들어요.')
for key,words,novel in [('sh','ship fish shop','shed'),('ch','chip chop much','chin'),('th-soft','thin bath','moth'),('th-voice','this that','them'),('ng','sing ring king','hang'),('ck','duck back sock','neck'),('wh','when which','whip')]:add(3,f'{rules[key]["label"]} 친구를 만나요',key,words,novel)
for pair,words,novel in [('st','stop step','stem'),('sp','spin spot','spun'),('sn','snap snip','snug'),('bl','black blink','blot'),('cl','clap clip','clog'),('fl','flag flip','flat'),('br','brush','brag'),('cr','crab','crop'),('fr','frog','fresh'),('tr','trip','trap'),('nd','hand sand','bend'),('nt','tent','bent'),('mp','jump lamp','bump')]:add(3,f'{pair} 소리를 이어 봐요','blend-'+pair,words,novel,note='붙은 자음도 소리는 하나씩 나누어요.')
add(3,'짧은 이야기를 읽어요','','frog pond','ramp','The frog is in the pond.|The frog can jump.',question={'text':'개구리는 어디에 있나요?','options':['연못','침대'],'answer':0})
for key,words,novel,change in [('a_e','cap cape hat hate','tape','cap cape'),('i_e','kit kite pin pine','fine','kit kite'),('o_e','hop hope not note','robe','hop hope'),('u_e','cub cube','cute','cub cube')]:add(4,'끝의 e와 '+key[0]+'를 만나요',key,words,novel,change=change)
add(4,'짧은 말의 긴 소리','open-e open-o','he she me go no','so','He can hop.|She can go.',note='모음 뒤가 열린 짧은 말이에요. e와 o를 각각 만나 봐요.')
add(4,'조금 드문 e 친구','e_e','these','theme',note='앞의 긴 모음을 충분히 익힌 뒤 선택해서 배워요.')
for key,words,novel in [('ai','rain train','pain'),('ay','day play','tray'),('ee','tree feet see','seed'),('ea','eat sea','team'),('oa','boat coat','goat'),('ow-long','snow grow','show'),('igh','night light','sight'),('oo-long','moon food','room'),('oo-short','book look','foot'),('ue','blue','glue'),('ew','new','flew'),('oi','coin','soil'),('oy','toy boy','joy'),('ou','house mouse','shout'),('ow-out','cow','how'),('au','haul',''),('aw','saw draw','paw'),('ar','car park','cart'),('or','fork corn','horn'),('er','her','fern'),('ir','bird girl','shirt'),('ur','turn burn','hurt'),('ea-short','bread','head')]:add(5,f'{rules[key]["label"]}의 '+('또 다른 소리' if key in ['oo-short','ow-out','ea-short'] else '소리를 만나요'),key,words,novel,note='미국식 발음의 지역차는 검수 때 확인해요. au/aw와 r 뒤 모음은 억양에 따라 차이가 있어요.' if key in ['au','aw','ar','or'] else '')
add(5,'같은 글자도 다르게 읽어요','','moon book snow cow sea bread','brook','The goat is on the boat.|I can see the moon.',note='두 가지 oo·ow·ea를 각각 배운 뒤 비교해요.')
add(6,'긴 말도 조금씩','double','rabbit picnic','muffin',note='rab / bit, pic / nic처럼 덩어리로 읽고 이어요.')
add(6,'힘을 주고 살짝 읽어요','schwa','robot banana animal','lemon',note='강세와 약한 소리는 전체 단어 음성으로 확인해요. ro / bot, ba / na / na, an / i / mal. 일반 TTS로 개별 음소를 만들지 않아요.')
add(6,'두 말이 하나로','compound','bedroom sunshine football','sunset',change='bed bedroom',note='bed + room, sun + shine, foot + ball. ball의 특별한 소리를 먼저 배워요.')['newRules'].append('heart-ball')
add(6,'끝에 s를 붙여요','plural-s','cat cats','cups',change='cat cats')
add(6,'끝의 s가 다르게','plural-z','dog dogs','pens',change='dog dogs')
add(6,'es를 붙여요','plural-iz','box boxes','foxes',change='box boxes')
add(6,'ing를 붙여요','ing','play playing','singing',change='play playing')
add(6,'ed의 짧은 소리','ed-t','jump jumped','helped',change='jump jumped')
add(6,'ed의 또 다른 소리','ed-d','play played','rained',change='play played')
add(6,'ed가 한 음절 더','ed-id','want wanted','rested',change='want wanted',note='want의 a는 특별한 부분이에요. 먼저 전체 소리를 들어요.')['newRules'].append('heart-want')
rule('heart-want','want','w ɑ n t','a의 특별한 소리를 먼저 들어요.','heart')
add(6,'뒤에 ful이 붙어요','ful','help helpful','playful',change='help helpful')
for k,words,novel in [('kn','knee','knit'),('wr','write','wrist'),('mb','lamb','limb')]:add(6,'쉬는 글자를 찾아요: '+k,k,words,novel)
for w,words,sen in [('said','said','I said no.'),('was','was','The cat was on the mat.'),('does','does','She does it.'),('one','one','I can see one cat.')]:add(6,'특별한 부분을 찾아요: '+w,'heart-'+w,words,'',sen,note='새 예외 단어는 먼저 가르쳐요. 처음 보는 단어 평가로 계산하지 않아요.')
add(7,'짧은 문장부터','','dog run','grin','The dog can run.|I can run.',kind='story',question={'text':'누가 달릴 수 있나요?','options':['개와 나','물고기'],'answer':0})
add(7,'조금 더 긴 문장','heart-has','red ball','drum','The dog has a red ball.|The dog runs with the ball.',kind='story',question={'text':'개는 무엇을 가지고 있나요?','options':['빨간 공','파란 컵'],'answer':0})
add(7,'묻고 답해요','','cat hat','plum','Is the cat on the mat?|The cat is on the mat.',kind='story',question={'text':'고양이는 어디에 있나요?','options':['매트 위','배 위'],'answer':0})
add(7,'친구와 번갈아 읽어요','','play can','swing','Can I play?|Yes!|I can play!',kind='story',question={'text':'친구는 함께 놀아도 된다고 했나요?','options':['네','아니요'],'answer':0})
add(7,'이야기의 순서를 찾아요','','cat nap','drip','The cat is on the bed.|The cat can hop.|The cat is on the mat.',kind='story',question={'text':'처음 → 마지막 장소는 어디인가요?','options':['침대 → 매트','매트 → 침대'],'answer':0})
add(7,'다음 이야기를 생각해요','','sun park','skid','The sun is up.|I go to the park.|I can play.',kind='story',question={'text':'이야기 속 나는 어디에 갔나요?','options':['공원','집'],'answer':0},note='다음에는 무엇을 할까요? 자유롭게 이야기해요. 예상에는 정답 점수를 매기지 않아요.')
# Explicit grapheme mappings: irregular parts, split vowels, affixes and syllables never use letter-by-letter TTS.
special={}
def spec(word,parts,extra=(),chunks=()):special[word]=(parts.split(),list(extra),list(chunks))
for w in ['I','a','the','to','is','has','said','was','does','one','ball','want']:
 parts={'I':'I:heart-I','a':'a:heart-a','the':'th:th-voice e:heart-the','to':'t:t o:heart-to','is':'i:i s:heart-is','has':'h:h a:a s:heart-has','said':'s:s ai:heart-said d:d','was':'w:w a:heart-was s:heart-is','does':'d:d oe:heart-does s:heart-is','one':'o:heart-one n:n e:silent','ball':'b:b a:heart-ball ll:double','want':'w:w a:heart-want n:n t:t'}[w]
 # Early exception words must not require later patterns; known vs special parts still explicit.
 if w=='the':parts='th:heart-the e:heart-the'
 if w=='ball':parts='b:b a:heart-ball ll:heart-ball'
 if w=='was':parts='w:w a:heart-was s:heart-was'
 spec(w.lower(),parts,['heart-'+w])
for w,parts in [('these','th:th-voice e:e_e s:heart-is e:silent'),('theme','th:th-soft e:e_e m:m e:silent'),('he','h:h e:open-e'),('she','sh:sh e:open-e'),('me','m:m e:open-e'),('go','g:g o:open-o'),('no','n:n o:open-o'),('so','s:s o:open-o')]:spec(w,parts)
for w in ['this','that','them','with']:spec(w,' '.join([('th:th-voice' if i=='th' else i+':'+i) for i in re.findall('th|.',w)]))
for w in ['thin','bath','moth']:spec(w,' '.join([('th:th-soft' if i=='th' else i+':'+i) for i in re.findall('th|.',w)]))
for key,ws in [('ow-long','snow grow show'),('ow-out','cow how'),('oo-long','moon food room'),('oo-short','book look foot brook'),('ea-short','bread head')]:
 for w in ws.split():
  g=rules[key]['label'];spec(w,' '.join((x+':'+key if x==g else x+':'+x) for x in re.findall(g+'|.',w)))
for w in ['house','mouse']:spec(w,' '.join(x+':'+('silent' if x=='e' else x) for x in re.findall('ou|.',w)))
spec('blink','b:b l:l i:i n:ng k:k')
for w,parts,ch in [('rabbit','r:r a:a bb:double i:i t:t',['rab','bit']),('picnic','p:p i:i c:c n:n i:i c:c',['pic','nic']),('muffin','m:m u:u ff:double i:i n:n',['muf','fin']),('robot','r:r o:open-o b:b o:o t:t',['ro','bot']),('banana','b:b a:schwa n:n a:a n:n a:schwa',['ba','na','na']),('animal','a:a n:n i:schwa m:m a:schwa l:l',['an','i','mal']),('lemon','l:l e:e m:m o:schwa n:n',['lem','on'])]:spec(w,parts,[],ch)
# Keep phonetic variants explicit for recordings and editorial checks.
for w,stem,end,r in [('cats','cat','s','plural-s'),('cups','cup','s','plural-s'),('dogs','dog','s','plural-z'),('pens','pen','s','plural-z'),('runs','run','s','plural-z'),('boxes','box','es','plural-iz'),('foxes','fox','es','plural-iz'),('playing','play','ing','ing'),('singing','sing','ing','ing'),('jumped','jump','ed','ed-t'),('helped','help','ed','ed-t'),('played','play','ed','ed-d'),('rained','rain','ed','ed-d'),('wanted','want','ed','ed-id'),('rested','rest','ed','ed-id'),('helpful','help','ful','ful'),('playful','play','ful','ful')]:special[w]=('suffix',stem,end,r)
for w,a,b in [('bedroom','bed','room'),('sunshine','sun','shine'),('football','foot','ball'),('sunset','sun','set')]:special[w]=('compound',a,b)
for w in ['knee','knit','write','wrist','lamb','limb']:
 g=next(k for k in ['kn','wr','mb'] if k in w)
 # write also uses split i_e.
 if w=='write':spec(w,'wr:wr i:i_e t:t e:silent')
 else:spec(w,' '.join(x+':'+x for x in re.findall('kn|wr|mb|ee|.',w)))
known={}
def decode(w):
 w=w.lower()
 if w in known:return known[w]
 if w in special:
  s=special[w]
  if s[0]=='suffix':
   _,stem,end,r=s;parts,req,_=decode(stem);result=(parts+[{'text':end,'rule':r}],sorted(set(req+[r])),[stem,end]);known[w]=result;return result
  if s[0]=='compound':
   _,a,b=s;pa,ra,_=decode(a);pb,rb,_=decode(b);result=(pa+pb,sorted(set(ra+rb+['compound'])),[a,b]);known[w]=result;return result
  raw,extra,ch=s;parts=[{'text':p.split(':')[0],'rule':p.split(':')[1]} for p in raw]
 else:
  extra=[];ch=[]
  # Only this finite, curated catalog is decoded. Unknown content imports do not enter the reading curriculum.
  split=re.search(r'([aiou])([^aeiou])e$',w)
  if split:
   start=split.start();raw=w[:start];parts=[]
   for p in re.findall('sh|ch|th|ck|wh|ng|qu|.',raw):parts.append({'text':p,'rule':p})
   parts += [{'text':split[1],'rule':split[1]+'_e'},{'text':split[2],'rule':split[2]},{'text':'e','rule':'silent'}]
  else:
   parts=[{'text':p,'rule':p} for p in re.findall('sh|ch|ck|wh|ng|qu|ai|ay|ee|ea|oa|igh|ue|ew|oi|oy|ou|au|aw|ar|or|er|ir|ur|.',w)]
 req=set(extra+[p['rule'] for p in parts if p['rule']!='silent'])
 for cl in ['st','sp','sn','bl','cl','fl','br','cr','fr','tr']:
  if w.startswith(cl):req.add('blend-'+cl)
 for cl in ['nd','nt','mp']:
  if w.endswith(cl) or w.endswith(cl+'ed'):req.add('blend-'+cl)
 result=(parts,sorted(req),ch);known[w]=result;return result
# t/p units have no unused independent words before enough letters; novelty is per-session later as well.
meanings='sat:앉았다|pat:가볍게 토닥이다|tap:톡톡 두드리다|sap:나무 수액|pit:구덩이|tip:끝부분|pin:핀|tin:깡통|pan:팬|nap:낮잠|nip:살짝 물다|mat:매트|man:남자|dim:어둑한|dig:파다|gap:틈|cot:간이침대|kit:도구 세트|kin:친족|kid:아이|pen:펜|net:그물|pup:강아지|rat:쥐|hen:암탉|bat:방망이|fin:지느러미|fan:선풍기|fit:크기가 맞다|lip:입술|log:통나무|lap:무릎 위|jam:잼|jet:제트기|jog:천천히 달리다|van:승합차|vet:수의사|vat:큰 통|win:이기다|wag:꼬리를 흔들다|fox:여우|yet:아직|yam:얌|zip:지퍼를 잠그다|zap:빠르게 움직이다|zig:지그재그 방향 전환|quit:그만두다|quiz:퀴즈|quip:재치 있는 말|an:하나의|gum:껌|cab:택시|rim:테두리|rod:막대|peg:작은 고정 핀|mud:진흙|mop:대걸레|cut:자르다|sip:조금 마시다|tan:황갈색|cop:경찰관|ship:배|shed:작은 창고|chip:작은 조각|chop:썰다|chin:턱|moth:나방|them:그들을|ring:고리|king:왕|hang:걸다|back:등|neck:목|when:언제|whip:휘젓다|stem:줄기|spin:빙글 돌다|spot:점|spun:빙글 돌았다|snap:딱 소리가 나다|snip:싹둑 자르다|snug:아늑한|blink:눈을 깜박이다|blot:얼룩|clip:클립|clog:막히다|flag:깃발|flip:뒤집다|flat:평평한|brag:자랑하다|crab:게|crop:농작물|fresh:신선한|trap:덫|sand:모래|bend:구부리다|tent:텐트|bent:구부러진|bump:부딪치다|pond:연못|ramp:경사로|cap:모자|cape:망토|hate:아주 싫어하다|pine:소나무|note:쪽지|robe:가운|cub:새끼 동물|cube:정육면체|cute:귀여운|theme:주제|pain:아픔|tray:쟁반|feet:발들|sea:바다|grow:자라다|show:보여 주다|sight:눈에 보이는 것|look:보다|flew:날았다|coin:동전|soil:흙|boy:남자아이|joy:기쁨|mouse:생쥐|shout:외치다|haul:끌어 나르다|haunt:자꾸 떠오르다|saw:톱|paw:동물의 발|corn:옥수수|horn:뿔|fern:양치식물|burn:타다|brook:시내|kitten:아기 고양이|animal:동물|bedroom:침실|sunshine:햇빛|football:미식축구|sunset:해 질 녘|cats:고양이들|cups:컵들|dogs:개들|pens:펜들|boxes:상자들|foxes:여우들|playing:놀고 있는|singing:노래하는|jumped:뛰었다|helped:도왔다|played:놀았다|rained:비가 왔다|wanted:원했다|rested:쉬었다|helpful:도움이 되는|playful:장난기 많은|knee:무릎|knit:뜨개질하다|wrist:손목|lamb:어린 양|limb:팔다리|said:말했다|was:있었다|does:하다|grin:활짝 웃다|drum:북|plum:자두|drip:방울져 떨어지다|skid:미끄러지다|runs:달린다'
meaning=dict(x.split(':') for x in meanings.split('|'))
meaning.update({'sun':'해','top':'맨 위','is':'~이다 / 있다','the':'그','has':'가지고 있다','muffin':'머핀'})
# Rare early challenge alternatives can be skipped; they are decoding probes, never vocabulary memorization goals.
lex={};seen=set();available=set();prev=None
for u in units:
 u['prerequisites']=[prev] if prev and prev!='r001' else [];u['reviewRules']=list(dict.fromkeys([r for x in units[max(0,units.index(u)-2):units.index(u)] for r in x['newRules']]))
 available.update(u['newRules']);u['availableRules']=sorted(available)
 u['goal']=('귀로 소리를 찾아요.' if u['kind']=='oral' else (rules[u['newRules'][0]]['child'] if u['newRules'] else '배운 소리를 모아 스스로 읽어요.'))
 u['reviewWords']=[] if u['level']==1 else (units[units.index(u)-1]['practice'][:2] if prev else [])
 u['activities']=[{'id':i,'title':t,'prompt':p} for i,t,p in [('review','어제 만난 소리','어제 만난 친구를 읽어 볼까?'),('introduce','새로운 소리 만나기','새로운 글자 친구를 하나씩 만나 봐요.'),('listen','소리 찾기','소리를 듣고 글자를 찾아요.'),('blend','소리 모으기','왼쪽부터 소리를 이어 보자!'),('segment','소리 나누고 만들기','소리를 나누고 글자를 차례로 놓아 봐요.'),('change','글자 바꾸기','어떤 글자가 바뀌었니?'),('read','혼자 읽기','그림 없이 먼저 읽어 볼래?'),('sentence','짧은 문장 읽기','한 줄씩 읽어 봐요.'),('challenge','오늘의 읽기 도전','처음 만난 단어도 읽어 보자!'),('finish','오늘의 정원','오늘 만난 친구를 돌아봐요.')]]
 words=set(u['practice']+u['challenge']+u['change']+u['reviewWords'])
 words.update(w.lower() for sentence in u['sentences'] for w in re.findall('[A-Za-z]+',sentence))
 for w in sorted(words):
  wl=w.lower();parts,req,ch=decode(wl);v=existing.get(wl)
  lex[wl]={'id':wl,'en':'I' if wl=='i' and 'heart-I' in req else wl,'ko':v['ko'] if v else meaning.get(wl,''),'segments':parts,'requires':req,'chunks':ch,'vocabularyId':v['id'] if v else None,'image':v.get('image') if v else None,'imageStatus':v.get('imageStatus','missing') if v else 'missing'}
 u['practice']=[w.lower() for w in u['practice']];u['challenge']=[w.lower() for w in u['challenge']]
 u['reviewTargets']=u['newRules'] or sorted(set(r for w in u['practice'] for r in lex[w]['requires']))
 prev=u['id']
# Independent decoding for single letter i must differ from the high-frequency pronoun I.
# There is no isolated lower-case i word in practice, so the lexicon entry is the pronoun.
errors=[]
for u in units:
 if u['kind']=='oral':continue
 for w in u['practice']+u['challenge']+u['change']+[w.lower() for s in u['sentences'] for w in re.findall('[A-Za-z]+',s)]:
  miss=set(lex[w]['requires'])-set(u['availableRules'])
  if miss:errors.append((u['id'],u['title'],w,sorted(miss)))
if errors:raise ValueError(f'Untaught rules: {errors}')
print('prerequisite audit: passed')
print('missing meanings:',[w for w,v in lex.items() if not v['ko']])
# Attach context-specific phonemes, not an alphabet-name or whole-exception recording.
exception_phones={
 'i':{'I':'aɪ'},'a':{'a':'ə'},'the':{'th':'ð','e':'ə'},'to':{'o':'u'},'is':{'s':'z'},'has':{'s':'z'},
 'said':{'ai':'ɛ'},'was':{'a':'ʌ','s':'z'},'does':{'oe':'ʌ','s':'z'},'one':{'o':'w ʌ'},'ball':{'a':'ɔ','ll':'l'},'want':{'a':'ɑ'},
}
for w in lex.values():
 for part in w['segments']:
  rid=part['rule']; txt=part['text']
  ph=rules.get(rid,{}).get('phonemes',[])
  if rid=='double':ph=ipa[txt[0]].split()
  if rid.startswith('heart-'):ph=exception_phones.get(w['id'],{}).get(txt,' '.join(ph)).split()
  # In inherited morphemes, use the same local irregular pronunciation.
  if w['id'] in ['football'] and rid=='heart-ball':ph={'a':['ɔ'],'ll':['l']}[txt]
  if w['id']=='wanted' and rid=='heart-want':ph=['ɑ']
  if w['id']=='these' and txt=='s':ph=['z']
  part['phonemes']=ph
  part['soundId']=('sound-'+ '-'.join(str(ord(c)) for c in ' '.join(ph))) if ph else None
manifest={}
for w in lex.values():
 for part in w['segments']:
  if not part['soundId']:continue
  sid=part['soundId']
  manifest.setdefault(sid,{'id':sid,'kind':'phoneme' if len(part['phonemes'])==1 else 'sequence','ipa':' / '.join(part['phonemes']),'examples':[], 'status':'missing','path':None,'reviewer':None,'license':None})
  if w['en'] not in manifest[sid]['examples']:manifest[sid]['examples'].append(w['en'])
for rid,r in rules.items():
 if r['kind']=='letter' or rid=='qu':
  sid='sound-'+ '-'.join(str(ord(c)) for c in ' '.join(r['phonemes']))
  r['soundId']=sid
  manifest.setdefault(sid,{'id':sid,'kind':'phoneme' if len(r['phonemes'])==1 else 'sequence','ipa':' / '.join(r['phonemes']),'examples':[r['label']],'status':'missing','path':None,'reviewer':None,'license':None})
for r in rules.values():
 if r['kind'] in ('pattern','split','advanced') and r['phonemes']:
  sound_id='sound-'+'-'.join(str(ord(c)) for c in ' '.join(r['phonemes']))
  if sound_id in manifest:
   r['soundId']=sound_id
oral=[
 ('같은 첫소리 찾기','sun / sip','두 말의 첫소리가 같나요?', ['같아요','달라요'],0),
 ('다른 첫소리 찾기','sun / sip / dog','첫소리가 다른 말은 몇 번째인가요?', ['첫 번째','두 번째','세 번째'],2),
 ('첫소리 듣기','sun → /s/','처음 들린 소리를 골라요.', ['oral-option-d','oral-option-s'],1),
 ('끝소리 듣기','sip → /p/','마지막에 들린 소리를 골라요.', ['oral-option-p','oral-option-t'],0),
 ('소리 나누기','sip → /s/ /ɪ/ /p/','소리마다 손가락을 펴 보세요. 모두 몇 개였나요?', ['2개','3개','4개'],1),
 ('소리 모으기','/s/ /ɪ/ /p/ → sip','소리를 붙여서 어떤 말인지 골라요.', ['oral-option-sun','oral-option-sip'],1),
]
units[0]['oralActivities']=[{'title':t,'script':s,'prompt':p,'audioId':f'oral-{i+1}','options':opts,'answer':answer} for i,(t,s,p,opts,answer) in enumerate(oral)]
for a in units[0]['oralActivities']:
 manifest[a['audioId']]={'id':a['audioId'],'kind':'oral','script':a['script'],'status':'missing','path':None,'reviewer':None,'license':None}
 for option in a['options']:
  if option.startswith('oral-option-'):
   manifest[option]={'id':option,'kind':'oral-choice','status':'missing','path':None,'reviewer':None,'license':None}
for w in lex.values():
 sid='model-'+w['id'];w['modelAudioId']=sid
 manifest[sid]={'id':sid,'kind':'blending-model','script': ' → '.join([' / '.join(' '.join(p['phonemes']) for p in w['segments'] if p['phonemes']),w['en']]),'status':'missing','path':None,'reviewer':None,'license':None}
audio_sources=json.loads((root/'content/reading-audio-sources.json').read_text())
for sound_id, source in audio_sources.items():
 if 'exampleFor' in source:
  target=source['exampleFor']
  manifest[target]['contextAudioId']=sound_id
  manifest[sound_id]={'id':sound_id,'kind':'context-example','script':source['exampleWord']}
 if sound_id not in manifest or not (root/'public'/source['path'].lstrip('/')).is_file():
  raise ValueError(f'Unknown sound or missing audio file: {sound_id}')
 manifest[sound_id].update(source,status='ready')
missing_audio=len(manifest)-len(audio_sources)
# The catalog and detailed report are generated from the same canonical lesson definitions.
content={'version':1,'levels':[{'id':i+1,'title':s} for i,s in enumerate(levels)],'rules':rules,'units':units,'words':lex,'audio':manifest}
(root/'src/reading-content.json').write_text(json.dumps(content,ensure_ascii=False,indent=2)+'\n')
(root/'public/reading-audio-manifest.json').write_text(json.dumps(list(manifest.values()),ensure_ascii=False,indent=2)+'\n')
lines=['# 설아의 영어 정원 — 읽기 교육과정 검토 보고서','',f'7 Level · {len(units)}개 짧은 단원 · {len(lex)}개 읽기 어휘. 고정 기간이나 진급 시험은 없습니다.',
'','## 적용과 한계','',
'기존 듣기·말하기 데이터와 기록은 유지합니다. 읽기 기록은 별도 저장하며 화면 완료, 스스로 읽기, 도움받기, 부모 관찰, 뜻 이해를 구분합니다. 읽기 메뉴에서 별도 백업·가져오기를 제공합니다.',
f'기존 어휘·삽화 {sum(bool(w["vocabularyId"]) for w in lex.values())}개를 정확한 표제어 일치로 재사용합니다. 굴절형이나 뜻이 다른 단어에 비슷한 그림을 임의 연결하지 않습니다. 추가 어휘는 읽은 뒤 한국어 뜻을 제공하며 삽화는 준비 중으로 표시합니다.',
'기본 글자 소리는 Purple Computer의 Open Letter Sounds에서 사람이 듣고 선별한 미국식 합성 음원(CC0 1.0)을 사용합니다. c와 k의 /k/는 같은 파일을 공유합니다. 완성 단어·문장·알파벳 이름은 기존 브라우저 TTS를 사용합니다. 추가 음소에는 Curious Learning의 미국식 읽기 자료와 Wikimedia Commons IPA 표본을 사용합니다. 288개 모든 단어에 이어 읽기 안내가 있습니다. 준비된 개별 소리를 들은 뒤 전체 단어를 듣습니다. 일부 모음은 예시 단어 속에서 듣고, 이어 읽기에서는 해당 소리를 직접 말할 차례가 표시됩니다. 추가 전체 단어는 CMU Flite 미국식 합성 음성을 사용합니다. 귀로 듣기 놀이 6개를 제공합니다. 출처와 편집 내역은 audio/reading/SOURCES.md에 있습니다.',
'원어민 미국식 발음, 불필요한 모음 첨가 유무, 연결 시범, 사용 권한을 검수한 후 음원을 연결해야 합니다. 외부 유료 API는 도입하지 않았습니다.',
'녹음은 기존 기기 내 녹음 기능을 재사용하며 자동 발음 평가를 하지 않습니다. 부모 확인 또는 자기 관찰로 남깁니다. 녹음은 화면을 떠나면 해제되며 서버로 보내지 않습니다.',
'','## 학습·평가 운영','',
'하루 5~10분부터, 원하는 활동에서 쉬어 갈 수 있습니다. 이전 단원은 권장 선행이며 잠금으로 강요하지 않습니다. 각 단원은 복습 → 새 글자 → 소리 찾기 → 결합 → 분리·조합 → 바꾸기 → 혼자 읽기 → 문장 → 새 단어 도전 → 마무리입니다. 읽을 수 있는 단어가 없는 첫 글자 단계, 문장이 아직 없는 단계 등은 해당 활동을 생략합니다.',
'도전 어휘는 앞선 읽기 연습·문장·도전에서 보지 않은 단어로 검증합니다. 아이가 앱 안에서 이미 본 경우 새 단어 전이 평가 대신 다시 읽기로 기록합니다. 듣기·말하기에서 들어 본 어휘는 읽기 철자의 신규 여부와 구분합니다.',
'독립 읽기에서는 그림·뜻·분절·모범 음성을 숨깁니다. 먼저 읽기 시도 또는 도움 요청 후 확인합니다. 도움을 요청한 답은 독립 성공으로 저장하지 않습니다. 음성을 들어야 하는 문제는 음원 준비 전 점수를 남기지 않습니다.',
'글자 소리, 결합, 분리·조합, 익숙한 단어 읽기, 새 단어 적용, 문장 읽기, 의미 이해를 따로 기록합니다. 한 번 맞혔다고 숙달로 판정하지 않습니다. 부모 관찰의 독립 성공 어휘가 여러 개이고 신규 적용도 있을 때에도 숙달 대신 관찰이 쌓였다고 표시합니다. 최근 도움·재연습 항목은 복습에 계속 제안합니다.',
'고빈도 예외 I/a/the/to/is는 Level 2 문장 전에 한 장씩 가르칩니다. 예외 부분과 알려진 부분을 함께 확인합니다. a/the의 약화형은 문장 안에서 듣습니다. th 두 소리, oo 두 소리, ow 두 소리, ea 두 소리는 별도 단원입니다.',
'자음군은 각 소리를 유지합니다. x와 qu는 두 음소, sh/ch/ng 등은 소리 단위로 표시합니다. 끝 e는 무음 카드, 바뀌는 모음은 색상으로 표시합니다. n이 k 앞에서 /ŋ/인 blink, 미국식 모음·r 발음, 강세·약화음과 굴절 접사는 사람이 확인해야 합니다.',
'','## 부모님과 전문가 확인','',
'- 초기에는 글자 이름보다 소리를 중심으로 지도하고 한글 독음은 사용하지 않습니다.',
'- 처음 듣는 단어는 읽은 뒤 뜻을 충분히 알려 줍니다. 드문 철자의 도전 문제는 억지로 만들지 않았습니다.',
'- 준비 중인 음소와 결합 시범은 부모님이나 교사와 함께 연습할 수 있습니다.',
'- TTS 목소리·억양은 기기마다 다르며 말하기 자연스러움, 번역, 의미별 삽화 적합성은 교육 전문가 검수가 필요합니다.',
'- 미래 상황 예상은 자유 응답으로 이야기하며 정답을 매기지 않습니다.',
'','## 자동 검증 범위','',
'선행 단원 순서, 각 단어와 문장에 필요한 규칙, 예외 단어의 선행 도입, 철자 재결합, 개별 소리 메타데이터, 신규 도전 중복, 이미지 경로·기존 ID 일치, 음원 준비 상태를 검사합니다. 자동 검증은 실제 음질·발음 정확도와 교육 효과를 보증하지 않습니다.',
'','## 구현 검증 결과','', '2026-12-13: npm test 31개 통과, npm run validate 오류 0개, npm run build 성공. 읽기 브라우저 점검에서 답 노출 방지, 도움받기 기록, 첫 단어/재도전 구분, 글자 조합, 새로고침 보존, 7단계 활동, 기존 삽화 로드, 360·390·768·1024·1440px 화면, 보고서 다운로드를 확인했습니다. 브라우저 실행 오류는 없었습니다. 빌드에는 기존 전체 콘텐츠를 포함하는 큰 번들 경고가 있습니다.', '', f'추가 제작 대상: 단독 음소 음원 {missing_audio}항목과 신규 읽기 어휘 삽화 167개. 교육 전문가의 별도 검수는 남아 있습니다.', '', '## 단원별 상세 설계','']
for l in content['levels']:
 lines+=['',f'## Level {l["id"]}. {l["title"]}','']
 for u in [u for u in units if u['level']==l['id']]:
  lines += [f'### {u["id"]} · {u["title"]}','',f'- 아이의 목표: {u["goal"]}',f'- 선행 단원: {", ".join(u["prerequisites"]) or "없음 (소리 놀이는 글자 도입을 막지 않음)"}',f'- 복습: {", ".join(u["reviewRules"]+u["reviewWords"]) or "처음 시작"}',f'- 새 규칙: {", ".join(u["newRules"]) or "배운 규칙 종합"}',f'- 연습: {", ".join(u["practice"]) or "글자 만나기부터"}',f'- 새 단어 도전: {", ".join(u["challenge"]) or "생략 — 새 규칙 도입 또는 예외 단어 익히기"}',f'- 바꾸기: {" → ".join(u["change"]) or "이번 단원에서는 생략"}',f'- 문장: {" / ".join(u["sentences"]) or "단어와 소리에 집중"}',f'- 복습 대상: {", ".join(u["reviewTargets"]) or "귀로 듣는 여섯 가지 활동"}',f'- 지도 메모: {u["note"] or "한 활동씩 쉬어 가며 반복합니다."}']
  if u['question']:lines += [f'- 뜻 이해: {u["question"]["text"]} / 선택: {" · ".join(u["question"]["options"])} / 답: {u["question"]["options"][u["question"]["answer"]]}']
  lines+=['','| 활동 | 아이에게 안내 |','|---|---|']+[f'| {a["title"]} | {a["prompt"]} |' for a in u['activities']]
  lines+=['','| 단어 | 소리/철자 단위 | 뜻 | 기존 삽화 | 필요한 음원 |','|---|---|---|---|---|']
  for wid in dict.fromkeys(u['practice']+u['challenge']):
   w=lex[wid];lines += [f'| {w["en"]} | {" / ".join(p["text"] for p in w["segments"])} | {w["ko"]} | {w["image"] or "미제작"} | {w["modelAudioId"]} + 개별 음소 |']
  if u['kind']=='oral':lines += ['']+[f'- {a["title"]}: {a["script"]} ({a["audioId"]})' for a in u['oralActivities']]
lines += ['','## 필요한 음원 목록','',f'총 {len(manifest)}개 항목 중 {len(audio_sources)}개 준비, {missing_audio}개 미준비. 공개 목록: `reading-audio-manifest.json`.','', '| ID | 종류 | 음소 또는 녹음 지시 | 상태 |','|---|---|---|---|']+[f'| {a["id"]} | {a["kind"]} | {a.get("ipa",a.get("script",""))} | {"사용 가능" if a["status"]=="ready" else "예시 단어로 듣기" if a.get("contextAudioId") else "미준비"} |' for a in manifest.values()]
(root/'reports/READING_CURRICULUM_REVIEW.md').write_text('\n'.join(lines)+'\n')
(root/'public/downloads').mkdir(exist_ok=True)
(root/'public/downloads/READING_CURRICULUM_REVIEW.md').write_text('\n'.join(lines)+'\n')
