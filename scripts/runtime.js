'use client'
import { createContext, createElement as h, useContext, useMemo } from 'react'
const Defaults = createContext({
  size: 24,
  variant: 'outline',
  color: 'currentColor',
  strokeWidth: 2,
  strokeMode: 'adaptive',
  minStrokeWidth: 1.5,
})
function modeOf(mode, legacy, parent) {
  return mode ?? (legacy == null ? parent : legacy ? 'absolute' : 'relative')
}
// Convert the CSS pixel floor back into 24-unit viewBox coordinates.
export function strokeUnits(size, width, mode, minimum) {
  if (mode !== 'adaptive') return width
  const px = Number(String(size).replace(/px$/i, ''))
  const value = Number(width)
  if (!(px > 0) || !Number.isFinite(value)) return width
  return Math.max(value, (minimum * 24) / px)
}
export function IconProvider({
  size,
  color,
  variant,
  strokeWidth,
  absoluteStrokeWidth,
  strokeMode,
  minStrokeWidth,
  children,
}) {
  const parent = useContext(Defaults)
  const value = useMemo(
    () => ({
      size: size ?? parent.size,
      color: color ?? parent.color,
      variant: variant ?? parent.variant,
      strokeWidth: strokeWidth ?? parent.strokeWidth,
      strokeMode: modeOf(strokeMode, absoluteStrokeWidth, parent.strokeMode),
      minStrokeWidth: minStrokeWidth ?? parent.minStrokeWidth,
    }),
    [
      parent,
      size,
      color,
      variant,
      strokeWidth,
      absoluteStrokeWidth,
      strokeMode,
      minStrokeWidth,
    ],
  )
  return h(Defaults.Provider, { value }, children)
}
export function Icon({
  outline,
  filled,
  size,
  color,
  variant,
  strokeWidth,
  absoluteStrokeWidth,
  strokeMode,
  minStrokeWidth,
  ...props
}) {
  const defaults = useContext(Defaults)
  const solid = (variant ?? defaults.variant) === 'filled'
  const mode = modeOf(strokeMode, absoluteStrokeWidth, defaults.strokeMode)
  const fixed = !solid && mode === 'absolute'
  const paint = color ?? defaults.color
  const length = size ?? defaults.size
  return h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      width: length,
      height: length,
      ...(solid
        ? { fill: paint, fillRule: 'evenodd', stroke: 'none' }
        : {
            fill: 'none',
            stroke: paint,
            strokeWidth: strokeUnits(
              length,
              strokeWidth ?? defaults.strokeWidth,
              mode,
              minStrokeWidth ?? defaults.minStrokeWidth,
            ),
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          }),
      'aria-hidden':
        props['aria-label'] || props['aria-labelledby'] ? undefined : true,
      ...props,
    },
    ...(solid ? filled : outline).map(([tag, attrs]) =>
      h(tag, fixed ? { ...attrs, vectorEffect: 'non-scaling-stroke' } : attrs),
    ),
  )
}
