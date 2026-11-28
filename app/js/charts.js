// HomeLedger charts: small SVG charts drawn by the site's own code — no library.
// A donut for spending by category and a horizontal bar used by the reports view.

function polar(cx, cy, radius, angleDeg) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

function arcPath(cx, cy, radius, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, radius, startAngle);
  const [ex, ey] = polar(cx, cy, radius, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// segments: [{ label, value, color }]. Returns an SVG string with a hole in the
// middle; the caller overlays the total as HTML beside it.
export function donutSVG(segments, size = 180, thickness = 30) {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size - thickness) / 2;
  if (total <= 0) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#ece6d6" stroke-width="${thickness}"/></svg>`;
  }
  let angle = 0;
  const parts = segments.map((seg) => {
    const sweep = (seg.value / total) * 360;
    const start = angle;
    angle += sweep;
    if (sweep >= 359.99) {
      return `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="${thickness}"/>`;
    }
    // A 0.6-degree gap keeps neighbouring slices readable.
    return `<path d="${arcPath(cx, cy, radius, start + 0.3, angle - 0.3)}" fill="none" stroke="${seg.color}" stroke-width="${thickness}"/>`;
  });
  const title = segments.map((seg) => `${seg.label} ${((seg.value / total) * 100).toFixed(1)}%`).join(', ');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category: ${title}">${parts.join('')}</svg>`;
}

// A ring (progress circle) for one savings goal: fraction 0..1.
export function ringSVG(fraction, color, size = 96, thickness = 11) {
  const clamped = Math.max(0, Math.min(1, fraction));
  const radius = (size - thickness) / 2;
  const circ = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${Math.round(clamped * 100)} percent saved">
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#ece6d6" stroke-width="${thickness}"/>
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${color}" stroke-width="${thickness}"
      stroke-linecap="round" stroke-dasharray="${(clamped * circ).toFixed(1)} ${circ.toFixed(1)}"
      transform="rotate(-90 ${cx} ${cy})"/>
  </svg>`;
}

// One horizontal bar, 0..max scaled to 100%.
export function barHTML(value, max, color) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return `<span class="meter"><span style="width:${pct.toFixed(1)}%;background:${color}"></span></span>`;
}
