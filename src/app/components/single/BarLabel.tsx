import { blue, lightBlack } from 'functions/colors.ts';
import type { LabelProps } from 'recharts';

interface BarLabelProps {
  x: number;
  y: number;
  width: number;
  height: number;
  value: string;
  textAnchor: LabelProps['textAnchor'];
  parentViewBox: { width: number };
  barColor?: string;
}

const PADDING = 7;
const APPROX_CHAR_WIDTH = 6;

function relativeLuminance(hexColor: string) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => Number.parseInt(hexColor.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// The bar colors range from dark blues to light tints, so neither white nor dark text suits them all
function insideTextColor(barColor: string) {
  const barLightness = relativeLuminance(barColor) + 0.05;
  const contrastWithWhite = 1.05 / barLightness;
  const contrastWithDark = barLightness / (relativeLuminance(lightBlack) + 0.05);
  return contrastWithWhite > contrastWithDark ? 'white' : lightBlack;
}

/** Draws the label right of its bar, or inside the bar's end if there isn't enough room outside. */
// LabelList passes numbers, although its typings would allow strings too
export default function BarLabel(props: LabelProps & { barColor?: string }) {
  const { x, y, width, height, value, textAnchor, parentViewBox, barColor = blue } = props as BarLabelProps;
  const textWidth = value.length * APPROX_CHAR_WIDTH;
  const barEnd = x + width;
  const fitsOutside = barEnd + PADDING + textWidth <= parentViewBox.width;
  const inside = !fitsOutside && width >= textWidth + 2 * PADDING;
  const insideColor = insideTextColor(barColor);

  return (
    <g>
      <text
        stroke={inside ? insideColor : blue}
        fontSize={11}
        textAnchor={inside ? 'end' : textAnchor}
        fill={inside ? insideColor : 'hsla(0, 100%, 100%, 0.8)'}
        x={inside ? barEnd - PADDING : barEnd + PADDING}
        y={y + height / 2 - 7}
        width={width}
        height={height}
        className="recharts-bar-label"
      >
        {value}
      </text>
    </g>
  );
}
