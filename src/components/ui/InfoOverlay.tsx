import { X } from "lucide-react";
import { useEffect, useRef } from "react";

type InfoOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export function InfoOverlay({ open, onClose }: InfoOverlayProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const layer = dialog.parentElement;
    const background = Array.from(layer?.parentElement?.children ?? [])
      .filter((element): element is HTMLElement => element instanceof HTMLElement && element !== layer)
      .map(element => ({ element, wasInert: element.inert }));
    background.forEach(({ element }) => { element.inert = true; });
    closeRef.current?.focus({ preventScroll: true });

    const keepFocusInside = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]'))
        .filter(element => element.tabIndex >= 0 && !element.closest('[inert]') && element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement as HTMLElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", keepFocusInside, true);
    return () => {
      window.removeEventListener("keydown", keepFocusInside, true);
      background.forEach(({ element, wasInert }) => { element.inert = wasInert; });
      if (previousFocus?.isConnected && !previousFocus.closest('[inert]')) previousFocus.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal-layer" onPointerDown={event => { if (event.target === event.currentTarget && event.button === 0) onClose(); }}>
      <section
        ref={dialogRef}
        className="info-overlay"
        tabIndex={-1}
        aria-modal="true"
        role="dialog"
        aria-label="Garden information"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="icon-button close-button" onClick={onClose} aria-label="Close garden information" title="Close">
          <X size={17} />
        </button>
        <p className="eyebrow">The living archive</p>
        <h2>A filmography, cultivated.</h2>
        <p>
          Every film grows exactly once. Primary genre determines its family; a curated palette gives it color; source material
          draws its veins; IMDb votes set flower-head size; runtime sets stem height; your rating opens the petals; and personal impact extends the roots and adds faint particles around a selected flower.
        </p>
        <div className="garden-legend" aria-label="Garden mapping legend">
          <div><span>Opening</span><p>Your rating</p></div>
          <div><span>Head size</span><p>IMDb votes</p></div>
          <div><span>Stem height</span><p>Runtime</p></div>
          <div><span>Roots & particles</span><p>Personal impact</p></div>
          <div><span>Form</span><p>Primary genre</p></div><div><span>Veins</span><p>Source material</p></div>
        </div>
        <p className="info-footnote">
          Choose a title from the index or select its flower. Use the arrows to move through the archive and Escape to
          release a focused film.
        </p>
        <a className="film-lab-link" href="#/lab" onClick={onClose}>Open the flower lab: sandbox, mappings & all data ↗</a>
      </section>
    </div>
  );
}
