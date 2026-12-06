import * as THREE from 'three';

export function createGarage(scene, car) {
  const room = new THREE.Group();
  room.visible = false;
  scene.add(room);
  const outdoors = new THREE.Group();
  room.add(outdoors);
  const concrete = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: .88 });
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x1c283e, roughness: .94, emissive: 0x0d1728, emissiveIntensity: .58 });
  const line = new THREE.MeshBasicMaterial({ color: 0x4d4c47 });
  const floorY = -.66;

  function box(size, position, material, parent = room) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  const wall = new THREE.MeshStandardMaterial({
    color: 0x363941, roughness: .95, emissive: 0x13171e, emissiveIntensity: .65
  });
  const lowerWall = new THREE.MeshStandardMaterial({ color: 0x20232a, roughness: .85 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x464442, roughness: .82 });
  const halfWidth = 18;
  const frontZ = -6.9;
  const backZ = 25;
  const ceilingY = 6.4;
  const wallHeight = ceilingY - floorY;
  const wallCenter = (ceilingY + floorY) / 2;
  const roomDepth = backZ - frontZ;
  const roomCenter = (backZ + frontZ) / 2;
  box([halfWidth * 2, .1, roomDepth], [0, floorY - .05, roomCenter], concrete);
  box([halfWidth * 2, .2, roomDepth], [0, ceilingY, roomCenter], wall);
  box([halfWidth * 2, wallHeight, .24], [0, wallCenter, backZ], wall);
  for (const side of [-1, 1]) {
    box([.24, wallHeight, roomDepth], [side * halfWidth, wallCenter, roomCenter], wall);
    const wingWidth = halfWidth - 4.1;
    const wingCenter = side * (halfWidth + 4.1) / 2;
    box([wingWidth, wallHeight, .25], [wingCenter, wallCenter, frontZ], wall);
    box([wingWidth, 1.45, .04], [wingCenter, floorY + .725, frontZ + .15], lowerWall);
    box([wingWidth, .07, .05], [wingCenter, floorY + 1.45, frontZ + .16], trim);
    for (const x of [5.6, 10.6, 15.6]) {
      box([.34, wallHeight, .36], [side * x, wallCenter, frontZ + .23], trim);
    }
  }
  const headerHeight = ceilingY - 2.82;
  box([8.2, headerHeight, .26], [0, 2.82 + headerHeight / 2, frontZ], wall);
  for (const z of [-4.9, .9, 6.7, 12.5, 18.3]) {
    box([halfWidth * 2, .27, .36], [0, ceilingY - .23, z], trim);
  }
  box([13, .1, 300], [0, floorY - .075, -156.9], asphalt, outdoors);
  const doorSteel = new THREE.MeshStandardMaterial({
    color: 0x657896, roughness: .64, metalness: .18, emissive: 0x29384e, emissiveIntensity: .75
  });
  const frameMaterial = new THREE.MeshBasicMaterial({ color: 0x52637b });
  for (const x of [-4.13, 4.13]) box([.13, 3.48, .16], [x, 1.08, -6.72], frameMaterial);
  box([8.4, .13, .16], [0, 2.84, -6.72], frameMaterial);
  const slatHeight = .26;
  const slats = Array.from({ length: 14 }, (_, i) =>
    box([8.22, slatHeight - .028, .14], [0, floorY + (i + .5) * slatHeight, -6.88], doorSteel)
  );
  const forestFloor = new THREE.MeshBasicMaterial({ color: 0x0a1423 });
  for (const x of [-37, 37]) box([61, .2, 300], [x, floorY - .18, -156.9], forestFloor, outdoors);
  const treeGeometry = new THREE.ConeGeometry(1, 1, 6);
  const trees = new THREE.InstancedMesh(treeGeometry, new THREE.MeshBasicMaterial(), 560);
  const tree = new THREE.Object3D();
  let seed = 90271;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const tint = new THREE.Color();
  for (let i = 0; i < 280; i++) {
    const side = i % 2 ? -1 : 1;
    const x = side * (7 + random() * 32);
    const z = -8 - random() * 277;
    const h = 2.4 + random() * 5.5;
    const radius = h * (.18 + random() * .12);
    for (let tier = 0; tier < 2; tier++) {
      tree.position.set(x, floorY + h * (.46 + .25 * tier), z);
      tree.scale.set(radius * (1 - tier * .25), h * .64, radius * (1 - tier * .25));
      tree.rotation.y = i;
      tree.updateMatrix();
      trees.setMatrixAt(i * 2 + tier, tree.matrix);
      tint.setHSL(.6, .38, .065 + random() * .05);
      trees.setColorAt(i * 2 + tier, tint);
    }
  }
  outdoors.add(trees);
  const poles = new THREE.MeshBasicMaterial({ color: 0x253448 });
  const lanterns = new THREE.MeshBasicMaterial({ color: 0xffce95, toneMapped: false });
  const streetLights = [];
  for (let i = 0; i < 13; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * 5.5;
    const z = -16 - i * 19;
    box([.075, 4.1, .075], [x, floorY + 2.05, z], poles, outdoors);
    box([1.1, .075, .075], [x - side * .5, floorY + 4.1, z], poles, outdoors);
    const head = x - side * 1.04;
    box([.32, .07, .24], [head, floorY + 4.06, z], lanterns, outdoors);
    const pool = new THREE.PointLight(0xffbc78, 20, 12, 2);
    pool.position.set(head, floorY + 3.92, z);
    outdoors.add(pool);
    streetLights.push(pool);
  }
  const strip = new THREE.MeshBasicMaterial({ color: 0xaaa393 });
  box([8.2, .026, .045], [0, 2.8, -6.74], strip);
  for (const x of [-3.65, 3.65]) {
    for (let i = 0; i < 80; i++) {
      box([.09, .005, 1.55], [x, floorY + .002, -8 - i * 3.6], line, outdoors);
    }
  }
  const ambient = new THREE.PointLight(0xa1b4cd, 0, 14, 2);
  ambient.position.set(0, 3, -5.9);
  room.add(ambient);

  const lamps = [-.87, .87].map(x => {
    const light = new THREE.SpotLight(0xffedd0, 0, 21, .27, .8, 2);
    light.position.set(x, .25, -2.72);
    light.target.position.set(x * 1.35, floorY, -12);
    car.add(light, light.target);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(.15, 16, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff0d2, transparent: true, opacity: 0, depthWrite: false })
    );
    glow.scale.set(1.18, .48, .48);
    glow.position.copy(light.position);
    car.add(glow);
    return { light, glow };
  });
  const tailLamps = [-.82, .82].map(x => {
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(.12, 16, 8),
      new THREE.MeshBasicMaterial({ color: 0xff291d })
    );
    lamp.position.set(x, .31, 2.79);
    lamp.scale.set(1.4, .43, .35);
    car.add(lamp);
    return lamp;
  });

  const evening = new THREE.Color(0x172944);
  const fog = new THREE.FogExp2(evening, 0);
  return function setGarage(visibility, beam, doorProgress) {
    room.visible = visibility > 0;
    outdoors.visible = doorProgress > 0;
    fog.density = .01 * doorProgress;
    scene.fog = outdoors.visible ? fog : null;
    streetLights.forEach(light => { light.intensity = 20 * doorProgress; });
    slats.forEach((slat, i) => {
      const y = floorY + (i + .5) * slatHeight + 3.68 * doorProgress;
      const panelHeight = slatHeight - .028;
      const visibleHeight = Math.min(panelHeight, 2.82 - (y - panelHeight / 2));
      slat.visible = visibleHeight > 0;
      if (slat.visible) {
        slat.scale.y = visibleHeight / panelHeight;
        slat.position.y = y - (panelHeight - visibleHeight) / 2;
      }
    });
    ambient.intensity = 27 * visibility;
    tailLamps.forEach(lamp => { lamp.visible = beam > .12; });
    for (const { light, glow } of lamps) {
      light.intensity = 155 * beam;
      glow.visible = beam > 0;
      glow.material.opacity = beam * .88;
    }
  };
}
