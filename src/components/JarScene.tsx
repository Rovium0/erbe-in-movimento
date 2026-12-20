import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

import logoAsset from "@/assets/erbario-logo.png.asset.json";

const SERIF = '"Cormorant Garamond", Georgia, serif';
const SANS = '"Nunito Sans", system-ui, sans-serif';
const CREAM = "#f1ead6";
const GOLD = "#d3b970";
const LABEL_W = 4096;
const LABEL_H = 1434;
const INK = "#16463c";
const INK_GOLD = "#a5852f";
// The mint tube: full height, and the height of the lower part its sleeve slides off.
const TUBE_H = 3.5;
const TUBE_BASE_H = 1.2;
const TUBE_BOTTOM = -1.7;
const TUBE_R = 1.16;
const TUBE_LABEL_H = Math.round((LABEL_W * TUBE_H) / (2 * Math.PI * TUBE_R));

function spaced(ctx: CanvasRenderingContext2D, px: number) {
  // letterSpacing is not in every TS lib version; browsers without it just skip the tracking.
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
}

function drawOrnament(
  ctx: CanvasRenderingContext2D,
  logo: HTMLCanvasElement | null,
  cx: number,
  cy: number,
  width: number,
) {
  if (!logo) return;
  const height = (width * logo.height) / logo.width;
  ctx.drawImage(logo, cx - width / 2, cy - height / 2, width, height);
}

/** Loads the shop logo tinted in one colour; resolves null when it cannot be read. */
function loadLogo(color: string): Promise<HTMLCanvasElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d");
      if (!g) return resolve(null);
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = color;
      g.fillRect(0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = () => resolve(null);
    img.src = logoAsset.url;
  });
}

function drawFlower(ctx: CanvasRenderingContext2D, x: number, y: number, stem = "#9db89a") {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = stem;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  // stem
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(-6, 190, -36, 320);
  ctx.stroke();
  // leaves
  const leaves: Array<[number, number, number]> = [
    [-6, 110, -0.9],
    [-4, 110, 0.9],
    [-16, 200, -1.0],
    [-14, 200, 0.8],
  ];
  for (const [lx, ly, rot] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(26, -50, 0, -110);
    ctx.quadraticCurveTo(-26, -50, 0, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -100);
    ctx.stroke();
    ctx.restore();
  }
  // flower head: a dome of small yellow florets
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996;
    const r = 7.5 * Math.sqrt(i);
    const fx = Math.cos(a) * r;
    const fy = Math.sin(a) * r * 0.62;
    ctx.fillStyle = i % 3 === 0 ? "#e6dc5a" : "#c9c63c";
    ctx.beginPath();
    ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLabel(logo: HTMLCanvasElement | null): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = LABEL_W;
  canvas.height = LABEL_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.textBaseline = "alphabetic";

  // Front of the jar, centred on the middle of the texture.
  const cx = LABEL_W / 2;
  ctx.textAlign = "center";
  drawOrnament(ctx, logo, cx, 140, 230);
  ctx.fillStyle = CREAM;
  spaced(ctx, 12);
  ctx.font = `600 40px ${SANS}`;
  ctx.fillText("ERBORISTERIA", cx + 6, 262);
  spaced(ctx, 4);
  ctx.font = `600 104px ${SERIF}`;
  ctx.fillText("L’ERBARIO", cx, 356);
  spaced(ctx, 0);
  ctx.fillStyle = GOLD;
  ctx.fillRect(cx - 50, 400, 100, 4);

  ctx.save();
  ctx.translate(cx - 200, 975);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "left";
  ctx.fillStyle = CREAM;
  ctx.font = `600 150px ${SERIF}`;
  ctx.fillText("Rhodiola", 0, 0);
  ctx.fillText("Rosea", 0, 140);
  ctx.restore();

  drawFlower(ctx, cx + 200, 590);

  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  spaced(ctx, 10);
  ctx.font = `600 64px ${SERIF}`;
  ctx.fillText("PREMIUM", cx + 5, 1065);
  spaced(ctx, 0);
  ctx.fillStyle = CREAM;
  ctx.font = `400 40px ${SANS}`;
  ctx.fillText("5% Rosavine totali", cx, 1140);
  ctx.fillText("1,8% Salidroside", cx, 1192);
  ctx.fillText("250 mg di estratto per capsula", cx, 1244);
  ctx.font = `700 44px ${SANS}`;
  ctx.fillText("60 capsule vegetali", cx, 1318);
  ctx.font = `italic 500 48px ${SERIF}`;
  ctx.fillText("Integratore alimentare", cx, 1376);

  // Back of the jar sits on the texture seam, so it is drawn at both ends.
  for (const bx of [0, LABEL_W]) {
    drawOrnament(ctx, logo, bx, 480, 460);
    ctx.fillStyle = CREAM;
    ctx.font = `italic 500 92px ${SERIF}`;
    ctx.fillText("Rhodiola rosea L.", bx, 720);
    ctx.fillStyle = GOLD;
    ctx.fillRect(bx - 50, 770, 100, 4);
    ctx.fillStyle = CREAM;
    ctx.font = `400 40px ${SANS}`;
    ctx.fillText("Radice · estratto secco titolato", bx, 850);
    ctx.fillText("5% rosavine totali · 1,8% salidroside", bx, 904);
  }
  return canvas;
}

/** The mint tube's print: dark ink on bare paper, laid out as on the real packaging. */
function drawTubeLabel(logo: HTMLCanvasElement | null): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = LABEL_W;
  canvas.height = TUBE_LABEL_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const k = TUBE_LABEL_H / 1967;
  ctx.textBaseline = "alphabetic";
  const cx = LABEL_W / 2;
  const Y = (v: number) => v * k;

  ctx.textAlign = "center";
  drawOrnament(ctx, logo, cx, Y(300), 250);
  ctx.fillStyle = INK;
  spaced(ctx, 12);
  ctx.font = `600 44px ${SANS}`;
  ctx.fillText("ERBORISTERIA", cx + 6, Y(430));
  spaced(ctx, 4);
  ctx.font = `600 116px ${SERIF}`;
  ctx.fillText("L’ERBARIO", cx, Y(535));
  spaced(ctx, 0);
  ctx.fillStyle = INK_GOLD;
  ctx.fillRect(cx - 55, Y(580), 110, 4);

  ctx.save();
  ctx.translate(cx - 215, Y(1175));
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = `600 164px ${SERIF}`;
  ctx.fillText("Rhodiola", 0, 0);
  ctx.fillText("Rosea", 0, 152);
  ctx.restore();

  drawFlower(ctx, cx + 215, Y(760), INK);

  ctx.textAlign = "center";
  ctx.fillStyle = INK_GOLD;
  spaced(ctx, 10);
  ctx.font = `600 70px ${SERIF}`;
  ctx.fillText("PREMIUM", cx + 5, Y(1255));
  spaced(ctx, 0);
  ctx.fillStyle = INK;
  ctx.font = `400 44px ${SANS}`;
  ctx.fillText("5% Rosavine totali", cx, Y(1440));
  ctx.fillText("1,8% Salidroside", cx, Y(1498));
  ctx.fillText("250 mg di estratto per capsula", cx, Y(1556));
  ctx.font = `700 48px ${SANS}`;
  ctx.fillText("60 capsule vegetali", cx, Y(1650));
  ctx.font = `italic 500 54px ${SERIF}`;
  ctx.fillText("Integratore alimentare", cx, Y(1716));
  return canvas;
}

type Labels = {
  jar: THREE.CanvasTexture;
  sleeve: THREE.CanvasTexture;
  base: THREE.CanvasTexture;
};

function useLabelTextures() {
  const [texture, setTexture] = useState<Labels | null>(null);
  useEffect(() => {
    let cancelled = false;
    let made: Labels | null = null;
    const fonts = [
      `600 100px ${SERIF}`,
      `italic 500 48px ${SERIF}`,
      `400 40px ${SANS}`,
      `600 40px ${SANS}`,
      `700 44px ${SANS}`,
    ];
    const build = (logo: HTMLCanvasElement | null, ink: HTMLCanvasElement | null) => {
      if (cancelled) return;
      const prep = (t: THREE.CanvasTexture) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 16;
        t.needsUpdate = true;
        return t;
      };
      const tube = drawTubeLabel(ink);
      // The tube's print is one image split across its two parts.
      const sleeve = prep(new THREE.CanvasTexture(tube));
      sleeve.repeat.set(1, 1 - TUBE_BASE_H / TUBE_H);
      sleeve.offset.set(0, TUBE_BASE_H / TUBE_H);
      const base = prep(new THREE.CanvasTexture(tube));
      base.repeat.set(1, TUBE_BASE_H / TUBE_H);
      made = { jar: prep(new THREE.CanvasTexture(drawLabel(logo))), sleeve, base };
      setTexture(made);
    };
    const fontsReady = Promise.all(fonts.map((f) => document.fonts.load(f))).catch(() => undefined);
    Promise.all([loadLogo(GOLD), loadLogo(INK), fontsReady]).then(([logo, ink]) =>
      build(logo, ink),
    );
    return () => {
      cancelled = true;
      made?.jar.dispose();
      made?.sleeve.dispose();
      made?.base.dispose();
    };
  }, []);
  return texture;
}

const GLASS = {
  color: "#f2fff6",
  transparent: true,
  opacity: 0.2,
  roughness: 0.04,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
  depthWrite: false,
} as const;

type Pose = { x: number; y: number; ry: number; rz: number; rx: number; s: number };

// One pose per chapter of the scroll story; x is a side (-1 left, 1 right).
const POSES: Pose[] = [
  { x: 1, y: -0.1, ry: -0.3, rz: 0, rx: 0, s: 0.84 },
  { x: -1, y: 0, ry: Math.PI + 0.35, rz: 0.1, rx: 0.05, s: 1.05 },
  { x: 1, y: 0.05, ry: Math.PI * 2 - 0.3, rz: -0.12, rx: 0.12, s: 1.06 },
  { x: -1, y: 0, ry: Math.PI * 2 + 0.4, rz: 0.06, rx: 0.28, s: 1.02 },
];

function poseAt(progress: number): Pose {
  const t = Math.min(Math.max(progress, 0), 1) * (POSES.length - 1);
  const i = Math.min(Math.floor(t), POSES.length - 2);
  const a = POSES[i];
  const b = POSES[i + 1];
  if (!a || !b) return { x: 1, y: 0, ry: 0, rz: 0, rx: 0, s: 1 };
  const f = t - i;
  const e = f * f * (3 - 2 * f);
  const mix = (p: number, q: number) => p + (q - p) * e;
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    ry: mix(a.ry, b.ry),
    rz: mix(a.rz, b.rz),
    rx: mix(a.rx, b.rx),
    s: mix(a.s, b.s),
  };
}

const CAPSULES = 26;
// Share of the scroll story spent unboxing: the sleeve lifts off, then the base drops away.
const UNBOX_END = 0.3;
const smooth = (v: number) => {
  const c = Math.min(Math.max(v, 0), 1);
  return c * c * (3 - 2 * c);
};

function Jar({ progress, onReady }: { progress: RefObject<number>; onReady: () => void }) {
  const labels = useLabelTextures();
  const label = labels?.jar ?? null;
  const sleeve = useRef<THREE.Group>(null);
  const base = useRef<THREE.Group>(null);
  const unbox = useRef(0);
  const follow = useRef<THREE.Group>(null);
  const jar = useRef<THREE.Group>(null);
  const capsules = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();
  const ready = useRef(false);

  const bodyGeometry = useMemo(() => {
    const pts: Array<[number, number]> = [
      [0, -1.5],
      [0.82, -1.5],
      [0.93, -1.47],
      [0.99, -1.4],
      [1, -1.3],
      [1, 0.9],
      [0.99, 1.02],
      [0.94, 1.12],
      [0.85, 1.19],
      [0.78, 1.23],
      [0.76, 1.3],
      [0.78, 1.36],
      [0.74, 1.4],
      [0, 1.4],
    ];
    return new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(r, y)),
      160,
    );
  }, []);

  const capGeometry = useMemo(() => {
    const pts: Array<[number, number]> = [
      [0, 1.4],
      [0.8, 1.4],
      [0.84, 1.43],
      [0.84, 1.64],
      [0.82, 1.7],
      [0.76, 1.72],
      [0, 1.72],
    ];
    return new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(r, y)),
      160,
    );
  }, []);

  const sleeveGeometry = useMemo(() => {
    const top = TUBE_BOTTOM + TUBE_H;
    const pts: Array<[number, number]> = [
      [TUBE_R - 0.05, TUBE_BOTTOM + TUBE_BASE_H],
      [TUBE_R, TUBE_BOTTOM + TUBE_BASE_H],
      [TUBE_R, top - 0.05],
      [TUBE_R - 0.012, top - 0.012],
      [TUBE_R - 0.05, top],
      [0, top],
    ];
    return new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(r, y)),
      128,
    );
  }, []);

  const baseGeometry = useMemo(() => {
    const lip = TUBE_BOTTOM + TUBE_BASE_H;
    const pts: Array<[number, number]> = [
      [0, TUBE_BOTTOM],
      [TUBE_R - 0.04, TUBE_BOTTOM],
      [TUBE_R, TUBE_BOTTOM + 0.04],
      [TUBE_R, lip],
      [TUBE_R - 0.055, lip],
      [TUBE_R - 0.055, lip + 0.55],
      [TUBE_R - 0.1, lip + 0.55],
      [TUBE_R - 0.1, TUBE_BOTTOM + 0.06],
      [0, TUBE_BOTTOM + 0.06],
    ];
    return new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(r, y)),
      128,
    );
  }, []);

  const seeds = useMemo(
    () =>
      Array.from({ length: CAPSULES }, (_, i) => {
        const h = (n: number) => {
          const v = Math.sin((i + 1) * n) * 43758.5453;
          return v - Math.floor(v);
        };
        return {
          angle: h(12.9898) * Math.PI * 2,
          radius: 1.55 + h(78.233) * 1.3,
          y: (h(39.425) - 0.5) * 3.6,
          speed: 0.08 + h(5.113) * 0.14,
          spin: h(91.7) * Math.PI * 2,
        };
      }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const g = follow.current;
    const j = jar.current;
    if (!g || !j) return;
    const dt = Math.min(delta, 0.05);
    const p = progress.current ?? 0;
    const pose = poseAt(p);
    const narrow = viewport.width < 5.6;
    const side = narrow ? 0 : Math.min(viewport.width * 0.24, 2.2);
    const baseScale = narrow ? 0.5 : 1;
    const k = 1 - Math.exp(-dt * 6);
    const time = state.clock.elapsedTime;

    g.position.x += (pose.x * side - g.position.x) * k;
    const targetY = (narrow ? 1.05 : 0) + pose.y + Math.sin(time * 0.8) * 0.04;
    g.position.y += (targetY - g.position.y) * k;
    const s = pose.s * baseScale;
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k);
    j.rotation.y += (pose.ry - j.rotation.y) * k;
    j.rotation.z += (pose.rz - j.rotation.z) * k;
    j.rotation.x += (pose.rx - j.rotation.x) * k;

    // Unboxing follows the scroll with a little easing of its own.
    // On a phone the first text card slides over the jar, so the unboxing waits until it has passed.
    const from = narrow ? 0.17 : 0;
    const to = narrow ? 0.33 : UNBOX_END;
    const unboxTarget = Math.min(Math.max((p - from) / (to - from), 0), 1);
    unbox.current += (unboxTarget - unbox.current) * k;
    const u = unbox.current;
    const lift = smooth(u / 0.6);
    const drop = smooth((u - 0.35) / 0.65);
    const sl = sleeve.current;
    if (sl) {
      sl.position.y = lift * 5.4;
      sl.rotation.z = lift * 0.22;
      sl.visible = lift < 0.999;
    }
    const bs = base.current;
    if (bs) {
      bs.position.y = -drop * 5.2;
      bs.rotation.z = -drop * 0.18;
      bs.visible = drop < 0.999;
    }

    const mesh = capsules.current;
    if (mesh) {
      const spread = 1 + p * 0.5;
      seeds.forEach((c, i) => {
        const a = c.angle + time * c.speed;
        dummy.position.set(
          Math.cos(a) * c.radius * spread,
          c.y + Math.sin(time * 0.6 + c.spin) * 0.12,
          Math.sin(a) * c.radius * spread * 0.7,
        );
        dummy.rotation.set(c.spin + time * 0.3, a, c.spin * 0.5);
        dummy.scale.setScalar(Math.max(drop, 0.0001));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }

    if (label && !ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return (
    <group ref={follow} position={[2, 0, 0]}>
      <group ref={jar}>
        <mesh geometry={bodyGeometry}>
          <meshPhysicalMaterial
            color="#173f37"
            roughness={0.58}
            clearcoat={0.25}
            clearcoatRoughness={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={capGeometry}>
          <meshStandardMaterial
            color="#c8ae68"
            metalness={0.9}
            roughness={0.32}
            side={THREE.DoubleSide}
          />
        </mesh>
        {label ? (
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[1.004, 1.004, 2.2, 160, 1, true, Math.PI]} />
            <meshStandardMaterial map={label} transparent roughness={0.55} />
          </mesh>
        ) : null}
        <group ref={sleeve}>
          <mesh geometry={sleeveGeometry}>
            <meshStandardMaterial color="#86d2b0" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          {labels ? (
            <mesh position={[0, TUBE_BOTTOM + TUBE_BASE_H + (TUBE_H - TUBE_BASE_H) / 2, 0]}>
              <cylinderGeometry
                args={[TUBE_R + 0.008, TUBE_R + 0.008, TUBE_H - TUBE_BASE_H, 128, 1, true, Math.PI]}
              />
              <meshStandardMaterial map={labels.sleeve} transparent roughness={0.9} />
            </mesh>
          ) : null}
        </group>
        <group ref={base}>
          <mesh geometry={baseGeometry}>
            <meshStandardMaterial color="#86d2b0" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          {labels ? (
            <mesh position={[0, TUBE_BOTTOM + TUBE_BASE_H / 2, 0]}>
              <cylinderGeometry
                args={[TUBE_R + 0.008, TUBE_R + 0.008, TUBE_BASE_H, 128, 1, true, Math.PI]}
              />
              <meshStandardMaterial map={labels.base} transparent roughness={0.9} />
            </mesh>
          ) : null}
        </group>
      </group>
      {/* Still-life props from the brand photo: glass panes behind the jar and glass spheres at its foot. */}
      <mesh position={[0.75, 0.15, -1.3]} rotation={[0, -0.25, 0]}>
        <boxGeometry args={[2.1, 2.9, 0.07]} />
        <meshPhysicalMaterial {...GLASS} />
      </mesh>
      <mesh position={[-1.05, -0.55, -1.7]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[1.5, 1.9, 0.07]} />
        <meshPhysicalMaterial {...GLASS} />
      </mesh>
      <mesh position={[-1.45, -1.24, 0.35]}>
        <sphereGeometry args={[0.3, 48, 32]} />
        <meshPhysicalMaterial {...GLASS} opacity={0.38} />
      </mesh>
      <mesh position={[1.5, -1.36, 0.6]}>
        <sphereGeometry args={[0.18, 48, 32]} />
        <meshPhysicalMaterial {...GLASS} opacity={0.38} />
      </mesh>
      <instancedMesh ref={capsules} args={[undefined, undefined, CAPSULES]}>
        <capsuleGeometry args={[0.055, 0.17, 6, 14]} />
        <meshStandardMaterial color="#cdbb86" roughness={0.3} />
      </instancedMesh>
      <ContactShadows
        position={[0, -1.72, 0]}
        opacity={0.32}
        scale={7}
        blur={2.6}
        far={3.5}
        resolution={256}
        color="#12332c"
      />
    </group>
  );
}

export default function JarScene({ progress }: { progress: RefObject<number> }) {
  const [ready, setReady] = useState(false);
  return (
    <div
      className="h-full w-full transition-opacity duration-700"
      style={{ opacity: ready ? 1 : 0 }}
      data-scene-ready={ready ? "true" : undefined}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 9], fov: 30, near: 1, far: 30 }}
        gl={{ alpha: true, antialias: true }}
      >
        <directionalLight position={[3, 5, 6]} intensity={1.6} />
        <directionalLight position={[-5, 2, 2]} intensity={0.5} />
        <Environment resolution={256}>
          <Lightformer
            intensity={2}
            position={[0, 5, 2]}
            rotation-x={Math.PI / 2}
            scale={[10, 5, 1]}
          />
          <Lightformer
            intensity={2.2}
            position={[-5, 1, 3]}
            rotation-y={Math.PI / 2}
            scale={[4, 8, 1]}
          />
          <Lightformer
            intensity={1.4}
            position={[5, 1, 3]}
            rotation-y={-Math.PI / 2}
            scale={[4, 8, 1]}
          />
          <Lightformer intensity={0.5} position={[0, 0, 8]} scale={[8, 8, 1]} />
        </Environment>
        <Jar progress={progress} onReady={() => setReady(true)} />
      </Canvas>
    </div>
  );
}
