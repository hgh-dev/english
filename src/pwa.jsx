import React, {useEffect, useState} from 'react';

export function registerServiceWorker() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(error => console.warn('English Garden service worker registration failed', error));
  }
}

export function InstallApp({active}) {
  const [prompt, setPrompt] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  );

  useEffect(() => {
    const onPrompt = event => {
      event.preventDefault();
      setPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
      setShowHelp(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt) {
      setShowHelp(value => !value);
      return;
    }
    setPrompt(null);
    try {
      await prompt.prompt();
    } catch {
      setShowHelp(true);
    }
  }

  if (installed || !active) return null;
  return <section className="app-install" aria-label="앱 설치">
    <button className="outline" onClick={install}>앱 설치</button>
    {showHelp && <p className="fine" role="status">
      Android Chrome에서는 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요.
      iPhone이나 iPad에서는 Safari의 공유 메뉴에서 ‘홈 화면에 추가’를 선택하세요.
    </p>}
  </section>;
}
