"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  OrbitControls,
  Text,
} from "@react-three/drei";
import * as THREE from "three";
import { useRef } from "react";

function Coin() {
  const coin = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!coin.current) return;

    // Slow automatic rotation
    coin.current.rotation.y += delta * 0.35;
  });

  return (
    <group ref={coin} rotation={[0.15, 0, -0.12]}>

      {/* GOLD OUTER COIN */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[2.45, 2.45, 0.34, 96]} />
        <meshStandardMaterial
          color="#D7A62A"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>

      {/* PURPLE FRONT */}
      <mesh
        position={[0, 0.19, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[2.18, 2.18, 0.08, 96]} />
        <meshStandardMaterial
          color="#7652B5"
          metalness={0.35}
          roughness={0.22}
        />
      </mesh>

      {/* PURPLE BACK */}
      <mesh
        position={[0, -0.19, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[2.18, 2.18, 0.08, 96]} />
        <meshStandardMaterial
          color="#7652B5"
          metalness={0.35}
          roughness={0.22}
        />
      </mesh>

      {/* DNGT FRONT */}
      <group
        position={[0, 0.27, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <Text
          fontSize={0.82}
          fontWeight={900}
          letterSpacing={-0.08}
          anchorX="center"
          anchorY="middle"
          color="#FFFFFF"
          outlineColor="#3D2464"
          outlineWidth={0.035}
        >
          DNGT
        </Text>

        <Text
          position={[0, -0.72, 0]}
          fontSize={0.18}
          fontWeight={800}
          letterSpacing={0.22}
          anchorX="center"
          anchorY="middle"
          color="#DCCFFF"
        >
          OIP
        </Text>
      </group>

      {/* BACK MARK */}
      <group
        position={[0, -0.27, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <Text
          fontSize={0.45}
          fontWeight={900}
          anchorX="center"
          anchorY="middle"
          color="#FFFFFF"
        >
          ★
        </Text>

        <Text
          position={[0, -0.65, 0]}
          fontSize={0.2}
          fontWeight={800}
          letterSpacing={0.12}
          anchorX="center"
          anchorY="middle"
          color="#DCCFFF"
        >
          DNGT
        </Text>
      </group>

      {/* EDGE DETAILS */}
      {Array.from({ length: 32 }).map((_, i) => {
        const angle = (i / 32) * Math.PI * 2;

        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * 2.48,
              0,
              Math.sin(angle) * 2.48,
            ]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.035, 0.28, 0.07]} />
            <meshStandardMaterial
              color="#8F6816"
              metalness={1}
              roughness={0.18}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function OilBarrel({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.55, 1.15, 32]} />
        <meshStandardMaterial
          color="#17121F"
          metalness={0.75}
          roughness={0.28}
        />
      </mesh>

      <mesh position={[0, 0.59, 0]}>
        <torusGeometry args={[0.52, 0.035, 12, 32]} />
        <meshStandardMaterial
          color="#8060B6"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[0, -0.59, 0]}>
        <torusGeometry args={[0.52, 0.035, 12, 32]} />
        <meshStandardMaterial
          color="#8060B6"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* oil symbol */}
      <Text
        position={[0, 0, 0.57]}
        rotation={[0, 0, 0]}
        fontSize={0.3}
        anchorX="center"
        anchorY="middle"
        color="#9D7BD8"
      >
        ◆
      </Text>
    </group>
  );
}

function OilPuddle() {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.22, 0]}
      receiveShadow
    >
      <circleGeometry args={[4.8, 96]} />
      <meshStandardMaterial
        color="#19121F"
        metalness={0.65}
        roughness={0.12}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={1.8} />

      <directionalLight
        position={[4, 6, 6]}
        intensity={4}
        castShadow
      />

      <pointLight
        position={[-4, 3, 3]}
        intensity={18}
        distance={12}
        color="#BCA8FF"
      />

      <pointLight
        position={[4, 2, -2]}
        intensity={12}
        distance={10}
        color="#FFD56A"
      />

      <Coin />

      <OilPuddle />

      <OilBarrel
        position={[-3.6, -0.55, -1.4]}
        rotation={-0.25}
      />

      <OilBarrel
        position={[3.5, -0.55, -1.2]}
        rotation={0.35}
      />

      <OilBarrel
        position={[4.1, -0.55, -2.2]}
        rotation={-0.1}
      />

      <ContactShadows
        position={[0, -1.2, 0]}
        opacity={0.55}
        scale={8}
        blur={2.8}
        far={4}
      />

      <Environment preset="city" />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
        rotateSpeed={0.7}
      />
    </>
  );
}

export default function DNGTCoin() {
  return (
    <div className="h-[500px] w-full md:h-[650px]">
      <Canvas
        shadows
        camera={{
          position: [0, 0.5, 7],
          fov: 38,
        }}
        dpr={[1, 2]}
      >
        <color attach="background" args={["#A18ED9"]} />

        <Scene />
      </Canvas>
    </div>
  );
}