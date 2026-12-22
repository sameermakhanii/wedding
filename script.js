const opening = document.getElementById("opening");
const openButton = document.getElementById("openInvitation");
const hero = document.querySelector(".hero");
const music = document.getElementById("music");
const musicToggle = document.getElementById("musicToggle");

function releaseCelebration() {
  const particles = ["✿", "❀", "🌼", "🌸", "✨", "✦"];
  const burst = document.createElement("div");
  burst.className = "celebration-particles";
  burst.setAttribute("aria-hidden", "true");

  for (let index = 0; index < 42; index++) {
    const particle = document.createElement("span");
    particle.textContent = particles[Math.floor(Math.random() * particles.length)];
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty("--drift", `${Math.round(Math.random() * 180 - 90)}px`);
    particle.style.setProperty("--duration", `${2.8 + Math.random() * 2.8}s`);
    particle.style.setProperty("--delay", `${Math.random() * 1.2}s`);
    particle.style.setProperty("--size", `${14 + Math.random() * 18}px`);
    burst.appendChild(particle);
  }

  document.body.appendChild(burst);
  window.setTimeout(() => burst.remove(), 7500);
}

function addMarigoldFallback(error) {
  console.warn("Three.js marigolds are unavailable; using the lightweight CSS fallback.", error);
  document.body.classList.add("three-unavailable");

  const fallback = document.getElementById("marigoldFallback");
  for (let index = 0; index < 12; index++) {
    const petal = document.createElement("span");
    petal.className = "marigold-fallback-petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--duration", `${8 + Math.random() * 9}s`);
    petal.style.setProperty("--delay", `${-Math.random() * 17}s`);
    petal.style.setProperty("--drift", `${Math.round(Math.random() * 100 - 50)}px`);
    fallback.appendChild(petal);
  }
  return null;
}

function createInteractiveThali(THREE, petalGeometry, petalMaterial, onFlowerTap, onStarTap) {
  const stage = document.getElementById("pithiThali");
  const canvas = document.getElementById("thaliCanvas");

  if (!THREE.OrbitControls) {
    console.warn("OrbitControls did not load; the thali will use its touch-friendly CSS controls.");
    canvas.style.display = "none";
    return null;
  }

  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power"
    });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-180, 180, 180, -180, 0.1, 1200);
    camera.position.set(0, 430, 550);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.8;
    controls.panSpeed = 0.65;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = 1.42;
    controls.minZoom = 0.9;
    controls.maxZoom = 1.65;
    controls.update();

    scene.add(new THREE.AmbientLight(0xfff0c8, 0.62));
    const light = new THREE.DirectionalLight(0xffcf5a, 0.95);
    light.position.set(-100, 180, 260);
    scene.add(light);

    const plateRadius = 154;
    const plateMaterial = new THREE.MeshStandardMaterial({
      color: 0xd49a2b,
      roughness: 0.36,
      metalness: 0.12,
      emissive: 0x7d4a08,
      emissiveIntensity: 0.035
    });
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(plateRadius, plateRadius - 6, 13, 64),
      plateMaterial
    );
    plate.rotation.x = Math.PI / 2;
    scene.add(plate);

    const plateCenter = new THREE.Mesh(
      new THREE.CircleGeometry(plateRadius - 13, 64),
      new THREE.MeshStandardMaterial({ color: 0xffd846, roughness: 0.58, metalness: 0.18 })
    );
    plateCenter.position.z = 7;
    scene.add(plateCenter);

    const pearlMaterial = new THREE.MeshStandardMaterial({
      color: 0xfff7dc,
      emissive: 0xffe9ad,
      emissiveIntensity: 0.12,
      roughness: 0.28
    });
    const dotRings = [
      [18, 8], [38, 14], [58, 20], [88, 30], [108, 36], [132, 44]
    ];
    const dotCount = dotRings.reduce((total, [, count]) => total + count, 0);
    const plateDots = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1.7, 8, 6),
      pearlMaterial,
      dotCount
    );
    const dotTransform = new THREE.Object3D();
    let dotIndex = 0;
    dotRings.forEach(([radius, count], ringIndex) => {
      for (let dot = 0; dot < count; dot++) {
        const angle = (dot / count) * Math.PI * 2 + ringIndex * 0.11;
        dotTransform.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 10.1);
        dotTransform.scale.setScalar(0.82 + ((dot + ringIndex) % 3) * 0.12);
        dotTransform.updateMatrix();
        plateDots.setMatrixAt(dotIndex++, dotTransform.matrix);
      }
    });
    plateDots.instanceMatrix.needsUpdate = true;
    scene.add(plateDots);

    const rimMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd46b,
      roughness: 0.32,
      metalness: 0.12,
      emissive: 0xb97608,
      emissiveIntensity: 0.06
    });
    const pearlRimMaterial = new THREE.MeshStandardMaterial({
      color: 0xfff1bc,
      roughness: 0.3,
      metalness: 0.18
    });
    [
      [plateRadius - 8, 5, rimMaterial],
      [plateRadius - 16, 1.8, pearlRimMaterial],
      [plateRadius - 25, 2.8, rimMaterial],
      [82, 1.5, pearlRimMaterial]
    ].forEach(([radius, thickness, material]) => {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(radius, thickness, 8, 64),
        material
      );
      rim.position.z = 8;
      scene.add(rim);
    });
    const centerMedallion = new THREE.Mesh(
      new THREE.CircleGeometry(25, 40),
      new THREE.MeshStandardMaterial({ color: 0xf6b92c, roughness: 0.38, metalness: 0.35 })
    );
    centerMedallion.position.z = 11;
    scene.add(centerMedallion);
    const medallionRim = new THREE.Mesh(
      new THREE.TorusGeometry(25, 2.2, 8, 48),
      pearlRimMaterial
    );
    medallionRim.position.z = 12;
    scene.add(medallionRim);

    const flowerPositions = [
      [0, 116], [82, 82], [116, 0], [82, -82],
      [0, -116], [-82, -82], [-116, 0], [-82, 82]
    ];
    const innerFlowerPositions = Array.from({ length: 8 }, (_, index) => {
      const angle = Math.PI / 8 + index * Math.PI / 4;
      return [Math.cos(angle) * 68, Math.sin(angle) * 68];
    });
    flowerPositions.push(...innerFlowerPositions);
    const petalsPerFlower = 5;
    const flowerButtons = Array.from(document.querySelectorAll(".thali-flower"));
    const starButton = document.querySelector(".thali-star-button");
    const flowerPetals = new THREE.InstancedMesh(
      petalGeometry,
      petalMaterial,
      flowerPositions.length * petalsPerFlower
    );
    const transform = new THREE.Object3D();
    const flowerPetalColors = [0xe3adff, 0xd18dff, 0xffb3d2, 0xffe6a3];
    flowerPositions.forEach(([x, y], flowerIndex) => {
      for (let petalIndex = 0; petalIndex < petalsPerFlower; petalIndex++) {
        const petalAngle = petalIndex * (Math.PI * 2 / petalsPerFlower);
        const flowerSize = flowerIndex < 8 ? 5 : 3.8;
        transform.position.set(
          x + Math.cos(petalAngle) * flowerSize,
          y + Math.sin(petalAngle) * flowerSize,
          14
        );
        transform.rotation.set(
          petalIndex % 2 ? 0.08 : -0.08,
          0.08,
          petalAngle - Math.PI / 2
        );
        const petalScale = flowerIndex < 8 ? 1.5 : 1.15;
        transform.scale.set(petalScale, petalScale, 1);
        transform.updateMatrix();
        const instance = flowerIndex * petalsPerFlower + petalIndex;
        flowerPetals.setMatrixAt(instance, transform.matrix);
        flowerPetals.setColorAt(instance, new THREE.Color(flowerPetalColors[flowerIndex % flowerPetalColors.length]));
      }
    });
    flowerPetals.instanceMatrix.needsUpdate = true;
    flowerPetals.instanceColor.needsUpdate = true;
    scene.add(flowerPetals);

    const flowerCenters = flowerPositions.map(([x, y], index) => {
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 10),
        new THREE.MeshStandardMaterial({
          color: 0xff801a,
          emissive: 0xff8a00,
          emissiveIntensity: 0.04,
          roughness: 0.5
        })
      );
      center.position.set(x, y, 18);
      const size = index < 8 ? 1 : 0.76;
      center.scale.set(size, size, size * 0.7);
      center.userData.baseScale = size;
      center.userData.flowerIndex = index;
      scene.add(center);
      return center;
    });
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x4d9a45, roughness: 0.72 });
    const flowerLeaves = new THREE.InstancedMesh(
      petalGeometry,
      leafMaterial,
      flowerPositions.length * 2
    );
    flowerPositions.forEach(([x, y], flowerIndex) => {
      for (let leaf = 0; leaf < 2; leaf++) {
        const side = leaf === 0 ? -1 : 1;
        transform.position.set(x + side * 6, y - 2, 12.5);
        transform.rotation.set(0, 0, side * 1.15);
        transform.scale.set(flowerIndex < 8 ? 0.58 : 0.46, flowerIndex < 8 ? 0.58 : 0.46, 1);
        transform.updateMatrix();
        flowerLeaves.setMatrixAt(flowerIndex * 2 + leaf, transform.matrix);
        flowerLeaves.setColorAt(flowerIndex * 2 + leaf, new THREE.Color(0x4d9a45));
      }
    });
    flowerLeaves.instanceMatrix.needsUpdate = true;
    flowerLeaves.instanceColor.needsUpdate = true;
    scene.add(flowerLeaves);
    const flowerHitTargets = flowerPositions.map(([x, y], index) => {
      const target = new THREE.Mesh(
        new THREE.SphereGeometry(index < 8 ? 19 : 14, 10, 8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      target.position.set(x, y, 23);
      target.userData.flowerIndex = index;
      scene.add(target);
      return target;
    });

    const starShape = new THREE.Shape();
    for (let point = 0; point < 10; point++) {
      const angle = -Math.PI / 2 + point * Math.PI / 5;
      const radius = point % 2 === 0 ? 10 : 4.5;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (point === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const starGeometry = new THREE.ShapeGeometry(starShape, 2);
    const stars = Array.from({ length: 5 }, (_, index) => {
      const angle = -Math.PI / 2 + index * Math.PI * 2 / 5;
      const radius = index === 0 ? 0 : 48;
      const star = new THREE.Mesh(
        starGeometry,
        new THREE.MeshStandardMaterial({
          color: 0xffe879,
          emissive: 0xffa900,
          emissiveIntensity: 0.22,
          side: THREE.DoubleSide,
          roughness: 0.4
        })
      );
      star.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 21);
      star.scale.setScalar(index === 0 ? 1.18 : 0.78);
      star.userData.starIndex = index;
      scene.add(star);
      return star;
    });
    const starHitTargets = stars.map((star, index) => {
      const target = new THREE.Mesh(
        new THREE.SphereGeometry(index === 0 ? 20 : 15, 10, 8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      target.position.copy(star.position);
      target.position.z = 24;
      target.userData.starIndex = index;
      scene.add(target);
      return target;
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const raycastTargets = [flowerPetals, ...flowerCenters, ...flowerHitTargets, ...stars, ...starHitTargets];
    let pointerGesture = null;
    let visible = false;
    let animationFrame = null;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const width = Math.max(1, bounds.width);
      const height = Math.max(1, bounds.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 500 ? 1.25 : 1.5));
      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      positionFlowerButtons();
    };

    const castPointer = (event) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(raycastTargets, false)[0];
      if (!hit) return;

      if (hit.object === flowerPetals) {
        const flowerIndex = Math.floor(hit.instanceId / petalsPerFlower);
        onFlowerTap(flowerIndex % flowerButtons.length, event.clientX, event.clientY, flowerIndex);
      } else if (hit.object.userData.flowerIndex !== undefined) {
        const flowerIndex = hit.object.userData.flowerIndex;
        onFlowerTap(flowerIndex % flowerButtons.length, event.clientX, event.clientY, flowerIndex);
      } else if (hit.object.userData.starIndex !== undefined) {
        onStarTap(hit.object.userData.starIndex, event.clientX, event.clientY);
      }
    };

    const positionFlowerButtons = () => {
      flowerHitTargets.forEach((target, index) => {
        const screenPosition = target.position.clone().project(camera);
        const button = flowerButtons[index];
        if (!button) return;
        button.style.left = `${(screenPosition.x + 1) * 50}%`;
        button.style.top = `${(1 - screenPosition.y) * 50}%`;
      });
      const starPosition = starHitTargets[0].position.clone().project(camera);
      starButton.style.left = `${(starPosition.x + 1) * 50}%`;
      starButton.style.top = `${(1 - starPosition.y) * 50}%`;
    };

    canvas.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary) {
        pointerGesture = null;
        return;
      }
      pointerGesture = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false
      };
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!pointerGesture || event.pointerId !== pointerGesture.pointerId) return;
      const distance = Math.hypot(event.clientX - pointerGesture.x, event.clientY - pointerGesture.y);
      if (distance > 8) pointerGesture.moved = true;
    });
    canvas.addEventListener("pointerup", (event) => {
      if (!pointerGesture || event.pointerId !== pointerGesture.pointerId) return;
      if (!pointerGesture.moved) castPointer(event);
      pointerGesture = null;
    });
    canvas.addEventListener("pointercancel", () => { pointerGesture = null; });
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());

    const glowFlower = (index) => {
      if (flowerCenters[index]) flowerCenters[index].userData.glowUntil = performance.now() + 1000;
      rimMaterial.userData.glowUntil = performance.now() + 850;
    };
    const glowStar = (index) => {
      if (stars[index]) stars[index].userData.glowUntil = performance.now() + 1200;
      stars.forEach((star) => { star.userData.glowUntil = performance.now() + 700; });
      rimMaterial.userData.glowUntil = performance.now() + 1100;
    };

    const updateGlow = (now) => {
      flowerCenters.forEach((center) => {
        const remaining = Math.max(0, (center.userData.glowUntil - now) / 1000);
        const pulse = remaining * (0.7 + Math.sin(now / 70) * 0.3);
        center.material.emissiveIntensity = pulse * 1.3;
        const baseScale = center.userData.baseScale;
        center.scale.set(
          baseScale * (1 + pulse * 0.42),
          baseScale * (1 + pulse * 0.42),
          baseScale * (0.7 + pulse * 0.22)
        );
      });
      stars.forEach((star) => {
        const remaining = Math.max(0, (star.userData.glowUntil - now) / 1200);
        const pulse = remaining * (0.65 + Math.sin(now / 60) * 0.35);
        star.material.emissiveIntensity = 0.22 + pulse * 1.8;
        star.scale.setScalar((star.userData.starIndex === 0 ? 1.18 : 0.78) * (1 + pulse * 0.45));
      });
      const rimGlow = Math.max(0, (rimMaterial.userData.glowUntil - now) / 1100);
      rimMaterial.emissiveIntensity = 0.06 + rimGlow * 0.9;
    };

    const renderFrame = () => {
      animationFrame = null;
      if (!visible || document.hidden) return;
      controls.update();
      updateGlow(performance.now());
      renderer.render(scene, camera);
      positionFlowerButtons();
      animationFrame = window.requestAnimationFrame(renderFrame);
    };
    const startRendering = () => {
      if (!visible || document.hidden || animationFrame !== null) return;
      animationFrame = window.requestAnimationFrame(renderFrame);
    };
    const stopRendering = () => {
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startRendering();
        else stopRendering();
      }, { rootMargin: "80px" })
      : null;

    if (observer) observer.observe(stage);
    else visible = true;
    controls.addEventListener("change", () => {
      positionFlowerButtons();
      if (!visible) renderer.render(scene, camera);
    });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopRendering();
      else startRendering();
    });
    resize();
    positionFlowerButtons();
    document.body.classList.add("has-interactive-thali");
    if (!observer) startRendering();

    return { glowFlower, glowStar };
  } catch (error) {
    console.warn("The interactive 3D thali could not start; using the accessible CSS thali instead.", error);
    canvas.style.display = "none";
    return null;
  }
}

function createInteractiveDancer(THREE, onTap) {
  const canvas = document.getElementById("dancerCanvas");
  if (!THREE.OrbitControls) {
    console.warn("OrbitControls did not load; the dancer will use the illustrated fallback.");
    return null;
  }

  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power"
    });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-120, 120, 120, -120, 0.1, 1000);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    camera.position.set(0, 24, 440);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.target.set(0, 24, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.09;
    controls.enablePan = true;
    controls.rotateSpeed = 0.8;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.7;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = 2.45;
    controls.minZoom = 0.85;
    controls.maxZoom = 1.7;
    controls.update();

    scene.add(new THREE.AmbientLight(0xfff0cc, 1.05));
    const keyLight = new THREE.DirectionalLight(0xffd26a, 1.45);
    keyLight.position.set(-100, 180, 300);
    scene.add(keyLight);

    const dancer = new THREE.Group();
    const dancerBody = new THREE.Group();
    dancer.add(dancerBody);
    scene.add(dancer);
    const interactiveMeshes = [];
    const materials = {
      kurta: new THREE.MeshStandardMaterial({ color: 0xffc932, roughness: 0.7 }),
      vest: new THREE.MeshStandardMaterial({ color: 0xd9a13a, roughness: 0.56, metalness: 0.08 }),
      trim: new THREE.MeshStandardMaterial({ color: 0xffe6a1, roughness: 0.4, metalness: 0.18 }),
      skin: new THREE.MeshStandardMaterial({ color: 0xc7835a, roughness: 0.8 }),
      hair: new THREE.MeshStandardMaterial({ color: 0x3c281f, roughness: 0.84 }),
      trousers: new THREE.MeshStandardMaterial({ color: 0x34804a, roughness: 0.78 }),
      shoes: new THREE.MeshStandardMaterial({ color: 0x70451f, roughness: 0.76 }),
      eyes: new THREE.MeshStandardMaterial({ color: 0x34251e, roughness: 0.72 }),
      cheek: new THREE.MeshStandardMaterial({ color: 0xe8757b, roughness: 0.66 })
    };

    const addPart = (parent, geometry, material, position, part, scale) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(position[0], position[1], position[2]);
      if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
      mesh.userData.dancerPart = part;
      parent.add(mesh);
      interactiveMeshes.push(mesh);
      return mesh;
    };
    const addSphere = (parent, radius, position, material, part, scale) => (
      addPart(parent, new THREE.SphereGeometry(radius, 12, 10), material, position, part, scale)
    );
    const addCylinder = (parent, top, bottom, height, position, material, part, segments) => (
      addPart(
        parent,
        new THREE.CylinderGeometry(top, bottom, height, segments || 10),
        material,
        position,
        part
      )
    );

    addCylinder(dancerBody, 27, 35, 76, [0, 19, 0], materials.kurta, "kurta", 12);
    addCylinder(dancerBody, 7, 7, 12, [0, 63, 0], materials.skin, "face", 10);
    addSphere(dancerBody, 24, [0, 92, 0], materials.skin, "face", [0.94, 1.06, 0.88]);
    addSphere(dancerBody, 25, [0, 109, -3], materials.hair, "hair", [1.04, 0.52, 0.9]);
    addSphere(dancerBody, 10, [0, 123, -3], materials.hair, "hair", [0.9, 0.55, 0.78]);
    [-1, 1].forEach((side) => {
      addSphere(dancerBody, 4.5, [side * 22, 91, 0], materials.skin, "face");
      addSphere(dancerBody, 2.2, [side * 8, 94, 21], materials.eyes, "face");
      addSphere(dancerBody, 0.9, [side * 8, 94, 23], materials.trim, "face");
      addSphere(dancerBody, 3.2, [side * 14, 84, 19], materials.cheek, "face", [1, 0.62, 0.55]);
    });

    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7, 84, 20),
      new THREE.Vector3(-4, 80.5, 23),
      new THREE.Vector3(0, 79.5, 24),
      new THREE.Vector3(4, 80.5, 23),
      new THREE.Vector3(7, 84, 20)
    ]);
    addPart(
      dancerBody,
      new THREE.TubeGeometry(smileCurve, 12, 1.3, 6, false),
      materials.eyes,
      [0, 0, 0],
      "face"
    );

    const makeVestPanel = (points) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      points.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
      shape.closePath();
      const panel = addPart(
        dancerBody,
        new THREE.ShapeGeometry(shape),
        materials.vest,
        [0, 0, 28],
        "waistcoat"
      );
      panel.material.side = THREE.DoubleSide;
    };
    makeVestPanel([[-31, 51], [-7, 55], [-4, 18], [-10, -18], [-34, -13], [-31, 23]]);
    makeVestPanel([[31, 51], [7, 55], [4, 18], [10, -18], [34, -13], [31, 23]]);

    const embroideryColors = [
      new THREE.MeshStandardMaterial({ color: 0xe84d88, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0x9b68c9, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0xffdc62, roughness: 0.5 })
    ];
    const embroideryCenter = new THREE.MeshStandardMaterial({ color: 0x9e5e28, roughness: 0.6 });
    const embroideryLeaf = new THREE.MeshStandardMaterial({ color: 0x4a9a4c, roughness: 0.7 });
    for (let row = 0; row < 3; row++) {
      [-1, 1].forEach((side, panelIndex) => {
        const x = side * (panelIndex === 0 ? 20 : 19);
        const y = 42 - row * 22;
        const flowerColor = embroideryColors[(row + panelIndex) % embroideryColors.length];
        for (let petal = 0; petal < 5; petal++) {
          const angle = petal * Math.PI * 2 / 5;
          addSphere(
            dancerBody,
            2.6,
            [x + Math.cos(angle) * 3.1, y + Math.sin(angle) * 3.1, 31],
            flowerColor,
            "waistcoat",
            [0.82, 1.12, 0.6]
          );
        }
        addSphere(dancerBody, 1.8, [x, y, 33], embroideryCenter, "waistcoat");
        addSphere(dancerBody, 2.1, [x - 5, y - 5, 30], embroideryLeaf, "waistcoat", [1.7, 0.58, 0.5]);
        addSphere(dancerBody, 2.1, [x + 5, y - 5, 30], embroideryLeaf, "waistcoat", [1.7, 0.58, 0.5]);
      });
    }

    addCylinder(dancerBody, 31, 31, 5, [0, -17, 0], materials.trim, "waistcoat", 12);
    for (let button = 0; button < 4; button++) {
      addSphere(dancerBody, 1.8, [0, 38 - button * 15, 31], materials.trim, "waistcoat");
    }

    const arms = [-1, 1].map((side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 29, 51, 0);
      dancerBody.add(shoulder);
      addCylinder(shoulder, 7, 9, 36, [0, 18, 0], materials.kurta, "sleeve", 10);
      addSphere(shoulder, 7.5, [0, 36, 0], materials.kurta, "sleeve");
      const elbow = new THREE.Group();
      elbow.position.set(0, 35, 0);
      shoulder.add(elbow);
      addSphere(elbow, 6.3, [0, 0, 0], materials.kurta, "sleeve");
      addCylinder(elbow, 5.5, 6.5, 30, [0, 14, 0], materials.kurta, "sleeve", 9);
      addSphere(elbow, 5.2, [0, 30, 0], materials.skin, "hand");
      for (let finger = -1; finger <= 1; finger++) {
        const fingerShape = new THREE.Group();
        fingerShape.position.set(finger * 2.4, 32, 0);
        elbow.add(fingerShape);
        addCylinder(fingerShape, 1.2, 1.6, 8, [0, 4, 0], materials.skin, "hand", 7);
        addSphere(fingerShape, 1.3, [0, 8, 0], materials.skin, "hand");
      }
      return { shoulder, elbow, side };
    });

    const legs = [-1, 1].map((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 12, -20, 0);
      dancerBody.add(leg);
      addCylinder(leg, 8, 7, 40, [0, -19, 0], materials.trousers, "trousers", 9);
      addPart(
        leg,
        new THREE.BoxGeometry(17, 8, 22),
        materials.shoes,
        [side * 2, -42, 6],
        "shoes"
      );
      return leg;
    });

    const sparkleGroup = new THREE.Group();
    dancer.add(sparkleGroup);
    sparkleGroup.visible = false;
    const sparkleGeometry = (() => {
      const shape = new THREE.Shape();
      for (let point = 0; point < 10; point++) {
        const angle = -Math.PI / 2 + point * Math.PI / 5;
        const radius = point % 2 === 0 ? 7 : 3.2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (point === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      return new THREE.ShapeGeometry(shape, 1);
    })();
    const sparkleMaterials = [
      new THREE.MeshStandardMaterial({ color: 0xffdd59, emissive: 0xffb300, emissiveIntensity: 0.55, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0xff8bbb, emissive: 0xff4c94, emissiveIntensity: 0.4, side: THREE.DoubleSide })
    ];
    const sparkles = Array.from({ length: 7 }, (_, index) => {
      const angle = index * Math.PI * 2 / 7;
      const sparkle = new THREE.Mesh(sparkleGeometry, sparkleMaterials[index % 2]);
      sparkle.position.set(Math.cos(angle) * 55, 46 + Math.sin(angle) * 68, 34);
      sparkle.scale.setScalar(index % 2 ? 0.65 : 0.9);
      sparkleGroup.add(sparkle);
      return sparkle;
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerGesture = null;
    let celebrationUntil = 0;
    let glowingMaterial = null;
    let originalEmissive = null;
    let originalEmissiveIntensity = 0;
    let animationFrame = null;
    let visible = false;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const width = Math.max(1, bounds.width);
      const height = Math.max(1, bounds.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      renderer.setSize(width, height, false);
      const halfHeight = 120;
      const halfWidth = halfHeight * width / height;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    const raycastDancer = (event) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(interactiveMeshes, false)[0];
      if (!hit) return;

      celebrationUntil = performance.now() + 2300;
      sparkleGroup.visible = true;
      if (glowingMaterial && originalEmissive) {
        glowingMaterial.emissive.copy(originalEmissive);
        glowingMaterial.emissiveIntensity = originalEmissiveIntensity;
      }
      glowingMaterial = hit.object.material;
      originalEmissive = glowingMaterial.emissive.clone();
      originalEmissiveIntensity = glowingMaterial.emissiveIntensity;
      glowingMaterial.emissive.set(0xffcc48);
      glowingMaterial.emissiveIntensity = 0.45;
      onTap(event.clientX, event.clientY, hit.object.userData.dancerPart);
      startRendering();
    };

    canvas.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary) {
        pointerGesture = null;
        return;
      }
      pointerGesture = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false
      };
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!pointerGesture || event.pointerId !== pointerGesture.pointerId) return;
      if (Math.hypot(event.clientX - pointerGesture.x, event.clientY - pointerGesture.y) > 8) {
        pointerGesture.moved = true;
      }
    });
    canvas.addEventListener("pointerup", (event) => {
      if (!pointerGesture || event.pointerId !== pointerGesture.pointerId) return;
      if (!pointerGesture.moved) raycastDancer(event);
      pointerGesture = null;
    });
    canvas.addEventListener("pointercancel", () => { pointerGesture = null; });

    const renderFrame = (now) => {
      animationFrame = null;
      if (!visible || document.hidden) return;
      controls.update();
      const dancing = now < celebrationUntil;
      const party = dancing ? 1 : 0;
      dancer.position.y = Math.sin(now / 170) * 2.4 + (dancing ? Math.sin(now / 75) * 5 : 0);
      dancer.rotation.y = Math.sin(now / 620) * 0.1 + (dancing ? Math.sin(now / 90) * 0.22 : 0);
      dancerBody.rotation.z = Math.sin(now / 410) * 0.045;
      arms.forEach(({ shoulder, elbow, side }) => {
        shoulder.rotation.z = -side * (0.72 + Math.sin(now / 250 + side) * (0.15 + party * 0.2));
        shoulder.rotation.x = Math.sin(now / 320 + side) * (0.08 + party * 0.16);
        elbow.rotation.z = side * (0.12 + Math.sin(now / 190 + side) * (0.18 + party * 0.18));
      });
      legs[0].rotation.z = Math.sin(now / 240 + 1) * (0.12 + party * 0.13);
      legs[1].rotation.z = Math.sin(now / 240 + 2.5) * (0.12 + party * 0.13);
      if (glowingMaterial) {
        if (dancing) {
          glowingMaterial.emissiveIntensity = 0.32 + Math.sin(now / 55) * 0.18;
        } else if (originalEmissive) {
          glowingMaterial.emissive.copy(originalEmissive);
          glowingMaterial.emissiveIntensity = originalEmissiveIntensity;
          glowingMaterial = null;
          originalEmissive = null;
        }
      }
      sparkleGroup.visible = dancing;
      sparkles.forEach((sparkle, index) => {
        sparkle.rotation.z = now / 450 * (index % 2 ? -1 : 1);
        sparkle.scale.setScalar((index % 2 ? 0.65 : 0.9) * (1 + Math.sin(now / 90 + index) * 0.16));
      });
      renderer.render(scene, camera);
      if (!prefersReducedMotion || dancing) {
        animationFrame = window.requestAnimationFrame(renderFrame);
      }
    };
    const startRendering = () => {
      if (!visible || document.hidden || animationFrame !== null) return;
      if (prefersReducedMotion && performance.now() >= celebrationUntil) {
        renderer.render(scene, camera);
        return;
      }
      animationFrame = window.requestAnimationFrame(renderFrame);
    };
    const stopRendering = () => {
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startRendering();
        else stopRendering();
      }, { rootMargin: "50px" })
      : null;

    if (observer) observer.observe(canvas);
    else visible = true;
    controls.addEventListener("change", () => {
      if (!visible || prefersReducedMotion) renderer.render(scene, camera);
    });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopRendering();
      else startRendering();
    });
    document.body.classList.add("has-interactive-dancer");
    resize();
    if (!observer) startRendering();
    return true;
  } catch (error) {
    console.warn("The 3D dancer could not start; using the illustrated dancer instead.", error);
    document.body.classList.remove("has-interactive-dancer");
    canvas.style.display = "none";
    return null;
  }
}

let marigoldEffects = null;

function createMarigoldEffects() {
  const canvas = document.getElementById("marigoldCanvas");

  if (!window.THREE) {
    return addMarigoldFallback(new Error("The Three.js library did not load."));
  }

  try {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power"
    });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
    camera.position.z = 700;
    scene.add(new THREE.AmbientLight(0xffefc0, 1.5));
    const sunlight = new THREE.DirectionalLight(0xffca57, 2.2);
    sunlight.position.set(-120, 180, 260);
    scene.add(sunlight);

    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(-4, 4, -6, 10, 0, 16);
    petalShape.bezierCurveTo(6, 10, 4, 4, 0, 0);
    const petalGeometry = new THREE.ShapeGeometry(petalShape, 6);
    const petalMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.68,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const isMobile = window.matchMedia("(max-width: 650px)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const petalCount = isMobile ? 16 : 26;
    const floatingPetals = new THREE.InstancedMesh(petalGeometry, petalMaterial, petalCount);
    floatingPetals.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(floatingPetals);

    const marigoldColors = [0xffae19, 0xffc92e, 0xf58d16, 0xffdc54, 0xe87516];
    const floatingState = Array.from({ length: petalCount }, () => ({
      x: 0,
      y: 0,
      z: 0,
      speed: 0,
      drift: 0,
      rotation: 0,
      spin: 0,
      phase: 0,
      scale: 1
    }));
    const transform = new THREE.Object3D();

    function resetPetal(petal, startAtBottom) {
      petal.x = (Math.random() - 0.5) * window.innerWidth;
      petal.y = startAtBottom
        ? -window.innerHeight / 2 - Math.random() * 60
        : (Math.random() - 0.5) * window.innerHeight;
      petal.z = 12 + Math.random() * 36;
      petal.speed = 0.18 + Math.random() * 0.38;
      petal.drift = (Math.random() - 0.5) * 0.22;
      petal.rotation = Math.random() * Math.PI * 2;
      petal.spin = (Math.random() - 0.5) * 0.018;
      petal.phase = Math.random() * Math.PI * 2;
      petal.scale = 0.55 + Math.random() * 0.8;
    }

    floatingState.forEach((petal, index) => {
      resetPetal(petal, false);
      floatingPetals.setColorAt(index, new THREE.Color(marigoldColors[index % marigoldColors.length]));
    });
    floatingPetals.instanceColor.needsUpdate = true;
    floatingPetals.visible = !reducedMotion;

    const thaliInteractions = createInteractiveThali(
      THREE,
      petalGeometry,
      petalMaterial,
      (index, x, y, flowerIndex) => selectThaliFlower(index, x, y, flowerIndex),
      (index, x, y) => selectThaliStar(index, x, y)
    );
    createInteractiveDancer(THREE, selectDancer);

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      if (reducedMotion) renderer.render(scene, camera);
    };

    let animationFrame = null;
    let lastFrameTime = performance.now();
    const renderFrame = (now) => {
      animationFrame = null;
      if (document.hidden) return;
      const delta = Math.min((now - lastFrameTime) / 16.67, 2);
      lastFrameTime = now;

      floatingState.forEach((petal, index) => {
        petal.y += petal.speed * delta;
        petal.x += (petal.drift + Math.sin(now / 1500 + petal.phase) * 0.16) * delta;
        petal.rotation += petal.spin * delta;
        if (petal.y > window.innerHeight / 2 + 40) resetPetal(petal, true);

        transform.position.set(petal.x, petal.y, petal.z);
        transform.rotation.set(
          Math.sin(now / 1100 + petal.phase) * 0.35,
          Math.cos(now / 1300 + petal.phase) * 0.45,
          petal.rotation
        );
        transform.scale.set(petal.scale, petal.scale, petal.scale);
        transform.updateMatrix();
        floatingPetals.setMatrixAt(index, transform.matrix);
      });
      floatingPetals.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
      animationFrame = window.requestAnimationFrame(renderFrame);
    };

    const startAnimation = () => {
      if (reducedMotion || document.hidden || animationFrame !== null) return;
      lastFrameTime = performance.now();
      animationFrame = window.requestAnimationFrame(renderFrame);
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", startAnimation);
    resize();
    renderer.render(scene, camera);
    document.body.classList.add("has-threejs");
    startAnimation();

    return {
      burstAt(clientX, clientY) {
        if (reducedMotion) return;
        const originX = clientX - window.innerWidth / 2;
        const originY = window.innerHeight / 2 - clientY;
        for (let index = 0; index < 7; index++) {
          const petal = floatingState[index];
          petal.x = originX + (Math.random() - 0.5) * 44;
          petal.y = originY + (Math.random() - 0.5) * 24;
          petal.z = 42 + Math.random() * 16;
          petal.speed = 2.2 + Math.random() * 1.8;
          petal.drift = (Math.random() - 0.5) * 1.7;
          petal.spin = (Math.random() - 0.5) * 0.09;
          petal.scale = 0.9 + Math.random() * 0.65;
        }
      },
      glowFlower(index) {
        if (thaliInteractions) thaliInteractions.glowFlower(index);
      },
      glowStar(index) {
        if (thaliInteractions) thaliInteractions.glowStar(index);
      }
    };
  } catch (error) {
    return addMarigoldFallback(error);
  }
}

marigoldEffects = createMarigoldEffects();

const thaliMessage = document.getElementById("thaliMessage");
const flowerButtons = Array.from(document.querySelectorAll(".thali-flower"));
const thaliStarButton = document.querySelector(".thali-star-button");
const flowerBlessings = [
  "May your love bloom brighter every day.",
  "Sending sunshine, laughter, and lots of love!",
  "May the celebrations never end.",
  "Wishing you a lifetime of joy together.",
  "Showered with blessings and marigolds.",
  "May every day feel like a celebration.",
  "Sending big smiles to the happy couple.",
  "May your new journey be full of color."
];

function selectThaliFlower(index, clientX, clientY, flowerIndex) {
  const button = flowerButtons[index];
  if (!button) return;

  flowerButtons.forEach((flower) => {
    flower.setAttribute("aria-pressed", String(flower === button));
    flower.classList.remove("is-blooming");
  });
  thaliStarButton.classList.remove("is-lit");
  thaliStarButton.setAttribute("aria-pressed", "false");
  button.classList.add("is-blooming");
  thaliMessage.textContent = flowerBlessings[index];
  window.setTimeout(() => button.classList.remove("is-blooming"), 600);

  const bounds = button.getBoundingClientRect();
  const x = clientX === undefined ? bounds.left + bounds.width / 2 : clientX;
  const y = clientY === undefined ? bounds.top + bounds.height / 2 : clientY;
  if (marigoldEffects) {
    marigoldEffects.glowFlower(flowerIndex === undefined ? index : flowerIndex);
    marigoldEffects.burstAt(x, y);
  } else {
    releaseCelebration();
  }
}

function selectDancer(clientX, clientY) {
  releaseCelebration();
  if (marigoldEffects) marigoldEffects.burstAt(clientX, clientY);
}

function selectThaliStar(index, clientX, clientY) {
  flowerButtons.forEach((flower) => {
    flower.setAttribute("aria-pressed", "false");
    flower.classList.remove("is-blooming");
  });
  thaliStarButton.classList.add("is-lit");
  thaliStarButton.setAttribute("aria-pressed", "true");
  thaliMessage.textContent = "A little extra sparkle for the happy couple!";
  window.setTimeout(() => {
    thaliStarButton.classList.remove("is-lit");
    thaliStarButton.setAttribute("aria-pressed", "false");
  }, 1100);

  const bounds = thaliStarButton.getBoundingClientRect();
  const x = clientX === undefined ? bounds.left + bounds.width / 2 : clientX;
  const y = clientY === undefined ? bounds.top + bounds.height / 2 : clientY;
  if (marigoldEffects) {
    marigoldEffects.glowStar(index);
    marigoldEffects.burstAt(x, y);
  } else {
    releaseCelebration();
  }
}

flowerButtons.forEach((button, index) => {
  button.addEventListener("click", () => selectThaliFlower(index));
});
thaliStarButton.addEventListener("click", () => selectThaliStar(0));

openButton.addEventListener("click", () => {
  opening.classList.add("is-opening");
  hero.classList.add("is-entering");
  releaseCelebration();
  music.play().catch(() => {});
  setTimeout(() => {
    opening.classList.add("hidden");
    setTimeout(() => opening.remove(), 850);
  }, 1350);
});

musicToggle.addEventListener("click", () => {
  if (music.paused) music.play().catch(() => {});
  else music.pause();
  musicToggle.classList.toggle("paused", music.paused);
});

const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
let activePointerId = null;
let lastScratchPoint = null;
let scratchCheckScheduled = false;

function sizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * pixelRatio);
  canvas.height = Math.round(rect.height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = "#d98a31";
  ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.fillStyle = "rgba(255, 213, 122, .22)";
  for (let x = -rect.height; x < rect.width; x += 22) {
    ctx.fillRect(x, 0, 2, rect.height);
  }
  ctx.fillStyle = "rgba(255, 244, 218, .86)";
  ctx.font = '24px "Cormorant Garamond", serif';
  ctx.textAlign = "center";
  ctx.fillText("Scratch to reveal", rect.width / 2, rect.height / 2);
  ctx.font = '38px "Cormorant Garamond", serif';
  ctx.fillText("♥", rect.width / 2, rect.height / 2 + 44);
  ctx.globalCompositeOperation = "destination-out";
}
sizeCanvas();
window.addEventListener("resize", sizeCanvas);

function scratch(event) {
  if (canvas.dataset.revealed) return;
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  ctx.lineWidth = 52;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(lastScratchPoint ? lastScratchPoint.x : x, lastScratchPoint ? lastScratchPoint.y : y);
  ctx.lineTo(x, y);
  ctx.stroke();
  lastScratchPoint = { x, y };
  if (!scratchCheckScheduled) {
    scratchCheckScheduled = true;
    requestAnimationFrame(checkScratchProgress);
  }
}

function checkScratchProgress() {
  scratchCheckScheduled = false;
  if (canvas.dataset.revealed) return;

  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let transparent = 0;
  let samples = 0;
  for (let i = 3; i < pixels.length; i += 64) {
    samples++;
    if (pixels[i] === 0) transparent++;
  }

  if (transparent / samples >= 0.48) {
    canvas.dataset.revealed = "true";
    canvas.setAttribute("aria-hidden", "true");
    canvas.closest(".scratch-wrap").classList.add("is-revealed");
    releaseCelebration();
  }
}

canvas.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary) return;
  event.preventDefault();
  activePointerId = event.pointerId;
  lastScratchPoint = null;
  canvas.setPointerCapture(event.pointerId);
  scratch(event);
});
canvas.addEventListener("pointermove", (event) => {
  if (event.pointerId === activePointerId) scratch(event);
});
function stopScratching(event) {
  if (event.pointerId === activePointerId) {
    event.preventDefault();
    activePointerId = null;
    lastScratchPoint = null;
  }
}
canvas.addEventListener("pointerup", stopScratching);
canvas.addEventListener("pointercancel", stopScratching);
canvas.addEventListener("lostpointercapture", stopScratching);

const eventDate = new Date("2027-01-08T19:30:00+05:00").getTime();
function updateCountdown() {
  let remaining = eventDate - Date.now();
  if (remaining < 0) remaining = 0;
  const day = 86400000;
  const hour = 3600000;
  const minute = 60000;
  document.getElementById("days").textContent = String(Math.floor(remaining / day)).padStart(2, "0");
  document.getElementById("hours").textContent = String(Math.floor((remaining % day) / hour)).padStart(2, "0");
  document.getElementById("minutes").textContent = String(Math.floor((remaining % hour) / minute)).padStart(2, "0");
  document.getElementById("seconds").textContent = String(Math.floor((remaining % minute) / 1000)).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

document.getElementById("downloadCalendar").addEventListener("click", () => {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    "DTSTART;TZID=Asia/Karachi:20270108T193000",
    "DTEND;TZID=Asia/Karachi:20270108T210000",
    "SUMMARY:Daniyal and Anjiya's Pithi",
    "DESCRIPTION:Pithi ceremony at 7:30 PM. Dinner at 9:00 PM.",
    "LOCATION:Creek Club Gizri Lawn, Defence Phase 8",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  link.download = "daniyal-anjiya-pithi.ics";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("shareButton").addEventListener("click", async () => {
  const shareData = {
    title: "Daniyal & Anjiya ki Pithi",
    text: "You are warmly invited to celebrate the Pithi ceremony of Dr. Daniyal and Anjiya.",
    url: window.location.href
  };
  if (navigator.share) await navigator.share(shareData).catch(() => {});
  else {
    await navigator.clipboard?.writeText(window.location.href);
  }
});

const guestMessage = document.getElementById("guestMessage");
const whatsappSend = document.getElementById("whatsappSend");
guestMessage.addEventListener("input", () => {
  const message = guestMessage.value.trim();
  whatsappSend.href = message
    ? `https://wa.me/923313684611?text=${encodeURIComponent(message)}`
    : "https://wa.me/923313684611";
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".section, .detail-card").forEach((section) => {
    section.classList.add("will-reveal");
    revealObserver.observe(section);
  });
}
