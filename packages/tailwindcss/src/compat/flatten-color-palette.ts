import { ThemeOptions } from '../theme'

/**
 * Represents a color palette that can be either flat or nested.
 *
 * @example
 * // Flat palette
 * const flat: Colors = {
 *   red: '#ff0000',
 *   blue: '#0000ff'
 * }
 *
 * @example
 * // Nested palette
 * const nested: Colors = {
 *   red: {
 *     '500': '#ef4444',
 *     '600': '#dc2626'
 *   }
 * }
 */
type Colors = {
  [key: string | number]: string | Colors
}

/**
 * Flattens a nested color palette object into a single-level object with
 * hyphenated keys, commonly used in Tailwind CSS plugins to process theme colors.
 *
 * This utility takes a nested color palette structure (like Tailwind's default color
 * scales) and flattens it into a flat object where nested keys are joined with hyphens.
 * It handles special cases like DEFAULT values and internal CSS value metadata.
 *
 * @param colors - A nested color palette object where values can be either color strings
 *                 or nested objects containing more colors. May include a special
 *                 `__CSS_VALUES__` property for internal metadata.
 *
 * @returns A flattened object with hyphenated keys mapping to color values.
 *
 * @example
 * // Basic nested colors
 * flattenColorPalette({
 *   blue: {
 *     '400': '#60a5fa',
 *     '500': '#3b82f6',
 *     '600': '#2563eb'
 *   }
 * })
 * // Returns: { 'blue-400': '#60a5fa', 'blue-500': '#3b82f6', 'blue-600': '#2563eb' }
 *
 * @example
 * // DEFAULT key handling (omits the suffix)
 * flattenColorPalette({
 *   primary: {
 *     DEFAULT: '#3b82f6',
 *     dark: '#1e40af'
 *   }
 * })
 * // Returns: { 'primary': '#3b82f6', 'primary-dark': '#1e40af' }
 *
 * @example
 * // Mixed flat and nested values
 * flattenColorPalette({
 *   white: '#ffffff',
 *   gray: {
 *     '100': '#f3f4f6',
 *     '200': '#e5e7eb'
 *   },
 *   black: '#000000'
 * })
 * // Returns: { 'white': '#ffffff', 'gray-100': '#f3f4f6', 'gray-200': '#e5e7eb', 'black': '#000000' }
 *
 * @example
 * // Real-world plugin usage
 * import plugin from 'tailwindcss/plugin'
 * import flattenColorPalette from 'tailwindcss/lib/util/flattenColorPalette'
 *
 * export default plugin(function({ matchUtilities, theme }) {
 *   matchUtilities(
 *     {
 *       'border-gradient': (value) => ({
 *         'border-image': `linear-gradient(to right, ${value}) 1`,
 *       }),
 *     },
 *     {
 *       values: flattenColorPalette(theme('colors')),
 *       type: 'color',
 *     }
 *   )
 * })
 *
 * @remarks
 * **Special Behavior:**
 * - Keys named `'DEFAULT'` in nested objects are flattened without a suffix
 *   (e.g., `{ primary: { DEFAULT: '#fff' } }` becomes `{ primary: '#fff' }`)
 * - The special `__CSS_VALUES__` property is used internally by Tailwind to track
 *   metadata about theme values. When present, it determines which values should
 *   be included in the output based on the `ThemeOptions.DEFAULT` flag.
 * - This function is recursive and handles arbitrarily deep nesting.
 *
 * **Common Use Cases:**
 * - Creating custom utilities that work with all theme colors
 * - Building plugins that need to iterate over color values
 * - Generating CSS custom properties from the color palette
 * - Creating color-based variant utilities
 *
 * @see {@link https://tailwindcss.com/docs/plugins|Tailwind CSS Plugin Documentation}
 */
export default function flattenColorPalette(colors: Colors) {
  let result: Record<string, string> = {}

  for (let [root, children] of Object.entries(colors ?? {})) {
    if (root === '__CSS_VALUES__') continue
    if (typeof children === 'object' && children !== null) {
      for (let [parent, value] of Object.entries(flattenColorPalette(children))) {
        result[`${root}${parent === 'DEFAULT' ? '' : `-${parent}`}`] = value
      }
    } else {
      result[root] = children
    }
  }

  if ('__CSS_VALUES__' in colors) {
    for (let [key, value] of Object.entries(colors.__CSS_VALUES__)) {
      if ((Number(value) & ThemeOptions.DEFAULT) === 0) {
        result[key] = colors[key] as string
      }
    }
  }

  return result
}
