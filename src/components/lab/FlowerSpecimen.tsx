import { Component, Suspense, useId, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Focus, Minus, Plus, RotateCcw, Scan, Sprout } from "lucide-react";
import { ACESFilmicToneMapping } from "three";
import { StudyPlant } from "../plants/StudyPlant";
import type { Film } from "../../types/film";
import type { FlowerTraits } from "../../lib/flowerMapping";
import { familyGuide, specimenMeasures } from "../../lib/mappingGuide";
import { SpecimenActivity, SpecimenCamera, type SpecimenCameraHandle } from "./SpecimenScene";
import { cameraKeyCommands, specimenHeadExtent, type SpecimenView } from "./specimenCamera";
import { useSpecimenActivity } from "./useSpecimenActivity";

function SpecimenFallback({ onRetry, interrupted = false }: { onRetry?: () => void; interrupted?: boolean }) {
  return <div className="specimen-fallback"><Scan size={28} aria-hidden="true" /><p role="status">{interrupted ? "The graphics connection was interrupted." : "The 3D preview is unavailable."} All inputs and results remain available below.</p>{onRetry && <button type="button" className="lab-button" onClick={onRetry}>Retry 3D preview</button>}</div>;
}

class SpecimenBoundary extends Component<{ children: ReactNode; onRetry: () => void; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? <SpecimenFallback onRetry={this.props.onRetry} /> : this.props.children; }
}

export function FlowerSpecimen({ film, visuals, webglAvailable }: { film: Film; visuals: FlowerTraits; webglAvailable: boolean }) {
  const [view, setView] = useState<SpecimenView>("flower");
  const [emphasize, setEmphasize] = useState(false);
  const [cameraVersion, setCameraVersion] = useState(0);
  const [rendererVersion, setRendererVersion] = useState(0);
  const [failed, setFailed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const camera = useRef<SpecimenCameraHandle>(null);
  const instructionsId = useId();
  const { active, reducedMotion } = useSpecimenActivity(viewport);
  const available = webglAvailable && !failed && !contextLost;
  const rendering = active && available;
  const retry = () => { setFailed(false); setContextLost(false); setRendererVersion(version => version + 1); };
  const measures = specimenMeasures(film, visuals);
  return <div className="specimen-panel">
    <div className="specimen-toolbar"><span><span className="live-dot" /> {available ? "Live flower" : "3D unavailable"}</span><div>{(["flower", "detail", "roots"] as SpecimenView[]).map(item => <button key={item} type="button" disabled={!available} className={view === item ? "is-active" : ""} aria-pressed={view === item} onClick={() => setView(item)}>{item === "detail" ? <Focus size={14} /> : <Sprout size={14} />}{item === "flower" ? "Whole" : item === "detail" ? "Petals" : "Roots"}</button>)}<button type="button" disabled={!available} onClick={() => setCameraVersion(value => value + 1)} aria-label="Reset 3D camera"><RotateCcw size={15} /></button></div></div>
    <div ref={viewport} className="specimen-viewport" role="group" tabIndex={available ? 0 : -1} aria-describedby={instructionsId} aria-label={available ? `Interactive ${familyGuide[visuals.family].name} for ${film.title}: ${measures.petalsLabel}, ${measures.leaves} leaves, stem height ${visuals.stemHeight.toFixed(2)} scene units.` : `3D preview unavailable for ${film.title}.`} onKeyDown={event => {
      if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || !available) return;
      const command = cameraKeyCommands[event.key];
      if (command) { event.preventDefault(); camera.current?.move(command); }
    }}>
      {webglAvailable ? <SpecimenBoundary key={rendererVersion} onRetry={retry} onFailure={() => setFailed(true)}><Canvas camera={{ position: [3, 3, 4], fov: 36 }} frameloop={!rendering ? "never" : view === "roots" && !reducedMotion ? "always" : "demand"} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => { gl.toneMapping = ACESFilmicToneMapping; }}>
        <ambientLight intensity={.45} /><hemisphereLight args={["#ffffff", "#345044", .65]} /><directionalLight position={[3, 7, 5]} intensity={1.4} color="#fff9f0" /><directionalLight position={[-4, 3, -3]} intensity={.5} color="#e4edff" />
        <Suspense fallback={null}><StudyPlant key={String(reducedMotion)} film={film} traits={visuals} roots={view === "roots"} emphasize={emphasize} />{view !== "detail" && <gridHelper args={[12, 24, "#294839", "#172e23"]} position-y={-.035} />}</Suspense>
        <SpecimenCamera ref={camera} filmId={film.id} version={cameraVersion} height={visuals.stemHeight} headExtent={specimenHeadExtent(visuals)} view={view} reducedMotion={reducedMotion} />
        <SpecimenActivity traits={visuals} emphasize={emphasize} view={view} active={rendering} reducedMotion={reducedMotion} onContextLost={setContextLost} />
      </Canvas></SpecimenBoundary> : <SpecimenFallback />}
      {contextLost && <div className="specimen-recovery" style={{ position: "absolute", inset: 0 }}><SpecimenFallback interrupted onRetry={retry} /></div>}
      {available && <><div className="specimen-label"><span>BOTANICAL FAMILY</span><strong>{familyGuide[visuals.family].name}</strong><small>{visuals.form.name} · {familyGuide[visuals.family].shape}</small></div>
      <div className="specimen-scale">{visuals.stemHeight.toFixed(2)} u<span>runtime → stem</span></div></>}
    </div>
    <div className="specimen-camera-controls" role="group" aria-label="3D camera controls">{([
      ["left", "Rotate left", ArrowLeft], ["right", "Rotate right", ArrowRight], ["up", "Rotate up", ArrowUp], ["down", "Rotate down", ArrowDown], ["in", "Zoom in", Plus], ["out", "Zoom out", Minus],
    ] as const).map(([command, label, Icon]) => <button type="button" key={command} className="lab-button" disabled={!available} aria-label={label} title={label} onClick={() => camera.current?.move(command)}><Icon size={14} aria-hidden="true" /></button>)}</div>
    <div className="specimen-caption"><span id={instructionsId}>Drag or arrow keys to rotate · Scroll or +/− to zoom · Home resets</span><button type="button" disabled={!available} className="vein-inspect-toggle" aria-pressed={emphasize} onClick={() => { setEmphasize(value => !value); setView("detail"); }}><Focus size={14} />{emphasize ? "Natural veins" : "Highlight veins"}</button></div>
    <div className="specimen-caption"><span>View fits the flower; compare height using scene units.</span></div>
    <div className="specimen-measures"><div><span>Petal structure</span><strong>{measures.petalsLabel}</strong></div><div><span>IMDb → head scale</span><strong>{visuals.headScale.toFixed(2)}×</strong></div><div><span>Impact → roots & sparkles</span><strong>{visuals.rootBranches} roots · {visuals.particleCount} motes</strong></div></div>
  </div>;
}
