import { useEffect, useRef, useState } from "react";

const MUSIC_URL = "https://archive.org/download/soft-piano/01.mp3";

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.25;
    audio.loop = true;
    const onCanPlay = () => setReady(true);
    audio.addEventListener("canplaythrough", onCanPlay);
    return () => audio.removeEventListener("canplaythrough", onCanPlay);
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  return (
    <>
      <audio ref={audioRef} src={MUSIC_URL} preload="auto" />
      <button
        onClick={toggle}
        title={playing ? "Matikan Musik" : "Putar Musik Latar"}
        className={`
          fixed bottom-5 right-5 z-50 w-11 h-11 rounded-full shadow-lg
          flex items-center justify-center text-lg transition-all duration-300
          border-2
          ${playing
            ? "bg-accent text-primary border-accent/80"
            : "bg-primary text-white/60 border-white/20 hover:border-accent hover:text-accent"
          }
        `}
      >
        {playing ? "🎵" : "🔇"}
      </button>
    </>
  );
}
