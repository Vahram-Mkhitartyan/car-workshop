import * as THREE from 'three';
import { loadSupra } from './supra.js';
import { createGarage } from './garage.js?v=enclosed-workshop';

const canvas = document.querySelector('#scene');
const studioBackdrop = document.querySelector('#studio-backdrop');
const status = document.querySelector('#model-status');
const caption = document.querySelector('#bay-caption');
const captionTitle = document.querySelector('#bay-caption-title');
const captionKicker = document.querySelector('#bay-caption-kicker');
const finaleCopy = document.querySelector('#finale');
const hero = document.querySelector('#hero');
const startBuild = document.querySelector('#start-build');
const filmStrip = document.querySelector('#film-strip');
const filmChapter = document.querySelector('#film-chapter');
const filmProgress = document.querySelector('#film-progress');
const filmDestination = document.querySelector('#film-destination');
const filmTarget = document.querySelector('#film-target');
const sceneName = scroll => scroll < 1.4 ? 'The Supra' : scroll < 5.04 ? 'Engine bay'
  : scroll < 6.32 ? 'Side profile' : scroll < 9.12 ? 'Wheels & brakes'
  : scroll < 12.02 ? 'Exhaust' : 'First drive';
const chapterNav = document.querySelector('#chapter-nav');
const chapterButtons = [...chapterNav.querySelectorAll('button')];
const note = document.querySelector('#workshop-note');
const noteTitle = document.querySelector('#workshop-title');
const partLeader = document.querySelector('#part-leader');
const noteDescription = document.querySelector('#workshop-description');
const driveControls = document.querySelector('#drive-controls');
const doorControl = document.querySelector('#door-control');
const openDoor = document.querySelector('#open-door');
const gasPedal = document.querySelector('#gas-pedal');
const speedometer = document.querySelector('#speedometer');
const workshop = [
  ['Charge piping', 'The blue pipe and copper connector are seated in the 2JZ bay.'],
  ['Satin silver rotor', 'The new rotor seats behind the gold caliper.'],
  ['Titanium-look exhaust', 'The satin-finished exhaust seats under the rear bumper.']
];
const comparison = document.querySelector('#build-compare');
const stockPart = document.querySelector('#stock-part');
const builtPart = document.querySelector('#built-part');
const stockColumn = document.querySelector('#compare-before');
const builtColumn = document.querySelector('#compare-after');
const compareDelta = document.querySelector('#compare-delta');
const compareValue = compareDelta.querySelector('strong');
const comparisons = [
  { start: 2.14, reveal: 3.51, end: 5.03, stock: 'Factory turbos', built: 'Upgraded turbo setup', delta: '+312 hp' },
  { start: 7.12, reveal: 8.4, end: 9.12, stock: 'Factory rotor', built: 'Big brake kit', delta: '+48 mm', label: 'Illustrative rotor diameter increase' },
  { start: 10.54, reveal: 11.55, end: 12.02, stock: 'Original exhaust', built: 'Titanium-look exhaust', delta: 'Satin finish', label: 'Finish upgrade' }
];
const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 330);

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const { root, hinge, hoodPanel, engine, chargeParts, frontWheel, rollingWheels, rotor, silverRotor, exhaust } = await loadSupra(renderer, { reflectionIntensity: .022 });
  scene.add(root, camera, new THREE.HemisphereLight(0xc7cbd5, 0x25242d, .045));
  const setGarage = createGarage(scene, root);
  const key = new THREE.SpotLight(0xffebdf, 30, 24, .18, .78, 2);
  key.position.set(-1.8, 1.25, .5);
  camera.add(key);
  scene.add(key.target);
  const hoodBounds = new THREE.Box3();
  const hoodCenter = new THREE.Vector3();
  const bayCenter = new THREE.Vector3();
  const brace = new THREE.Group();
  const hoodSize = new THREE.Box3().setFromObject(hoodPanel).getSize(new THREE.Vector3());
  const engineTop = new THREE.Box3().setFromObject(engine).max.y;
  const halfSpan = hoodSize.x * .47;
  brace.position.set(0, engineTop + .22, hinge.position.z - .42);
  root.add(brace);
  const braceMetal = new THREE.MeshStandardMaterial({ color: 0xbb743e, metalness: .55, roughness: .32 });
  const mountMetal = new THREE.MeshStandardMaterial({ color: 0x414956, metalness: .58, roughness: .36 });
  const barPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-halfSpan, -.13, 0),
    new THREE.Vector3(-halfSpan * .67, .03, -.08),
    new THREE.Vector3(0, .12, -.14),
    new THREE.Vector3(halfSpan * .67, .03, -.08),
    new THREE.Vector3(halfSpan, -.13, 0)
  ]);
  brace.add(new THREE.Mesh(new THREE.TubeGeometry(barPath, 32, .044, 12, false), braceMetal));
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .055, 24), mountMetal);
    plate.position.set(side * halfSpan, -.15, 0);
    brace.add(plate);
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .027, 6), mountMetal);
      bolt.position.set(side * halfSpan + Math.cos(angle) * .103, -.111, Math.sin(angle) * .103);
      brace.add(bolt);
    }
  }
  const installParts = [...chargeParts, brace];
  const installs = installParts.map((part, index) => {
    const isBrace = part === brace;
    const installed = part.position.clone();
    const side = index % 2 === 0 ? -1 : 1;
    const outside = part.parent.worldToLocal(
      part.getWorldPosition(new THREE.Vector3()).add(
        isBrace ? new THREE.Vector3(-1.2, .72, -.24) : new THREE.Vector3(side * 1.5, .24, 0)
      )
    );
    const materials = [];
    part.traverse(node => {
      if (!node.isMesh) return;
      for (const material of [node.material].flat()) {
        const color = isBrace ? material.color.getHex() : index === 0 ? 0x269acb : 0xd27232;
        if (!isBrace) material.map = null;
        material.color.setHex(color);
        material.emissive?.setHex(color);
        material.emissiveIntensity = isBrace ? .22 : .12;
        if (!materials.includes(material)) materials.push(material);
      }
    });
    const sideLight = new THREE.SpotLight(0xff6b62, 0, 8, .42, .9, 2);
    sideLight.position.set((isBrace ? -1 : side) * 3.1, 1.75, -2.1);
    scene.add(sideLight, sideLight.target);
    return { part, installed, outside, materials, sideLight, start: isBrace ? 3.89 : 2.22 + index * .46 };
  });
  const pipeBounds = new THREE.Box3();
  const wheelHome = frontWheel.position.clone();
  const rotorHome = rotor?.position.clone();
  const rotorExit = silverRotor && rotor.parent.worldToLocal(
    rotor.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(-.72, .22, -.15))
  );
  const brakeTarget = new THREE.Vector3();
  const wheelCamera = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const rearCamera = new THREE.Vector3();
  const fullCarCamera = new THREE.Vector3();
  const fullCarTarget = new THREE.Vector3(0, .05, 0);
  const exhaustTarget = new THREE.Vector3();
  const exhaustLight = new THREE.SpotLight(0xff9d82, 0, 8, .4, .85, 2);
  exhaustLight.position.set(-2.6, 1.1, 5);
  scene.add(exhaustLight, exhaustLight.target);
  const exhaustHome = exhaust?.position.clone();
  const exhaustExit = exhaust && exhaust.parent.worldToLocal(
    exhaust.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -.12, .85))
  );
  const newExhaust = exhaust?.clone();
  if (newExhaust?.isMesh) {
    const upgrade = material => new THREE.MeshStandardMaterial({
      color: 0x8a99ae,
      metalness: .83,
      roughness: .27,
      envMap: material.envMap,
      envMapIntensity: .48
    });
    newExhaust.material = Array.isArray(exhaust.material)
      ? exhaust.material.map(upgrade) : upgrade(exhaust.material);
    newExhaust.visible = false;
    exhaust.parent.add(newExhaust);
  }
  const wheelLight = new THREE.SpotLight(0xffb695, 0, 7, .39, .85, 2);
  wheelLight.position.set(-3.45, 1.5, -2.3);
  scene.add(wheelLight, wheelLight.target);
  const stage = document.querySelector('.experience');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  stage.classList.add('is-ready');
  startBuild.hidden = reducedMotion.matches;
  let timelineScroll = null;
  let lastTimelineFrame = null;
  let chapterJump = false;
  startBuild.addEventListener('click', () => {
    window.scrollTo({ top: stage.offsetTop + canvas.clientHeight * 1.35, behavior: 'smooth' });
  });
  chapterButtons.forEach(button => button.addEventListener('click', () => {
    const top = window.scrollY + stage.getBoundingClientRect().top;
    chapterJump = true;
    window.scrollTo({ top: top + canvas.clientHeight * Number(button.dataset.shot), behavior: 'instant' });
    queueFrame();
  }));
  let lastNote = -1;
  const calloutPoint = new THREE.Vector3();
  const calloutBounds = new THREE.Box3();
  let frame = 0;
  let departureActive = false;
  let doorStarted = null;
  let throttle = false;
  let lastDriveFrame = null;
  let speed = 0;
  let travel = 0;
  const topSpeedKmh = 200;
  const topSpeed = topSpeedKmh / 3.6;
  const roadDistance = 225;
  const doorwayCamera = new THREE.Vector3(1.38, 1.32, 4.45);
  const roadTarget = new THREE.Vector3(0, -.03, -18);
  const queueFrame = () => { if (!frame) frame = requestAnimationFrame(draw); };
  openDoor.addEventListener('click', () => {
    if (doorStarted !== null) return;
    doorStarted = performance.now();
    queueFrame();
  });
  function setThrottle(pressed) {
    throttle = pressed && departureActive && travel < roadDistance;
    queueFrame();
  }
  gasPedal.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    gasPedal.setPointerCapture(event.pointerId);
    setThrottle(true);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) {
    gasPedal.addEventListener(type, () => setThrottle(false));
  }
  for (const type of ['keydown', 'keyup']) {
    gasPedal.addEventListener(type, event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      setThrottle(type === 'keydown');
    });
  }
  window.addEventListener('blur', () => setThrottle(false));

  function draw(now = performance.now()) {
    frame = 0;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    const distance = Math.max(1, 1.05 / camera.aspect);
    const rawScroll = Math.max(0, -stage.getBoundingClientRect().top) / Math.max(1, height);
    const timelineEnd = Math.max(0, (stage.offsetHeight - height) / Math.max(1, height));
    const targetScroll = Math.min(rawScroll, timelineEnd);
    if (timelineScroll === null || chapterJump || reducedMotion.matches) {
      timelineScroll = targetScroll;
      chapterJump = false;
    } else {
      const dt = lastTimelineFrame === null ? 1 / 60
        : THREE.MathUtils.clamp((now - lastTimelineFrame) / 1000, 0, .05);
      const gap = targetScroll - timelineScroll;
      const readableSwap = (timelineScroll >= 7.63 && timelineScroll <= 8.44)
        || (timelineScroll >= 10.6 && timelineScroll <= 11.59);
      const maxStep = (readableSwap ? .46 : 1.35) * dt;
      const easedStep = gap * (1 - Math.exp(-10 * dt));
      timelineScroll = Math.abs(gap) < .001 ? targetScroll
        : timelineScroll + THREE.MathUtils.clamp(easedStep, -maxStep, maxStep);
    }
    const catchingUp = timelineScroll !== targetScroll;
    lastTimelineFrame = catchingUp ? now : null;
    const scroll = timelineScroll;
    hero.hidden = scroll > .32;
    chapterNav.hidden = reducedMotion.matches || scroll < .55 || scroll >= 13.8;
    const currentChapter = scroll < 1.4 ? -1 : scroll < 6.32 ? 0
      : scroll < 9.12 ? 1 : scroll < 12.02 ? 2 : 3;
    chapterButtons.forEach((button, index) => {
      if (index === currentChapter) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    filmStrip.hidden = reducedMotion.matches;
    const currentShot = sceneName(scroll);
    const targetShot = sceneName(targetScroll);
    const showDestination = Math.abs(targetScroll - scroll) > .18;
    filmChapter.textContent = currentShot;
    filmDestination.hidden = filmTarget.hidden = !showDestination;
    if (showDestination) {
      filmDestination.textContent = targetShot === currentShot ? 'Catching up…' : `Heading to ${targetShot}`;
      filmTarget.style.left = `${Math.min(1, targetScroll / 14.67) * 92}%`;
    }
    const move = reducedMotion.matches ? 1 : THREE.MathUtils.smoothstep(scroll, 0, 1.232);
    const closeup = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 1.48, 2.22);
    const side = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 5.03, 6.12);
    const rear = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 9.12, 10.54);
    const finale = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 12.02, 13.88);
    const garage = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 13.05, 14.67);
    const headlights = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 14.1, 14.37);
    const doorway = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 13.97, 14.67);
    if (reducedMotion.matches || scroll < 13.9) {
      departureActive = false;
      doorStarted = null;
      throttle = false;
      lastDriveFrame = null;
      speed = 0;
      travel = 0;
    }
    const doorProgress = doorStarted === null ? 0 : THREE.MathUtils.smoothstep(now - doorStarted, 0, 2100);
    if (doorway === 1 && doorProgress === 1) departureActive = true;
    doorControl.hidden = doorway < 1 || departureActive || rawScroll > 14.94;
    openDoor.disabled = doorStarted !== null;
    openDoor.textContent = doorStarted === null ? 'Open garage door' : 'Opening…';
    const departing = departureActive;
    if (departing && travel < roadDistance) {
      const dt = lastDriveFrame === null ? 0 : Math.min(.05, Math.max(0, (now - lastDriveFrame) / 1000));
      const nextSpeed = THREE.MathUtils.clamp(speed + (throttle ? 10 : -2.1) * dt, 0, topSpeed);
      travel = Math.min(roadDistance, travel + (speed + nextSpeed) * .5 * dt);
      speed = nextSpeed;
    }
    const drive = travel / roadDistance;
    const driving = departing && drive < 1 && (throttle || speed > 0);
    lastDriveFrame = driving ? now : null;
    driveControls.hidden = !departing || drive >= 1 || rawScroll > 14.94;
    gasPedal.toggleAttribute('data-pressed', throttle && !driveControls.hidden);
    const kmh = speed * 3.6;
    speedometer.style.setProperty('--needle-angle', `${-120 + 240 * Math.min(kmh / topSpeedKmh, 1)}deg`);
    speedometer.setAttribute('aria-valuenow', String(Math.round(kmh)));
    const wheelShot = frontWheel.children.length && !reducedMotion.matches
      ? THREE.MathUtils.smoothstep(scroll, 6.32, 7.15) : 0;
    const wheelOff = THREE.MathUtils.smoothstep(scroll, 7.05, 7.7) *
      (1 - THREE.MathUtils.smoothstep(scroll, 8.42, 9.02)) * wheelShot;
    const braceApproach = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(scroll, 3.89, 4.72);
    const lerp = (from, to) => THREE.MathUtils.lerp(from, to, move);
    const opening = reducedMotion.matches ? 1 : THREE.MathUtils.smoothstep(move, .57, .97);
    root.rotation.y = THREE.MathUtils.degToRad(100 * (1 - move));
    root.position.z = -travel;
    setGarage(departing ? 1 : garage, departing ? 1 : headlights, doorProgress);
    const hoodClose = THREE.MathUtils.smoothstep(finale, .32, .94);
    hinge.rotation.x = .98 * opening * (1 - hoodClose);
    camera.position.set(lerp(-4.4, -.55) * distance, lerp(2.1, 2.38), lerp(-9.2, -7.35) * distance);
    camera.position.lerp(new THREE.Vector3(-.36 * distance, 2.08, -5.15 * distance), closeup);
    if (braceApproach > 0) {
      const angle = THREE.MathUtils.lerp(.12 * braceApproach, 1.25, side);
      const radius = THREE.MathUtils.lerp(5.15 - .45 * braceApproach, 7.65, side) * distance;
      camera.position.set(-Math.sin(angle) * radius - .36 * distance * (1 - side),
        THREE.MathUtils.lerp(2.08 - .09 * braceApproach, 1.05, side), -Math.cos(angle) * radius);
    }
    cameraTarget.set(0, THREE.MathUtils.lerp(lerp(.12, .3), .03, side),
      (lerp(0, -1.25) - .42 * closeup) * (1 - side));
    frontWheel.position.copy(wheelHome);
    frontWheel.position.x -= .64 * wheelOff;
    frontWheel.position.z -= 1.1 * wheelOff;
    for (const { group, radius, axle } of rollingWheels) {
      group.quaternion.setFromAxisAngle(axle, -travel / Math.max(.01, radius));
    }
    if (silverRotor) {
      const removal = THREE.MathUtils.smoothstep(scroll, 7.68, 7.98);
      const install = THREE.MathUtils.smoothstep(scroll, 8.02, 8.4);
      rotor.visible = removal < 1;
      rotor.position.copy(rotorHome).lerp(rotorExit, removal);
      silverRotor.visible = scroll >= 8.02;
      silverRotor.position.copy(rotorExit).lerp(rotorHome, install);
    }
    if (wheelShot > 0) {
      brakeTarget.copy(wheelHome);
      root.localToWorld(brakeTarget);
      wheelCamera.copy(brakeTarget).add(new THREE.Vector3(-3.15 * distance, .54, -1.15 * distance));
      camera.position.lerp(wheelCamera, wheelShot);
      cameraTarget.lerp(brakeTarget, wheelShot);
    }
    if (rear > 0) {
      const angle = THREE.MathUtils.lerp(1.19, 2.86, rear);
      const radius = THREE.MathUtils.lerp(5.6, 6.8, rear) * distance;
      rearCamera.set(-Math.sin(angle) * radius, THREE.MathUtils.lerp(1.15, .71, rear), -Math.cos(angle) * radius);
      camera.position.lerp(rearCamera, THREE.MathUtils.smoothstep(rear, 0, .43));
      cameraTarget.lerp(exhaustTarget.set(0, -.48, 2.05), rear);
    }
    if (finale > 0) {
      fullCarCamera.set(-6.9 * distance, 3.5, 8.75 * distance);
      camera.position.lerp(fullCarCamera, finale);
      cameraTarget.lerp(fullCarTarget, finale);
    }
    const doorwayBlend = departing ? 1 : doorway;
    camera.position.lerp(doorwayCamera, doorwayBlend);
    cameraTarget.lerp(roadTarget, doorwayBlend);
    camera.lookAt(cameraTarget);
    const backdropShift = reducedMotion.matches ? 0 : camera.position.x;
    studioBackdrop.style.setProperty('--wall-drift', `${backdropShift * -9}px`);
    studioBackdrop.style.setProperty('--wall-angle', `${backdropShift * .42}deg`);
    studioBackdrop.style.setProperty('--floor-drift', `${backdropShift * -15}px`);
    studioBackdrop.style.opacity = departing ? 0 : 1 - garage;
    canvas.parentElement.style.setProperty('--evening-opacity', String(doorProgress));
    root.updateMatrixWorld(true);
    hoodBounds.setFromObject(hoodPanel).getCenter(hoodCenter);
    engine.getWorldPosition(bayCenter);
    hoodCenter.lerp(bayCenter, opening);
    key.target.position.set(-.7, .2, .35).lerp(hoodCenter, THREE.MathUtils.smoothstep(move, .05, .82));
    key.target.position.lerp(new THREE.Vector3(-.9, .15, -.45), side);
    key.target.position.lerp(brakeTarget, wheelShot);
    key.target.position.lerp(exhaustTarget, rear);
    key.target.position.lerp(fullCarTarget, finale);
    key.target.position.z -= Math.min(travel, 7);
    key.intensity = lerp(30, 105) - 38 * closeup;
    key.intensity = THREE.MathUtils.lerp(key.intensity, 22, wheelShot);
    key.intensity *= 1 - .95 * doorwayBlend;
    wheelLight.target.position.copy(brakeTarget);
    wheelLight.intensity = (10 + 12 * wheelOff) * wheelShot;
    wheelLight.intensity *= 1 - rear;
    exhaustLight.target.position.copy(exhaustTarget);
    exhaustLight.target.position.x -= 1.08 * Math.sin(finale * Math.PI);
    exhaustLight.target.position.y += 1.9 * finale;
    exhaustLight.intensity = rear * THREE.MathUtils.lerp(32, 22, finale) * (1 - drive);
    if (newExhaust?.isMesh) {
      const removal = THREE.MathUtils.smoothstep(scroll, 10.66, 10.98);
      const install = THREE.MathUtils.smoothstep(scroll, 11.05, 11.55);
      exhaust.visible = removal < 1;
      exhaust.position.copy(exhaustHome).lerp(exhaustExit, removal);
      newExhaust.visible = scroll >= 11.05;
      newExhaust.position.copy(exhaustExit).lerp(exhaustHome, install);
    }
    for (const { part, installed, outside, materials, sideLight, start } of installs) {
      const travel = reducedMotion.matches ? 1 : THREE.MathUtils.smoothstep(scroll, start, start + .83);
      const entrance = reducedMotion.matches ? 1 : THREE.MathUtils.smoothstep(scroll, start, start + .48);
      const exit = part === brace ? THREE.MathUtils.smoothstep(finale, .04, .3) : 0;
      const opacity = entrance * (1 - exit);
      part.visible = opacity > 0;
      part.position.copy(outside).lerp(installed, travel);
      for (const material of materials) {
        const fading = opacity < 1;
        if (material.transparent !== fading) {
          material.transparent = fading;
          material.needsUpdate = true;
        }
        material.depthWrite = !fading;
        material.opacity = opacity;
      }
      const fadeOut = THREE.MathUtils.smoothstep(scroll, start + .7, start + 1.05);
      sideLight.intensity = reducedMotion.matches ? 0 : 19 * opacity * (1 - fadeOut);
      if (sideLight.intensity > 0) {
        pipeBounds.setFromObject(part).getCenter(sideLight.target.position);
      }
    }
    caption.hidden = reducedMotion.matches || !installs.length || scroll < 2.32 || side > .08;
    captionTitle.textContent = scroll >= 3.89 ? 'Strut tower brace'
      : scroll >= 3.51 ? 'Charge system installed' : 'Charge piping';
    captionKicker.textContent = wheelShot > .6 ? 'Chassis / Brakes & wheels' : '2JZ / Charge system';
    if (wheelShot > .6) {
      caption.hidden = false;
      captionTitle.textContent = wheelOff > .45
        ? (scroll >= 8.02 ? 'Satin silver rotor' : 'Rotor & caliper')
        : 'Front wheel';
    }
    if (rear > .77) {
      caption.hidden = false;
      captionKicker.textContent = 'Rear / Exhaust';
      captionTitle.textContent = scroll >= 11.05 ? 'Satin titanium finish' : 'Rear exhaust';
    }
    if (finale > .18) caption.hidden = true;
    finaleCopy.hidden = reducedMotion.matches || drive < .82;
    filmProgress.style.transform = `scaleX(${Math.min(1, scroll / 14.67) * .92 + drive * .08})`;
    const noteIndex = scroll >= 3.51 && scroll < 3.89 ? 0
      : scroll >= 8.4 && scroll < 8.64 ? 1
      : scroll >= 11.55 && scroll < 12.02 ? 2 : -1;
    const targetPart = [chargeParts[0], silverRotor, newExhaust][noteIndex];
    const activeNote = targetPart ? noteIndex : -1;
    const spec = comparisons.find(shot => scroll >= shot.start && scroll < shot.end);
    comparison.hidden = reducedMotion.matches || !spec;
    if (!comparison.hidden) {
      const revealed = scroll >= spec.reveal;
      stockPart.textContent = spec.stock;
      builtPart.textContent = revealed ? spec.built : '—';
      stockColumn.classList.toggle('is-current', !revealed);
      builtColumn.classList.toggle('is-current', revealed);
      compareDelta.hidden = !revealed;
      compareValue.textContent = spec.delta;
      compareDelta.querySelector('small').textContent = spec.label ?? 'Illustrative build target';
    }
    note.hidden = reducedMotion.matches || activeNote < 0;
    partLeader.hidden = true;
    if (!note.hidden) {
      if (activeNote !== lastNote) {
        [noteTitle.textContent, noteDescription.textContent] = workshop[noteIndex];
      }
      if (width >= 1000 && targetPart) {
        camera.updateMatrixWorld(true);
        calloutBounds.setFromObject(targetPart).getCenter(calloutPoint).project(camera);
        const viewport = canvas.getBoundingClientRect();
        const card = note.getBoundingClientRect();
        const dx = viewport.left + (calloutPoint.x + 1) * width / 2 - card.left;
        const dy = viewport.top + (1 - calloutPoint.y) * height / 2 - (card.top + card.height / 2);
        if (dx < -12 && Math.abs(calloutPoint.x) < 1 && Math.abs(calloutPoint.y) < 1 && Math.abs(calloutPoint.z) < 1) {
          partLeader.style.width = `${Math.hypot(dx, dy)}px`;
          partLeader.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
          partLeader.hidden = false;
        }
      }
    }
    lastNote = activeNote;
    renderer.render(scene, camera);
    if (driving || catchingUp || (doorStarted !== null && doorProgress < 1)) queueFrame();
  }

  function resize() {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    queueFrame();
  }

  resize();
  status.hidden = true;
  addEventListener('resize', resize);
  addEventListener('scroll', queueFrame, { passive: true });
  reducedMotion.addEventListener('change', () => {
    startBuild.hidden = reducedMotion.matches;
    resize();
  });
}

start().catch(error => {
  console.error(error);
  status.textContent = 'The Supra could not load. Try refreshing the preview.';
});
