// Hand-drawn rule lines from the design sketch. Stretched to the width of their
// container; the stroke keeps its thickness.
const PATHS = [
  'M1.3 4.0Q18.6 3.8 37.9 3.6Q56.9 3.8 76.8 5.1Q95.7 6.1 113.2 4.4Q131.1 5.2 150.3 5.2Q167.6 5.1 186.0 4.6Q203.4 3.7 221.4 4.7Q239.4 3.9 259.3 4.7Q279.1 4.0 296.6 3.4Q313.4 5.4 331.7 5.2',
  'M3.4 3.9Q19.5 3.5 37.8 3.1Q56.5 4.4 74.4 3.6Q92.0 2.8 111.2 3.3Q129.1 3.5 148.4 4.2Q167.6 5.7 187.0 4.7Q205.7 5.3 222.4 3.8Q239.6 2.4 259.5 3.7Q278.2 4.3 295.8 2.8Q314.0 4.3 332.4 5.3',
  'M0.6 3.7Q21.5 4.7 40.0 4.9Q57.7 4.1 76.6 5.3Q93.4 4.5 111.6 2.9Q130.4 2.4 148.1 4.1Q166.1 4.7 186.4 5.2Q205.1 4.5 223.3 4.4Q241.0 4.4 260.2 3.9Q276.9 2.7 296.4 2.7Q315.0 4.3 333.8 3.3',
];

export default function Squiggle({ variant = 0 }: { variant?: number }) {
  return (
    <svg className="squiggle" viewBox="0 0 335 8" preserveAspectRatio="none" aria-hidden="true">
      <path d={PATHS[variant % PATHS.length]} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
