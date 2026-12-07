"use client";

import React, { useRef, useMemo, useEffect } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";

// Global burst trigger event for interactive UI triggers (LiveHabitLab)
export const triggerCanvasBurst = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("habitflow:burst"));
  }
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CALM BOTANICAL RHYTHM RING (Organic, Gentle, Zero Lag)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function SimpleCleanHalo({
  scrollProgress,
  mousePos,
  burstTime,
}: {
  scrollProgress: React.RefObject<number>;
  mousePos: React.RefObject<{ x: number; y: number }>;
  burstTime: React.RefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const tealRingRef = useRef<THREE.Mesh>(null);
  const sparkRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const sp = scrollProgress.current ?? 0;
    const mx = mousePos.current?.x ?? 0;
    const my = mousePos.current?.y ?? 0;

    if (burstTime.current !== undefined && burstTime.current < 2.0) {
      burstTime.current += delta;
    }

    const isBursting = burstTime.current !== undefined && burstTime.current < 1.5;
    const burstPulse = isBursting ? Math.sin((burstTime.current / 1.5) * Math.PI) : 0;

    if (groupRef.current) {
      groupRef.current.rotation.x = 0.22 + my * 0.08;
      groupRef.current.rotation.y = t * 0.1 + mx * 0.1;
      groupRef.current.position.y = 0.25 - sp * 1.1;

      const s = 1.0 + burstPulse * 0.08;
      groupRef.current.scale.set(s, s, s);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.14;
    }

    if (tealRingRef.current) {
      tealRingRef.current.rotation.z = -t * 0.18;
    }

    if (sparkRef.current) {
      sparkRef.current.rotation.y = t * 0.4;
      const spScale = 1.0 + Math.sin(t * 2.5) * 0.1 + burstPulse * 0.4;
      sparkRef.current.scale.set(spScale, spScale, spScale);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.25, 0]}>
      {/* Primary Botanical Emerald Ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[0.82, 0.022, 16, 64]} />
        <meshStandardMaterial
          color="#E54837"
          emissive="#E54837"
          emissiveIntensity={0.9}
          roughness={0.25}
          metalness={0.65}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Interlocking Calm Teal Ring */}
      <mesh ref={tealRingRef} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.94, 0.018, 16, 64]} />
        <meshStandardMaterial
          color="#F5B942"
          emissive="#D99B26"
          emissiveIntensity={0.85}
          roughness={0.2}
          metalness={0.75}
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* Warm Sunlit Amber Spark */}
      <mesh ref={sparkRef}>
        <octahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial
          color="#FEF08A"
          emissive="#F59E0B"
          emissiveIntensity={1.6}
        />
      </mesh>

      <pointLight color="#FF5C4A" intensity={1.2} distance={5} />
      <pointLight color="#F59E0B" intensity={0.9} distance={5} position={[0, 1, 1]} />
    </group>
  );
}

function GentleMotes({ count = 32 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);

    const emerald = new THREE.Color("#FF5C4A");
    const amber = new THREE.Color("#F59E0B");
    const teal = new THREE.Color("#F5B942");

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4;

      const c = i % 3 === 0 ? emerald : i % 3 === 1 ? teal : amber;
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }

    return [pos, cols];
  }, [count]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = clock.elapsedTime * 0.015;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.025} transparent opacity={0.42} sizeAttenuation vertexColors />
    </points>
  );
}

export default function ScrollWorldCanvas() {
  const scrollProgress = useRef(0);
  const mousePos = useRef({ x: 0, y: 0 });
  const burstTime = useRef(99.0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollProgress.current = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: -(e.clientY / window.innerHeight - 0.5) * 2,
      };
    };

    const handleBurst = () => {
      burstTime.current = 0.0;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("habitflow:burst", handleBurst);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("habitflow:burst", handleBurst);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-45 dark:opacity-75">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-gradient-to-tr from-[#E54837]/15 via-[#D99B26]/10 to-[#F59E0B]/10 rounded-full blur-[140px] pointer-events-none" />

      <Canvas
        camera={{ fov: 40, position: [0, 0.2, 4.8] }}
        dpr={1}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 5, 4]} intensity={1.2} color="#FFFFFF" />

        <SimpleCleanHalo scrollProgress={scrollProgress} mousePos={mousePos} burstTime={burstTime} />
        <GentleMotes count={32} />
      </Canvas>
    </div>
  );
}
