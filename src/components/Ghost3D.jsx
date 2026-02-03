// ─── 3D Holographic Ghost Trainer ───
// Uses simple line segments + dot joints for a clean skeleton wireframe.
// Also loads the OBJ mesh as a faint holographic silhouette behind.

import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { LANDMARKS } from '../utils/exercises';

// ─── Skeleton connections ───
const BONES = [
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.RIGHT_SHOULDER],
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_HIP],
  [LANDMARKS.LEFT_HIP, LANDMARKS.RIGHT_HIP],
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_ELBOW],
  [LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
  [LANDMARKS.RIGHT_ELBOW, LANDMARKS.RIGHT_WRIST],
  [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
  [LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_KNEE],
  [LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
  [LANDMARKS.RIGHT_KNEE, LANDMARKS.RIGHT_ANKLE],
];

const JOINT_INDICES = [
  LANDMARKS.NOSE,
  LANDMARKS.LEFT_SHOULDER, LANDMARKS.RIGHT_SHOULDER,
  LANDMARKS.LEFT_ELBOW, LANDMARKS.RIGHT_ELBOW,
  LANDMARKS.LEFT_WRIST, LANDMARKS.RIGHT_WRIST,
  LANDMARKS.LEFT_HIP, LANDMARKS.RIGHT_HIP,
  LANDMARKS.LEFT_KNEE, LANDMARKS.RIGHT_KNEE,
  LANDMARKS.LEFT_ANKLE, LANDMARKS.RIGHT_ANKLE,
];

// Convert normalized pose coord (0-1) to orthographic world coord
function toWorld(pt, W, H) {
  return [
    (pt.x - 0.5) * W,
    -(pt.y - 0.5) * H,
  ];
}

// ═══════════════════════════════════════════
// STATIC OBJ MESH — loaded manually
// ═══════════════════════════════════════════
const MODEL_HEIGHT = 20.74;
const MODEL_CENTER_Y = 10.31;

function StaticBody({ poseRef }) {
  const { size } = useThree();
  const groupRef = useRef();
  const objRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loader = new OBJLoader();
    loader.load(
      '/models/FinalBaseMesh.obj',
      (loadedObj) => {
        const holoMat = new THREE.MeshBasicMaterial({
          color: 0x00e5ff,
          transparent: true,
          opacity: 0.10,
          side: THREE.DoubleSide,
          depthWrite: false,
        });

        loadedObj.traverse((child) => {
          if (child.isMesh) child.material = holoMat;
        });

        if (groupRef.current) {
          groupRef.current.add(loadedObj);
          objRef.current = loadedObj;
          setReady(true);
        }
      },
      undefined,
      (err) => console.warn('OBJ load failed:', err)
    );

    return () => {
      if (groupRef.current && objRef.current) {
        groupRef.current.remove(objRef.current);
      }
    };
  }, []);

  useFrame(() => {
    const obj = objRef.current;
    if (!obj || !ready) return;

    const pose = poseRef.current;
    if (!pose) { obj.visible = false; return; }

    const W = size.width;
    const H = size.height;

    const ls = pose[LANDMARKS.LEFT_SHOULDER];
    const rs = pose[LANDMARKS.RIGHT_SHOULDER];
    const lh = pose[LANDMARKS.LEFT_HIP];
    const rh = pose[LANDMARKS.RIGHT_HIP];
    const nose = pose[LANDMARKS.NOSE];
    const la = pose[LANDMARKS.LEFT_ANKLE];
    const ra = pose[LANDMARKS.RIGHT_ANKLE];

    if (!ls || !rs || !lh || !rh) { obj.visible = false; return; }

    const topPt = nose || { x: (ls.x + rs.x) / 2, y: Math.min(ls.y, rs.y) - 0.05 };
    const botPt = (la && ra)
      ? { x: (la.x + ra.x) / 2, y: Math.max(la.y, ra.y) }
      : { x: (lh.x + rh.x) / 2, y: Math.max(lh.y, rh.y) + 0.2 };

    const [topX, topY] = toWorld(topPt, W, H);
    const [botX, botY] = toWorld(botPt, W, H);

    const poseHeight = topY - botY;
    const centerX = (topX + botX) / 2;
    const centerY = (topY + botY) / 2;

    const scale = Math.max(poseHeight, 50) / MODEL_HEIGHT;

    obj.scale.set(scale, scale, scale);
    obj.position.set(
      centerX,
      centerY - MODEL_CENTER_Y * scale + poseHeight / 2,
      -5
    );
    obj.visible = true;
  });

  return <group ref={groupRef} />;
}

// ═══════════════════════════════════════════
// ANIMATED SKELETON — lines + dot spheres
// ═══════════════════════════════════════════
function AnimatedSkeleton({ poseRef }) {
  const groupRef = useRef();
  const linesRef = useRef();
  const { size } = useThree();

  // Line geometry for bones
  const lineGeo = useMemo(() => {
    const positions = new Float32Array(BONES.length * 2 * 3); // 2 verts per bone, 3 floats per vert
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Joint dot meshes
  const jointMeshes = useMemo(() => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const geo = new THREE.SphereGeometry(1, 10, 6);
    return JOINT_INDICES.map(() => {
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      return m;
    });
  }, []);

  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;
    jointMeshes.forEach(m => g.add(m));
    return () => jointMeshes.forEach(m => g.remove(m));
  }, [jointMeshes]);

  useFrame(() => {
    const pose = poseRef.current;
    if (!pose) return;

    const W = size.width;
    const H = size.height;

    // --- Update bone lines ---
    const positions = lineGeo.attributes.position.array;
    let allHidden = true;

    for (let i = 0; i < BONES.length; i++) {
      const [ai, bi] = BONES[i];
      const pa = pose[ai];
      const pb = pose[bi];
      const off = i * 6;

      if (!pa || !pb) {
        positions[off] = positions[off + 1] = positions[off + 2] = 0;
        positions[off + 3] = positions[off + 4] = positions[off + 5] = 0;
        continue;
      }

      const [ax, ay] = toWorld(pa, W, H);
      const [bx, by] = toWorld(pb, W, H);

      positions[off]     = ax;
      positions[off + 1] = ay;
      positions[off + 2] = 5;
      positions[off + 3] = bx;
      positions[off + 4] = by;
      positions[off + 5] = 5;
      allHidden = false;
    }

    lineGeo.attributes.position.needsUpdate = true;
    if (linesRef.current) linesRef.current.visible = !allHidden;

    // --- Update joint dots ---
    // Calculate shoulder width for joint dot sizing
    const ls = pose[LANDMARKS.LEFT_SHOULDER];
    const rs = pose[LANDMARKS.RIGHT_SHOULDER];
    let sw = 80;
    if (ls && rs) {
      const dx = (rs.x - ls.x) * W;
      const dy = (rs.y - ls.y) * H;
      sw = Math.max(Math.sqrt(dx * dx + dy * dy), 30);
    }

    const dotRadius = sw * 0.04; // small dots

    JOINT_INDICES.forEach((idx, i) => {
      const mesh = jointMeshes[i];
      const pt = pose[idx];
      if (!pt) { mesh.visible = false; return; }

      const [x, y] = toWorld(pt, W, H);
      mesh.position.set(x, y, 6);
      mesh.scale.setScalar(Math.max(dotRadius, 3));
      mesh.visible = true;
    });
  });

  return (
    <group ref={groupRef}>
      <lineSegments ref={linesRef} geometry={lineGeo}>
        <lineBasicMaterial color={0x00e5ff} transparent opacity={0.85} />
      </lineSegments>
    </group>
  );
}

// ═══════════════════════════════════════════
// PUBLIC COMPONENT
// ═══════════════════════════════════════════
export default function Ghost3D({ poseRef }) {
  return (
    <Canvas
      orthographic
      camera={{ zoom: 1, position: [0, 0, 50], near: 0.1, far: 200 }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        transform: 'scaleX(-1)',
        zIndex: 1,
      }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[100, 200, 300]} intensity={1.0} />

      <StaticBody poseRef={poseRef} />
      <AnimatedSkeleton poseRef={poseRef} />
    </Canvas>
  );
}
