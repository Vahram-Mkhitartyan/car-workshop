import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function tuneMaterial(material, meshName, accent) {
  const name = material.name;
  const finish = (color, roughness, metalness) => {
    material.map = null;
    material.color.setHex(color);
    material.roughness = roughness;
    material.metalness = metalness;
  };
  if (/^Deep Metallic Blue$/i.test(name)) {
    material.color.copy(accent);
    return;
  }
  if (/^body$/i.test(name)) return;
  if (/hood_underside|enginebay/i.test(meshName)) {
    finish(0x202c3d, .63, .25);
  } else if (/tyre|tire|rubber|hose|durite|carpet|leather|plastic|underside|window_frame|black_matt/i.test(name)) {
    finish(0x171a1e, .74, .03);
  } else if (/^supra_(glass|int_windows)(?:$|[._])/i.test(name)) {
    finish(0x303d4e, .16, .1);
    material.transparent = true;
    material.opacity = .43;
    material.depthWrite = false;
  } else if (/turbo|intercooler|intake|exhaust|engine|cylinder_head/i.test(meshName)) {
    const cast = /engine_block|cylinder_head|exhaust_header/i.test(meshName);
    finish(cast ? 0x44484c : 0x8a9199, cast ? .66 : .34, .65);
  } else if (!material.map && material.color.r > .8 && material.color.g > .8 && material.color.b > .8) {
    finish(0x53585e, .5, .3);
  }
}

export async function loadSupra(renderer, { reflectionIntensity = .6 } = {}) {
  const accent = new THREE.Color(
    getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#e62b21'
  );
  const { scene: model } = await new GLTFLoader().loadAsync('./supra.glb');
  // The source scene includes a studio floor and two detached meshes at
  // a different scale. Keep them out of both the render and camera bounds.
  for (const name of ['Plane', 'SUPRA_EXT_PLASTIC_FRONT_BUMPER_001_001', 'SUPRA_LIGHTS_GLASS.001']) {
    model.getObjectByName(name)?.removeFromParent();
  }
  const hood = ['SUPRA_BODY00', 'SUPRA_BODY006', 'SUPRA_HOOD_UNDERSIDE_001']
    .map(name => model.getObjectByName(name));
  const engine = model.getObjectByName('engine_block');
  if (hood.some(part => !part) || !engine) throw new Error('The Supra is missing its hood meshes or engine.');

  const root = new THREE.Group();
  const alignment = new THREE.Group();
  alignment.add(model);
  root.add(alignment);
  root.updateMatrixWorld(true);
  const center = new THREE.Box3().setFromObject(alignment).getCenter(new THREE.Vector3());
  const nose = engine.getWorldPosition(new THREE.Vector3()).sub(center);
  alignment.rotation.y = Math.abs(nose.x) > Math.abs(nose.z)
    ? Math.sign(nose.x) * Math.PI / 2
    : nose.z > 0 ? Math.PI : 0;
  const bounds = new THREE.Box3().setFromObject(alignment);
  alignment.scale.setScalar(5.8 / (bounds.max.z - bounds.min.z));
  bounds.setFromObject(alignment).getCenter(center);
  alignment.position.set(-center.x, -.63 - bounds.min.y, -center.z);
  root.updateMatrixWorld(true);

  const hinge = new THREE.Group();
  // The hidden MOTORHOOD empty is omitted from the GLB. Use its Blender
  // world position converted from Z-up to glTF Y-up.
  hinge.position.copy(model.localToWorld(new THREE.Vector3(-.0000924, .862985, .589148)));
  root.add(hinge);
  hood.forEach(part => hinge.attach(part));

  const studio = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const reflections = generator.fromScene(studio, .05);
  studio.dispose();
  generator.dispose();
  root.traverse(node => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    // Some source materials are shared by unrelated parts.
    const materials = [node.material].flat().map(material => material.clone());
    node.material = Array.isArray(node.material) ? materials : materials[0];
    for (const material of materials) {
      tuneMaterial(material, node.name, accent);
      material.envMap = reflections.texture;
      material.envMapIntensity = reflectionIntensity;
    }
  });
  const chargeParts = ['intake_to_intercooler_pipe', 'exhaust_to_intercooler_greddy_connector']
    .map(name => model.getObjectByName(name))
    .filter(Boolean);
  const frontWheel = new THREE.Group();
  const tire = model.getObjectByName('245-35-18_LF');
  const wheelParts = [tire, ...[0, 1, 2].map(index =>
    model.getObjectByName(`8,5J-18_LF_SUB${index}`)
  )];
  if (wheelParts.every(Boolean)) {
    new THREE.Box3().setFromObject(tire).getCenter(frontWheel.position);
    root.add(frontWheel);
    wheelParts.forEach(part => frontWheel.attach(part));
  }
  const rollingWheels = [];
  function axleFor(tire) {
    const axle = new THREE.Vector3(1, 0, 0)
      .applyQuaternion(tire.getWorldQuaternion(new THREE.Quaternion())).normalize();
    // All wheels roll forward with the same angular sign.
    return axle.x < 0 ? axle.negate() : axle;
  }
  if (tire && frontWheel.children.length) {
    rollingWheels.push({
      group: frontWheel,
      axle: axleFor(tire),
      radius: new THREE.Box3().setFromObject(tire).getSize(new THREE.Vector3()).y / 2
    });
  }
  for (const [corner, tireName] of [
    ['LR', '255-35-18_LR'], ['RF', '245-35-18_RF'], ['RR', '255-35-18_RR']
  ]) {
    const cornerTire = model.getObjectByName(tireName);
    if (!cornerTire) continue;
    const rims = [];
    model.traverse(node => {
      if (node.isMesh && node.name.includes(`_${corner}_SUB`)) rims.push(node);
    });
    const group = new THREE.Group();
    new THREE.Box3().setFromObject(cornerTire).getCenter(group.position);
    root.add(group);
    const radius = new THREE.Box3().setFromObject(cornerTire).getSize(new THREE.Vector3()).y / 2;
    [cornerTire, ...rims].forEach(part => group.attach(part));
    rollingWheels.push({ group, radius, axle: axleFor(cornerTire) });
  }
  const caliper = model.getObjectByName('SUPRA_BRAKE_CAL_LF');
  const rotor = model.getObjectByName('Rotor21');
  let silverRotor;
  if (rotor?.isMesh) {
    const brushedSilver = material => new THREE.MeshStandardMaterial({
      color: 0x8d969e,
      metalness: .82,
      roughness: .39,
      normalMap: material.normalMap,
      envMap: reflections.texture,
      envMapIntensity: Math.max(reflectionIntensity, .2)
    });
    silverRotor = rotor.clone();
    silverRotor.name = 'Front rotor · satin silver';
    silverRotor.material = Array.isArray(rotor.material)
      ? rotor.material.map(brushedSilver)
      : brushedSilver(rotor.material);
    silverRotor.visible = false;
    rotor.parent.add(silverRotor);
  }
  if (caliper) {
    caliper.traverse(node => {
      if (!node.isMesh) return;
      for (const material of [node.material].flat()) {
        material.map = null;
        material.color.setHex(0xc88b32);
        material.roughness = .42;
      }
    });
  }
  const exhaust = model.getObjectByName('exhaust');
  return { root, hinge, engine, chargeParts, frontWheel, rollingWheels, rotor, silverRotor, exhaust, hoodPanel: hood[0] };
}
