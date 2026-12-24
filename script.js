
/* ==========================================
   YGGDRASIL — THE LIVING TREE
   Prashant & Jyoti
   ========================================== */

// Set two NEW private passwords here.
const ACCESS_CODES = {
  prashant: "iloveyounoorkimummaJYOTI",
  jyoti: "iloveyoupratyakshkepapaPRASHANT"
};

// 24 April 2026, 1:33 AM India time
const START = new Date("2026-04-24T01:33:00+05:30");

const $ = id => document.getElementById(id);

const vaultScreen = $("vaultScreen");
const mainScreen = $("mainScreen");
const passInput = $("passcode");
const message = $("vaultMessage");

$("togglePass").addEventListener("click", () => {
  passInput.type = passInput.type === "password" ? "text" : "password";
});

$("unlockBtn").addEventListener("click", unlock);
passInput.addEventListener("keydown", e => {
  if (e.key === "Enter") unlock();
});

function unlock() {
  const person = $("person").value;

  if (passInput.value === ACCESS_CODES[person]) {
    message.textContent = "Welcome in. Your story is waiting.";

    try {
      $("soundEffect").currentTime = 0;
      $("soundEffect").play().catch(() => {});
    } catch (e) {}

    vaultScreen.classList.add("hidden");
    mainScreen.classList.remove("hidden");

    startParticles();
    updateCounter();
    drawTree();
  } else {
    message.textContent = "That key doesn't match. Please try again.";
    passInput.value = "";
    passInput.focus();
  }
}

document.querySelectorAll("[data-page], [data-goto]").forEach(btn => {
  btn.addEventListener("click", () => {
    showPage(btn.dataset.page || btn.dataset.goto);
  });
});

function showPage(id) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("hidden", p.id !== id);
  });

  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.page === id);
  });

  if (id === "treePage") {
    setTimeout(drawTree, 80);
  }
}

/* ==========================================
   RELATIONSHIP COUNTER
   ========================================== */

function calendarParts(from, to) {
  let years = to.getFullYear() - from.getFullYear();

  let anchor = new Date(from);
  anchor.setFullYear(from.getFullYear() + years);

  if (anchor > to) {
    years--;
    anchor = new Date(from);
    anchor.setFullYear(from.getFullYear() + years);
  }

  let months =
    (to.getFullYear() - anchor.getFullYear()) * 12 +
    to.getMonth() - anchor.getMonth();

  let monthAnchor = new Date(anchor);
  monthAnchor.setMonth(anchor.getMonth() + months);

  if (monthAnchor > to) {
    months--;
    monthAnchor = new Date(anchor);
    monthAnchor.setMonth(anchor.getMonth() + months);
  }

  const remaining = Math.max(0, to - monthAnchor);
  const totalDays = Math.floor(remaining / 86400000);

  return {
    years,
    months,
    weeks: Math.floor(totalDays / 7),
    days: totalDays % 7,
    hours: Math.floor((remaining % 86400000) / 3600000),
    minutes: Math.floor((remaining % 3600000) / 60000),
    seconds: Math.floor((remaining % 60000) / 1000),
    millis: remaining % 1000
  };
}

function updateCounter() {
  const p = calendarParts(START, new Date());

  Object.entries(p).forEach(([k, v]) => {
    const el = $(k);
    if (!el) return;

    el.textContent =
      k === "millis"
        ? String(v).padStart(3, "0")
        : ["hours", "minutes", "seconds"].includes(k)
          ? String(v).padStart(2, "0")
          : v;
  });

  setTimeout(updateCounter, 45);
}

/* ==========================================
   AMBIENT GOLD PARTICLES
   ========================================== */

let particleCtx;
let particles = [];
let particleFrame;

function startParticles() {
  const canvas = $("particles");
  if (!canvas) return;

  particleCtx = canvas.getContext("2d");

  const resize = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;

    particleCtx.setTransform(
      devicePixelRatio, 0, 0, devicePixelRatio, 0, 0
    );
  };

  resize();
  addEventListener("resize", resize);

  particles = Array.from({ length: 48 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: .4 + Math.random() * 1.5,
    s: .15 + Math.random() * .45,
    a: .12 + Math.random() * .42
  }));

  function frame() {
    particleCtx.clearRect(0, 0, innerWidth, innerHeight);

    particles.forEach(p => {
      p.y += p.s;
      p.x += Math.sin(p.y * .008) * .12;

      if (p.y > innerHeight + 5) {
        p.y = -5;
        p.x = Math.random() * innerWidth;
      }

      particleCtx.beginPath();
      particleCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      particleCtx.fillStyle = `rgba(218,185,128,${p.a})`;
      particleCtx.fill();
    });

    particleFrame = requestAnimationFrame(frame);
  }

  cancelAnimationFrame(particleFrame);
  frame();
}

/* ==========================================
   THE LIVING 3D YGGDRASIL
   Requires Three.js CDN in index.html
   ========================================== */

let treeScene;
let treeCamera;
let treeRenderer;
let treeAnimation;
let treeHeart;
let treeHeartGlow;
let treeEnergy = [];
let treeResizeObserver;
let treeClock;

function drawTree() {
  const container = $("treeCanvas");

  if (!container || container.clientWidth === 0) return;

  if (!window.THREE) {
    container.innerHTML =
      '<p style="color:#e7c994;padding:25px">3D library not loaded. Please check your internet connection.</p>';
    return;
  }

  const T = window.THREE;

  // Clean up previous scene if the page is reopened.
  if (treeAnimation) cancelAnimationFrame(treeAnimation);
  if (treeRenderer) treeRenderer.dispose();
  if (treeResizeObserver) treeResizeObserver.disconnect();

  container.innerHTML = "";

  treeScene = new T.Scene();
  treeScene.fog = new T.FogExp2(0x080705, 0.035);

  const width = container.clientWidth;
  const height = container.clientHeight;

  treeCamera = new T.PerspectiveCamera(
    38, width / height, 0.1, 100
  );
  treeCamera.position.set(0, 4.3, 16);
  treeCamera.lookAt(0, 4.2, 0);

  treeRenderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });

  treeRenderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  treeRenderer.setSize(width, height);
  treeRenderer.setClearColor(0x000000, 0);

  treeRenderer.outputColorSpace = T.SRGBColorSpace;
  treeRenderer.toneMapping = T.ACESFilmicToneMapping;
  treeRenderer.toneMappingExposure = 1.25;

  container.appendChild(treeRenderer.domElement);

  treeClock = new T.Clock();

  // Lighting
  treeScene.add(new T.AmbientLight(0xb18a54, 1.15));

  const moon = new T.DirectionalLight(0xffdba1, 2.2);
  moon.position.set(-5, 10, 7);
  treeScene.add(moon);

  const goldLight = new T.PointLight(0xffa83d, 5, 13);
  goldLight.position.set(0, 5.3, 2);
  treeScene.add(goldLight);

  const heartLight = new T.PointLight(0xff382d, 3, 7);
  heartLight.position.set(0, 4.7, 2);
  treeScene.add(heartLight);

  // Tree group
  const tree = new T.Group();
  treeScene.add(tree);

  const barkMaterial = new T.MeshStandardMaterial({
    color: 0x50331c,
    roughness: 0.9,
    metalness: 0.08
  });

  const barkHighlight = new T.MeshStandardMaterial({
    color: 0x987044,
    roughness: 0.78
  });

  // Connect two points with a tapered branch.
  function limb(start, end, radius, material) {
    const direction = new T.Vector3().subVectors(end, start);
    const length = direction.length();

    const geometry = new T.CylinderGeometry(
      radius * 0.42, radius, length, 7
    );

    const mesh = new T.Mesh(geometry, material);

    mesh.position.copy(start).add(end).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      direction.normalize()
    );

    tree.add(mesh);
    return mesh;
  }

  // Twisting ancient trunk.
  const trunkPoints = [
    new T.Vector3(0, 0, 0),
    new T.Vector3(-.22, 1.3, 0),
    new T.Vector3(.18, 2.5, 0),
    new T.Vector3(0, 3.7, 0),
    new T.Vector3(.12, 5, 0),
    new T.Vector3(0, 6.2, 0)
  ];

  for (let i = 0; i < trunkPoints.length - 1; i++) {
    limb(
      trunkPoints[i],
      trunkPoints[i + 1],
      0.68 - i * .065,
      barkMaterial
    );
  }

  // Roots spreading across the ground.
  for (let i = 0; i < 13; i++) {
    const angle = (i / 13) * Math.PI * 2;
    const length = 2.2 + Math.random() * 1.8;

    const end = new T.Vector3(
      Math.cos(angle) * length,
      -0.13,
      Math.sin(angle) * length
    );

    const middle = new T.Vector3(
      Math.cos(angle) * length * .48,
      .12,
      Math.sin(angle) * length * .48
    );

    limb(new T.Vector3(0, .35, 0), middle, .24, barkMaterial);
    limb(middle, end, .16, barkHighlight);
  }

  // Branch network.
  function growBranch(start, direction, length, radius, depth) {
    if (depth <= 0 || length < .45) return;

    const end = start.clone().add(
      direction.clone().normalize().multiplyScalar(length)
    );

    limb(start, end, radius, barkMaterial);

    const spread = .48 + Math.random() * .24;

    const directions = [
      direction.clone().add(new T.Vector3(-spread, .25, 0)),
      direction.clone().add(new T.Vector3(spread, .28, 0)),
      direction.clone().add(new T.Vector3(0, .42, .2))
    ];

    directions.forEach((nextDirection, index) => {
      if (index === 2 && Math.random() < .35) return;

      growBranch(
        end,
        nextDirection,
        length * (.68 + Math.random() * .08),
        radius * .68,
        depth - 1
      );
    });
  }

  growBranch(
    new T.Vector3(0, 5.4, 0),
    new T.Vector3(-.8, .8, 0),
    2.8, .25, 5
  );

  growBranch(
    new T.Vector3(0, 5.3, 0),
    new T.Vector3(.8, .8, 0),
    2.8, .25, 5
  );

  growBranch(
    new T.Vector3(0, 5.7, 0),
    new T.Vector3(0, 1, 0),
    3.1, .25, 5
  );

  // Leaf clusters.
  const leafMaterial = new T.MeshStandardMaterial({
    color: 0x92713c,
    roughness: .8,
    emissive: 0x30200b,
    emissiveIntensity: .45
  });

  const leafGeometry = new T.IcosahedronGeometry(.25, 1);

  for (let i = 0; i < 135; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spread = 1.5 + Math.random() * 3.6;

    const leaf = new T.Mesh(leafGeometry, leafMaterial);

    leaf.position.set(
      Math.cos(angle) * spread,
      5.1 + Math.random() * 3.5,
      (Math.random() - .5) * 2.7
    );

    leaf.scale.set(
      .65 + Math.random(),
      .5 + Math.random(),
      .65 + Math.random()
    );

    tree.add(leaf);
  }

  // Embedded heart: shaped geometry inside the trunk.
  const heartShape = new T.Shape();

  heartShape.moveTo(0, -.55);
  heartShape.bezierCurveTo(-.25, -.25, -.85, .15, -.85, .55);
  heartShape.bezierCurveTo(-.85, 1.05, -.2, 1.08, 0, .62);
  heartShape.bezierCurveTo(.2, 1.08, .85, 1.05, .85, .55);
  heartShape.bezierCurveTo(.85, .15, .25, -.25, 0, -.55);

  const heartGeometry = new T.ExtrudeGeometry(heartShape, {
    depth: .18,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: .06,
    bevelThickness: .06,
    curveSegments: 18
  });

  const heartMaterial = new T.MeshStandardMaterial({
    color: 0xa92320,
    emissive: 0xff241b,
    emissiveIntensity: 1.6,
    roughness: .3,
    metalness: .12
  });

  treeHeart = new T.Mesh(heartGeometry, heartMaterial);
  treeHeart.position.set(0, 4.6, .82);
  treeHeart.scale.set(.78, .78, .78);
  tree.add(treeHeart);

  // Golden glow behind the heart.
  const glowMaterial = new T.MeshBasicMaterial({
    color: 0xff7a27,
    transparent: true,
    opacity: .24,
    side: T.DoubleSide
  });

  treeHeartGlow = new T.Mesh(
    new T.SphereGeometry(1.12, 20, 20),
    glowMaterial
  );

  treeHeartGlow.position.set(0, 4.75, .65);
  tree.add(treeHeartGlow);

  // Golden energy lines flowing upward.
  const energyMaterial = new T.MeshBasicMaterial({
    color: 0xffc36b,
    transparent: true,
    opacity: .8
  });

  for (let i = 0; i < 12; i++) {
    const points = [];

    const x = (Math.random() - .5) * 1.1;
    const z = .55 + Math.random() * .2;

    points.push(new T.Vector3(x, .5, z));
    points.push(new T.Vector3(x * .6, 2.2, z + .2));
    points.push(new T.Vector3(x * .4, 4.3, z + .15));
    points.push(new T.Vector3(x * 1.8, 6.1, z));

    const curve = new T.CatmullRomCurve3(points);

    const energy = new T.Mesh(
      new T.TubeGeometry(curve, 28, .025, 5, false),
      energyMaterial.clone()
    );

    tree.add(energy);
    treeEnergy.push(energy);
  }

  // Tiny floating golden lights.
  const dustGeometry = new T.BufferGeometry();
  const dustPositions = [];

  for (let i = 0; i < 260; i++) {
    dustPositions.push(
      (Math.random() - .5) * 12,
      Math.random() * 10,
      (Math.random() - .5) * 6
    );
  }

  dustGeometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(dustPositions, 3)
  );

  const dust = new T.Points(
    dustGeometry,
    new T.PointsMaterial({
      color: 0xffd18a,
      size: .045,
      transparent: true,
      opacity: .8
    })
  );

  treeScene.add(dust);

  // Ground.
  const ground = new T.Mesh(
    new T.CircleGeometry(5, 48),
    new T.MeshStandardMaterial({
      color: 0x100c08,
      roughness: 1
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.16;
  tree.add(ground);

  // Animation loop.
  function animate() {
    treeAnimation = requestAnimationFrame(animate);

    const time = treeClock.getElapsedTime();

    // Two-beat heartbeat pulse.
    const beat = Math.pow(
      Math.max(0, Math.sin(time * Math.PI * 1.7)), 10
    );

    const pulse = 1 + beat * .12;

    if (treeHeart) {
      treeHeart.scale.set(
        .78 * pulse,
        .78 * pulse,
        .78 * pulse
      );

      treeHeart.material.emissiveIntensity = 1.1 + beat * 2.1;
    }

    if (treeHeartGlow) {
      treeHeartGlow.scale.setScalar(1 + beat * .24);
      treeHeartGlow.material.opacity = .16 + beat * .2;
    }

    heartLight.intensity = 2.5 + beat * 4;
    goldLight.intensity = 4.5 + beat * 1.2;

    tree.rotation.y = Math.sin(time * .12) * .035;
    dust.rotation.y = time * .025;

    treeRenderer.render(treeScene, treeCamera);
  }

  animate();

  // Adapt to mobile and screen changes.
  treeResizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;

    if (!w || !h) return;

    treeCamera.aspect = w / h;
    treeCamera.updateProjectionMatrix();
    treeRenderer.setSize(w, h);
  });

  treeResizeObserver.observe(container);
}

/* ==========================================
   MUSIC CONTROL
   ========================================== */

let musicOn = false;

$("musicBtn").addEventListener("click", async () => {
  const audio = $("backgroundMusic");

  if (!musicOn) {
    try {
      await audio.play();
      musicOn = true;
      $("musicLabel").textContent = "MUSIC ON";
    } catch (e) {
      $("musicLabel").textContent = "ADD MUSIC FILE";
    }
  } else {
    audio.pause();
    musicOn = false;
    $("musicLabel").textContent = "MUSIC OFF";
  }
});
