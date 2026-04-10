import { ThreeCanvas } from "@remotion/three";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const WHALE_COLOR = "#1e3d5c";
const WHALE_BELLY_COLOR = "#a8c4d8";
const WHALE_DARK = "#152d44";
const WATER_DEEP = "#0a2a45";
const WATER_MID = "#0d4070";
const WATER_SURFACE = "#1a6fa3";

const Whale: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / 300;

  // Parabolic jump arc: y goes from -4 (underwater) up to +4 (air) and back
  const yPos = -4 + Math.sin(t * Math.PI) * 8;

  // Horizontal travel across the scene
  const xPos = interpolate(frame, [0, 300], [-5, 5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Body pitch rotation: nose up on the way up, horizontal at peak, nose down on the way down
  const bodyPitch = interpolate(
    frame,
    [0, 75, 150, 225, 300],
    [-Math.PI / 2.2, -Math.PI / 8, 0, Math.PI / 8, Math.PI / 2.2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Slight body roll for realism
  const bodyRoll = Math.sin(t * Math.PI) * 0.15;

  // Tail fluke flapping (driven by frame, not time-based)
  const flukeFlap = Math.sin(frame * 0.25) * 0.35;

  // Pectoral fin angle: spread slightly in the air
  const finSpread = interpolate(Math.sin(t * Math.PI), [0, 1], [0.2, 0.5]);

  return (
    <group position={[xPos, yPos, 0]} rotation={[bodyPitch, 0, bodyRoll]}>
      {/* Main body - elongated along Z axis */}
      <mesh scale={[0.7, 0.58, 2.3]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={WHALE_COLOR} roughness={0.7} />
      </mesh>

      {/* Belly highlight (lighter underside) */}
      <mesh position={[0, -0.38, 0.2]} scale={[0.5, 0.32, 1.8]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={WHALE_BELLY_COLOR} roughness={0.8} />
      </mesh>

      {/* Head - bulbous melon */}
      <mesh position={[0, 0.08, 2.25]} scale={[0.52, 0.5, 0.62]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color={WHALE_COLOR} roughness={0.7} />
      </mesh>

      {/* Lower jaw (lighter) */}
      <mesh position={[0, -0.22, 2.45]} scale={[0.4, 0.22, 0.38]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color={WHALE_BELLY_COLOR} roughness={0.8} />
      </mesh>

      {/* Rostrum (snout tip) */}
      <mesh position={[0, 0.0, 2.72]} scale={[0.28, 0.22, 0.28]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color={WHALE_COLOR} roughness={0.7} />
      </mesh>

      {/* Dorsal fin */}
      <mesh position={[0, 0.72, -0.3]} rotation={[0.15, 0, 0]} scale={[0.1, 0.55, 0.4]}>
        <coneGeometry args={[1, 2, 6]} />
        <meshStandardMaterial color={WHALE_DARK} roughness={0.6} />
      </mesh>

      {/* Tail stock - narrows toward tail */}
      <mesh position={[0, 0, -2.4]} scale={[0.36, 0.3, 0.9]}>
        <cylinderGeometry args={[0.7, 0.35, 2, 10]} />
        <meshStandardMaterial color={WHALE_COLOR} roughness={0.7} />
      </mesh>

      {/* Left tail fluke */}
      <mesh
        position={[-0.85, 0, -3.0]}
        rotation={[flukeFlap, 0.25, -0.15]}
        scale={[0.85, 0.09, 0.55]}
      >
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={WHALE_DARK} roughness={0.65} />
      </mesh>

      {/* Right tail fluke */}
      <mesh
        position={[0.85, 0, -3.0]}
        rotation={[flukeFlap, -0.25, 0.15]}
        scale={[0.85, 0.09, 0.55]}
      >
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={WHALE_DARK} roughness={0.65} />
      </mesh>

      {/* Left pectoral fin */}
      <mesh
        position={[-0.72, -0.25, 0.6]}
        rotation={[0.3, 0.2, -finSpread]}
        scale={[0.15, 0.62, 1.0]}
      >
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color={WHALE_DARK} roughness={0.65} />
      </mesh>

      {/* Right pectoral fin */}
      <mesh
        position={[0.72, -0.25, 0.6]}
        rotation={[0.3, -0.2, finSpread]}
        scale={[0.15, 0.62, 1.0]}
      >
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color={WHALE_DARK} roughness={0.65} />
      </mesh>

      {/* Eye (left) */}
      <mesh position={[-0.48, 0.18, 2.1]} scale={[0.07, 0.07, 0.04]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#111111" roughness={0.2} metalness={0.3} />
      </mesh>

      {/* Eye (right) */}
      <mesh position={[0.48, 0.18, 2.1]} scale={[0.07, 0.07, 0.04]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#111111" roughness={0.2} metalness={0.3} />
      </mesh>
    </group>
  );
};

const SplashDroplet: React.FC<{
  x: number;
  z: number;
  frame: number;
  delay: number;
  speed: number;
  xOff: number;
  startX: number;
}> = ({ x, z, frame, delay, speed, xOff, startX }) => {
  const localFrame = frame - delay;
  if (localFrame < 0 || localFrame > 35) return null;

  const lt = localFrame / 35;
  const dropY = -4 + Math.sin(lt * Math.PI) * 2.5 * speed;
  const dropX = startX + x + xOff * lt;
  const opacity = interpolate(lt, [0.5, 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const size = interpolate(lt, [0, 0.3, 1], [0.05, 0.12, 0.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <mesh position={[dropX, dropY, z]}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshStandardMaterial
        color="#7ec8e3"
        transparent
        opacity={opacity}
        roughness={0.1}
        metalness={0.1}
      />
    </mesh>
  );
};

const Splash: React.FC<{ frame: number }> = ({ frame }) => {
  const entryX = interpolate(frame, [0, 300], [-5, 5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const splashConfigs = [
    { x: -1.2, z: 0.2, delay: 0, speed: 1.1, xOff: -0.8 },
    { x: 1.2, z: 0.2, delay: 3, speed: 1.3, xOff: 0.8 },
    { x: -0.7, z: 0.6, delay: 5, speed: 0.9, xOff: -0.5 },
    { x: 0.7, z: 0.6, delay: 2, speed: 1.0, xOff: 0.5 },
    { x: 0.0, z: -0.5, delay: 4, speed: 1.2, xOff: 0.1 },
    { x: -0.4, z: -0.7, delay: 1, speed: 0.85, xOff: -0.3 },
    { x: 0.4, z: -0.7, delay: 6, speed: 0.95, xOff: 0.4 },
  ];

  // Entry splash (frames 0-40)
  const entrySplash = splashConfigs.map((c, i) => (
    <SplashDroplet
      key={`entry-${i}`}
      x={c.x}
      z={c.z}
      frame={frame}
      delay={c.delay}
      speed={c.speed}
      xOff={c.xOff}
      startX={-5}
    />
  ));

  // Re-entry splash (frames 260-300)
  const reEntrySplash = splashConfigs.map((c, i) => (
    <SplashDroplet
      key={`exit-${i}`}
      x={c.x}
      z={c.z}
      frame={frame - 258}
      delay={c.delay}
      speed={c.speed}
      xOff={c.xOff}
      startX={entryX}
    />
  ));

  return (
    <>
      {entrySplash}
      {reEntrySplash}
    </>
  );
};

const Ocean: React.FC<{ frame: number }> = ({ frame }) => {
  const waveY = Math.sin(frame * 0.04) * 0.08;
  const wave2Y = Math.sin(frame * 0.06 + 1.2) * 0.05;

  return (
    <>
      {/* Deep water floor */}
      <mesh position={[0, -8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={WATER_DEEP} roughness={1} />
      </mesh>

      {/* Mid water volume */}
      <mesh position={[0, -6, -2]}>
        <boxGeometry args={[40, 4, 20]} />
        <meshStandardMaterial color={WATER_MID} transparent opacity={0.85} />
      </mesh>

      {/* Main water surface */}
      <mesh position={[0, -4 + waveY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50, 20, 20]} />
        <meshStandardMaterial
          color={WATER_SURFACE}
          transparent
          opacity={0.88}
          roughness={0.3}
          metalness={0.15}
        />
      </mesh>

      {/* Surface shimmer layer */}
      <mesh position={[0, -3.85 + wave2Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial
          color="#5bb8e8"
          transparent
          opacity={0.35}
          roughness={0.1}
          metalness={0.3}
        />
      </mesh>
    </>
  );
};

export const WhaleScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #87CEEB 0%, #4da6d9 40%, #1a6fa3 65%, #0a3d62 100%)",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 2, 18], fov: 55 }}
      >
        <ambientLight intensity={0.7} color="#d0e8f5" />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.4}
          color="#fff8e0"
        />
        <pointLight position={[-6, 4, 8]} intensity={0.5} color="#87ceeb" />
        <pointLight position={[0, -2, 4]} intensity={0.3} color="#1a6fa3" />

        <Ocean frame={frame} />
        <Whale frame={frame} />
        <Splash frame={frame} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
