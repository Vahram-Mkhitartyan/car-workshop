import * as THREE from 'three';

export function createGarage(scene, car) {
  const room = new THREE.Group();
  room.visible = false;
  scene.add(room);
  const concrete = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: .88 });
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: .94 });
  const line = new THREE.MeshBasicMaterial({ color: 0x4d4c47 });
  const floorY = -.66;

  function box(size, position, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    room.add(mesh);
  }

  box([13, .1, 14], [0, floorY - .05, .1], concrete);
  box([13, .1, 300], [0, floorY - .075, -156.9], asphalt);
  box([2.4, 4, .24], [-5.3, 1.34, -6.9], concrete);
  box([2.4, 4, .24], [5.3, 1.34, -6.9], concrete);
  box([13, .6, .24], [0, 3.12, -6.9], concrete);
  const strip = new THREE.MeshBasicMaterial({ color: 0xaaa393 });
  box([8.2, .026, .045], [0, 2.8, -6.74], strip);
  for (const x of [-3.65, 3.65]) {
    for (let i = 0; i < 80; i++) {
      box([.09, .005, 1.55], [x, floorY + .002, -8 - i * 3.6], line);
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

  return function setGarage(visibility, beam) {
    room.visible = visibility > 0;
    ambient.intensity = 27 * visibility;
    tailLamps.forEach(lamp => { lamp.visible = beam > .12; });
    for (const { light, glow } of lamps) {
      light.intensity = 155 * beam;
      glow.visible = beam > 0;
      glow.material.opacity = beam * .88;
    }
  };
}
