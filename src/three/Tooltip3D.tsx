import { Html } from '@react-three/drei';

interface Tooltip3DProps {
  visible: boolean;
  label: string;
  subtitle?: string;
  position?: [number, number, number];
}

export function Tooltip3D({ visible, label, subtitle, position = [0, 0.75, 0] }: Tooltip3DProps) {
  if (!visible) return null;

  return (
    <Html
      position={position}
      center
      distanceFactor={7}
      zIndexRange={[15, 0]}
      style={{ pointerEvents: 'none' }}
    >
      <div className="glass-panel whitespace-nowrap rounded-xl px-3 py-1.5 text-center shadow-lg">
        <div className="font-display text-xs font-semibold tracking-wide text-ink">{label}</div>
        {subtitle ? <div className="font-mono text-[10px] text-accent-ink">{subtitle}</div> : null}
      </div>
    </Html>
  );
}
