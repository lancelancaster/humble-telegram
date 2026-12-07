import * as THREE from "three";

type WorldHandle = {
  dispose: () => void;
  setMovement: (x: number, z: number) => void;
  jump: () => void;
};

export function createWorld(
  mount: HTMLDivElement,
  onReady: () => void,
): WorldHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#bfe9f3");
  scene.fog = new THREE.Fog("#bfe9f3", 24, 58);

  const width = Math.max(mount.clientWidth, 1);
  const height = Math.max(mount.clientHeight, 1);
  const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 100);
  camera.position.set(9, 10, 13);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight("#e7fbff", "#6f8b67", 2.2));
  const sun = new THREE.DirectionalLight("#fff5d8", 3);
  sun.position.set(-5, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: "#8acb91", roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.15;
  ground.receiveShadow = true;
  scene.add(ground);

  const addPlatform = (
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    color: string,
  ) => {
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      new THREE.MeshStandardMaterial({ color, roughness: 0.82 }),
    );
    platform.position.set(x, y, z);
    platform.castShadow = true;
    platform.receiveShadow = true;
    scene.add(platform);
  };

  addPlatform(0, 0.08, 0, 6, 0.45, 6, "#f5c66d");
  addPlatform(-5, 0.6, -2.5, 3.2, 0.55, 3.2, "#f08c76");
  addPlatform(4.4, 1.15, -3.2, 3, 0.55, 3, "#8f9cf5");
  addPlatform(5.2, 0.55, 3.7, 3.7, 0.55, 3.7, "#63c9b2");
  addPlatform(-3.9, 1.2, 4.2, 3, 0.55, 3, "#f2a4c5");

  const addTree = (x: number, z: number, scale = 1) => {
    const trunk = new THREE.Mesh(
      new THREE.BoxGeometry(0.45 * scale, 1.2 * scale, 0.45 * scale),
      new THREE.MeshStandardMaterial({ color: "#a86e4a" }),
    );
    trunk.position.set(x, 0.6 * scale, z);
    trunk.castShadow = true;
    scene.add(trunk);
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(1.7 * scale, 1.6 * scale, 1.7 * scale),
      new THREE.MeshStandardMaterial({ color: "#49a878", roughness: 0.95 }),
    );
    crown.position.set(x, 1.7 * scale, z);
    crown.castShadow = true;
    scene.add(crown);
  };
  addTree(-8, -5, 1.1);
  addTree(8, -7, 0.9);
  addTree(-8, 6, 0.8);
  addTree(1, 8, 1.15);

  const addCloud = (x: number, y: number, z: number) => {
    const cloud = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: "#f7ffff", roughness: 1 });
    [
      [0, 0, 0, 1.5, 0.55, 0.7],
      [-0.8, -0.08, 0, 0.9, 0.7, 0.65],
      [0.8, -0.08, 0, 1, 0.75, 0.7],
    ].forEach(([cx, cy, cz, sx, sy, sz]) => {
      const puff = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
      puff.position.set(cx, cy, cz);
      cloud.add(puff);
    });
    cloud.position.set(x, y, z);
    scene.add(cloud);
  };
  addCloud(-8, 8, -10);
  addCloud(10, 6, 3);

  const player = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.05, 0.6),
    new THREE.MeshStandardMaterial({ color: "#5869dc", roughness: 0.7 }),
  );
  body.position.y = 0.72;
  body.castShadow = true;
  player.add(body);
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.62, 0.62),
    new THREE.MeshStandardMaterial({ color: "#ffd1a6", roughness: 0.8 }),
  );
  head.position.y = 1.55;
  head.castShadow = true;
  player.add(head);
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.08, 0.04),
    new THREE.MeshStandardMaterial({ color: "#463b57" }),
  );
  face.position.set(0, 1.56, 0.33);
  player.add(face);
  player.position.set(0, 0.305, 0);
  scene.add(player);

  const keys = new Set<string>();
  const touchMovement = new THREE.Vector2();
  let touchJumpRequested = false;
  const movementKeys = new Set([
    "w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " ",
  ]);
  const onKeyDown = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (movementKeys.has(key)) event.preventDefault();
    keys.add(key);
  };
  const onKeyUp = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
  const onWindowBlur = () => {
    keys.clear();
    touchMovement.set(0, 0);
    touchJumpRequested = false;
  };
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onWindowBlur);

  const platforms = [
    { x: 0, z: 0, top: 0.305, halfX: 3, halfZ: 3 },
    { x: -5, z: -2.5, top: 0.875, halfX: 1.6, halfZ: 1.6 },
    { x: 4.4, z: -3.2, top: 1.425, halfX: 1.5, halfZ: 1.5 },
    { x: 5.2, z: 3.7, top: 0.825, halfX: 1.85, halfZ: 1.85 },
    { x: -3.9, z: 4.2, top: 1.475, halfX: 1.5, halfZ: 1.5 },
  ];
  const direction = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3(9, 10, 13);
  let verticalVelocity = 0;
  let grounded = true;
  let previousTime = performance.now();
  let animationId = 0;

  const resizeObserver = new ResizeObserver(() => {
    const nextWidth = Math.max(mount.clientWidth, 1);
    const nextHeight = Math.max(mount.clientHeight, 1);
    camera.aspect = nextWidth / nextHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(nextWidth, nextHeight);
  });
  resizeObserver.observe(mount);

  const animate = (time: number) => {
    animationId = requestAnimationFrame(animate);
    const delta = Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;

    const forward =
      Number(keys.has("w") || keys.has("arrowup")) -
      Number(keys.has("s") || keys.has("arrowdown"));
    const sideways =
      Number(keys.has("d") || keys.has("arrowright")) -
      Number(keys.has("a") || keys.has("arrowleft"));
    direction.set(sideways + touchMovement.x, 0, -forward + touchMovement.y);
    if (direction.lengthSq() > 0) {
      direction.normalize();
      player.position.x += direction.x * delta * 5;
      player.position.z += direction.z * delta * 5;
      player.rotation.y = Math.atan2(direction.x, direction.z);
    }

    if ((keys.has(" ") || touchJumpRequested) && grounded) {
      verticalVelocity = 8;
      grounded = false;
    }
    touchJumpRequested = false;
    const previousY = player.position.y;
    verticalVelocity -= 20 * delta;
    player.position.y += verticalVelocity * delta;
    grounded = false;
    for (const platform of platforms) {
      const overlaps =
        Math.abs(player.position.x - platform.x) < platform.halfX + 0.25 &&
        Math.abs(player.position.z - platform.z) < platform.halfZ + 0.25;
      if (
        overlaps &&
        verticalVelocity <= 0 &&
        previousY >= platform.top &&
        player.position.y <= platform.top
      ) {
        player.position.y = platform.top;
        verticalVelocity = 0;
        grounded = true;
      }
    }
    if (player.position.y < 0) {
      player.position.y = 0;
      verticalVelocity = 0;
      grounded = true;
    }
    player.position.x = THREE.MathUtils.clamp(player.position.x, -13, 13);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -13, 13);

    const targetCameraPosition = player.position.clone().add(cameraOffset);
    camera.position.lerp(targetCameraPosition, Math.min(delta * 3, 1));
    camera.lookAt(player.position.x, player.position.y + 0.5, player.position.z);
    renderer.render(scene, camera);
  };

  try {
    onReady();
    animationId = requestAnimationFrame(animate);
  } catch (error) {
    resizeObserver.disconnect();
    renderer.dispose();
    throw error;
  }

  return {
    setMovement(x, z) {
      touchMovement.set(x, z);
    },
    jump() {
      touchJumpRequested = true;
    },
    dispose() {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onWindowBlur);
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.domElement.remove();
    },
  };
}
