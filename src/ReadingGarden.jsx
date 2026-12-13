import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ChevronLeft, Volume2} from 'lucide-react';
import catalog from './reading-content.json';
import Illustration from './Illustration';
import readingIllustrations from './reading-illustrations.json';
import examples from './reading-example-audio.json';
import {audioReady, loadReading} from './reading-engine';
import {chapters, letters, vowels, consonantPairs, magicE, vowelPairs, lessonWord, extraRules, highlights} from './reading-lessons';
import './reading.css';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const asset = path => import.meta.env.BASE_URL + path.replace(/^\//, '');
const ordinal = ['첫 소리', '두 번째 소리', '세 번째 소리', '네 번째 소리'];
const hasClip = id => id === 'voiced-x' || audioReady(catalog.audio[id]);
const exampleWord = name => lessonWord(name, catalog);
const soundFor = rule => Object.hasOwn(extraRules, rule)
  ? extraRules[rule]
  : catalog.rules[rule]?.soundId;

export default function ReadingGarden({data, speak, stop}) {
  const [chapterId, setChapterId] = useState(null);
  const [category, setCategory] = useState('consonants');
  const [choice, setChoice] = useState(0);
  const [selectedAlphabet, setSelectedAlphabet] = useState('A');
  const [message, setMessage] = useState('');
  const chapter = chapters.find(item => item.id === chapterId);
  const audio = useRef(null);
  const vocabulary = useMemo(() => new Map(data.vocabulary.map(word => [word.en.toLowerCase(), word])), [data]);
  const oldProgress = useMemo(() => loadReading(localStorage, catalog), []);

  function stopAudio() {
    audio.current?.pause();
    audio.current = null;
    stop();
  }

  useEffect(() => () => {
    audio.current?.pause();
    stop();
  }, []);

  function goToChapter(id) {
    stopAudio();
    setMessage('');
    setCategory('consonants');
    setChoice(0);
    setChapterId(id);
  }

  async function playClip(entry) {
    stopAudio();
    setMessage('');
    const clip = new Audio(asset(entry.path));
    audio.current = clip;
    try {
      await clip.play();
    } catch {
      if (audio.current === clip) setMessage('소리를 재생하지 못했어요. 다시 눌러 봐요.');
    }
  }

  function playWord(name) {
    stopAudio();
    setMessage('');
    speak(name);
  }

  function playSound(soundId) {
    const entry = catalog.audio[soundId];
    if (soundId === 'voiced-x') {
      void playClip({path:examples['voiced-x']});
    } else if (audioReady(entry)) {
      void playClip(entry);
    } else {
      stopAudio();
      setMessage('이 소리의 음원을 준비하고 있어요.');
    }
  }

  function exportOldProgress() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(oldProgress, null, 2)], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'seola-reading-progress.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const rows = chapterId === 'letters' ? (category === 'vowels' ? vowels : letters)
    : chapterId === 'consonants' ? consonantPairs : chapterId === 'magic-e' ? magicE : vowelPairs;
  const selectedRow = rows[choice] || rows[0];
  const selectedSound = soundFor(selectedRow?.rule);
  const pronunciation = selectedSound === 'voiced-x' ? 'ɡz'
    : catalog.audio[selectedSound]?.ipa?.replace(/\s*\/\s*/g, '') || catalog.rules[selectedRow?.rule]?.phonemes?.join('');

  return <div className="reading-garden">
    <header className="reading-heading">
      {chapter && <button className="quiet" onClick={() => goToChapter(null)}><ChevronLeft size={18}/> 전체 단원</button>}
      <h1>{chapter?.title || '읽기 정원'}</h1>
      <p>{chapter?.description || '글자를 눌러 소리를 듣고, 단어 속에서 다시 만나 봐요.'}</p>
    </header>
    {!chapter && <>
      <div className="reading-chapters">
        {chapters.map((item, index) => <button key={item.id} className="panel reading-chapter"
          onClick={() => goToChapter(item.id)}>
          <span className="reading-number">{index + 1}</span>
          <span><strong>{item.title}</strong><span>{item.description}</span></span>
        </button>)}
      </div>
      <details className="reading-resources">
        <summary>부모님 자료</summary>
        <div className="row wrap">
          <a className="outline" href={asset('/downloads/READING_GARDEN_GUIDE.md')} download>읽기 과정 안내</a>
          <a className="outline" href={asset('/audio/reading/SOURCES.md')} download>음원 출처</a>
          <button className="outline" onClick={exportOldProgress}>이전 읽기 기록 백업</button>
        </div>
      </details>
    </>}
    {chapterId === 'alphabet' && <section className="panel reading-lesson">
      <div className="reading-alphabet" aria-label="알파벳">
        {[...alphabet].map(letter => <button key={letter} className="outline"
          aria-pressed={selectedAlphabet === letter} lang="en"
          onClick={() => {
            setSelectedAlphabet(letter);
            playSound(soundFor(letter === 'Q' ? 'qu' : letter.toLowerCase()));
          }}>{letter} <small>{letter.toLowerCase()}</small></button>)}
      </div>
      <p className="reading-letter-note">{selectedAlphabet === 'Q'
        ? 'Q는 보통 U와 함께 QU로 읽어요.'
        : selectedAlphabet === 'L' ? 'L 소리만 들으면 흐리게 들릴 수 있어요. lamp의 첫소리와 함께 들어 봐요.'
        : '다른 글자와 만나면 같은 글자도 소리가 달라질 수 있어요.'}</p>
      {selectedAlphabet === 'L' && <button className="outline" onClick={() => playWord('lamp')}><Volume2 size={17}/> lamp 들어보기</button>}
    </section>}
    {chapter && chapterId !== 'alphabet' && <>
      {chapterId === 'letters' && <>
        <div className="reading-picker" aria-label="자음과 모음 선택">
          {[['consonants', '자음 (Consonant)'], ['vowels', '모음 (Vowel)']].map(([id, title]) =>
            <button key={id} className="outline" aria-pressed={category === id} onClick={() => {
              stopAudio();
              setMessage('');
              setChoice(0);
              setCategory(id);
            }}>{title}</button>)}
        </div>
        <p className="reading-letter-note">한글처럼 자음과 모음으로 나눠 볼 수 있어요. 영어에서는 같은 글자가 여러 소리를 낼 수 있어요.</p>
      </>}
      <div className="reading-picker" aria-label="배울 소리">
        {rows.map((row, index) => {
          const earlier = rows.slice(0,index).filter(item => item.label === row.label).length;
          const multiple = rows.filter(item => item.label === row.label).length > 1;
          return <button key={row.rule} className="outline"
            aria-label={multiple ? `${row.label} ${ordinal[earlier]}` : row.label}
            aria-pressed={row === selectedRow} onClick={() => {
              stopAudio();
              setMessage('');
              setChoice(index);
            }}><span lang="en">{row.label}</span>{multiple && <small>{earlier + 1}</small>}</button>;
        })}
      </div>
      <div className="reading-focus">
        <h2 lang="en">{selectedRow.label}</h2>
        {pronunciation && <span className="reading-focus-ipa" lang="en">(/{pronunciation}/)</span>}
        <button className="outline" disabled={!hasClip(soundFor(selectedRow.rule))} onClick={() => playSound(soundFor(selectedRow.rule))}>
          <Volume2 size={17}/> {hasClip(soundFor(selectedRow.rule)) ? '소리 듣기' : '소리 준비 중'}
        </button>
        {chapterId === 'letters' && selectedRow.rule === 'l' && <button className="outline" onClick={() => playWord('lamp')}><Volume2 size={17}/> lamp 들어보기</button>}
        {selectedRow.note && <p>{selectedRow.note}</p>}
        {chapterId === 'magic-e' && <p>끝 e 자체는 소리가 안 나요. 앞 모음의 소리가 어떻게 바뀌는지 들어 봐요.</p>}
      </div>
      <div className="reading-word-grid">
        {selectedRow.words.map((name, index) => {
          const word = exampleWord(name);
          return <WordCard key={name} word={word} item={vocabulary.get(word.id)}
            row={selectedRow} chapter={chapterId} before={selectedRow.before?.[index]}
            onSound={playSound} onWord={playWord} onSilent={() => {
              stopAudio();
              setMessage('이 글자는 여기서 소리가 나지 않아요.');
            }}/>;
        })}
      </div>
    </>}
    <p className="reading-feedback" role="status">{message}</p>
  </div>;
}

function WordCard({word, item, row, chapter, before, onSound, onWord, onSilent}) {
  const meaning = item?.ko || word.ko;
  const existingImage = item?.imageStatus === 'ready' && item.image
    || word.imageStatus === 'ready' && word.image;
  const image = existingImage || readingIllustrations[word.id];
  return <article className="panel reading-word">
    {image && <Illustration path={image} status="ready" alt={meaning}/>}
    {before && <button className="quiet reading-before" onClick={() => onWord(before)}>
      <span lang="en">{before}</span> <Volume2 size={15}/> <span aria-hidden="true">→</span>
    </button>}
    <div className="reading-word-parts" aria-label={word.en}>
      {word.segments.map((segment, index) => {
        const highlight = highlights(segment, row, chapter, index === word.segments.length - 1);
        const silent = segment.rule.startsWith('silent');
        const isolated = hasClip(segment.soundId);
        const label = silent ? '소리 없음' : isolated ? '소리 듣기' : '소리 준비 중';
        return <button key={index} className={highlight ? 'reading-target' : undefined}
          aria-label={`${segment.text} ${label}`} title={label}
          disabled={!silent && !isolated} onClick={() => silent ? onSilent() : onSound(segment.soundId)}>
          <span lang="en">{highlight && chapter === 'letters'
            ? Array.from(segment.text, (letter, position) => letter.toUpperCase() === row.label
              ? <strong className="reading-highlight" key={position}>{letter}</strong>
              : letter)
            : <span className={highlight ? 'reading-highlight' : undefined}>{segment.text}</span>}</span>
        </button>;
      })}
    </div>
    <p>{meaning}</p>
    <button className="outline" onClick={() => onWord(word.en)} aria-label={`${word.en} 전체 듣기`}>
      <Volume2 size={17}/> 단어 듣기
    </button>
  </article>;
}
