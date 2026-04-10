import { ThreeCanvas } from "@remotion/three";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ─── Color palette ────────────────────────────────────────────────────────────
const SKIN = "#D2956A";
const SKIN_DARK = "#B97B50";
const HAIR = "#2C1A0E";
const BIKINI = "#E8405A";
const SAND = "#DEB887";
const SAND_WET = "#C9A96E";
const WATER_SURFACE = "#1E90C8";
const WATER_DEEP = "#0B5FA5";
const FOAM = "#E8F4FA";

// ─── Beach environment ────────────────────────────────────────────────────────
const Beach: React.FC<{ frame: number }> = ({ frame }) => {
  // Gentle wave oscillation
  const wave1 = Math.sin(frame * 0.05) * 0.06;
  const wave2 = Math.sin(frame * 0.04 + 1.5) * 0.04;
  const wave3 = Math.sin(frame * 0.07 + 0.8) * 0.03;

  return (
    <>
      {/* ── Sky backdrop ── */}
      <mesh position={[0, 12, -30]}>
        <planeGeometry args={[120, 40]} />
        <meshBasicMaterial color="#87CEEB" />
      </mesh>

      {/* ── Horizon haze ── */}
      <mesh position={[0, 5, -28]}>
        <planeGeometry args={[120, 10]} />
        <meshBasicMaterial color="#B0DCF0" transparent opacity={0.5} />
      </mesh>

      {/* ── Dry sand ── */}
      <mesh position={[-5, -0.02, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 80]} />
        <meshStandardMaterial color={SAND} roughness={0.95} />
      </mesh>

      {/* ── Wet sand (near water's edge) ── */}
      <mesh position={[5, -0.015, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 80]} />
        <meshStandardMaterial
          color={SAND_WET}
          roughness={0.6}
          metalness={0.1}
        />
      </mesh>

      {/* ── Deep ocean ── */}
      <mesh position={[20, -0.1, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 80]} />
        <meshStandardMaterial color={WATER_DEEP} roughness={0.3} />
      </mesh>

      {/* ── Water surface (animated) ── */}
      <mesh
        position={[14, -0.01 + wave1, -10]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[28, 80]} />
        <meshStandardMaterial
          color={WATER_SURFACE}
          transparent
          opacity={0.82}
          roughness={0.2}
          metalness={0.25}
        />
      </mesh>

      {/* ── Wave crest 1 ── */}
      <mesh position={[8.5 + wave2 * 2, 0.04 + wave1, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.8, 70]} />
        <meshStandardMaterial
          color={FOAM}
          transparent
          opacity={0.75 + wave1 * 2}
          roughness={0.05}
        />
      </mesh>

      {/* ── Wave crest 2 ── */}
      <mesh
        position={[10.5 + wave3 * 3, 0.03 + wave2, -10]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[1.2, 70]} />
        <meshStandardMaterial
          color={FOAM}
          transparent
          opacity={0.55 + wave2 * 3}
          roughness={0.05}
        />
      </mesh>

      {/* ── Shallow wash (thin layer of water on wet sand) ── */}
      <mesh
        position={[6.5, 0.01 + wave3, -10]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[4, 80]} />
        <meshStandardMaterial
          color="#5BB8E8"
          transparent
          opacity={0.3 + Math.abs(wave3) * 2}
          roughness={0.1}
          metalness={0.2}
        />
      </mesh>

      {/* ── Sun disc ── */}
      <mesh position={[12, 14, -25]}>
        <circleGeometry args={[1.5, 24]} />
        <meshBasicMaterial color="#FFF5C0" />
      </mesh>

      {/* ── Sun glow ── */}
      <mesh position={[12, 14, -24.9]}>
        <circleGeometry args={[2.5, 24]} />
        <meshBasicMaterial color="#FFE88A" transparent opacity={0.3} />
      </mesh>
    </>
  );
};

// ─── Woman figure ─────────────────────────────────────────────────────────────
const WomanFigure: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  // Walking cycle: 0.85s per full stride
  const cycleFrames = fps * 0.85;
  const cycleT = (frame % cycleFrames) / cycleFrames; // 0→1 repeating
  const cycleAngle = cycleT * Math.PI * 2;

  // Leg swing (±28°)
  const legSwing = Math.sin(cycleAngle) * 0.49;
  const leftLegAngle = legSwing;
  const rightLegAngle = -legSwing;

  // Knee bend: bend more when leg is swinging behind (heel-lift)
  const leftKneeBend = Math.max(0, -legSwing) * 0.65;
  const rightKneeBend = Math.max(0, legSwing) * 0.65;

  // Arm swing (opposite to legs, ±18°)
  const armSwing = Math.sin(cycleAngle) * 0.32;
  const leftArmAngle = -armSwing;
  const rightArmAngle = armSwing;

  // Subtle body sway side-to-side
  const bodySway = Math.sin(cycleAngle) * 0.03;

  // Vertical bob (rises at mid-stride)
  const bodyBob = Math.abs(Math.sin(cycleAngle)) * 0.028;

  // Slight hip twist
  const hipTwist = Math.sin(cycleAngle) * 0.06;

  return (
    <group rotation={[0, Math.PI, 0]}>
      {/* root — apply bob & sway */}
      <group position={[bodySway, bodyBob, 0]}>

        {/* ── HEAD ── */}
        <mesh position={[0, 1.67, 0]}>
          <sphereGeometry args={[0.13, 20, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>

        {/* ── HAIR (cap) ── */}
        <mesh position={[0, 1.74, 0]} scale={[1.06, 0.82, 1.06]}>
          <sphereGeometry args={[0.135, 20, 14]} />
          <meshStandardMaterial color={HAIR} roughness={0.9} />
        </mesh>

        {/* ── HAIR (long — flowing behind) ── */}
        <mesh
          position={[0, 1.54, -0.07]}
          rotation={[0.08, 0, 0]}
          scale={[0.88, 1.6, 0.28]}
        >
          <sphereGeometry args={[0.13, 14, 10]} />
          <meshStandardMaterial color={HAIR} roughness={0.9} />
        </mesh>
        <mesh
          position={[0, 1.32, -0.1]}
          rotation={[0.04, 0, 0]}
          scale={[0.72, 1.2, 0.22]}
        >
          <sphereGeometry args={[0.13, 12, 8]} />
          <meshStandardMaterial color={HAIR} roughness={0.9} />
        </mesh>

        {/* ── NECK ── */}
        <mesh position={[0, 1.52, 0]}>
          <cylinderGeometry args={[0.052, 0.058, 0.1, 10]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>

        {/* ── TORSO ── */}
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.155, 0.14, 0.58, 12]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>

        {/* ── BIKINI TOP — left cup ── */}
        <mesh position={[-0.068, 1.3, 0.14]}>
          <sphereGeometry args={[0.068, 10, 8]} />
          <meshStandardMaterial color={BIKINI} roughness={0.6} />
        </mesh>
        {/* ── BIKINI TOP — right cup ── */}
        <mesh position={[0.068, 1.3, 0.14]}>
          <sphereGeometry args={[0.068, 10, 8]} />
          <meshStandardMaterial color={BIKINI} roughness={0.6} />
        </mesh>
        {/* ── BIKINI TOP — center strap ── */}
        <mesh position={[0, 1.3, 0.15]}>
          <boxGeometry args={[0.025, 0.055, 0.04]} />
          <meshStandardMaterial color={BIKINI} roughness={0.6} />
        </mesh>

        {/* ── WAIST / HIPS ── */}
        <group rotation={[0, hipTwist, 0]}>
          <mesh position={[0, 0.92, 0]}>
            <cylinderGeometry args={[0.175, 0.165, 0.22, 12]} />
            <meshStandardMaterial color={SKIN} roughness={0.8} />
          </mesh>

          {/* ── BIKINI BOTTOM ── */}
          <mesh position={[0, 0.875, 0]}>
            <cylinderGeometry args={[0.18, 0.16, 0.14, 12]} />
            <meshStandardMaterial color={BIKINI} roughness={0.6} />
          </mesh>

          {/* ── LEFT LEG ── */}
          <group
            position={[-0.095, 0.88, 0]}
            rotation={[leftLegAngle, 0, -0.04]}
          >
            {/* Thigh */}
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.072, 0.062, 0.44, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.8} />
            </mesh>
            {/* Shin */}
            <group
              position={[0, -0.44, 0]}
              rotation={[leftKneeBend, 0, 0]}
            >
              <mesh position={[0, -0.21, 0]}>
                <cylinderGeometry args={[0.055, 0.042, 0.42, 10]} />
                <meshStandardMaterial color={SKIN} roughness={0.8} />
              </mesh>
              {/* Foot */}
              <mesh
                position={[0, -0.44, 0.07]}
                rotation={[0.25 + leftKneeBend * 0.3, 0, 0]}
                scale={[0.75, 0.32, 1.3]}
              >
                <sphereGeometry args={[0.065, 10, 8]} />
                <meshStandardMaterial color={SKIN_DARK} roughness={0.85} />
              </mesh>
            </group>
          </group>

          {/* ── RIGHT LEG ── */}
          <group
            position={[0.095, 0.88, 0]}
            rotation={[rightLegAngle, 0, 0.04]}
          >
            {/* Thigh */}
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.072, 0.062, 0.44, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.8} />
            </mesh>
            {/* Shin */}
            <group
              position={[0, -0.44, 0]}
              rotation={[rightKneeBend, 0, 0]}
            >
              <mesh position={[0, -0.21, 0]}>
                <cylinderGeometry args={[0.055, 0.042, 0.42, 10]} />
                <meshStandardMaterial color={SKIN} roughness={0.8} />
              </mesh>
              {/* Foot */}
              <mesh
                position={[0, -0.44, 0.07]}
                rotation={[0.25 + rightKneeBend * 0.3, 0, 0]}
                scale={[0.75, 0.32, 1.3]}
              >
                <sphereGeometry args={[0.065, 10, 8]} />
                <meshStandardMaterial color={SKIN_DARK} roughness={0.85} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ── LEFT ARM ── */}
        <group
          position={[-0.195, 1.4, 0]}
          rotation={[leftArmAngle, 0, 0.18]}
        >
          {/* Upper arm */}
          <mesh position={[0, -0.155, 0]}>
            <cylinderGeometry args={[0.044, 0.038, 0.31, 10]} />
            <meshStandardMaterial color={SKIN} roughness={0.8} />
          </mesh>
          {/* Forearm */}
          <group position={[0, -0.31, 0]} rotation={[0.12, 0, 0]}>
            <mesh position={[0, -0.135, 0]}>
              <cylinderGeometry args={[0.036, 0.028, 0.27, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.8} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.28, 0]} scale={[0.7, 0.5, 0.65]}>
              <sphereGeometry args={[0.04, 8, 6]} />
              <meshStandardMaterial color={SKIN} roughness={0.8} />
            </mesh>
          </group>
        </group>

        {/* ── RIGHT ARM ── */}
        <group
          position={[0.195, 1.4, 0]}
          rotation={[rightArmAngle, 0, -0.18]}
        >
          {/* Upper arm */}
          <mesh position={[0, -0.155, 0]}>
            <cylinderGeometry args={[0.044, 0.038, 0.31, 10]} />
            <meshStandardMaterial color={SKIN} roughness={0.8} />
          </mesh>
          {/* Forearm */}
          <group position={[0, -0.31, 0]} rotation={[0.12, 0, 0]}>
            <mesh position={[0, -0.135, 0]}>
              <cylinderGeometry args={[0.036, 0.028, 0.27, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.8} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.28, 0]} scale={[0.7, 0.5, 0.65]}>
              <sphereGeometry args={[0.04, 8, 6]} />
              <meshStandardMaterial color={SKIN} roughness={0.8} />
            </mesh>
          </group>
        </group>

      </group>
    </group>
  );
};

// ─── Footprint marks in the sand ─────────────────────────────────────────────
const Footprints: React.FC<{ womanZ: number }> = ({ womanZ }) => {
  const prints = [];
  const spacing = 0.55;
  const startZ = -18;

  for (let i = 0; i < 50; i++) {
    const z = startZ + i * spacing;
    if (z > womanZ - 0.3) break;

    const side = i % 2 === 0 ? -0.1 : 0.1;
    prints.push(
      <mesh
        key={i}
        position={[side, 0.001, z]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[0.5, 1, 1]}
      >
        <circleGeometry args={[0.09, 8]} />
        <meshStandardMaterial color={SAND_WET} roughness={1} />
      </mesh>,
    );
  }

  return <>{prints}</>;
};

// ─── Main composition ─────────────────────────────────────────────────────────
export const BeachWalkScene: React.FC = () => {
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const totalFrames = fps * 9; // 9 seconds

  // Woman walks from 20 units away toward camera (z=-18 → z=-0.5)
  const womanZ = interpolate(frame, [0, totalFrames], [-18, -0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slight camera pan right to keep woman and ocean in frame
  const cameraX = interpolate(frame, [0, totalFrames], [-0.5, -1.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #87CEEB 0%, #B0DCF0 55%, #DEB887 55%, #DEB887 100%)",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{
          position: [cameraX, 1.65, 2.5],
          fov: 62,
          near: 0.1,
          far: 200,
        }}
      >
        {/* ── Lighting ── */}
        {/* Sun from upper-right (southeast direction) */}
        <directionalLight
          position={[15, 18, 8]}
          intensity={2.2}
          color="#FFF8D0"
        />
        {/* Sky fill light (soft blue from above) */}
        <hemisphereLight
          args={["#87CEEB", "#DEB887", 0.9]}
        />
        {/* Subtle ambient */}
        <ambientLight intensity={0.35} color="#E8F4FF" />
        {/* Ocean reflection bounce */}
        <pointLight
          position={[10, 0.5, -5]}
          intensity={0.6}
          color="#40B4E8"
        />

        {/* ── Scene ── */}
        <Beach frame={frame} />

        {/* ── Woman positioned along beach ── */}
        <group position={[0, 0, womanZ]}>
          <WomanFigure frame={frame} fps={fps} />
        </group>

        {/* ── Footprints left behind ── */}
        <Footprints womanZ={womanZ} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
