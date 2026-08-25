import React from 'react';
import Svg, { Circle, G, Line, Rect } from 'react-native-svg';

import type { ExerciseId } from '../exercises';
import { colors } from '../theme';

interface Props {
  id: ExerciseId;
  size?: number;
  /** Colour of the lifter; the bar always uses the accent colour. */
  tint?: string;
}

const BODY_WIDTH = 3.5;
const BAR_WIDTH = 3;

/**
 * Stick-figure illustrations of each lift, drawn as vectors so they scale
 * cleanly and add nothing to the bundle beyond this file.
 */
export function ExerciseIcon({ id, size = 56, tint = colors.textMuted }: Props) {
  const body = {
    stroke: tint,
    strokeWidth: BODY_WIDTH,
    strokeLinecap: 'round' as const,
  };
  const bar = {
    stroke: colors.accent,
    strokeWidth: BAR_WIDTH,
    strokeLinecap: 'round' as const,
  };
  const plate = { fill: colors.accent };

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {id === 'bench-press' && (
        <G>
          {/* Bench */}
          <Rect x={22} y={62} width={56} height={5} rx={2} fill={tint} opacity={0.35} />
          <Line x1={30} y1={67} x2={30} y2={80} {...body} strokeWidth={2.5} />
          <Line x1={70} y1={67} x2={70} y2={80} {...body} strokeWidth={2.5} />
          {/* Lifter lying down */}
          <Circle cx={28} cy={55} r={7} fill={tint} />
          <Line x1={35} y1={58} x2={68} y2={58} {...body} />
          <Line x1={68} y1={58} x2={80} y2={72} {...body} />
          {/* Arms pressing up */}
          <Line x1={46} y1={57} x2={50} y2={38} {...body} />
          <Line x1={58} y1={57} x2={54} y2={38} {...body} />
          {/* Bar */}
          <Line x1={26} y1={34} x2={78} y2={34} {...bar} />
          <Rect x={26} y={26} width={6} height={17} rx={2} {...plate} />
          <Rect x={72} y={26} width={6} height={17} rx={2} {...plate} />
        </G>
      )}

      {id === 'squat' && (
        <G>
          <Circle cx={50} cy={22} r={8} fill={tint} />
          {/* Torso leaning slightly forward */}
          <Line x1={50} y1={30} x2={46} y2={52} {...body} />
          {/* Thigh and shin, knees bent */}
          <Line x1={46} y1={52} x2={64} y2={62} {...body} />
          <Line x1={64} y1={62} x2={62} y2={84} {...body} />
          <Line x1={46} y1={52} x2={34} y2={66} {...body} />
          <Line x1={34} y1={66} x2={38} y2={84} {...body} />
          {/* Bar across the shoulders */}
          <Line x1={22} y1={36} x2={78} y2={36} {...bar} />
          <Rect x={22} y={28} width={6} height={17} rx={2} {...plate} />
          <Rect x={72} y={28} width={6} height={17} rx={2} {...plate} />
        </G>
      )}

      {id === 'deadlift' && (
        <G>
          <Circle cx={38} cy={26} r={8} fill={tint} />
          {/* Hinged torso */}
          <Line x1={42} y1={33} x2={58} y2={48} {...body} />
          {/* Legs */}
          <Line x1={58} y1={48} x2={56} y2={66} {...body} />
          <Line x1={56} y1={66} x2={60} y2={84} {...body} />
          {/* Arms hanging straight to the bar */}
          <Line x1={50} y1={41} x2={50} y2={70} {...body} />
          {/* Bar at shin height */}
          <Line x1={24} y1={72} x2={76} y2={72} {...bar} />
          <Rect x={24} y={62} width={6} height={20} rx={2} {...plate} />
          <Rect x={70} y={62} width={6} height={20} rx={2} {...plate} />
        </G>
      )}

      {id === 'leg-press' && (
        <G>
          {/* Angled sled */}
          <Line x1={58} y1={28} x2={86} y2={48} {...bar} strokeWidth={5} />
          <Rect x={78} y={40} width={8} height={22} rx={2} {...plate} />
          {/* Seated lifter */}
          <Circle cx={22} cy={62} r={7} fill={tint} />
          <Line x1={29} y1={64} x2={48} y2={64} {...body} />
          {/* Legs pushing up the sled */}
          <Line x1={48} y1={64} x2={60} y2={48} {...body} />
          <Line x1={60} y1={48} x2={70} y2={40} {...body} />
          {/* Seat back */}
          <Line x1={16} y1={70} x2={16} y2={84} {...body} strokeWidth={2.5} />
          <Rect x={14} y={68} width={38} height={4} rx={2} fill={tint} opacity={0.35} />
        </G>
      )}

      {id === 'overhead-press' && (
        <G>
          <Circle cx={50} cy={40} r={8} fill={tint} />
          <Line x1={50} y1={48} x2={50} y2={68} {...body} />
          <Line x1={50} y1={68} x2={42} y2={86} {...body} />
          <Line x1={50} y1={68} x2={58} y2={86} {...body} />
          {/* Arms locked out overhead */}
          <Line x1={44} y1={52} x2={40} y2={26} {...body} />
          <Line x1={56} y1={52} x2={60} y2={26} {...body} />
          {/* Bar overhead */}
          <Line x1={24} y1={22} x2={76} y2={22} {...bar} />
          <Rect x={24} y={14} width={6} height={17} rx={2} {...plate} />
          <Rect x={70} y={14} width={6} height={17} rx={2} {...plate} />
        </G>
      )}

      {id === 'barbell-row' && (
        <G>
          <Circle cx={30} cy={32} r={8} fill={tint} />
          {/* Hinged torso, nearly horizontal */}
          <Line x1={37} y1={36} x2={66} y2={44} {...body} />
          {/* Legs */}
          <Line x1={66} y1={44} x2={64} y2={64} {...body} />
          <Line x1={64} y1={64} x2={68} y2={84} {...body} />
          {/* Arms pulling the bar to the torso */}
          <Line x1={48} y1={40} x2={48} y2={58} {...body} />
          {/* Bar */}
          <Line x1={22} y1={60} x2={74} y2={60} {...bar} />
          <Rect x={22} y={51} width={6} height={18} rx={2} {...plate} />
          <Rect x={68} y={51} width={6} height={18} rx={2} {...plate} />
        </G>
      )}

      {id === 'biceps-curl' && (
        <G>
          <Circle cx={50} cy={26} r={8} fill={tint} />
          <Line x1={50} y1={34} x2={50} y2={62} {...body} />
          <Line x1={50} y1={62} x2={42} y2={86} {...body} />
          <Line x1={50} y1={62} x2={58} y2={86} {...body} />
          {/* Upper arms down, forearms curled up */}
          <Line x1={44} y1={40} x2={40} y2={56} {...body} />
          <Line x1={40} y1={56} x2={46} y2={44} {...body} />
          <Line x1={56} y1={40} x2={60} y2={56} {...body} />
          <Line x1={60} y1={56} x2={54} y2={44} {...body} />
          {/* Bar at the top of the curl */}
          <Line x1={26} y1={42} x2={74} y2={42} {...bar} />
          <Rect x={26} y={34} width={6} height={17} rx={2} {...plate} />
          <Rect x={68} y={34} width={6} height={17} rx={2} {...plate} />
        </G>
      )}
    </Svg>
  );
}
