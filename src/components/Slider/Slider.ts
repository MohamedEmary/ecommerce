import ReactSlick from 'react-slick';

// Unwrap react-slick's CJS default export when Vite 8 ESM interop returns { default: Slider }.
const Slider: typeof ReactSlick = hasDefaultExport<typeof ReactSlick>(ReactSlick)
  ? ReactSlick.default
  : ReactSlick;

export default Slider;

function hasDefaultExport<T>(value: unknown): value is { default: T } {
  return typeof value === 'object' && value !== null && 'default' in value;
}
