"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function Jar() {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.22;
  });

  return (
    <group ref={group} rotation={[0.06, 0, 0.02]}>
      {/* honey */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[1.04, 1.04, 1.55, 64]} />
        <meshPhysicalMaterial
          color="#8F4A05"
          roughness={0.28}
          metalness={0}
          clearcoat={0.7}
          clearcoatRoughness={0.2}
          emissive="#3a1a00"
          emissiveIntensity={0.22}
        />
      </mesh>

      {/* honey surface */}
      <mesh position={[0, 0.43, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.04, 64]} />
        <meshPhysicalMaterial color="#3d1c00" roughness={0.85} />
      </mesh>

      {/* glass wall */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 2.1, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#fff6e6"
          roughness={0.03}
          metalness={0}
          transmission={0.85}
          thickness={0.15}
          ior={1.45}
          transparent
          opacity={0.32}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* glass base */}
      <mesh position={[0, -1.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.15, 64]} />
        <meshPhysicalMaterial color="#d9d3c4" roughness={0.08} transmission={0.7} thickness={0.4} />
      </mesh>

      {/* neck ring */}
      <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.035, 12, 64]} />
        <meshStandardMaterial color="#DB921F" metalness={0.9} roughness={0.24} />
      </mesh>

      {/* lid */}
      <mesh position={[0, 1.08, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.3, 64]} />
        <meshStandardMaterial color="#141519" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.24, 0]}>
        <cylinderGeometry args={[1.14, 1.2, 0.06, 64]} />
        <meshStandardMaterial color="#1d1f26" metalness={0.9} roughness={0.22} />
      </mesh>
      {[0.99, 1.07, 1.15].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.205, 0.008, 6, 64]} />
          <meshStandardMaterial color="#2a2c33" metalness={0.95} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Stage() {
  return (
    <>
      <Environment />
      <color attach="background" args={["#0b0c10"]} />
      <fog attach="fog" args={["#0b0c10", 6, 14]} />
      <ambientLight intensity={0.45} />
      <spotLight position={[3, 5, 4]} angle={0.6} penumbra={0.8} intensity={45} color="#ffe0b0" castShadow />
      <pointLight position={[-4, 1, 2]} intensity={26} color="#2847C7" />
      <pointLight position={[0, -2, 3]} intensity={22} color="#DB921F" />
      <pointLight position={[0, -0.4, 1.2]} intensity={3} color="#ffb347" distance={4} />
      <directionalLight position={[0, 3, -4]} intensity={1.2} color="#8fa0ff" />
      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
        <Jar />
      </Float>
      <ContactShadows position={[0, -1.5, 0]} opacity={0.55} scale={7} blur={2.6} far={3} color="#000000" />
      <mesh position={[0, -1.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial color="#0b0c10" roughness={0.9} metalness={0.1} />
      </mesh>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.7}
        minPolarAngle={Math.PI / 2.6}
        maxPolarAngle={Math.PI / 1.9}
        target={[0, -0.2, 0]}
      />
    </>
  );
}

export default function Product3D({ type = "jar" }: { type?: "jar" | "soap" | "bottle" }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setSupported(Boolean(gl));
    } catch {
      setSupported(false);
    }
    const t = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  if (supported === false) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-ink-deep">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/prod-wild-forest-honey.webp" alt="Wild forest honey jar" className="h-full w-full object-contain p-10 opacity-90" />
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-ink-deep">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border border-honey/30 border-t-honey" />
          <p className="font-mono text-[8px] uppercase tracking-[0.24em] text-porcelain/40">Preparing object</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.6, 5.4], fov: 34 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        shadows
      >
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      </Canvas>
      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.2em] text-porcelain/35">
        Drag to turn · Raw geometry, no additives
      </p>
    </div>
  );
}
