'use client'
import {
  createContext,
  createElement as h,
  useContext,
  useMemo,
  useId,
} from 'react'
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
  const rule =
    filled?.always || (variant ?? defaults.variant) === 'filled' ? filled : null
  const id = 'shulk-' + useId().replace(/:/g, '')
  const mode = modeOf(strokeMode, absoluteStrokeWidth, defaults.strokeMode)
  const fixed = mode === 'absolute'
  const paint = color ?? defaults.color
  const length = size ?? defaults.size
  const draw = (index, cut = false) => {
    const [tag, attrs] = outline[index]
    const override = cut && rule.cuts?.[index]
    const closePath = rule?.close?.includes(index)
    const closed = closePath || tag !== 'path' || attrs.d.endsWith('Z')
    return h(tag, {
      ...attrs,
      ...(override ? { d: override } : {}),
      ...(closePath ? { d: attrs.d + ' Z' } : {}),
      ...(cut && rule.squareCaps ? { strokeLinecap: 'square' } : {}),
      ...(fixed ? { vectorEffect: 'non-scaling-stroke' } : {}),
      ...(cut ? { stroke: 'black', fill: closed ? 'black' : 'none' } : {}),
    })
  }
  const shapes = outline.flatMap((_, i) =>
    rule?.cut.includes(i) || rule?.unmasked?.includes(i) || rule?.omit?.includes(i)
      ? []
      : [draw(i)],
  )
  const interiors = (rule?.fill ?? []).map((index) => {
    const [tag, attrs] = outline[index]
    return h(tag, { ...attrs, fill: paint, stroke: 'none' })
  })
  const area = rule ? rule.area : filled?.outlineArea
  if (area) interiors.push(h('path', { d: area, fill: paint, stroke: 'none' }))
  const contents =
    rule?.cut.length || rule?.holes
      ? [
          h(
            'defs',
            null,
            h(
              'mask',
              {
                id,
                maskUnits: 'userSpaceOnUse',
                x: 0,
                y: 0,
                width: 24,
                height: 24,
              },
              h('rect', {
                width: 24,
                height: 24,
                fill: 'white',
                stroke: 'none',
              }),
              ...rule.cut.map((i) => draw(i, true)),
              rule.holes &&
                h('path', { d: rule.holes, fill: 'black', stroke: 'none' }),
            ),
          ),
          h(
            'g',
            { mask: 'url(#' + id + ')' },
            ...interiors,
            ...(rule.split ? shapes : []),
          ),
          ...(rule.split ? [] : shapes),
          ...(rule.unmasked ?? []).map((i) => draw(i)),
        ]
      : [...interiors, ...shapes]
  return h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      width: length,
      height: length,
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
      'aria-hidden':
        props['aria-label'] || props['aria-labelledby'] ? undefined : true,
      ...props,
    },
    ...contents,
  )
}
