import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";

// License: MIT — Ethical Hacking Academy portal.
// Packet Quest scene: packets travel Internet → Firewall → IDS → Server.
// Malicious packets must be clicked (blocked) before reaching the server;
// benign packets must pass untouched. Score teaches defense in depth.

export interface GameSummary {
  blocked: number;
  leaked: number;
  falseBlocks: number;
  passedClean: number;
}

interface PacketSpec { id: number; malicious: boolean; label: string }
interface LivePacket extends PacketSpec { t: number; speed: number; blocked: boolean }

const NODES = [
  { pos: [-6, 0, 0] as [number, number, number], label: "Internet", color: "#6b9dad" },
  { pos: [-2, 0, 0] as [number, number, number], label: "Firewall", color: "#15857a" },
  { pos: [2, 0, 0] as [number, number, number], label: "IDS", color: "#ff6a3b" },
  { pos: [6, 0, 0] as [number, number, number], label: "Server", color: "#12312d" },
];

const MALICIOUS = ["port-scan probe", "SQLi attempt", "brute-force burst", "exploit payload", "C2 beacon"];
const BENIGN = ["HTTPS page load", "DNS query", "software update", "video stream", "API request"];

function randomPacket(id: number): PacketSpec {
  const malicious = Math.random() < 0.4;
  const pool = malicious ? MALICIOUS : BENIGN;
  return { id, malicious, label: pool[Math.floor(Math.random() * pool.length)] ?? "traffic" };
}

function Node({ pos, label, color, alarmed }: { pos: [number, number, number]; label: string; color: string; alarmed: boolean }) {
  return (
    <group position={pos}>
      <mesh>
        <boxGeometry args={[1.6, 1.6, 1.6]} />
        <meshStandardMaterial color={alarmed ? "#ff6a3b" : color} />
      </mesh>
      <Text position={[0, 1.4, 0]} fontSize={0.35} color="#12312d" anchorX="center">
        {label}
      </Text>
    </group>
  );
}

function PacketMesh({ packet, onClick }: { packet: LivePacket; onClick: (id: number) => void }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ref.current) {
      const x = -6 + packet.t * 12;
      const y = packet.blocked ? -1.2 : Math.sin(packet.t * Math.PI * 3) * 0.4;
      ref.current.position.set(x, y, 0);
    }
  });
  return (
    <mesh
      ref={ref}
      onClick={(e) => { e.stopPropagation(); onClick(packet.id); }}
      onPointerOver={() => { document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = "auto"; }}
    >
      <sphereGeometry args={[packet.malicious ? 0.34 : 0.3, 16, 16]} />
      <meshStandardMaterial color={packet.blocked ? "#444444" : packet.malicious ? "#d94141" : "#3f7f46"} />
    </mesh>
  );
}

export default function PacketScene({ summaryRef, alarmed }: {
  summaryRef: React.MutableRefObject<GameSummary>;
  alarmed: boolean;
}) {
  const [, setTick] = useState(0);
  const packetsRef = useRef<LivePacket[]>([
    { ...randomPacket(1), t: 0.05, speed: 0.12, blocked: false },
    { ...randomPacket(2), t: 0.3, speed: 0.1, blocked: false },
    { ...randomPacket(3), t: 0.55, speed: 0.14, blocked: false },
  ]);
  const nextId = useRef(4);

  useFrame((_, delta) => {
    const next: LivePacket[] = [];
    let leaks = 0;
    let clean = 0;
    for (const p of packetsRef.current) {
      if (p.blocked) { next.push(p); continue; }
      const t = p.t + p.speed * delta;
      if (t >= 1) {
        if (p.malicious) { leaks++; summaryRef.current.leaked++; }
        else { clean++; summaryRef.current.passedClean++; }
        continue;
      }
      next.push({ ...p, t });
    }
    const active = next.filter((p) => !p.blocked).length;
    if (active < 3 && Math.random() < 0.03) {
      next.push({ ...randomPacket(nextId.current++), t: 0, speed: 0.08 + Math.random() * 0.08, blocked: false });
    }
    if (leaks > 0 || clean > 0 || active < 3) {
      packetsRef.current = next;
      setTick((t) => t + 1);
    } else {
      packetsRef.current = next;
    }
  });

  const block = (id: number) => {
    packetsRef.current = packetsRef.current.map((p) => {
      if (p.id === id && !p.blocked) {
        summaryRef.current.blocked++;
        if (!p.malicious) summaryRef.current.falseBlocks++;
        return { ...p, blocked: true };
      }
      return p;
    });
    setTick((t) => t + 1);
  };

  return (
    <group>
      {NODES.map((n) => (
        <Node key={n.label} pos={n.pos} label={n.label} color={n.color} alarmed={alarmed && n.label === "Server"} />
      ))}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[12, 0.05, 0.4]} />
        <meshStandardMaterial color="#d8e2df" />
      </mesh>
      {packetsRef.current.map((p) => (
        <PacketMesh key={p.id} packet={p} onClick={block} />
      ))}
      <OrbitControls makeDefault enablePan={false} minDistance={8} maxDistance={20} />
    </group>
  );
}
