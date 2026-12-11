import React, {useEffect, useRef, useState} from 'react';
import {Mic, Square} from 'lucide-react';

function releaseMicrophone(session) {
  clearTimeout(session.timer);
  session.stream?.getTracks().forEach(track => track.stop());
}

export default function RecallRecorder({onStart}) {
  const active = useRef(null);
  const objectUrl = useRef(null);
  const [phase, setPhase] = useState('idle');
  const [audio, setAudio] = useState(null);
  const [error, setError] = useState('');
  const supported = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

  useEffect(() => () => {
    const session = active.current;
    active.current = null;
    if (session) {
      if (session.recorder && session.recorder.state !== 'inactive') session.recorder.stop();
      releaseMicrophone(session);
    }
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  async function start() {
    const session = {chunks: []};
    active.current = session;
    setError('');
    setPhase('requesting');
    try {
      session.stream = await navigator.mediaDevices.getUserMedia({audio: true});
      if (active.current !== session) {
        releaseMicrophone(session);
        return;
      }
      const recorder = new MediaRecorder(session.stream);
      session.recorder = recorder;
      recorder.ondataavailable = event => {
        if (active.current === session && event.data.size) session.chunks.push(event.data);
      };
      recorder.onstop = () => {
        releaseMicrophone(session);
        if (active.current !== session) return;
        active.current = null;
        setPhase('idle');
        if (!session.chunks.length) {
          setError('녹음된 소리가 없어요. 다시 녹음해 주세요.');
          return;
        }
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        const clip = new Blob(session.chunks, {type: recorder.mimeType || session.chunks[0].type});
        objectUrl.current = URL.createObjectURL(clip);
        setAudio(objectUrl.current);
      };
      recorder.onerror = () => {
        if (active.current !== session) return;
        active.current = null;
        releaseMicrophone(session);
        setPhase('idle');
        setError('녹음 중 문제가 생겼어요. 다시 시도해 주세요.');
      };
      onStart();
      recorder.start();
      setPhase('recording');
      session.timer = setTimeout(() => finish(session), 60000);
    } catch (err) {
      releaseMicrophone(session);
      if (active.current !== session) return;
      active.current = null;
      setPhase('idle');
      setError(err.name === 'NotAllowedError'
        ? '브라우저에서 마이크 사용을 허용해 주세요.'
        : '마이크를 사용할 수 없어요. 기기의 연결과 설정을 확인해 주세요.');
    }
  }

  function finish(session) {
    if (!session || session.recorder?.state !== 'recording') return;
    setPhase('stopping');
    session.recorder.stop();
    releaseMicrophone(session);
  }

  if (!supported) return <p className="fine">이 브라우저에서는 녹음을 사용할 수 없어요.</p>;
  return <div className="recall-recorder">
    {phase === 'recording'
      ? <button type="button" className="primary" onClick={() => finish(active.current)}><Square size={15}/> 녹음 끝내기</button>
      : <button type="button" className="outline" disabled={phase !== 'idle'} onClick={start}><Mic size={17}/> {phase === 'requesting' ? '마이크 연결 중' : phase === 'stopping' ? '녹음 준비 중' : audio ? '다시 녹음' : '녹음하기'}</button>}
    {phase === 'recording' && <span role="status">녹음 중 · 최대 1분</span>}
    {error && <span role="alert">{error}</span>}
    {audio && phase === 'idle' && <audio controls preload="metadata" src={audio} aria-label="내 녹음 다시 듣기"/>}
    <small>이 카드에서만 들어볼 수 있어요.</small>
  </div>;
}
