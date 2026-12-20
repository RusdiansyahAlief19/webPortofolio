// The spiky starburst used all over the "History of Computers" template.
export default function Starburst({ spikes = 16, inner = 0.42, className = '', color = 'currentColor' }) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? inner : 1;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${(50 + Math.cos(a) * r * 50).toFixed(2)},${(50 + Math.sin(a) * r * 50).toFixed(2)}`);
  }
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <polygon points={pts.join(' ')} fill={color} />
    </svg>
  );
}
