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

function createInteractiveThali(THREE, petalGeometry, petalMaterial, colors, onFlowerTap, onStarTap) {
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
    camera.position.set(0, 185, 600);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.8;
    controls.panSpeed = 0.65;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = 1.38;
    controls.minZoom = 0.9;
    controls.maxZoom = 1.65;
    controls.update();

    scene.add(new THREE.AmbientLight(0xfff0c8, 1.35));
    const light = new THREE.DirectionalLight(0xffcf5a, 2.1);
    light.position.set(-100, 180, 260);
    scene.add(light);

    const plateRadius = 154;
    const plateMaterial = new THREE.MeshStandardMaterial({
      color: 0xd49a2b,
      roughness: 0.36,
      metalness: 0.66,
      emissive: 0x9a5d00,
      emissiveIntensity: 0.04
    });
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(plateRadius, plateRadius - 6, 13, 64),
      plateMaterial
    );
    plate.rotation.x = Math.PI / 2;
    scene.add(plate);

    const plateCenter = new THREE.Mesh(
      new THREE.CircleGeometry(plateRadius - 13, 64),
      new THREE.MeshStandardMaterial({ color: 0xffdf75, roughness: 0.54, metalness: 0.28 })
    );
    plateCenter.position.z = 7;
    scene.add(plateCenter);

    const rimMaterial = new THREE.MeshStandardMaterial({
      color: 0xffe189,
      roughness: 0.28,
      metalness: 0.72,
      emissive: 0xffa900,
      emissiveIntensity: 0.06
    });
    [plateRadius - 8, plateRadius - 31].forEach((radius, index) => {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(radius, index === 0 ? 5 : 2, 8, 64),
        rimMaterial
      );
      rim.position.z = 8;
      scene.add(rim);
    });

    const flowerPositions = [
      [0, 94], [83, 65], [126, 0], [83, -65],
      [0, -94], [-83, -65], [-126, 0], [-83, 65]
    ];
    const petalsPerFlower = 5;
    const flowerButtons = Array.from(document.querySelectorAll(".thali-flower"));
    const starButton = document.querySelector(".thali-star-button");
    const flowerPetals = new THREE.InstancedMesh(
      petalGeometry,
      petalMaterial,
      flowerPositions.length * petalsPerFlower
    );
    const transform = new THREE.Object3D();
    flowerPositions.forEach(([x, y], flowerIndex) => {
      for (let petalIndex = 0; petalIndex < petalsPerFlower; petalIndex++) {
        transform.position.set(x, y, 14);
        transform.rotation.set(
          petalIndex % 2 ? 0.08 : -0.08,
          0.08,
          petalIndex * (Math.PI * 2 / petalsPerFlower)
        );
        transform.scale.set(1.4, 1.4, 1);
        transform.updateMatrix();
        const instance = flowerIndex * petalsPerFlower + petalIndex;
        flowerPetals.setMatrixAt(instance, transform.matrix);
        flowerPetals.setColorAt(instance, new THREE.Color(colors[(flowerIndex + petalIndex) % colors.length]));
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
      center.scale.set(1, 1, 0.7);
      center.userData.flowerIndex = index;
      scene.add(center);
      return center;
    });
    const flowerHitTargets = flowerPositions.map(([x, y], index) => {
      const target = new THREE.Mesh(
        new THREE.SphereGeometry(21, 10, 8),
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
        onFlowerTap(Math.floor(hit.instanceId / petalsPerFlower), event.clientX, event.clientY);
      } else if (hit.object.userData.flowerIndex !== undefined) {
        onFlowerTap(hit.object.userData.flowerIndex, event.clientX, event.clientY);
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
        center.scale.set(1 + pulse * 0.42, 1 + pulse * 0.42, 0.7 + pulse * 0.22);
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

let marigoldEffects = null;

function createMarigoldEffects() {
  const canvas = document.getElementById("marigoldCanvas");
  const portrait = document.querySelector(".festive-portrait");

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
      marigoldColors,
      (index, x, y) => selectThaliFlower(index, x, y),
      (index, x, y) => selectThaliStar(index, x, y)
    );

    const dancer = new THREE.Group();
    const dancerBody = new THREE.Group();
    dancer.add(dancerBody);
    scene.add(dancer);

    const makeMaterial = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness });
    const kurtaMaterial = makeMaterial(0xffcf3c, 0.72);
    const vestMaterial = makeMaterial(0xb72d69, 0.56);
    const vestTrimMaterial = makeMaterial(0xf4d16e, 0.48);
    const skinMaterial = makeMaterial(0xb9784e, 0.78);
    const hairMaterial = makeMaterial(0x3c291f, 0.84);
    const trouserMaterial = makeMaterial(0x287a4a, 0.82);
    const shoeMaterial = makeMaterial(0x68401f, 0.76);

    const addSphere = (parent, radius, position, material, scale = [1, 1, 1]) => {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), material);
      sphere.position.set(position[0], position[1], position[2]);
      sphere.scale.set(scale[0], scale[1], scale[2]);
      parent.add(sphere);
      return sphere;
    };
    const addCylinder = (parent, top, bottom, height, position, material, segments = 10) => {
      const cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(top, bottom, height, segments),
        material
      );
      cylinder.position.set(position[0], position[1], position[2]);
      parent.add(cylinder);
      return cylinder;
    };

    addCylinder(dancerBody, 14, 21, 42, [0, -8, 0], kurtaMaterial, 12);
    addCylinder(dancerBody, 5, 5, 8, [0, 17, 0], skinMaterial);
    addSphere(dancerBody, 15, [0, 37, 0], skinMaterial, [0.92, 1.02, 0.9]);
    addSphere(dancerBody, 15.4, [0, 43, -1], hairMaterial, [1, 0.55, 0.9]);

    const makeVestPanel = (points) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      points.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
      shape.closePath();
      const panel = new THREE.Mesh(new THREE.ShapeGeometry(shape), vestMaterial);
      panel.position.z = 17;
      dancerBody.add(panel);
    };
    makeVestPanel([[-15, 11], [-3, 10], [-1, -28], [-20, -23], [-18, 1]]);
    makeVestPanel([[15, 11], [3, 10], [1, -28], [20, -23], [18, 1]]);
    addCylinder(dancerBody, 18, 21, 4, [0, -25, 0], vestTrimMaterial, 12);

    for (let index = 0; index < 4; index++) {
      addSphere(dancerBody, 1.8, [index % 2 ? 10 : -10, 5 - index * 7, 18], vestTrimMaterial, [1, 1, 0.55]);
    }

    const arms = [-1, 1].map((side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 18, 7, 0);
      dancerBody.add(arm);
      addCylinder(arm, 5.5, 7, 22, [0, -11, 0], kurtaMaterial, 9);
      addSphere(arm, 4.5, [0, -23, 0], skinMaterial);
      return arm;
    });

    const legs = [-1, 1].map((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 9, -27, 0);
      dancerBody.add(leg);
      addCylinder(leg, 6, 7, 22, [0, -11, 0], trouserMaterial, 9);
      addSphere(leg, 5, [0, -22, 3], shoeMaterial, [1.35, 0.55, 1]);
      return leg;
    });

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

    const updateDancerPosition = (now) => {
      const bounds = portrait.getBoundingClientRect();
      const inView = bounds.bottom > 0 && bounds.top < window.innerHeight;
      dancer.visible = inView;
      if (!inView) return;

      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;
      const bounce = Math.sin(now / 170) * 3;
      dancer.position.set(centerX - window.innerWidth / 2, window.innerHeight / 2 - centerY + bounce, 48);
      dancer.scale.setScalar(bounds.width / 90);
      dancerBody.rotation.z = Math.sin(now / 360) * 0.1;
      arms[0].rotation.z = -0.84 + Math.sin(now / 260) * 0.3;
      arms[1].rotation.z = 0.84 + Math.sin(now / 260 + 1.5) * 0.3;
      arms[0].rotation.x = Math.sin(now / 320) * 0.18;
      arms[1].rotation.x = Math.sin(now / 320 + 1.5) * 0.18;
      legs[0].rotation.z = Math.sin(now / 250 + 1) * 0.24;
      legs[1].rotation.z = Math.sin(now / 250 + 2.5) * 0.24;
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
      updateDancerPosition(now);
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
    updateDancerPosition(performance.now());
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

function selectThaliFlower(index, clientX, clientY) {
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
    marigoldEffects.glowFlower(index);
    marigoldEffects.burstAt(x, y);
  } else {
    releaseCelebration();
  }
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
