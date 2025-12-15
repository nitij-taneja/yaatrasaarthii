import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { YogaPose } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface YogaAvatar3DProps {
  selectedPose: YogaPose | null;
}

function PoseSkeleton({ poseKey }: { poseKey: string }) {
  // Very simplified skeleton made of boxes/spheres; different poses adjust limb rotations.
  // This is mainly for visual guidance and can be refined later.
  const scale = 0.6;

  return (
    <group scale={scale}>
      {/* Spine */}
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[0.2, 1.2, 0.2]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 2.1, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      {/* Arms */}
      {poseKey === "surya" ? (
        // Arms overhead for Surya Namaskar
        <group>
          <mesh position={[-0.4, 1.8, 0]} rotation={[0, 0, Math.PI / 3]}>
            <boxGeometry args={[0.7, 0.15, 0.15]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
          <mesh position={[0.4, 1.8, 0]} rotation={[0, 0, -Math.PI / 3]}>
            <boxGeometry args={[0.7, 0.15, 0.15]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
        </group>
      ) : poseKey === "tree" ? (
        // One arm up, one to side
        <group>
          <mesh position={[-0.4, 1.8, 0]} rotation={[0, 0, Math.PI / 2.3]}>
            <boxGeometry args={[0.7, 0.15, 0.15]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
          <mesh position={[0.6, 1.4, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.7, 0.15, 0.15]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
        </group>
      ) : (
        // Neutral arms alongside body
        <group>
          <mesh position={[-0.5, 1.2, 0]}>
            <boxGeometry args={[0.7, 0.15, 0.15]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
          <mesh position={[0.5, 1.2, 0]}>
            <boxGeometry args={[0.7, 0.15, 0.15]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
        </group>
      )}
      {/* Legs */}
      {poseKey === "tree" ? (
        // One leg straight, one bent
        <group>
          <mesh position={[-0.2, 0.2, 0]}>
            <boxGeometry args={[0.2, 1.2, 0.2]} />
            <meshStandardMaterial color="#60a5fa" />
          </mesh>
          <mesh position={[0.3, 0.6, 0]} rotation={[0, 0, Math.PI / 3]}>
            <boxGeometry args={[0.2, 0.9, 0.2]} />
            <meshStandardMaterial color="#60a5fa" />
          </mesh>
        </group>
      ) : (
        // Both legs straight (Tadasana / Surya base)
        <group>
          <mesh position={[-0.2, 0.2, 0]}>
            <boxGeometry args={[0.2, 1.2, 0.2]} />
            <meshStandardMaterial color="#60a5fa" />
          </mesh>
          <mesh position={[0.2, 0.2, 0]}>
            <boxGeometry args={[0.2, 1.2, 0.2]} />
            <meshStandardMaterial color="#60a5fa" />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function YogaAvatar3D({ selectedPose }: YogaAvatar3DProps) {
  const poseName = selectedPose?.namesSanskrit?.toLowerCase() || selectedPose?.name?.toLowerCase() || "";
  let poseKey: string = "neutral";

  if (poseName.includes("vriksh") || poseName.includes("tree")) {
    poseKey = "tree";
  } else if (poseName.includes("surya") || poseName.includes("sun salut")) {
    poseKey = "surya";
  } else if (poseName.includes("tadasana") || poseName.includes("mountain")) {
    poseKey = "tadasana";
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">3D Pose Guide</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <Canvas camera={{ position: [0, 2, 5], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 5, 2]} intensity={0.8} />
          <PoseSkeleton poseKey={poseKey} />
          <OrbitControls enablePan={false} minDistance={3} maxDistance={7} />
        </Canvas>
      </CardContent>
    </Card>
  );
}
