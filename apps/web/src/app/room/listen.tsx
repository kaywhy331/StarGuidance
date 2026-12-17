import { useEffect, useState } from "react";
import { Icon } from "./icons";

// Never ask an online browser voice to speak a private consultation.
export function Listen({ paragraphs }: { paragraphs: string[] }) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const update = () =>
      setVoice(synth.getVoices().find((v) => v.localService && v.lang.startsWith("en")));
    update();
    synth.addEventListener("voiceschanged", update);
    return () => {
      synth.removeEventListener("voiceschanged", update);
      synth.cancel();
    };
  }, []);
  if (!voice) return null;
  if (failed) return <small role="status">Voice unavailable</small>;
  function toggle() {
    const synth = window.speechSynthesis;
    if (playing) {
      synth.cancel();
      setPlaying(false);
      return;
    }
    if (!voice) return;
    setPlaying(true);
    paragraphs.forEach((p, index) => {
      const utterance = new SpeechSynthesisUtterance(p);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.92;
      utterance.onend = () => {
        if (index === paragraphs.length - 1) setPlaying(false);
      };
      utterance.onerror = (e) => {
        if (e.error === "canceled" || e.error === "interrupted") return;
        setFailed(true);
        setPlaying(false);
        synth.cancel();
      };
      synth.speak(utterance);
    });
  }
  return (
    <button onClick={toggle} aria-pressed={playing}>
      <Icon name="sound" size={17} />
      {playing ? "Stop" : "Listen"}
    </button>
  );
}
