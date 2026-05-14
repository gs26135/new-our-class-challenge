import { motion, useAnimation } from 'motion/react';
import { useState } from 'react';
import { MISSIONS, type Mission } from '../constants';

interface WheelProps {
  onSpinStart?: () => void;
  onSpinEnd: (mission: Mission) => void;
  disabled: boolean;
}

export function Wheel({ onSpinStart, onSpinEnd, disabled }: WheelProps) {
  const controls = useAnimation();
  const [rotation, setRotation] = useState(0);

  const startSpin = async () => {
    if (disabled) return;
    
    onSpinStart?.();

    const sectorAngle = 360 / MISSIONS.length;
    const extraSpins = 5 + Math.floor(Math.random() * 5);
    const randomSector = Math.floor(Math.random() * MISSIONS.length);
    
    // Calculate the distance to the target sector correctly for clockwise rotation
    const currentAngle = rotation % 360;
    const targetAngle = (360 - (randomSector * sectorAngle)) % 360;
    const rotationDiff = (targetAngle - currentAngle + 360) % 360;
    const finalRotation = rotation + (rotationDiff === 0 && rotation !== 0 ? 360 : rotationDiff) + (extraSpins * 360);
    
    setRotation(finalRotation);

    await controls.start({
      rotate: finalRotation,
      transition: { duration: 4, ease: [0.15, 0, 0.15, 1] }
    });

    onSpinEnd(MISSIONS[randomSector]);
  };

  const cx = 100;
  const cy = 100;
  const r = 100;
  const sectorAngle = 360 / MISSIONS.length;
  const startOffset = -90 - sectorAngle / 2;

  return (
    <div className="relative w-80 h-80 mx-auto">
      {/* Pointer */}
      <div className="absolute top-[-15px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-slate-800 z-50" />
      
      {/* Wheel SVG */}
      <motion.svg
        viewBox="0 0 200 200"
        animate={controls}
        initial={{ rotate: 0 }}
        className="w-full h-full drop-shadow-xl"
      >
        {MISSIONS.map((m, i) => {
          const startAngle = i * sectorAngle + startOffset;
          const endAngle = (i + 1) * sectorAngle + startOffset;
          
          const x1 = cx + r * Math.cos(Math.PI * startAngle / 180);
          const y1 = cy + r * Math.sin(Math.PI * startAngle / 180);
          const x2 = cx + r * Math.cos(Math.PI * endAngle / 180);
          const y2 = cy + r * Math.sin(Math.PI * endAngle / 180);
          
          const textAngle = i * sectorAngle + startOffset + sectorAngle / 2;
          const tx = cx + (r * 0.7) * Math.cos(Math.PI * textAngle / 180);
          const ty = cy + (r * 0.7) * Math.sin(Math.PI * textAngle / 180);

          return (
            <g key={m.id}>
              <path
                d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                fill={m.color}
                stroke="white"
                strokeWidth="1"
              />
              <text
                x={tx}
                y={ty}
                fill="white"
                fontSize="7"
                fontWeight="bold"
                textAnchor="middle"
                transform={`rotate(${textAngle + 90}, ${tx}, ${ty})`}
              >
                {m.name.split(' ')[1] || m.name}
              </text>
            </g>
          );
        })}
      </motion.svg>

      {/* Center Button */}
      <button
        onClick={startSpin}
        disabled={disabled}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-white border-4 border-slate-800 rounded-full z-40 flex items-center justify-center font-title text-xl text-slate-800 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-transform"
      >
        SPIN
      </button>
    </div>
  );
}
