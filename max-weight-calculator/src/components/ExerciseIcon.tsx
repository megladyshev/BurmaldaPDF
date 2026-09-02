import React from 'react';
import Svg, { Circle, G, Line, Rect } from 'react-native-svg';

import type { ExerciseId } from '../exercises';
import { colors } from '../theme';

interface Props {
  id: ExerciseId;
  size?: number;
  /** Colour of the lifter; the bar and equipment use the accent colour. */
  tint?: string;
}

const LIMB = 9;
const TORSO = 12;
const HEAD = 8;
const BAR = 6;

/**
 * Pictogram of each lift, drawn with thick rounded strokes so the figure reads
 * as a body rather than a wire frame. Vectors keep the bundle free of image
 * assets and stay sharp at any size.
 */
export function ExerciseIcon({ id, size = 56, tint = colors.textMuted }: Props) {
  const limb = {
    stroke: tint,
    strokeWidth: LIMB,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const torso = { ...limb, strokeWidth: TORSO };
  const bar = {
    stroke: colors.accent,
    strokeWidth: BAR,
    strokeLinecap: 'round' as const,
  };
  const gear = { stroke: tint, strokeWidth: 7, strokeLinecap: 'round' as const, opacity: 0.4 };
  const plate = { fill: colors.accent, rx: 3 };

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {id === 'bench-press' && (
        <G>
          {/* Bench */}
          <Line x1={14} y1={70} x2={78} y2={70} {...gear} />
          <Line x1={24} y1={74} x2={24} y2={86} {...gear} strokeWidth={5} />
          <Line x1={70} y1={74} x2={70} y2={86} {...gear} strokeWidth={5} />
          {/* Lifter on their back, feet to the right */}
          <Circle cx={20} cy={58} r={HEAD} fill={tint} />
          <Line x1={30} y1={62} x2={58} y2={63} {...torso} />
          <Line x1={58} y1={63} x2={74} y2={59} {...limb} />
          <Line x1={74} y1={59} x2={80} y2={74} {...limb} />
          {/* Arm pressing the bar up: upper arm then forearm */}
          <Line x1={40} y1={59} x2={45} y2={47} {...limb} />
          <Line x1={45} y1={47} x2={48} y2={33} {...limb} />
          {/* Barbell */}
          <Line x1={22} y1={30} x2={76} y2={30} {...bar} />
          <Rect x={20} y={20} width={7} height={20} {...plate} />
          <Rect x={71} y={20} width={7} height={20} {...plate} />
        </G>
      )}

      {id === 'squat' && (
        <G>
          {/* Side view: only this angle shows the knee bend and depth */}
          <Circle cx={36} cy={19} r={HEAD} fill={tint} />
          {/* Torso leaning forward over the hips */}
          <Line x1={42} y1={31} x2={50} y2={54} {...torso} />
          {/* Hips at knee height, knee tracking forward */}
          <Line x1={50} y1={54} x2={70} y2={58} {...limb} />
          <Line x1={70} y1={58} x2={64} y2={82} {...limb} />
          {/* Bar sits on the shoulders, clear of the head */}
          <Line x1={14} y1={36} x2={78} y2={36} {...bar} />
          <Rect x={12} y={26} width={7} height={20} {...plate} />
          <Rect x={73} y={26} width={7} height={20} {...plate} />
        </G>
      )}

      {id === 'deadlift' && (
        <G>
          <Circle cx={32} cy={28} r={HEAD} fill={tint} />
          {/* Hips hinged back, back flat */}
          <Line x1={39} y1={34} x2={64} y2={48} {...torso} />
          <Line x1={64} y1={48} x2={58} y2={65} {...limb} />
          <Line x1={58} y1={65} x2={64} y2={82} {...limb} />
          {/* Arm hanging straight down to the bar */}
          <Line x1={47} y1={41} x2={47} y2={66} {...limb} />
          {/* Bar at shin height */}
          <Line x1={20} y1={70} x2={80} y2={70} {...bar} />
          <Rect x={18} y={58} width={8} height={24} {...plate} />
          <Rect x={74} y={58} width={8} height={24} {...plate} />
        </G>
      )}

      {id === 'leg-press' && (
        <G>
          {/* Seat: back pad and bench, drawn as one L so the machine reads */}
          <Line x1={16} y1={40} x2={22} y2={68} {...gear} strokeWidth={9} />
          <Line x1={22} y1={70} x2={46} y2={72} {...gear} strokeWidth={9} />
          {/* Reclined lifter */}
          <Circle cx={28} cy={38} r={HEAD} fill={tint} />
          <Line x1={34} y1={48} x2={50} y2={62} {...torso} />
          {/* Legs pressing up the rails, feet flat on the sled */}
          <Line x1={50} y1={62} x2={66} y2={52} {...limb} />
          <Line x1={66} y1={52} x2={72} y2={38} {...limb} />
          {/* Loaded sled the feet are driving */}
          <Line x1={62} y1={30} x2={84} y2={46} {...bar} strokeWidth={7} />
          <Rect x={76} y={22} width={8} height={20} {...plate} />
        </G>
      )}

      {id === 'overhead-press' && (
        <G>
          <Circle cx={50} cy={40} r={HEAD} fill={tint} />
          <Line x1={50} y1={49} x2={50} y2={68} {...torso} />
          <Line x1={50} y1={68} x2={41} y2={85} {...limb} />
          <Line x1={50} y1={68} x2={59} y2={85} {...limb} />
          {/* Arms locked out overhead */}
          <Line x1={44} y1={50} x2={38} y2={28} {...limb} />
          <Line x1={56} y1={50} x2={62} y2={28} {...limb} />
          <Line x1={18} y1={24} x2={82} y2={24} {...bar} />
          <Rect x={16} y={14} width={7} height={20} {...plate} />
          <Rect x={77} y={14} width={7} height={20} {...plate} />
        </G>
      )}

      {id === 'barbell-row' && (
        <G>
          <Circle cx={26} cy={34} r={HEAD} fill={tint} />
          {/* Torso hinged towards horizontal */}
          <Line x1={33} y1={38} x2={64} y2={46} {...torso} />
          <Line x1={64} y1={46} x2={62} y2={64} {...limb} />
          <Line x1={62} y1={64} x2={68} y2={82} {...limb} />
          {/* Arm pulling the bar to the ribs */}
          <Line x1={45} y1={42} x2={46} y2={58} {...limb} />
          <Line x1={20} y1={60} x2={78} y2={60} {...bar} />
          <Rect x={18} y={49} width={7} height={22} {...plate} />
          <Rect x={75} y={49} width={7} height={22} {...plate} />
        </G>
      )}

      {id === 'biceps-curl' && (
        <G>
          <Circle cx={50} cy={24} r={HEAD} fill={tint} />
          <Line x1={50} y1={33} x2={50} y2={62} {...torso} />
          <Line x1={50} y1={62} x2={42} y2={85} {...limb} />
          <Line x1={50} y1={62} x2={58} y2={85} {...limb} />
          {/* Upper arms angle out to the elbows, forearms curl back in */}
          <Line x1={43} y1={39} x2={32} y2={57} {...limb} />
          <Line x1={32} y1={57} x2={41} y2={45} {...limb} />
          <Line x1={57} y1={39} x2={68} y2={57} {...limb} />
          <Line x1={68} y1={57} x2={59} y2={45} {...limb} />
          <Line x1={24} y1={45} x2={76} y2={45} {...bar} />
          <Rect x={22} y={35} width={7} height={20} {...plate} />
          <Rect x={71} y={35} width={7} height={20} {...plate} />
        </G>
      )}
    </Svg>
  );
}
