import { ArrowDownRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type EntrySequenceProps = {
  onBegin: () => void;
  onComplete: () => void;
};

export function EntrySequence({ onBegin, onComplete }: EntrySequenceProps) {
  const [ready, setReady] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [exiting, setExiting] = useState(false);
  const exitTimer = useRef<number>();

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 420);
    return () => {
      window.clearTimeout(timer);
      if (exitTimer.current) window.clearTimeout(exitTimer.current);
    };
  }, []);

  const enter = () => {
    if (exiting) return;
    setExiting(true);
    onBegin();
    exitTimer.current = window.setTimeout(onComplete, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1450);
  };

  return (
    <section className={`entry-sequence ${exiting ? "is-exiting" : ""}`} aria-label="Garden Lumiere entry">
      <div className="entry-portal-glow" aria-hidden="true" />
      <div className="entry-rule entry-rule-top" aria-hidden="true" />
      <div className="entry-rule entry-rule-bottom" aria-hidden="true" />
      <div className={`entry-copy ${ready ? "is-ready" : ""}`}>
        <p className="eyebrow">A cinematic herbarium / 001-100</p>
        <h1>
          <span>Garden</span>
          <span>Lumière</span>
        </h1>
        <div className="entry-footer">
          <p>One hundred films, remembered as a living nocturnal garden.</p>
          <button type="button" className="primary-button" onClick={enter} disabled={exiting}>
            {exiting ? "Entering…" : "Enter the garden"}
            <ArrowDownRight size={17} />
          </button>
        </div>
      </div>
      <p className="entry-edition" aria-hidden="true">Personal film archive / 2025</p>
    </section>
  );
}
