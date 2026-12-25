export function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    // Three r171 requires WebGL2. Release the probe before creating a renderer.
    const context = canvas.getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
