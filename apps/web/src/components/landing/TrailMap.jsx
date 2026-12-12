// Each ridge is drawn as nested elevation contours on the printed map.
const ridges = [
  [-60, 40, 280, 155, .9], [260, -78, 230, 190, 1.9],
  [605, 142, 268, 202, 3.2], [217, 518, 300, 285, 1.4],
  [-100, 321, 178, 126, 4],
];

function contour(cx, cy, rx, ry, phase, scale) {
  const points = Array.from({ length: 100 }, (_, i) => {
    const a = i * Math.PI / 50;
    const ripple = 1 + .105 * Math.sin(a * 3 + phase + scale) + .067 * Math.cos(a * 5 - phase) + .028 * Math.sin(a * 9 + scale);
    return [cx + rx * scale * ripple * Math.cos(a), cy + ry * scale * ripple * Math.sin(a)].map(n => n.toFixed(1)).join(',');
  });
  return 'M' + points.join('L') + 'Z';
}

export function TrailMap() {
  return <figure className="overflow-hidden rounded-xl border border-line bg-wash">
    <svg className="block w-full" viewBox="0 0 570 390" role="img" aria-label="Illustrated career trail from discovery through building skills to interview readiness">
      <defs><pattern id="grid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" fill="none" stroke="light-dark(#71836e, #91a98f)" strokeWidth=".55" opacity=".35"/></pattern></defs>
      <rect width="570" height="390" fill="light-dark(#e9ecdc, #29392f)"/>
      {ridges.map(([cx, cy, rx, ry, phase]) => <g key={cx}>{Array.from({length: 19}, (_, i) => <path key={i} d={contour(cx, cy, rx, ry, phase, 1.1 - i * .052)} fill={i % 4 === 0 ? 'light-dark(#a0b598, #6d8566)' : 'none'} fillOpacity=".18" stroke="light-dark(#809676, #9ab090)" strokeOpacity={i % 4 === 0 ? '.78' : '.53'} strokeWidth={i % 4 === 0 ? 1 : .7}/>)}</g>)}
      <rect width="570" height="390" fill="url(#grid)"/>
      <path d="M-15 245Q52 198 118 210T239 191Q275 172 315 167T401 130Q452 116 489 63T550 -12" fill="none" stroke="light-dark(#e9f1e8, #47655f)" strokeWidth="8"/>
      <path d="M-15 245Q52 198 118 210T239 191Q275 172 315 167T401 130Q452 116 489 63T550 -12" fill="none" stroke="light-dark(#a7c4bc, #87aba1)" strokeWidth="3"/>
      <path d="M86 295 C100 270 164 280 164 252 S108 235 155 207 S267 212 268 180 S221 150 256 136 S353 143 366 109 S398 111 442 80" fill="none" stroke="light-dark(#f8f6e9, #2a382c)" strokeWidth="6"/>
      <path d="M86 295 C100 270 164 280 164 252 S108 235 155 207 S267 212 268 180 S221 150 256 136 S353 143 366 109 S398 111 442 80" fill="none" stroke="light-dark(#a34b2c, #efad86)" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round"/>
      {[[86,295,'Discover'],[268,180,'Build skills'],[442,80,'Interview ready']].map(([x,y,label]) => <g key={label} transform={`translate(${x} ${y})`}>
        <circle r="7" fill="light-dark(#faf8ec, #243429)" stroke="light-dark(#914a31, #edb08e)" strokeWidth="2"/><circle r="2.5" fill="light-dark(#914a31, #edb08e)"/>
        <text y="24" textAnchor="middle" style={{paintOrder:'stroke'}} stroke="light-dark(#e9ecdc, #29392f)" strokeWidth="5" fill="light-dark(#304839, #eceddb)" fontFamily="Georgia, serif" fontStyle="italic" fontSize="16">{label}</text>
      </g>)}
      <g transform="translate(524 308)" fill="light-dark(#354d3c, #d7e2d0)"><text y="-7" textAnchor="middle" fontFamily="monospace" fontSize="11">N</text><path d="M0 0l-6 23 6-5 6 5z"/><path d="M0 3v14l4 3z" fill="light-dark(#ecedde, #304437)"/></g>
    </svg>
    <figcaption className="flex items-center justify-between border-t border-line bg-wash px-5 py-3 font-mono text-[10px] tracking-widest text-muted"><span>FIG. 01 / CAREER TRAIL</span><span className="flex items-center gap-2"><i className="w-6 border-t-2 border-dashed border-clay"/> YOUR PATH</span></figcaption>
  </figure>;
}
