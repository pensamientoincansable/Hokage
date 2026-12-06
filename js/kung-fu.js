import * as THREE from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { getAssets } from "./assets.js";
import { animateNinja } from "./martial-arts.js";

const MODEL_HEIGHT = 3.555;
const GAME_HEIGHT = 2.2;

export function createKungFuFighter(appearance, template = getAssets().fighter) {
  const root = new THREE.Group();
  root.name = "Kung-Fu-player";
  const baseScale = GAME_HEIGHT / MODEL_HEIGHT;
  root.scale.setScalar(baseScale * (appearance.height || 1));

  const model = clone(template);
  model.name = "Kung Fu fighter";
  model.userData.height = GAME_HEIGHT;
  root.add(model);
  model.traverse((node) => {
    if (!node.isSkinnedMesh) return;
    node.material = [node.material].flat().map((material) => {
      const instance = material.clone();
      instance.userData = {}; // Keep imported textures shared between fighter clones.
      return instance;
    });
    if (node.material.length === 1) [node.material] = node.material;
    node.castShadow = true;
    node.receiveShadow = false;
    node.frustumCulled = false;
  });

  // The supplied GLB's compact skeleton: root/hips, torso/head, paired arm
  // chains, and paired leg chains. Preserve the source T-pose as the baseline;
  // MartialAnimator applies its fight poses as relative rotations.
  const boneNames = {
    hips: "b0", torso: "b1", head: "b2",
    lUpper: "b3", lFore: "b4", rUpper: "b5", rFore: "b6",
    lThigh: "b7", lShin: "b8", rThigh: "b9", rShin: "b10",
  };
  const rig = Object.fromEntries(Object.entries(boneNames).map(([key, name]) => [key, model.getObjectByName(name)]));
  if (Object.values(rig).some((bone) => !bone)) {
    throw new Error("El modelo de Kung Fu no contiene el esqueleto de combate esperado.");
  }

  const aura = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 6, 32), new THREE.MeshBasicMaterial({ color: "#44d9ff", transparent: true, opacity: 0, depthWrite: false }));
  const aura2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.012, 6, 32), new THREE.MeshBasicMaterial({ color: "#ffd36a", transparent: true, opacity: 0, depthWrite: false }));
  aura.rotation.x = aura2.rotation.x = -Math.PI / 2;
  aura.scale.setScalar(1 / baseScale);
  aura2.scale.setScalar(1 / baseScale);
  aura.position.y = aura2.position.y = 0.025;
  root.add(aura, aura2);

  const { animator, update } = animateNinja(root, rig, aura, aura2);
  return { root, model, parts: rig, animator, update, appearance, modelType: "kungfu" };
}
