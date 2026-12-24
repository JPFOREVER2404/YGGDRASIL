
/* ==========================================
   YGGDRASIL — THE LIVING TREE
   Prashant & Jyoti
   ========================================== */

// Set your own NEW passwords here.
// Remember: passwords in public JavaScript are not secure.
const ACCESS_CODES = {
  prashant: "iloveyoupratyakshkimummaJYOTI",
  jyoti: "iloveyounoorkepapaPRASHANT"
};

// Relationship start: 24 April 2026, 1:33 AM IST
const START = new Date("2026-04-24T01:33:00+05:30");

const $ = id => document.getElementById(id);

const vaultScreen = $("vaultScreen");
const mainScreen = $("mainScreen");
const passInput = $("passcode");
const message = $("vaultMessage");

$("togglePass").addEventListener("click", () => {
  passInput.type =
    passInput.type === "password" ? "text" : "password";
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

    setTimeout(drawTree, 150);
  } else {
    message.textContent =
      "That key doesn't match. Please try again.";
    passInput.value = "";
    passInput.focus();
  }
}

/* PAGE NAVIGATION */

document.querySelectorAll("[data-page], [data-goto]")
  .forEach(btn => {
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
    setTimeout(drawTree, 150);
  }
}

/* RELATIONSHIP COUNTER */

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

/* AMBIENT PARTICLES */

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
      particleCtx.fillStyle =
        `rgba(218,185,128,${p.a})`;
      particleCtx.fill();
    });

    particleFrame = requestAnimationFrame(frame);
  }

  cancelAnimationFrame(particleFrame);
  frame();
}

/* ==========================================
   THE LIVING YGGDRASIL — 3D TREE
   Requires Three.js loaded before script.js
   ========================================== */

let treeScene;
let treeCamera;
let treeRenderer;
let treeAnimation;
let treeResizeObserver;
let treeClock;
let treeHeart;
let treeHeartGlow;
let treeHeartLight;
let treeGoldLight;
let treeGroup;
let treeDust;

function drawTree() {
  const container = $("treeCanvas");

  if (!container || !container.clientWidth ||
      !container.clientHeight) return;

  if (!window.THREE) {
    container.innerHTML =
      '<p style="color:#e7c994;padding:20px;text-align:center">3D library could not load. Check your internet connection.</p>';
    return;
  }

  const T = window.THREE;

  // Stop the previous animation before rebuilding.
  if (treeAnimation) cancelAnimationFrame(treeAnimation);
  if (treeRenderer) {
    treeRenderer.dispose();
    treeRenderer.domElement.remove();
  }
  if (treeResizeObserver) treeResizeObserver.disconnect();

  container.innerHTML = "";

  treeScene = new T.Scene();
  treeScene.fog = new T.FogExp2(0x080705, 0.018);

  const width = container.clientWidth;
  const height = container.clientHeight;

  treeCamera = new T.PerspectiveCamera(
    38, width / height, .1, 100
  );

  treeCamera.position.set(0, 5.1, 19);
  treeCamera.lookAt(0, 4.5, 0);

  treeRenderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });

  treeRenderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5)
  );

  treeRenderer.setSize(width, height);
  treeRenderer.setClearColor(0x000000, 0);
  treeRenderer.outputColorSpace = T.SRGBColorSpace;
  treeRenderer.toneMapping = T.ACESFilmicToneMapping;
  treeRenderer.toneMappingExposure = 1.3;

  container.appendChild(treeRenderer.domElement);

  treeClock = new T.Clock();

  /* LIGHTING */

  treeScene.add(new T.AmbientLight(0xc4a477, 1.25));

  const moonLight = new T.DirectionalLight(0xffdfb1, 2.4);
  moonLight.position.set(-7, 12, 8);
  treeScene.add(moonLight);

  const rimLight = new T.DirectionalLight(0x9b713d, 1.5);
  rimLight.position.set(7, 8, -5);
  treeScene.add(rimLight);

  treeGoldLight = new T.PointLight(0xffb34f, 4, 16);
  treeGoldLight.position.set(0, 5, 2);
  treeScene.add(treeGoldLight);

  treeHeartLight = new T.PointLight(0xff3528, 3, 8);
  treeHeartLight.position.set(0, 4.5, 2);
  treeScene.add(treeHeartLight);

  /* TREE GROUP */

  treeGroup = new T.Group();
  treeScene.add(treeGroup);

  const bark = new T.MeshStandardMaterial({
    color: 0x49301d,
    roughness: .92
  });

  const barkLight = new T.MeshStandardMaterial({
    color: 0x725034,
    roughness: .88
  });

  const barkDark = new T.MeshStandardMaterial({
    color: 0x24170f,
    roughness: 1
  });

  // Curved branch/trunk generator.
  function curvedLimb(points, radius, material, segments = 18) {
    const curve = new T.CatmullRomCurve3(points);

    const geometry = new T.TubeGeometry(
      curve, segments, radius, 8, false
    );

    const mesh = new T.Mesh(geometry, material);
    treeGroup.add(mesh);

    return mesh;
  }

  /* ANCIENT TWISTED TRUNK */

  const trunkPoints = [
    new T.Vector3(0, -.1, 0),
    new T.Vector3(-.3, 1.2, 0),
    new T.Vector3(.12, 2.5, -.08),
    new T.Vector3(-.18, 3.5, 0),
    new T.Vector3(.12, 4.5, .02),
    new T.Vector3(.25, 5.8, -.05),
    new T.Vector3(0, 7.1, -.12),
    new T.Vector3(-.15, 8.3, -.1),
    new T.Vector3(.1, 9.2, -.15)
  ];

  curvedLimb(trunkPoints, .59, bark, 80);

  // Raised bark ridges following the trunk.
  for (let i = 0; i < 9; i++) {
    const offset = (i / 9) * Math.PI * 2;

    const points = trunkPoints.map((p, j) => {
      const r = .48 - j * .035;
      return new T.Vector3(
        p.x + Math.cos(offset + j * .18) * r,
        p.y,
        p.z + Math.sin(offset + j * .18) * r
      );
    });

    curvedLimb(points, .035, i % 2 ? barkLight : barkDark, 65);
  }

  /* ROOTS */

  for (let i = 0; i < 19; i++) {
    const angle = (i / 19) * Math.PI * 2;
    const length = 2.4 + Math.random() * 2.1;

    const dx = Math.cos(angle);
    const dz = Math.sin(angle);

    curvedLimb([
      new T.Vector3(0, .45, 0),
      new T.Vector3(dx * .7, .22, dz * .7),
      new T.Vector3(dx * length * .65, .04, dz * length * .65),
      new T.Vector3(dx * length, -.12, dz * length)
    ], .12 + Math.random() * .12, barkLight, 24);
  }

  /* NATURAL BRANCH NETWORK */

  function growBranch(start, direction, length, radius, depth) {
    if (depth <= 0 || length < .48) return;

    const end = start.clone().add(
      direction.clone().normalize().multiplyScalar(length)
    );

    const middle = start.clone().lerp(end, .52);
    middle.x += (Math.random() - .5) * .22;
    middle.z += (Math.random() - .5) * .25;

    curvedLimb(
      [start, middle, end],
      radius,
      bark,
      14
    );

    if (depth === 1) return;

    const left = direction.clone().add(
      new T.Vector3(-.55 - Math.random() * .25, .35, .1)
    );

    const right = direction.clone().add(
      new T.Vector3(.55 + Math.random() * .25, .38, -.1)
    );

    const upward = direction.clone().add(
      new T.Vector3((Math.random() - .5) * .4, .55, .15)
    );

    growBranch(end, left, length * .72, radius * .68, depth - 1);
    growBranch(end, right, length * .72, radius * .68, depth - 1);
    growBranch(end, upward, length * .76, radius * .67, depth - 1);
  }

  growBranch(
    new T.Vector3(-.1, 5.4, 0),
    new T.Vector3(-1, .65, 0),
    3.4, .24, 4
  );

  growBranch(
    new T.Vector3(.1, 5.8, 0),
    new T.Vector3(1, .7, .1),
    3.4, .24, 4
  );

  growBranch(
    new T.Vector3(0, 6.2, -.1),
    new T.Vector3(-.1, 1, .05),
    3.3, .23, 4
  );

  growBranch(
    new T.Vector3(-.15, 4.8, 0),
    new T.Vector3(-.8, .6, -.2),
    2.8, .19, 3
  );

  growBranch(
    new T.Vector3(.1, 4.9, 0),
    new T.Vector3(.8, .6, -.2),
    2.8, .19, 3
  );

  /* NATURAL POINTED LEAVES */

  const leafShape = new T.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(.13, .2, 0, .48);
  leafShape.quadraticCurveTo(-.13, .2, 0, 0);

  const leafGeometry = new T.ShapeGeometry(leafShape);

  const leafMaterials = [
    new T.MeshStandardMaterial({
      color: 0x65743a,
      side: T.DoubleSide,
      roughness: .85
    }),
    new T.MeshStandardMaterial({
      color: 0x9a793d,
      side: T.DoubleSide,
      roughness: .8
    }),
    new T.MeshStandardMaterial({
      color: 0x3f5630,
      side: T.DoubleSide,
      roughness: .9
    })
  ];

  // Leaf clusters around the upper crown.
  for (let i = 0; i < 850; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spread = 1.5 + Math.random() * 3.6;

    const leaf = new T.Mesh(
      leafGeometry,
      leafMaterials[Math.floor(Math.random() * leafMaterials.length)]
    );

    leaf.position.set(
      Math.cos(angle) * spread,
      6.2 + Math.random() * 3.1,
      Math.sin(angle) * spread * .45
    );

    leaf.rotation.set(
      Math.random() * .8,
      angle,
      (Math.random() - .5) * 1.1
    );

    const scale = .55 + Math.random() * .75;
    leaf.scale.set(scale, scale, scale);

    treeGroup.add(leaf);
  }

  /* HEART CAVITY */

  const cavity = new T.Mesh(
    new T.SphereGeometry(1, 32, 24),
    new T.MeshStandardMaterial({
      color: 0x120b08,
      roughness: 1
    })
  );

  cavity.position.set(0, 4.45, .48);
  cavity.scale.set(.91, .85, .18);
  treeGroup.add(cavity);

  // Dark wooden rim around the opening.
  const rim = new T.Mesh(
    new T.TorusGeometry(.79, .09, 10, 64),
    barkLight
  );

  rim.position.set(0, 4.45, .66);
  treeGroup.add(rim);

  /* HEART SHAPE */

  const heartShape = new T.Shape();

  heartShape.moveTo(0, -.58);
  heartShape.bezierCurveTo(-.25, -.28, -.88, .15, -.88, .57);
  heartShape.bezierCurveTo(-.88, 1.05, -.23, 1.12, 0, .62);
  heartShape.bezierCurveTo(.23, 1.12, .88, 1.05, .88, .57);
  heartShape.bezierCurveTo(.88, .15, .25, -.28, 0, -.58);

  const heartGeometry = new T.ExtrudeGeometry(heartShape, {
    depth: .18,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: .07,
    bevelThickness: .07,
    curveSegments: 24
  });

  const heartMaterial = new T.MeshStandardMaterial({
    color: 0xb52620,
    emissive: 0xd8271d,
    emissiveIntensity: 1.5,
    roughness: .28,
    metalness: .08
  });

  treeHeart = new T.Mesh(heartGeometry, heartMaterial);
  treeHeart.position.set(0, 4.47, .76);
  treeHeart.scale.set(.62, .62, .62);
  treeGroup.add(treeHeart);

  // Soft golden aura behind the heart.
  treeHeartGlow = new T.Mesh(
    new T.SphereGeometry(1, 28, 24),
    new T.MeshBasicMaterial({
      color: 0xff9b38,
      transparent: true,
      opacity: .2
    })
  );

  treeHeartGlow.position.set(0, 4.48, .57);
  treeHeartGlow.scale.set(1.2, 1.1, .28);
  treeGroup.add(treeHeartGlow);

  /* NAMES INSIDE THE HEART */

  const textCanvas = document.createElement("canvas");
  textCanvas.width = 1024;
  textCanvas.height = 256;

  const ctx = textCanvas.getContext("2d");
  ctx.clearRect(0, 0, 1024, 256);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 65px Georgia";
  ctx.fillStyle = "#fff0c9";
  ctx.shadowColor = "#ffd38a";
  ctx.shadowBlur = 12;
  ctx.fillText("PRASHANT  ♡  JYOTI", 512, 128);

  const textTexture = new T.CanvasTexture(textCanvas);
  textTexture.colorSpace = T.SRGBColorSpace;

  const namePlane = new T.Mesh(
    new T.PlaneGeometry(1.45, .36),
    new T.MeshBasicMaterial({
      map: textTexture,
      transparent: true,
      depthWrite: false
    })
  );

  namePlane.position.set(0, 4.43, 1.43);
  treeGroup.add(namePlane);

  // Hide the old HTML names overlay so names only appear in the heart.
  const oldNames = container.parentElement.querySelector(".tree-name");
  if (oldNames) oldNames.style.display = "none";

  /* GOLDEN ENERGY THROUGH THE TRUNK */

  const energyMaterial = new T.MeshBasicMaterial({
    color: 0xffcf79,
    transparent: true,
    opacity: .62
  });

  const energyLines = [];

  for (let i = 0; i < 9; i++) {
    const x = (Math.random() - .5) * .9;

    const curve = new T.CatmullRomCurve3([
      new T.Vector3(x, .35, .58),
      new T.Vector3(x * .6, 2.2, .7),
      new T.Vector3(x * .3, 4.3, .78),
      new T.Vector3(x * 1.6, 6.5, .15)
    ]);

    const line = new T.Mesh(
      new T.TubeGeometry(curve, 45, .018, 5, false),
      energyMaterial.clone()
    );

    treeGroup.add(line);
    energyLines.push(line);
  }

  /* FLOATING GOLD DUST */

  const dustPositions = [];

  for (let i = 0; i < 320; i++) {
    dustPositions.push(
      (Math.random() - .5) * 13,
      Math.random() * 11,
      (Math.random() - .5) * 6
    );
  }

  const dustGeometry = new T.BufferGeometry();

  dustGeometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(dustPositions, 3)
  );

  treeDust = new T.Points(
    dustGeometry,
    new T.PointsMaterial({
      color: 0xffd18a,
      size: .035,
      transparent: true,
      opacity: .75
    })
  );

  treeScene.add(treeDust);

  /* GROUND */

  const ground = new T.Mesh(
    new T.CircleGeometry(5.8, 64),
    new T.MeshStandardMaterial({
      color: 0x100c08,
      roughness: 1
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.19;
  treeGroup.add(ground);

  /* HEARTBEAT ANIMATION */

  function animate() {
    treeAnimation = requestAnimationFrame(animate);

    const time = treeClock.getElapsedTime();

    const beat = Math.pow(
      Math.max(0, Math.sin(time * Math.PI * 1.7)), 10
    );

    const pulse = 1 + beat * .1;

    if (treeHeart) {
      treeHeart.scale.set(
        .62 * pulse,
        .62 * pulse,
        .62 * pulse
      );

      treeHeart.material.emissiveIntensity =
        1.1 + beat * 2.2;
    }

    if (treeHeartGlow) {
      treeHeartGlow.scale.set(
        1.2 + beat * .18,
        1.1 + beat * .18,
        .28
      );

      treeHeartGlow.material.opacity =
        .14 + beat * .18;
    }

    treeHeartLight.intensity = 2.5 + beat * 4;
    treeGoldLight.intensity = 3.5 + beat * 1.5;

    treeGroup.rotation.y = Math.sin(time * .12) * .025;

    treeDust.rotation.y = time * .018;

    energyLines.forEach((line, i) => {
      line.material.opacity =
        .35 + .3 * Math.sin(time * 1.5 + i);
    });

    treeRenderer.render(treeScene, treeCamera);
  }

  animate();

  /* RESPONSIVE MOBILE RESIZE */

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

/* MUSIC CONTROL */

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
