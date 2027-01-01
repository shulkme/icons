import assert from 'node:assert/strict'

// Indices refer to subpaths in the canonical SVG, in drawing order.
// An unlisted icon is stroke-only and uses exactly the same rendering.
const rules = new Map()
function paint(names, fill, cut = [], area = '', options = {}) {
  for (const name of names.split(' ')) {
    assert(!rules.has(name), name)
    rules.set(name, { fill, cut, area, ...options })
  }
}
paint(
  'archive archive-restore bell bell-ring bookmark circle copy database heart layers message-square mic moon mouse-pointer mouse-pointer-click pin pin-2 puzzle shield square square-mouse-pointer star sun zap',
  [0],
)
paint('home camera eye logs mouse', [0], [1])
paint('accessibility', [0])
paint('crosshair', [1])
paint('picture-in-picture picture-in-picture-exit', [0])
paint('divide percent', [1, 2])
paint('network', [0, 1, 2])
// Cut into the side steps so the center column keeps its full outer edges.
paint('rank', [0], [1, 2, 3], '', {
  split: true,
  cuts: { 1: 'M6 8 V24', 2: 'M18 11 V24' },
})
paint('debug', [0], [1, 2], '', {
  split: true,
  cuts: { 1: 'M5.5 8.5 H18.5', 2: 'M12 13 V24' },
})
// Split cuts pass through the outer stroke as well as the interior.
paint('edit wand', [0], [1], '', { split: true })
paint('pen-tool', [0], [1, 2, 3], '', {
  split: true,
  cuts: { 1: 'M9 4 L20 15', 2: 'M1 23 L10.5 13.5' },
})
paint('send', [0], [1], '', { split: true, cuts: { 1: 'M9 15 L16 8' } })
// Slice through both paint and stroke. Redraw the slash above the gap.
const off = {
  close: [1],
  split: true,
  unmasked: [0],
  holes: 'M0 0 H4.5 L24 19.5 V24 Z',
}
paint('eye-off', [1, 2], [3], '', { ...off, close: [1, 3] })
paint('pin-off pin-off-2 bell-off volume-off mic-off phone-off star-off heart-off', [1, 2], [], '', off)
paint('video-off', [1, 2, 3], [], '', off)
// Keep the slash cut from clipping the end of the right vibration wave.
paint('vibrate-off', [1, 2], [3], '', { ...off, unmasked: [4, 5, 0] })
// Keep the original meridians and facets. Only extend the cuts across the rim.
paint('globe', [0], [1, 2, 3], '', {
  split: true,
  cuts: { 1: 'M0 12 H24 M12 0 V3.15 M12 20.85 V24' },
})
paint('blocks', [3])
paint('bloom', [0], [1])
paint('bot', [0], [4, 5, 6])
paint('box', [], [], 'M12 3 L21 8 L12 13 L3 8 Z')
paint('hand', [0], [1, 2, 3], '', {
  split: true,
  cuts: { 1: 'M9 3 V11', 2: 'M12.5 2 V11', 3: 'M16 5 V11.5' },
})
paint('brain', [0, 1], [2, 3, 4, 5, 6], '', {
  split: true,
  cuts: {
    2: 'M12 2 V22',
    3: 'M4 7 H6 Q8.5 7 8.5 9.5',
    4: 'M4 17.5 H6 Q8.5 17.5 8.5 15',
    5: 'M20 7 H18 Q15.5 7 15.5 9.5',
    6: 'M20 17.5 H18 Q15.5 17.5 15.5 15',
  },
})
paint('building', [0], [1, 2, 3, 4, 5, 6])
paint('calendar-clock', [0], [5])
paint('compass square-pen video', [1])
paint('target', [3])
paint('check-circle clock minus-circle shield-check', [0], [1])
paint(
  'circle-help message message-square-plus shield-alert x-circle',
  [0],
  [1, 2],
)
paint('settings tag tags', [0], [1])
paint('cog', [0], [1, 2, 3, 4])
paint('columns', [], [], 'M9 3 H15 V21 H9 Z')
paint('rows', [], [], 'M3 9 H21 V15 H3 Z')
paint('rows-chevron-left rows-chevron-right', [0, 1])
paint('columns-chevron-down columns-chevron-up', [0, 1])
paint('key-round', [0, 2], [1])
paint('pencil', [0], [1, 2], '', { split: true })
paint('file file-code', [0], [1, 2, 3])
paint('file-text', [0], [1, 2, 3, 4])
paint('folder', [0])
paint('folder-lock', [1])
paint('folder-kanban kanban', [0], [1, 2, 3])
paint('git-branch settings-2 share', [0, 1, 2])
paint('grid', [0, 3])
paint('grip-horizontal grip-vertical', [0, 1, 2, 3, 4, 5])
paint('hard-drive', [0], [2, 3])
paint('headphones', [1, 2])
paint(
  'image',
  [1],
  [],
  'M3 17 L8 13 L12 16 L17 10 L21 14 V18 Q21 21 18 21 H6 Q3 21 3 18 Z',
)
paint('keyboard', [0], [1, 2, 3, 4, 5, 6, 7, 8])
paint('layout', [], [], 'M3 6 Q3 3 6 3 H18 Q21 3 21 6 V9 H9 V21 H6 Q3 21 3 18 Z')
paint('layout-dashboard', [1, 2])
paint('layout-grid', [], [], 'M3 12 V6 Q3 3 6 3 H12 V12 Z')
paint('layout-template', [0])
paint('list', [0, 2, 4])
paint('lock unlock', [0], [2])
paint('mail', [0], [1])
paint('mail-open', [], [], 'M3 9 L12 3 L21 9 L12 15 Z')
paint('more-horizontal more-vertical', [0, 1, 2])
paint('music', [0, 1], [], 'M9 5 L21 3 V7 L9 9 Z')
const leftPanel = 'M9 3 V21 H6 Q3 21 3 18 V6 Q3 3 6 3 Z'
const rightPanel = 'M15 3 V21 H18 Q21 21 21 18 V6 Q21 3 18 3 Z'
paint('sidebar-left panel-left-open panel-left-close', [], [], leftPanel)
paint('sidebar-right panel-right-open panel-right-close', [], [], rightPanel)
paint(
  'sidebar-floating-left',
  [],
  [],
  'M7.5 6 H10.5 C11.33 6 12 6.67 12 7.5 V16.5 C12 17.33 11.33 18 10.5 18 H7.5 C6.67 18 6 17.33 6 16.5 V7.5 C6 6.67 6.67 6 7.5 6 Z',
  { omit: [1], outlineArea: 'M7 7 H8 V17 H7 Z' },
)
paint(
  'sidebar-floating-right',
  [],
  [],
  'M13.5 6 H16.5 C17.33 6 18 6.67 18 7.5 V16.5 C18 17.33 17.33 18 16.5 18 H13.5 C12.67 18 12 17.33 12 16.5 V7.5 C12 6.67 12.67 6 13.5 6 Z',
  { omit: [1], outlineArea: 'M16 7 H17 V17 H16 Z' },
)
paint('monitor', [0])
paint('monitor-smartphone', [3], [4])
paint('tablet-smartphone', [2], [3])
paint('presentation scroll', [0])
paint('server', [0, 1], [2, 3])
paint('siren', [0], [1])
paint('play stop skip-back skip-forward playback-speed playlist volume-low live', [0])
paint('pause rewind fast-forward', [0, 1])
paint('record', [1])
paint('video-player autoplay toggle-left toggle-right', [0], [1])
paint('subtitles', [0], [1, 2, 3, 4])
paint('captions', [0], [1, 2])
paint('cast', [3])
paint('wifi', [2], [], '', { always: true })
paint('battery', [0])
paint('plug', [3])
paint('qr-code', [0, 1, 2], [], '', {
  holes:
    'M5.25 5.25 H7.75 V7.75 H5.25 Z M16.25 5.25 H18.75 V7.75 H16.25 Z M5.25 16.25 H7.75 V18.75 H5.25 Z',
})
paint('rocket', [0, 2], [1])
paint('save', [1])
paint('sliders sparkles user-round', [0, 1])
paint('thumbs-up thumbs-down', [0])
paint('user users', [0, 1], [], '', { close: [1] })
paint('smartphone tablet vibrate', [0], [1])
paint('voicemail', [0, 1])
paint('trash', [1, 2], [3, 4])
paint('trash-2', [0, 1])
paint('trash-3', [0, 2], [3, 4])
paint('atom', [2])
paint('bar-chart', [0, 1, 2])
paint('clear', [0], [1], '', { split: true, unmasked: [2] })
paint('folder-plus folder-move square-terminal warning', [0], [1, 2])
paint('folders scan-mouse-pointer', [0])
paint('images', [0], [2, 3])
paint('incognito', [1, 2, 3])
paint('quote', [0, 1])
paint('book', [0])
paint('book-open', [0, 1], [], '', {
  holes: 'M11 2 H13 V23 H11 Z',
  split: true,
})
paint('calendar', [], [4], 'M3 10 H21 V18 Q21 21 18 21 H6 Q3 21 3 18 Z')
paint('credit-card', [0], [1, 2], '', {
  split: true,
  cuts: { 1: 'M0 10 H24' },
})
paint('cursor maps-address', [0])
paint('keys', [0, 1], [2], '', {
  split: true,
  holes: 'M12 1 C17 4 17 12 12 15 L11 13 Q16.75 8 11 3 Z',
})
paint('pop-out-window', [1])
paint('cube', [0], [1, 2], '', {
  split: true,
  cuts: { 1: 'M1 6.18 L12 12 L23 6.18', 2: 'M12 12 V24' },
})
paint('help', [0], [1, 2, 3, 4, 5], '', {
  split: true,
  cuts: {
    2: 'M3 3 L9 9',
    3: 'M15 9 L21 3',
    4: 'M15 15 L21 21',
    5: 'M3 21 L9 15',
  },
})
paint('message-dots', [0], [1, 2, 3])
paint(
  'messages clipboard graduation-cap filter phone volume tap wrench sparkle shopping-bag',
  [0],
)
paint('flag focus shield-lock', [1])
paint('info receipt', [0], [1, 2])
paint('gauge', [0], [1])
paint('invoice', [0], [2, 3])
paint('inpaint', [2, 3])
paint('store', [0], [3, 4])
paint('map-pin', [0], [1])
paint('shapes', [0, 1, 2])
paint('trophy', [0, 4])
paint('lightbulb', [0], [1])
paint('glasses', [0, 1])
paint('folder-open', [1])
paint(
  'flask',
  [],
  [],
  'M6 14 Q9 13 12 14 Q15 15 18 14 L20 17 Q22 21 17 21 H7 Q2 21 4 17 Z',
)
paint('stopwatch', [0], [4])
paint('user-circle', [1], [], 'M5.5 18 Q12 11 18.5 18 Q12 24 5.5 18 Z')

paint('shopping-cart crown cloud gallery-vertical-end volume-x', [0])
paint('settings-3 unplug', [0, 1])
paint('package', [], [], 'M3 9 L6 4 H18 L21 9 Z')
paint('gift', [0, 1], [2], '', {
  split: true,
  cuts: { 2: 'M12 7 V24' },
  unmasked: [3, 4],
})
paint('gem', [0], [1, 2, 3], '', {
  split: true,
  cuts: { 1: 'M0 9 H24 M12 0 V4.25 M12 21 V24' },
})
paint('printer', [2])
paint(
  'inbox',
  [],
  [],
  'M3 13 H8 L10 16 H14 L16 13 H21 V17 Q21 20 18 20 H6 Q3 20 3 17 Z',
)
paint('gamepad', [0], [1, 2, 3, 4])
paint('clapperboard', [0], [2, 3])
paint('window', [], [2, 3], 'M3 10 V7 Q3 4 6 4 H18 Q21 4 21 7 V10 Z')
paint('sheet', [0], [1, 2, 3], '', { split: true })
paint('table', [], [], 'M3 9 V7 Q3 4 6 4 H18 Q21 4 21 7 V9 Z')
paint('zoom-in', [0], [2, 3])
paint('zoom-out', [0], [2])
paint('film', [], [7], 'M7 3 H17 V21 H7 Z')
paint('swatch-book', [0], [3])
paint('aperture', [0], [1, 2, 3, 4, 5, 6], '', {
  split: true,
  cuts: {
    1: 'M1 8.5 H14.021',
    2: 'M9.531 0.724 L16.041 12',
    3: 'M20.531 4.224 L14.021 15.5',
    4: 'M23 15.5 H9.979',
    5: 'M14.469 23.276 L7.959 12',
    6: 'M3.469 19.776 L9.979 8.5',
  },
  holes: 'M8 12 L10 8.5 H14 L16 12 L14 15.5 H10 Z',
})
paint('command', [1, 2, 3, 4])
paint(
  'contrast',
  [],
  [],
  'M12 3 C16.971 3 21 7.029 21 12 C21 16.971 16.971 21 12 21 Z',
)
paint('lasso', [1])
paint('planet', [0], [2])
paint('dice', [0], [1, 2, 3, 4, 5])
paint('connect-apps', [0, 1, 2])
paint('connectors', [0, 1, 2, 3])
paint('download-circle plus-circle upgrade', [0], [1, 2])
paint('screen-position', [0], [1])
paint('phone-missed phone-ring user-add', [0])
paint('user-lock', [0, 2])
paint('highlighter paragraph', [0])
paint('paint-bucket', [3], [], 'M3 12 H19 L11.5 19.5 Q10 21 8.5 19.5 L3.5 14.5 Q2 13 3 12 Z')
paint('format-painter', [0, 2])
paint('code-block', [0], [1, 2])
paint('scissors', [0, 1])
paint('smile', [0], [1, 2, 3])
paint('airplay', [1])
paint('fit-screen', [4])
paint('rss', [2])
paint('wallet', [0], [2])
paint('pipette stamp tv square-dashed-mouse-pointer', [0])
paint('column-add-left column-add-right row-add-above row-add-below', [0])
paint('table-add table-delete table-select row-delete column-delete', [0])
paint('row-select column-select', [0])
paint('cells-merge', [0], [1, 2])
paint('cells-split', [0], [1, 2, 3], '', { split: true, cuts: { 1: 'M12 2 V22' } })
paint('table-header-row table-header-column', [0], [3])
paint('table-header-cell', [0], [4])
paint('distribute-rows distribute-columns', [0, 1])
paint('object-left object-center object-right', [0, 1])
paint('object-top object-middle object-bottom', [0, 1])
paint('distribute-left distribute-center distribute-right', [0, 1])
paint('distribute-top distribute-middle distribute-bottom', [0, 1])
paint('space-around-x space-around-y', [0])
paint('space-between-x space-between-y', [0, 1])
paint('rotate-object-left rotate-object-right', [0])
paint('palette', [0], [1, 2, 3, 4])
// The filled silhouette replaces the inner ring and both divider strokes.
const appearanceHalf = 'M12 8 C14.209 8 16 9.791 16 12 C16 14.209 14.209 16 12 16 Z'
paint(
  'appearance',
  [],
  [],
  'M12 3 C7.029 3 3 7.029 3 12 C3 16.971 7.029 21 12 21 V16 ' +
    'C9.791 16 8 14.209 8 12 C8 9.791 9.791 8 12 8 Z ' +
    appearanceHalf,
  { omit: [1, 2, 3], outlineArea: appearanceHalf },
)
paint(
  'gradient',
  [],
  [],
  'M6 3 H10.5 V7.5 H13.5 V3 H16.5 V7.5 H13.5 V10.5 H16.5 V13.5 ' +
    'H13.5 V16.5 H16.5 V21 H13.5 V16.5 H10.5 V21 H6 Q3 21 3 18 V6 Q3 3 6 3 Z ' +
    'M7.5 7.5 V10.5 H10.5 V7.5 Z M10.5 10.5 V13.5 H13.5 V10.5 Z ' +
    'M7.5 13.5 V16.5 H10.5 V13.5 Z',
  { always: true },
)
paint('ruler', [0], [1, 2, 3], '', {
  split: true,
  cuts: { 1: 'M4 10 L7.5 13.5', 2: 'M7 7 L11.5 11.5', 3: 'M10 4 L13.5 7.5' },
})
paint('distribute-horizontal distribute-vertical', [0, 1, 2])
paint('shape-union shape-intersect shape-subtract', [0])
paint('shape-exclude flip-horizontal flip-vertical', [0, 1])
paint('bring-to-front send-to-back bring-forward send-backward resize', [0])
paint('mask', [0], [2, 3, 4, 5, 6, 7], '', {
  // Cut to the circle's centerline so its stroke overlaps the hatch ends.
  holes: 'M12 7 C14.761 7 17 9.239 17 12 C17 14.761 14.761 17 12 17 C9.239 17 7 14.761 7 12 C7 9.239 9.239 7 12 7 Z',
})
paint('aspect-ratio', [0], [1, 2])
paint('opacity', [], [], 'M5 14 C5 17.866 8.134 21 12 21 C15.866 21 19 17.866 19 14 Z')

export function geometry(name, shapes) {
  const rule = rules.get(name)
  if (!rule) return { outline: shapes, filled: null }
  const outline = shapes.flatMap(([tag, props]) =>
    tag === 'path'
      ? props.d
          .trim()
          .split(/(?=M)/)
          .map((d) => [tag, { d: d.trim() }])
      : [[tag, props]],
  )
  for (const index of [
    ...rule.fill,
    ...rule.cut,
    ...(rule.omit ?? []),
    ...(rule.close ?? []),
    ...(rule.unmasked ?? []),
  ])
    assert(outline[index], name + ' invalid shape ' + index)
  if (rule.split && !rule.cuts && !rule.holes) {
    // Extend straight separators past both edges so antialiasing cannot
    // leave a hairline where the mask cap meets the outer stroke.
    const cuts = {}
    for (const i of rule.cut) {
      const d = outline[i][1].d
      const match = /^M([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+)$/.exec(d)
      assert(match, name + ' needs an explicit split path')
      const [x, y, u, v] = match.slice(1).map(Number)
      const scale = 3 / Math.hypot(u - x, v - y)
      const dx = (u - x) * scale
      const dy = (v - y) * scale
      const point = (a, b) => a.toFixed(4) + ' ' + b.toFixed(4)
      cuts[i] = 'M' + point(x - dx, y - dy) + ' L' + point(u + dx, v + dy)
    }
    return { outline, filled: { ...rule, cuts, squareCaps: true } }
  }
  return { outline, filled: rule }
}
