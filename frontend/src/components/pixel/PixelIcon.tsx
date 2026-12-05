import type { ReactElement } from 'react'
/** 10x10 pixel icons. '#' = filled pixel, '+' = accent pixel, '.' = empty. */
const ICONS = {
  laptop: [
    '..........',
    '.########.',
    '.#++++++#.',
    '.#++++++#.',
    '.#++++++#.',
    '.########.',
    '##########',
    '#........#',
    '##########',
    '..........',
  ],
  phone: [
    '..######..',
    '..#++++#..',
    '..#++++#..',
    '..#++++#..',
    '..#++++#..',
    '..#++++#..',
    '..#++++#..',
    '..#++++#..',
    '..###.##..',
    '..######..',
  ],
  tablet: [
    '..........',
    '.########.',
    '.#++++++#.',
    '.#++++++#.',
    '.#++++++#.',
    '.#++++++#.',
    '.#++++++#.',
    '.###..###.',
    '.########.',
    '..........',
  ],
  accessory: [
    '..........',
    '...####...',
    '..#....#..',
    '..#....#..',
    '.##....##.',
    '#++#..#++#',
    '#++#..#++#',
    '#++#..#++#',
    '.##....##.',
    '..........',
  ],
  cart: [
    '..........',
    '##........',
    '.#.#####..',
    '.#.#+++#..',
    '..##+++#..',
    '..#######.',
    '..#.....#.',
    '...#...#..',
    '...##.##..',
    '..........',
  ],
  search: [
    '..........',
    '..####....',
    '.#++++#...',
    '#+....+#..',
    '#+....+#..',
    '.#++++#...',
    '..####.#..',
    '.......##.',
    '........##',
    '..........',
  ],
  box: [
    '..........',
    '..######..',
    '.#++##++#.',
    '#++++##++#',
    '########..',
    '#++++++++#',
    '#++++++++#',
    '#++++++++#',
    '##########',
    '..........',
  ],
  star: [
    '....##....',
    '....##....',
    '...####...',
    '##########',
    '.########.',
    '..######..',
    '..######..',
    '.###..###.',
    '.##....##.',
    '..........',
  ],
  heart: [
    '..........',
    '.###..###.',
    '#++++##++#',
    '#++++++++#',
    '#++++++++#',
    '.#++++++#.',
    '..#++++#..',
    '...#++#...',
    '....##....',
    '..........',
  ],
} as const

export type IconName = keyof typeof ICONS

type Props = { name: IconName; size?: number; color?: string; accent?: string }

/** Decorative by default. Scale: size / 10 screen pixels per art pixel. */
export function PixelIcon({ name, size = 20, color = '#073B4C', accent = '#FFC145' }: Props) {
  const rects: ReactElement[] = []
  ICONS[name].forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c !== '.') rects.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={c === '#' ? color : accent} />)
    }),
  )
  return (
    <svg viewBox="0 0 10 10" width={size} height={size} shapeRendering="crispEdges" aria-hidden="true" className="pixel-icon">
      {rects}
    </svg>
  )
}

const CATEGORY_ICON: Record<string, IconName> = { Laptop: 'laptop', Phone: 'phone', Tablet: 'tablet', Accessory: 'accessory' }
export const categoryIcon = (category: string): IconName => CATEGORY_ICON[category] ?? 'box'

