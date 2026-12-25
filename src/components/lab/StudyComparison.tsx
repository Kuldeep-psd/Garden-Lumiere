import { Component, Suspense, useEffect, useId, useMemo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { ACESFilmicToneMapping, Vector3 } from "three";
import { LegacyFilmPlant } from "../plants/LegacyFilmPlant";
import { StudyPlant } from "../plants/StudyPlant";
import type { Film } from "../../types/film";
import type { StudyTraits } from "../../lib/flowerStudies";
import { visualForFilm } from "../../lib/mappings";
import { familyGuide } from "../../lib/mappingGuide";
import { renderSettings } from "../../lib/performance";
import { cameraKeyCommands, moveSpecimenCamera, type CameraCommand } from "./specimenCamera";
import { SpecimenActivity } from "./SpecimenScene";
import { useSpecimenActivity } from "./useSpecimenActivity";

export type StudyView = "flower" | "detail" | "roots";
type Pose = { position: Vector3; target: Vector3; fitRadius?: number };
type CameraLink = { busy: boolean; members: Map<string, (pose: Pose) => void>; commands: Map<string, (command: CameraCommand) => void> };
const placement = { position: new Vector3(), rotation: 0, cluster: "study", pathIndex: 0 };
const noop = () => {};

class ModelBoundary extends Component<{ children: ReactNode; onRetry: () => void; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? <div className="study-model-fallback"><p role="status">3D could not start. The comparison and data remain available below.</p><button type="button" className="lab-button" onClick={this.props.onRetry}>Retry 3D preview</button></div> : this.props.children; }
}

function LinkedCamera({ side, link, pose, reducedMotion }: { side: string; link: CameraLink; pose: Pose; reducedMotion: boolean }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, invalidate, size } = useThree();
  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) return;
    const apply = (next: Pose) => {
      const orbit = controls.current;
      if (!orbit) return;
      const damping = orbit.enableDamping;
      orbit.enableDamping = false; orbit.update();
      orbit.maxDistance = Math.max(40, next.position.distanceTo(next.target) * 1.25);
      camera.position.copy(next.position); orbit.target.copy(next.target); orbit.update();
      orbit.enableDamping = damping; invalidate();
    };
    link.members.set(side, apply);
    link.commands.set(side, command => { if (controls.current) moveSpecimenCamera(controls.current, command); invalidate(); });
    link.busy = true;
    const offset = pose.position.clone().sub(pose.target);
    if (pose.fitRadius) {
      const halfAngle = Math.atan(Math.tan(Math.PI / 10) * Math.min(1, size.width / size.height));
      offset.setLength(Math.max(offset.length(), pose.fitRadius / Math.sin(halfAngle) * 1.04));
    }
    apply({ target: pose.target, position: pose.target.clone().add(offset) });
    controls.current?.saveState();
    link.busy = false;
    return () => { link.members.delete(side); link.commands.delete(side); };
  }, [camera, invalidate, link, pose, side, size.width, size.height]);
  return <OrbitControls ref={controls} makeDefault minDistance={1.2} minPolarAngle={0.1} maxPolarAngle={Math.PI * 0.49} enablePan={false} enableDamping={!reducedMotion} onChange={() => {
    if (link.busy || !controls.current) return;
    link.busy = true;
    const next = { position: camera.position.clone(), target: controls.current.target.clone() };
    link.members.forEach((apply, id) => { if (id !== side) apply(next); });
    link.busy = false;
  }} />;
}

export function StudyComparison({ film, draft, traits, view, emphasize, reset, webglAvailable }: { film: Film; draft: Film; traits: StudyTraits; view: StudyView; emphasize: boolean; reset: number; webglAvailable: boolean }) {
  const original = useMemo(() => visualForFilm(film), [film]);
  const link = useMemo<CameraLink>(() => ({ busy: false, members: new Map(), commands: new Map() }), []);
  const viewport = useRef<HTMLDivElement>(null);
  const { active, reducedMotion } = useSpecimenActivity(viewport);
  const [rendererVersion, setRendererVersion] = useState(0);
  const [lostBefore, setLostBefore] = useState(false), [lostAfter, setLostAfter] = useState(false);
  const [failedBefore, setFailedBefore] = useState(false), [failedAfter, setFailedAfter] = useState(false);
  const instructionsId = useId();
  const retry = () => { setLostBefore(false); setLostAfter(false); setFailedBefore(false); setFailedAfter(false); setRendererVersion(value => value + 1); };
  const rootExtent = view === "roots" ? traits.rootRadius : 0;
  const pose = useMemo<Pose>(() => {
    const oldHeight = original.height * original.scale;
    const height = Math.max(oldHeight, traits.stemHeight);
    const target = new Vector3(0, view === "roots" ? 0.3 : view === "detail" ? (oldHeight + traits.stemHeight) / 2 + 0.12 : height * 0.55, 0);
    const distance = view === "detail" ? 2.5 + Math.abs(oldHeight - traits.stemHeight) * 1.6 : view === "roots" ? Math.max(5, original.rootLength * original.scale * 1.7, rootExtent * 2) : Math.max(4.1, height * 1.75);
    return { target, position: new Vector3(distance * 0.42, target.y + distance * (view === "roots" ? 0.78 : view === "detail" ? 0.61 : 0.37), distance * 0.8), fitRadius: view === "roots" ? Math.max(original.rootLength * original.scale * 1.05 + 0.3, rootExtent + 0.3, height + 1.25) : undefined };
  }, [original, traits.stemHeight, rootExtent, view, reset]);
  return <div ref={viewport} className="study-comparison">
    {(["before", "after"] as const).map(side => <section key={side} className={`study-model ${side}`} aria-label={side === "before" ? "Previous version flower" : "Current version flower"}>
      <div className="study-model-heading"><span>{side === "before" ? "PREVIOUS VERSION" : "CURRENT GARDEN"}</span><strong>{familyGuide[side === "before" ? original.family : traits.family].name}</strong><small>{side === "before" ? "Stored film · previous mapping" : "New mapping · your edits appear here"}</small></div>
      <div className="study-model-canvas" style={{ position: "relative" }} role="group" tabIndex={webglAvailable && !(side === "before" ? lostBefore || failedBefore : lostAfter || failedAfter) ? 0 : -1} aria-describedby={`${instructionsId}-${side}`} aria-label={!webglAvailable || (side === "before" ? lostBefore || failedBefore : lostAfter || failedAfter) ? `3D preview unavailable for ${film.title}.` : `${side === "before" ? "Original" : "Current"} ${familyGuide[side === "before" ? original.family : traits.family].name} flower for ${film.title}; rotate both models.`} onKeyDown={event => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
        const command = cameraKeyCommands[event.key];
        if (command) { event.preventDefault(); link.commands.get(side)?.(command); }
      }}>
        {webglAvailable ? <ModelBoundary key={rendererVersion} onRetry={retry} onFailure={() => side === "before" ? setFailedBefore(true) : setFailedAfter(true)}><Canvas camera={{ position: pose.position.toArray(), fov: 36 }} frameloop={!active || (side === "before" ? lostBefore : lostAfter) ? "never" : view === "roots" && !reducedMotion ? "always" : "demand"} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => { gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1; }}>
          <ambientLight intensity={0.45} /><hemisphereLight args={["#ffffff", "#345044", 0.65]} /><directionalLight position={[3, 7, 5]} intensity={1.4} color="#fff9f0" /><directionalLight position={[-4, 3, -3]} intensity={0.5} color="#e4edff" />
          <Suspense fallback={null}>
            {side === "before" ? <LegacyFilmPlant key={film.id} film={film} visuals={original} placement={placement} selected={view === "roots"} detail={renderSettings.detail} animate={false} onSelect={noop} /> : <StudyPlant key={String(reducedMotion)} film={draft} traits={traits} roots={view === "roots"} emphasize={emphasize} />}
            {view !== "detail" && <gridHelper args={[14, 28, "#365145", "#233a30"]} position-y={-0.035} />}
            <LinkedCamera side={side} link={link} pose={pose} reducedMotion={reducedMotion} />
            <SpecimenActivity traits={traits} emphasize={emphasize} view={view} active={active && !(side === "before" ? lostBefore : lostAfter)} reducedMotion={reducedMotion} onContextLost={side === "before" ? setLostBefore : setLostAfter} />
          </Suspense>
        </Canvas></ModelBoundary> : <p className="study-model-fallback">The 3D preview needs WebGL. All six studies and their mapping values can still be explored below.</p>}
        {(side === "before" ? lostBefore : lostAfter) && <div className="specimen-recovery" style={{ position: "absolute", inset: 0 }}><div className="study-model-fallback"><p role="status">The graphics connection was interrupted.</p><button type="button" className="lab-button" onClick={retry}>Retry 3D preview</button></div></div>}
      </div>
      <div className="study-model-footer"><span>{side === "before" ? `${(original.height * original.scale).toFixed(2)} u stem · runtime, rating & seed` : `${traits.stemHeight.toFixed(2)} u stem · runtime only`}</span><span>{side === "before" ? "Country palette" : traits.palette.name}</span><span id={`${instructionsId}-${side}`}>Drag or arrow keys rotate both · Scroll or +/− zoom · Home resets</span></div>
    </section>)}
  </div>;
}
