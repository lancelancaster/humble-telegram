import * as THREE from "three";
import type {
  GameDefinition,
  GameMode,
  GameObject,
  GameObjectType,
} from "../editor/worldTypes";

const GRID_SIZE = 2;
const GRID_LIMIT_X = 8;
const GRID_LIMIT_Z = 8;
const WORLD_HALF_X = 11;
const WORLD_HALF_Z = 9;

export type GridPosition = { x: number; z: number };

export type GameSceneCallbacks = {
  onGridClick: (position: GridPosition, type: GameObjectType, color: string) => void;
  onSelectObject: (id: string | null) => void;
  onStatus: (message: string) => void;
};

export type GameSceneHandle = {
  setMode: (mode: GameMode) => void;
  setObjects: (objects: GameObject[]) => void;
  setSelectedObject: (id: string | null) => void;
  setTool: (type: GameObjectType, color: string) => void;
  setMovement: (x: number, z: number) => void;
  jump: () => void;
  restart: () => void;
  dispose: () => void;
};

function createMaterial(color: string, type: GameObjectType) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: type === "finish" ? 0.45 : 0.8,
    emissive: type === "finish" ? color : "#000000",
    emissiveIntensity: type === "finish" ? 0.12 : 0,
  });
}

function createObjectMesh(
  object: GameObject,
): THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  const [width, height, depth] = object.size;
  let geometry: THREE.BufferGeometry;
  switch (object.type) {
    case "spawn":
      geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
      break;
    case "finish":
      geometry = new THREE.TorusGeometry(0.42, 0.08, 8, 18);
      break;
    case "hazard":
      geometry = new THREE.ConeGeometry(0.5, 1, 6);
      break;
    default:
      geometry = new THREE.BoxGeometry(1, 1, 1);
      break;
  }

  const mesh = new THREE.Mesh(geometry, createMaterial(object.color, object.type));
  mesh.name = `Game object ${object.type}`;
  mesh.scale.set(width, height, depth);
  mesh.position.set(...object.position);
  if (object.type === "finish") mesh.rotation.y = Math.PI / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.gameObjectId = object.id;
  return mesh;
}

function getSpawn(objects: GameObject[]) {
  const spawn = objects.find((object) => object.type === "spawn");
  return spawn
    ? new THREE.Vector3(
        spawn.position[0],
        spawn.position[1] + spawn.size[1] / 2,
        spawn.position[2],
      )
    : new THREE.Vector3(0, 0.55, 0);
}

function addAvatarPart(
  player: THREE.Group,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.MeshStandardMaterial,
) {
  const part = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    material,
  );
  part.position.set(...position);
  part.castShadow = true;
  part.receiveShadow = true;
  player.add(part);
}

export function createGameScene(
  mount: HTMLDivElement,
  game: Pick<GameDefinition, "template" | "objects">,
  callbacks: GameSceneCallbacks,
  initialMode: GameMode,
): GameSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#bcebf3");

  const camera = new THREE.PerspectiveCamera(
    42,
    Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
    0.1,
    500,
  );
  const editCameraPosition = new THREE.Vector3(15, 17, 19);
  camera.position.copy(editCameraPosition);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(Math.max(mount.clientWidth, 1), Math.max(mount.clientHeight, 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight("#ffffff", "#76a676", 2));
  const sunlight = new THREE.DirectionalLight("#ffffff", 2.3);
  sunlight.position.set(-8, 18, 10);
  sunlight.castShadow = true;
  scene.add(sunlight);

  const addStaticBox = (
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    color: string,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({ color, roughness: 0.86 }),
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  addStaticBox(0, -0.35, 0, 22, 0.7, 18, "#94e39b");
  const staticPlatforms: THREE.Mesh[] = [];

  if (game.template === "sprout") {
    staticPlatforms.push(
      addStaticBox(0, 0.25, 0, 5, 0.55, 5, "#f8d56b"),
      addStaticBox(-4.4, 0.15, -2.6, 3.2, 0.5, 3, "#f27bba"),
      addStaticBox(4.5, 0.2, -3.1, 3.2, 0.5, 3, "#8d91ff"),
      addStaticBox(-3.4, 0.8, 3.9, 3.2, 0.5, 3, "#63d6c0"),
      addStaticBox(3.8, 0.55, 3.9, 3.2, 0.5, 3, "#f28b68"),
      addStaticBox(7.2, 0.9, 1.3, 3.2, 0.5, 3, "#f4f2e9"),
      addStaticBox(-7.1, 0.6, 0.7, 3.2, 0.5, 3, "#54bb8a"),
    );

    for (const [x, z, scale] of [
      [-8, -5, 1],
      [8, -5, 0.85],
      [-8, 5, 0.8],
      [7.8, 5.3, 1.05],
    ]) {
      addStaticBox(x, 0.8 * scale, z, 0.45 * scale, 1.6 * scale, 0.45 * scale, "#8a5638");
      addStaticBox(x, 2 * scale, z, 1.35 * scale, 1.4 * scale, 1.35 * scale, "#39a978");
    }
  }

  const player = new THREE.Group();
  const yellow = new THREE.MeshStandardMaterial({ color: "#f4c542" });
  const blue = new THREE.MeshStandardMaterial({ color: "#2878d0" });
  const skin = new THREE.MeshStandardMaterial({ color: "#f2bd87" });
  const dark = new THREE.MeshStandardMaterial({ color: "#252525" });
  addAvatarPart(player, [0.9, 1, 0.5], [0, 1.15, 0], blue);
  addAvatarPart(player, [0.75, 0.72, 0.65], [0, 2, 0], yellow);
  addAvatarPart(player, [0.28, 0.28, 0.08], [-0.17, 2.05, -0.34], dark);
  addAvatarPart(player, [0.28, 0.28, 0.08], [0.17, 2.05, -0.34], dark);
  addAvatarPart(player, [0.22, 0.08, 0.06], [0, 1.84, -0.35], dark);
  addAvatarPart(player, [0.3, 0.95, 0.35], [-0.62, 1.15, 0], yellow);
  addAvatarPart(player, [0.3, 0.95, 0.35], [0.62, 1.15, 0], yellow);
  addAvatarPart(player, [0.28, 0.25, 0.35], [-0.62, 0.55, 0], skin);
  addAvatarPart(player, [0.28, 0.25, 0.35], [0.62, 0.55, 0], skin);
  addAvatarPart(player, [0.35, 0.65, 0.4], [-0.24, 0.35, 0], blue);
  addAvatarPart(player, [0.35, 0.65, 0.4], [0.24, 0.35, 0], blue);
  player.rotation.y = Math.PI;
  player.position.copy(getSpawn(game.objects));
  scene.add(player);

  const grid = new THREE.GridHelper(18, 9, "#7164dd", "#8e88ce");
  grid.position.y = 0.015;
  const gridMaterials = Array.isArray(grid.material)
    ? grid.material
    : [grid.material];
  for (const material of gridMaterials) {
    material.transparent = true;
    material.opacity = 0.4;
    material.depthWrite = false;
  }
  scene.add(grid);

  const objectMeshes = new Map<
    string,
    THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  >();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const placementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02);
  const velocity = new THREE.Vector3();
  const touchMovement = new THREE.Vector2();
  const keys = new Set<string>();
  let objects = game.objects;
  let mode = initialMode;
  let selectedObjectId: string | null = null;
  let selectedType: GameObjectType = "block";
  let selectedColor = "#f27bba";
  let grounded = true;
  let running = true;
  let animationFrame = 0;
  let reachedFinish = false;

  function restartPlayer() {
    player.position.copy(getSpawn(objects));
    velocity.set(0, 0, 0);
    grounded = true;
    reachedFinish = false;
  }

  function setSelectedObject(id: string | null) {
    selectedObjectId = id;
    for (const [objectId, mesh] of objectMeshes) {
      const material = mesh.material;
      material.emissive.set(
        objectId === id ? "#5146ba" : mesh.userData.baseEmissive ?? "#000000",
      );
      material.emissiveIntensity =
        objectId === id ? 0.35 : mesh.userData.baseEmissiveIntensity ?? 0;
    }
  }

  function setObjects(nextObjects: GameObject[]) {
    for (const mesh of objectMeshes.values()) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    objectMeshes.clear();
    objects = nextObjects;

    for (const object of objects) {
      const mesh = createObjectMesh(object);
      mesh.userData.baseEmissive = mesh.material.emissive.getStyle();
      mesh.userData.baseEmissiveIntensity = mesh.material.emissiveIntensity;
      scene.add(mesh);
      objectMeshes.set(object.id, mesh);
    }
    setSelectedObject(selectedObjectId);
  }

  function onPointerDown(event: PointerEvent) {
    if (mode !== "edit") return;
    const bounds = renderer.domElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([...objectMeshes.values()]);
    if (hits.length > 0) {
      const id = hits[0].object.userData.gameObjectId as string | undefined;
      if (id) callbacks.onSelectObject(id);
      return;
    }

    const intersection = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(placementPlane, intersection)) return;
    const x = Math.round(intersection.x / GRID_SIZE) * GRID_SIZE;
    const z = Math.round(intersection.z / GRID_SIZE) * GRID_SIZE;
    if (Math.abs(x) > GRID_LIMIT_X || Math.abs(z) > GRID_LIMIT_Z) {
      callbacks.onStatus("Choose a grid tile inside the island.");
      return;
    }
    callbacks.onSelectObject(null);
    callbacks.onGridClick({ x, z }, selectedType, selectedColor);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (mode !== "play") return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || target.closest("input, textarea, select"))
    ) {
      return;
    }
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }
    keys.add(key);
    if (key === " " && grounded) {
      velocity.y = 8;
      grounded = false;
    }
  }

  function onKeyUp(event: KeyboardEvent) {
    keys.delete(event.key.toLowerCase());
  }

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  const clock = new THREE.Clock();

  function animate() {
    if (!running) return;
    animationFrame = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.04);

    if (mode === "play") {
      const move = new THREE.Vector3(touchMovement.x, 0, touchMovement.y);
      if (keys.has("a") || keys.has("arrowleft")) move.x -= 1;
      if (keys.has("d") || keys.has("arrowright")) move.x += 1;
      if (keys.has("w") || keys.has("arrowup")) move.z -= 1;
      if (keys.has("s") || keys.has("arrowdown")) move.z += 1;
      if (move.lengthSq() > 0) {
        move.normalize();
        player.position.x += move.x * 6 * dt;
        player.position.z += move.z * 6 * dt;
        player.rotation.y = Math.atan2(move.x, move.z);
      }

      const previousY = player.position.y;
      velocity.y -= 20 * dt;
      player.position.y += velocity.y * dt;
      grounded = false;

      const surfaces = [
        ...staticPlatforms,
        ...[...objects].filter(
          (object) =>
            object.type === "block" ||
            object.type === "platform" ||
            object.type === "spawn",
        ).map((object) => objectMeshes.get(object.id)).filter((mesh) => mesh !== undefined),
      ];
      for (const surface of surfaces) {
        const bounds = new THREE.Box3().setFromObject(surface);
        const top = bounds.max.y;
        const overlaps =
          Math.abs(player.position.x - surface.position.x) <
            (bounds.max.x - bounds.min.x) / 2 + 0.25 &&
          Math.abs(player.position.z - surface.position.z) <
            (bounds.max.z - bounds.min.z) / 2 + 0.25;
        if (
          overlaps &&
          velocity.y <= 0 &&
          previousY >= top &&
          player.position.y <= top
        ) {
          player.position.y = top;
          velocity.y = 0;
          grounded = true;
        }
      }

      const groundBounds =
        Math.abs(player.position.x) < WORLD_HALF_X - 0.25 &&
        Math.abs(player.position.z) < WORLD_HALF_Z - 0.25;
      if (
        groundBounds &&
        velocity.y <= 0 &&
        previousY >= 0 &&
        player.position.y <= 0
      ) {
        player.position.y = 0;
        velocity.y = 0;
        grounded = true;
      }

      const hazard = objects.find((object) => {
        if (object.type !== "hazard") return false;
        return (
          Math.abs(player.position.x - object.position[0]) <
            object.size[0] / 2 + 0.4 &&
          Math.abs(player.position.z - object.position[2]) <
            object.size[2] / 2 + 0.4 &&
          player.position.y < object.position[1] + object.size[1] &&
          player.position.y + 2.5 > object.position[1] - object.size[1] / 2
        );
      });
      if (hazard) {
        player.position.copy(getSpawn(objects));
        velocity.set(0, 0, 0);
        grounded = true;
        callbacks.onStatus("Watch out for hazards! Back at the spawn point.");
      }

      const finish = objects.find((object) => object.type === "finish");
      if (
        finish &&
        !reachedFinish &&
        Math.abs(player.position.x - finish.position[0]) < finish.size[0] / 2 + 0.6 &&
        Math.abs(player.position.z - finish.position[2]) < finish.size[2] / 2 + 0.6 &&
        Math.abs(player.position.y - finish.position[1]) < finish.size[1] / 2 + 1.5
      ) {
        reachedFinish = true;
        callbacks.onStatus("You reached the finish! Nice run.");
      }

      if (player.position.y < -5) {
        player.position.copy(getSpawn(objects));
        velocity.set(0, 0, 0);
        callbacks.onStatus("Back at the spawn point. Try another route.");
      }

      camera.position.set(
        player.position.x + 15,
        player.position.y + 17,
        player.position.z + 19,
      );
      camera.lookAt(player.position.x, player.position.y, player.position.z);
    }

    renderer.render(scene, camera);
  }
  animate();

  function resize() {
    const width = Math.max(mount.clientWidth, 1);
    const height = Math.max(mount.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  window.addEventListener("resize", resize);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);

  return {
    setMode(nextMode) {
      mode = nextMode;
      keys.clear();
      touchMovement.set(0, 0);
    restartPlayer();
      grid.visible = mode === "edit";
      player.visible = mode === "play";
      if (mode === "edit") {
        camera.position.copy(editCameraPosition);
        camera.lookAt(0, 0, 0);
      }
    },
    setObjects,
    setSelectedObject,
    setTool(type, color) {
      selectedType = type;
      selectedColor = color;
    },
    setMovement(x, z) {
      touchMovement.set(x, z);
    },
    jump() {
      if (mode === "play" && grounded) {
        velocity.y = 8;
        grounded = false;
      }
    },
    restart() {
      restartPlayer();
      callbacks.onStatus("Restarted at the spawn point.");
    },
    dispose() {
      running = false;
      cancelAnimationFrame(animationFrame);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", resize);
      resizeObserver.disconnect();
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          const meshMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          meshMaterials.forEach((material) => material.dispose());
        }
      });
      mount.removeChild(renderer.domElement);
    },
  };
}
