import React, {useEffect, useRef, useState} from 'react';
import {Mic, Play, Square} from 'lucide-react';

function releaseMicrophone(session) {
  clearTimeout(session.timer);
  session.stream?.getTracks().forEach(track => track.stop());
}

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export default function RecallRecorder({onStart}) {
  const active = useRef(null);
  const objectUrl = useRef(null);
  const [phase, setPhase] = useState('idle');
  const [recordingElapsed, setRecordingElapsed] = useState(0);
  const player = useRef(null);
  const [audio, setAudio] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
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

  useEffect(() => {
    if (phase !== 'recording') return;
    const startedAt = active.current.startedAt;
    const timer = window.setInterval(() => {
      setRecordingElapsed(Math.floor((performance.now() - startedAt) / 1000));
    }, 200);
    return () => window.clearInterval(timer);
  }, [phase]);

  async function start() {
    player.current?.pause();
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
        setElapsed(0);
        setDuration(((session.endedAt ?? performance.now()) - session.startedAt) / 1000);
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
      session.startedAt = performance.now();
      setRecordingElapsed(0);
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
    session.endedAt = performance.now();
    session.recorder.stop();
    releaseMicrophone(session);
  }

  async function togglePlayback() {
    const element = player.current;
    if (!element) return;
    if (!element.paused) {
      element.pause();
      element.currentTime = 0;
      setElapsed(0);
      return;
    }
    setError('');
    onStart();
    try {
      await element.play();
    } catch {
      setError('녹음을 재생할 수 없어요. 다시 녹음해 주세요.');
    }
  }

  if (!supported) return <p className="fine">이 브라우저에서는 녹음을 사용할 수 없어요.</p>;
  const recording = phase === 'recording';
  const recordLabel = recording ? '녹음 끝내기' : audio ? '다시 녹음' : '녹음하기';
  return <div className="recall-recorder">
    <div className="recall-recorder-buttons">
      <button type="button" className={`speak-icon recall-round-button${recording ? ' is-recording' : ''}`}
        disabled={phase === 'requesting' || phase === 'stopping'}
        aria-label={recordLabel} aria-pressed={recording} title={recordLabel}
        onClick={recording ? () => finish(active.current) : start}>
        <Mic size={30} aria-hidden="true"/>
      </button>
      {audio && phase === 'idle' && <button type="button" className="speak-icon recall-round-button"
        aria-label={playing ? '재생 정지' : '녹음 재생'} title={playing ? '재생 정지' : '녹음 재생'}
        onClick={togglePlayback}>
        {playing ? <Square size={25} aria-hidden="true"/> : <Play size={25} aria-hidden="true"/>}
      </button>}
    </div>
    {audio && <audio key={audio} ref={player} hidden preload="metadata" src={audio}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={() => {setPlaying(false);if (player.current) player.current.currentTime = 0;setElapsed(0);}}
      onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}
      onDurationChange={event => {
        const seconds = event.currentTarget.duration;
        if (Number.isFinite(seconds) && seconds > 0) setDuration(seconds);
      }}/>}
    {recording && <div className="recall-recording-time">
      <span role="status">녹음 중</span> <time>{formatTime(recordingElapsed)}</time>
    </div>}
    {playing && <span className="recall-playback-time" aria-label="경과 시간 / 전체 재생시간">
      {formatTime(elapsed)} / {formatTime(duration)}
    </span>}
    {phase === 'requesting' && <span role="status">마이크 연결 중</span>}
    {error && <span role="alert">{error}</span>}
  </div>;
}
