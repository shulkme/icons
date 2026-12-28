'use client'
import { createContext, createElement as h, useContext, useMemo } from 'react'
const Defaults = createContext({
  size: 24,
  variant: 'outline',
  color: 'currentColor',
  strokeWidth: 2,
  absoluteStrokeWidth: false,
})
export function IconProvider({
  size,
  color,
  variant,
  strokeWidth,
  absoluteStrokeWidth,
  children,
}) {
  const parent = useContext(Defaults)
  const value = useMemo(
    () => ({
      size: size ?? parent.size,
      color: color ?? parent.color,
      variant: variant ?? parent.variant,
      strokeWidth: strokeWidth ?? parent.strokeWidth,
      absoluteStrokeWidth: absoluteStrokeWidth ?? parent.absoluteStrokeWidth,
    }),
    [parent, size, color, variant, strokeWidth, absoluteStrokeWidth],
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
  ...props
}) {
  const defaults = useContext(Defaults)
  const solid = (variant ?? defaults.variant) === 'filled'
  const fixed = !solid && (absoluteStrokeWidth ?? defaults.absoluteStrokeWidth)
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
            strokeWidth: strokeWidth ?? defaults.strokeWidth,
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
