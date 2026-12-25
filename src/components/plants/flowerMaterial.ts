import { BufferGeometry, DoubleSide, Float32BufferAttribute, MeshStandardMaterial } from "three";

// Artistic surface response, shared by every film; these are not data mappings.
// Diffuse pastel petals: quiet emission without glossy highlights or extra draws.
const surfaceResponses = {
  petal: [.86, .18],
  pollen: [.82, .40],
  leaf: [.90, .015],
  stem: [.94, 0],
} as const;

export function setFlowerSurface(geometry: BufferGeometry, surface: keyof typeof surfaceResponses) {
  const [roughness, emission] = surfaceResponses[surface];
  const values = new Float32Array(geometry.getAttribute("position").count * 2);
  for (let i = 0; i < values.length; i += 2) {
    values[i] = roughness;
    values[i + 1] = emission;
  }
  geometry.setAttribute("surfaceResponse", new Float32BufferAttribute(values, 2));
  return geometry;
}

export function createFlowerMaterial() {
  const material = new MeshStandardMaterial({
    vertexColors: true, side: DoubleSide, roughness: .86, metalness: 0,
    emissive: "#ffffff", emissiveIntensity: 1,
  });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 surfaceResponse;\nvarying vec2 vSurfaceResponse;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSurfaceResponse = surfaceResponse;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vSurfaceResponse;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = vSurfaceResponse.x;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb * vSurfaceResponse.y;\n#endif");
  };
  material.customProgramCacheKey = () => "botanical-surface-response-v2";
  return material;
}
