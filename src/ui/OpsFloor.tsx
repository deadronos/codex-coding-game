import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Html, OrbitControls, Stars, Text } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type { Group, Mesh } from "three";
import type { GameState, TerminalState } from "../game/economy";

export function OpsFloor({ state }: { state: GameState }) {
  return (
    <Canvas camera={{ position: [0, 6.2, 9.5], fov: 45 }}>
      <color attach="background" args={["#07110f"]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 8, 4]} intensity={1.6} />
      <pointLight position={[-4, 3, -2]} color="#4ee6a8" intensity={7} distance={9} />
      <Stars radius={40} depth={16} count={600} factor={2.8} saturation={0.25} fade speed={0.55} />
      <FactoryScene state={state} />
      <OrbitControls
        enablePan={false}
        minDistance={7}
        maxDistance={13}
        minPolarAngle={0.62}
        maxPolarAngle={1.26}
      />
    </Canvas>
  );
}

function FactoryScene({ state }: { state: GameState }) {
  const terminals = useMemo(() => {
    const columns = Math.ceil(Math.sqrt(state.terminals.length));
    return state.terminals.map((terminal, index) => {
      const x = (index % columns) * 2.15 - (columns - 1) * 1.075;
      const z = Math.floor(index / columns) * 1.85 - 1.2;
      return { terminal, position: [x, 0, z] as [number, number, number] };
    });
  }, [state.terminals]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color="#10211d" roughness={0.7} metalness={0.15} />
      </mesh>
      <gridHelper args={[16, 16, "#2cf2aa", "#16352f"]} position={[0, 0, 0]} />
      <Text
        position={[0, 0.05, -4.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.46}
        color="#c8ffe7"
        anchorX="center"
      >
        PROMPT OPS FLOOR
      </Text>
      {terminals.map(({ terminal, position }) => (
        <TerminalRig
          key={terminal.id}
          terminal={terminal}
          position={position}
          quality={state.stats.qualityMultiplier}
        />
      ))}
      <RevenueCore customers={state.customers} apps={state.appsShipped} />
    </group>
  );
}

function TerminalRig({
  terminal,
  position,
  quality
}: {
  terminal: TerminalState;
  position: [number, number, number];
  quality: number;
}) {
  const group = useRef<Group>(null);
  const screen = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (group.current) group.current.position.y = Math.sin(clock.elapsedTime * 1.8 + terminal.id) * 0.035;
    if (screen.current) screen.current.rotation.x = Math.sin(clock.elapsedTime * 2.6 + terminal.id) * 0.015;
  });

  return (
    <group ref={group} position={position}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.25, 0.18, 0.85]} />
        <meshStandardMaterial color="#172b28" roughness={0.38} metalness={0.4} />
      </mesh>
      <mesh ref={screen} position={[0, 0.98, -0.22]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[1.12, 0.72, 0.08]} />
        <meshStandardMaterial
          color="#102f28"
          emissive="#21f59d"
          emissiveIntensity={0.25 + quality * 0.12}
          roughness={0.25}
        />
      </mesh>
      <Float speed={2.2} floatIntensity={0.16} rotationIntensity={0.05}>
        <Text position={[0, 1.48, -0.18]} fontSize={0.15} color="#d9fff0" anchorX="center">
          {terminal.name}
        </Text>
      </Float>
      <Html position={[0, 0.96, -0.28]} transform distanceFactor={8}>
        <div className="screen-lines">
          <span>codex run</span>
          <span>tokens {Math.round(terminal.projectProgress)}</span>
          <span>deploy --prod</span>
        </div>
      </Html>
    </group>
  );
}

function RevenueCore({ customers, apps }: { customers: number; apps: number }) {
  const mesh = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (mesh.current) mesh.current.rotation.y = clock.elapsedTime * 0.35;
  });

  const scale = Math.min(1.8, 0.75 + apps * 0.03 + customers * 0.001);

  return (
    <group position={[0, 0.95, 2.4]}>
      <mesh ref={mesh} scale={scale}>
        <octahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial
          color="#ffd166"
          emissive="#ff9f1c"
          emissiveIntensity={0.45}
          roughness={0.18}
          metalness={0.25}
        />
      </mesh>
      <Text position={[0, -0.92, 0]} fontSize={0.16} color="#ffe8a6" anchorX="center">
        recurring revenue
      </Text>
    </group>
  );
}
