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
  'archive archive-restore bell bell-ring bookmark circle copy database heart layers message-square mic moon mouse-pointer-2 mouse-pointer-click pin puzzle shield square square-mouse-pointer star sun zap',
  [0],
)
paint('home camera eye', [0], [1])
// Split cuts pass through the outer stroke as well as the interior.
paint('edit wand-2', [0], [1], '', { split: true })
paint('send', [0], [1], '', { split: true, cuts: { 1: 'M9 15 L16 8' } })
paint('eye-off', [1, 2], [3])
paint('pin-off', [1, 2])
// Cut the equator and meridians through the rim to separate all six regions.
paint('globe', [0], [1, 2, 3], '', {
  split: true,
  cuts: {
    1: 'M0 12 H24',
    2: 'M12 0 V2 C5.4 6.6 5.4 17.4 12 22 V24',
    3: 'M12 24 V22 C18.6 17.4 18.6 6.6 12 2 V0',
  },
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
paint('building-2', [0], [1, 2, 3, 4, 5, 6])
paint('calendar-clock', [0], [5])
paint('compass square-pen video', [1])
paint('check-circle-2 clock minus-circle shield-check', [0], [1])
paint(
  'circle-help message message-square-plus pause shield-alert x-circle',
  [0],
  [1, 2],
)
paint('cog settings tag', [0], [1])
paint('columns-3', [], [], 'M9 3 H15 V21 H9 Z')
paint('key-round', [0, 2], [1])
paint('pencil', [0], [1, 2], '', { split: true })
paint('file file-code-2', [0], [1, 2, 3])
paint('file-text', [0], [1, 2, 3, 4])
paint('folder', [0])
paint('folder-kanban', [0], [1, 2, 3])
paint('git-branch settings-2 share', [0, 1, 2])
paint('grid', [0, 3])
paint('grip-vertical', [0, 1, 2, 3, 4, 5])
paint('hard-drive', [0], [2, 3])
paint('headphones', [1, 2])
paint(
  'image',
  [1],
  [],
  'M3 17 L8 13 L12 16 L17 10 L21 14 V18 Q21 21 18 21 H6 Q3 21 3 18 Z',
)
paint('keyboard', [0], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
paint('layout-dashboard', [1, 2])
paint('layout-grid', [], [], 'M3 12 V6 Q3 3 6 3 H12 V12 Z')
paint('layout-template', [0])
paint('list', [0, 2, 4])
paint('lock', [0], [2])
paint('mail', [0], [1])
paint('mail-open', [], [], 'M3 9 L12 3 L21 9 L12 15 Z')
paint('more-horizontal more-vertical', [0, 1, 2])
paint('music', [0, 1], [], 'M9 5 L21 3 V7 L9 9 Z')
const leftPanel = 'M9 3 V21 H6 Q3 21 3 18 V6 Q3 3 6 3 Z'
paint('panel panel-left-open panel-left-close', [], [], leftPanel)
paint('panel-left', [], [2], leftPanel)
paint('panel-right-open', [], [], 'M15 3 V21 H18 Q21 21 21 18 V6 Q21 3 18 3 Z')
paint('monitor', [0])
paint('play', [0], [1])
paint('plug', [3])
paint('qr-code', [0, 1, 2], [], '', {
  holes:
    'M5.25 5.25 H7.75 V7.75 H5.25 Z M16.25 5.25 H18.75 V7.75 H16.25 Z M5.25 16.25 H7.75 V18.75 H5.25 Z',
})
paint('rocket', [0], [1])
paint('save', [1])
paint('sliders sparkles user-round', [0, 1])
paint('thumbs-up thumbs-down', [0])
paint('user users', [0, 1], [], '', { close: [1] })
paint('smartphone tablet', [0], [1])
paint('trash', [1, 2], [3, 4])
paint('trash-2', [0, 2], [3, 4])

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
  for (const index of [...rule.fill, ...rule.cut])
    assert(outline[index], name + ' invalid shape ' + index)
  if (rule.split && !rule.cuts) {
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
