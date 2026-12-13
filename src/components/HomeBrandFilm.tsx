'use client';

import { useRef, useState } from 'react';
import styles from './HomeBrandFilm.module.css';

const film = '/media/roboskin-intelligence-in-contact.mp4';

export default function HomeBrandFilm() {
  const player = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  function playFilm() {
    const video = player.current;
    if (!video) return;
    setStarted(true);
    video.src = film;
    void video.play().catch(() => {
      // Native controls remain available if the browser declines scripted playback.
    });
    requestAnimationFrame(() => video.focus({ preventScroll: true }));
  }

  return (
    <section id="brand-film" className={styles.film} aria-labelledby="brand-film-heading">
      <div className="container-shell">
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className="quiet-label">RoboSkin.ai brand film</p>
            <h2 id="brand-film-heading">Intelligence, in contact.</h2>
            <p>A short visual study of a robotic fingertip, a layered tactile surface, and the signal that contact can produce.</p>
            <p id="brand-film-note" className={styles.note}>22.5 seconds · Original score, no dialogue · Concept imagery and illustrative signals, not experimental footage or measured data.</p>
            {failed && <p role="status">The player couldn’t load this film. <a href={film}>Open the MP4</a>.</p>}
            <noscript><p><a href={film}>Open the brand film (MP4)</a></p></noscript>
          </div>

          <div className={styles.stage}>
            {!started && (
              <button type="button" className={styles.play} onClick={playFilm} aria-describedby="brand-film-note">
                <span className={styles.playLabel}>Play brand film</span>
              </button>
            )}
            <video ref={player} className={styles.player} hidden={!started} tabIndex={0} controls playsInline preload="none"
              aria-label="Intelligence, in contact, RoboSkin.ai brand film" aria-describedby="brand-film-note"
              onError={() => setFailed(true)}>
              <track kind="captions" src="/media/roboskin-intelligence-in-contact.en.vtt" srcLang="en" label="English" />
            </video>
          </div>
        </div>
      </div>
    </section>
  );
}
