import { X } from "lucide-react";
import { useEffect } from "react";

type InfoOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export function InfoOverlay({ open, onClose }: InfoOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", closeOnEscape, true);
    return () => window.removeEventListener("keydown", closeOnEscape, true);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="modal-layer" onPointerDown={onClose}>
      <section
        className="info-overlay"
        aria-modal="true"
        role="dialog"
        aria-label="Garden information"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <button type="button" className="icon-button close-button" onClick={onClose} aria-label="Close garden information" title="Close">
          <X size={17} />
        </button>
        <p className="eyebrow">The living archive</p>
        <h2>A filmography, cultivated.</h2>
        <p>
          Every film grows exactly once. Genre determines its botanical family; country informs its color; runtime shapes
          height; personal rating opens the bloom; and personal impact travels through the roots and lingering light.
        </p>
        <div className="garden-legend" aria-label="Garden mapping legend">
          <div><span>Bloom</span><p>Personal rating</p></div>
          <div><span>Roots</span><p>Personal impact</p></div>
          <div><span>Form</span><p>Film metadata</p></div>
        </div>
        <p className="info-footnote">
          Choose a title from the index or select its flower. Use the arrows to move through the archive and Escape to
          release a focused film.
        </p>
      </section>
    </div>
  );
}
