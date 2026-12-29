// Interactive SVG Diagram Engine — Unslopped Ink + Roasted Amber Palette
// Quiet neutral surfaces, hairline borders, mono labels, one accent for active state.

const C = {
  bgNode: '#15171c',
  bgActive: '#1d1f26',
  bgDeep: '#0f1014',
  line: 'rgba(238,240,244,0.14)',
  lineDim: 'rgba(238,240,244,0.10)',
  text: '#eef0f4',
  sub: '#a2a7b3',
  muted: '#767c8b',
  accent: '#e08244',
  accentBg: '#231810',
  pos: '#4cc38a',
  posBg: '#102019',
  neg: '#e05b5b',
  negBg: '#231416',
  fontMono: '"JetBrains Mono","SF Mono",Menlo,Consolas,monospace'
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPipeline(anim, stepIdx) {
  const baseStep = anim.steps.find(s => Array.isArray(s.nodes) && s.nodes.length) || anim.steps[0];
  const baseNodes = baseStep.nodes || [];
  const step = anim.steps[stepIdx] || baseStep;
  const nodes = step.nodes || baseNodes;
  const count = nodes.length;
  const width = 860;
  const height = 224;
  const boxW = Math.min(144, Math.floor((width - 80 - (count - 1) * 32) / count));
  const boxH = 78;
  const gap = count > 1 ? Math.floor((width - 80 - count * boxW) / (count - 1)) : 0;
  const startX = Math.floor((width - (count * boxW + (count - 1) * gap)) / 2);
  const y = 84;
  const active = step.activeIndex ?? 0;
  const packet = step.packet;

  let lines = '';
  for (let i = 0; i < count - 1; i++) {
    const x1 = startX + i * (boxW + gap) + boxW;
    const x2 = startX + (i + 1) * (boxW + gap);
    const cy = y + boxH / 2;
    const isHot = i < active || (packet && packet.from === i && packet.to === i + 1);
    lines += `<line x1="${x1 + 2}" y1="${cy}" x2="${x2 - 8}" y2="${cy}" stroke="${isHot ? C.accent : C.line}" stroke-width="${isHot ? 1.8 : 1.2}" class="${isHot ? 'anim-flow-dash' : ''}" marker-end="url(#${isHot ? 'arrHot' : 'arrDim'})" />`;
  }
  const travelFrom = startX + boxW / 2;
  const travelTo = startX + (count - 1) * (boxW + gap) + boxW / 2;
  const trackOrb = count > 1
    ? `<circle r="4" fill="${C.accent}" opacity="0.95"><animateMotion dur="3.4s" repeatCount="indefinite" path="M ${travelFrom} ${y + boxH + 18} L ${travelTo} ${y + boxH + 18}" /></circle>`
    : '';

  let nodesSvg = '';
  nodes.forEach((n, i) => {
    const x = startX + i * (boxW + gap);
    const isActive = i === active;
    const isDone = i < active;
    const stroke = isActive ? C.accent : isDone ? C.pos : C.line;
    const bg = isActive ? C.bgActive : C.bgNode;
    nodesSvg += `
      <g>
        ${isActive ? `<rect x="${x - 5}" y="${y - 5}" width="${boxW + 10}" height="${boxH + 10}" rx="13" fill="none" stroke="${C.accent}" stroke-width="1" class="anim-pulse" />` : ''}
        <rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="10" fill="${bg}" stroke="${stroke}" stroke-width="${isActive ? 1.6 : 1}" />
        <text x="${x + 14}" y="${y + 22}" fill="${isActive ? C.accent : isDone ? C.pos : C.muted}" font-family="${C.fontMono}" font-size="10">${String(i + 1).padStart(2, '0')}</text>
        <text x="${x + boxW / 2}" y="${y + 44}" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="500">${esc(n.label)}</text>
        <text x="${x + boxW / 2}" y="${y + 62}" text-anchor="middle" fill="${C.muted}" font-size="10.5">${esc(n.sub)}</text>
      </g>`;
  });

  let packetSvg = '';
  if (packet) {
    const fx = startX + packet.from * (boxW + gap) + boxW / 2;
    const tx = startX + packet.to * (boxW + gap) + boxW / 2;
    const midX = (fx + tx) / 2;
    const py = 44;
    const pillW = Math.max(84, packet.label.length * 7.5 + 24);
    const arcId = `pktArc${stepIdx}`;
    packetSvg = `
      <g class="anim-pop">
        ${packet.from !== packet.to ? `<path id="${arcId}" d="M ${fx} ${y - 6} Q ${midX} ${py - 6} ${tx} ${y - 6}" fill="none" stroke="${C.accent}" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.6" />
        <circle r="4.5" fill="${C.accent}"><animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#${arcId}" /></animateMotion></circle>` : ''}
        <rect x="${midX - pillW / 2}" y="${py - 14}" width="${pillW}" height="24" rx="6" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="1" />
        <text x="${midX}" y="${py + 2}" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="10.5" font-weight="500">${esc(packet.label)}</text>
      </g>`;
  }

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <marker id="arrHot" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="${C.accent}" />
        </marker>
        <marker id="arrDim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#4f5563" />
        </marker>
      </defs>
      ${packetSvg}
      ${lines}
      ${nodesSvg}
      <line x1="${travelFrom}" y1="${y + boxH + 18}" x2="${travelTo}" y2="${y + boxH + 18}" stroke="${C.lineDim}" stroke-width="1.2" stroke-dasharray="3 5" />
      ${trackOrb}
      <text x="${width / 2}" y="206" text-anchor="middle" fill="${C.muted}" font-family="${C.fontMono}" font-size="10">${esc(anim.title)}</text>
    </svg>`;
}

function renderHub(anim, stepIdx) {
  const base = anim.steps.find(s => s.center || s.satellites) || anim.steps[0];
  const step = anim.steps[stepIdx] || base;
  const center = step.center || base.center;
  const sats = step.satellites || base.satellites || [];
  const active = step.active || [0];
  const cx = 430;
  const cy = 128;
  const positions = [
    { x: 155, y: 66 },
    { x: 705, y: 66 },
    { x: 155, y: 190 },
    { x: 705, y: 190 }
  ];

  let links = '';
  let satSvg = '';
  sats.forEach((s, i) => {
    const p = positions[i % positions.length];
    const isAct = active.includes(i + 1);
    links += `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="${isAct ? C.accent : C.lineDim}" stroke-width="${isAct ? 1.6 : 1}" class="${isAct ? 'anim-flow-dash' : ''}" />`;
    satSvg += `
      <g>
        <rect x="${p.x - 86}" y="${p.y - 28}" width="172" height="56" rx="10" fill="${isAct ? C.bgActive : C.bgNode}" stroke="${isAct ? C.accent : C.line}" stroke-width="${isAct ? 1.5 : 1}" />
        <text x="${p.x}" y="${p.y - 3}" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="500">${esc(s.label)}</text>
        <text x="${p.x}" y="${p.y + 15}" text-anchor="middle" fill="${C.muted}" font-size="10.5">${esc(s.sub)}</text>
      </g>`;
  });

  const badge = step.packetLabel
    ? `<g class="anim-pop"><rect x="${cx - 68}" y="18" width="136" height="24" rx="6" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="1" /><text x="${cx}" y="34" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="10.5">${esc(step.packetLabel)}</text></g>`
    : '';

  return `
    <svg class="anim-svg" viewBox="0 0 860 252" role="img" aria-label="${esc(anim.title)}">
      ${links}
      ${badge}
      <g>
        <rect x="${cx - 88}" y="${cy - 38}" width="176" height="76" rx="12" fill="${C.bgActive}" stroke="${C.accent}" stroke-width="1.6" />
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="${C.text}" font-size="13.5" font-weight="500">${esc(center.label)}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="${C.sub}" font-size="11">${esc(center.sub)}</text>
      </g>
      ${satSvg}
    </svg>`;
}

function renderBuckets(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const buckets = step.buckets || [];
  let rows = '';
  buckets.forEach((b, i) => {
    const y = 44 + i * 44;
    const isHit = b.idx === step.highlightIdx;
    rows += `
      <rect x="110" y="${y}" width="92" height="32" rx="6" fill="${isHit ? C.accentBg : C.bgNode}" stroke="${isHit ? C.accent : C.line}" stroke-width="${isHit ? 1.5 : 1}" />
      <text x="156" y="${y + 20}" text-anchor="middle" fill="${isHit ? C.accent : C.sub}" font-family="${C.fontMono}" font-size="11.5">[${b.idx}]</text>`;
    if (b.items.length === 0) {
      rows += `<text x="226" y="${y + 20}" fill="${C.muted}" font-family="${C.fontMono}" font-size="11">null</text>`;
    } else {
      b.items.forEach((item, j) => {
        const ix = 228 + j * 186;
        rows += `
          <line x1="${j === 0 ? 202 : ix - 22}" y1="${y + 16}" x2="${ix}" y2="${y + 16}" stroke="${isHit ? C.accent : C.line}" stroke-width="1.4" />
          <g class="anim-pop">
            <rect x="${ix}" y="${y}" width="${b.tree ? 240 : 164}" height="32" rx="6" fill="${b.tree ? C.posBg : C.bgActive}" stroke="${b.tree ? C.pos : C.line}" stroke-width="1.2" />
            <text x="${ix + (b.tree ? 120 : 82)}" y="${y + 20}" text-anchor="middle" fill="${C.text}" font-family="${C.fontMono}" font-size="11">${esc(item)}</text>
          </g>`;
      });
    }
  });

  const badge = step.incoming
    ? `<g class="anim-pop"><rect x="325" y="8" width="210" height="24" rx="6" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="1" /><text x="430" y="24" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="11">${esc(step.incoming)}</text></g>`
    : '';

  return `<svg class="anim-svg" viewBox="0 0 860 272" role="img" aria-label="${esc(anim.title)}">${badge}${rows}</svg>`;
}

function renderArray(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const vals = step.values || [];
  const [wl, wr] = step.window || [0, 0];
  const cellW = 92;
  const gap = 14;
  const totalW = vals.length * cellW + (vals.length - 1) * gap;
  const startX = (860 - totalW) / 2;

  let cells = '';
  vals.forEach((v, i) => {
    const x = startX + i * (cellW + gap);
    const inWin = i >= wl && i <= wr;
    cells += `
      <g>
        <rect x="${x}" y="96" width="${cellW}" height="72" rx="10" fill="${inWin ? C.bgActive : C.bgNode}" stroke="${inWin ? C.accent : C.line}" stroke-width="${inWin ? 1.6 : 1}" />
        <text x="${x + cellW / 2}" y="139" text-anchor="middle" fill="${inWin ? C.text : C.sub}" font-family="${C.fontMono}" font-size="22" font-weight="500">${esc(v)}</text>
        <text x="${x + cellW / 2}" y="192" text-anchor="middle" fill="${C.muted}" font-family="${C.fontMono}" font-size="11">${i}</text>
      </g>`;
  });

  const wx = startX + wl * (cellW + gap) - 8;
  const ww = (wr - wl + 1) * cellW + (wr - wl) * gap + 16;

  return `
    <svg class="anim-svg" viewBox="0 0 860 232" role="img" aria-label="${esc(anim.title)}">
      <rect x="${wx}" y="84" width="${ww}" height="94" rx="12" fill="rgba(224,130,68,0.05)" stroke="${C.accent}" stroke-width="1.2" stroke-dasharray="5 5" />
      <g class="anim-pop">
        <rect x="200" y="24" width="270" height="28" rx="6" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="1" />
        <text x="335" y="42" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="11.5">${esc(step.label)}</text>
        <rect x="490" y="24" width="170" height="28" rx="6" fill="${C.posBg}" stroke="${C.pos}" stroke-width="1" />
        <text x="575" y="42" text-anchor="middle" fill="${C.pos}" font-family="${C.fontMono}" font-size="11.5">${esc(step.best)}</text>
      </g>
      ${cells}
    </svg>`;
}

function renderTree(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const nodes = {
    '50': { x: 430, y: 46 }, '30': { x: 250, y: 112 }, '70': { x: 610, y: 112 },
    '20': { x: 170, y: 184 }, '40': { x: 330, y: 184 }, '60': { x: 525, y: 184 },
    '80': { x: 695, y: 184 }, '65': { x: 575, y: 238 }
  };
  const edges = [['50','30'],['50','70'],['30','20'],['30','40'],['70','60'],['70','80'],['60','65']];
  const activeSet = new Set(step.active || []);
  const visitedSet = new Set(step.visited || []);

  const edgeSvg = edges.map(([a, b]) => {
    const na = nodes[a], nb = nodes[b];
    const lit = (visitedSet.has(a) || activeSet.has(a)) && (visitedSet.has(b) || activeSet.has(b));
    return `<line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}" stroke="${lit ? C.accent : C.line}" stroke-width="${lit ? 1.8 : 1.2}" />`;
  }).join('');

  const nodeSvg = Object.entries(nodes).map(([val, p]) => {
    const isAct = activeSet.has(val);
    const isVis = visitedSet.has(val);
    const isFound = isAct && step.found;
    const fill = isFound ? C.posBg : isAct ? C.accentBg : isVis ? C.bgActive : C.bgNode;
    const stroke = isFound ? C.pos : isAct ? C.accent : isVis ? C.sub : C.line;
    return `
      <g>
        <circle cx="${p.x}" cy="${p.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 1.8 : 1.2}" />
        <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="${C.text}" font-family="${C.fontMono}" font-size="13" font-weight="500">${val}</text>
      </g>`;
  }).join('');

  return `<svg class="anim-svg" viewBox="0 0 860 272" role="img" aria-label="${esc(anim.title)}">${edgeSvg}${nodeSvg}</svg>`;
}

function renderCompare(anim, stepIdx) {
  const base = anim.steps.find(s => s.leftTitle || s.rightTitle) || anim.steps[0];
  const step = anim.steps[stepIdx] || base;
  const leftTitle = step.leftTitle || base.leftTitle;
  const rightTitle = step.rightTitle || base.rightTitle;
  const leftItems = step.leftItems || base.leftItems || [];
  const rightItems = step.rightItems || base.rightItems || [];
  const side = step.activeSide || 'both';

  const drawCol = (x, title, items, accentColor, isHot) => {
    const rows = items.map((it, idx) => `
      <rect x="${x + 16}" y="${82 + idx * 42}" width="338" height="32" rx="6" fill="${C.bgDeep}" stroke="${C.lineDim}" />
      <text x="${x + 28}" y="${102 + idx * 42}" fill="${C.sub}" font-size="12">${esc(it)}</text>
    `).join('');
    return `
      <g>
        <rect x="${x}" y="22" width="370" height="202" rx="12" fill="${isHot ? C.bgActive : C.bgNode}" stroke="${isHot ? accentColor : C.line}" stroke-width="${isHot ? 1.5 : 1}" />
        <text x="${x + 18}" y="58" fill="${C.text}" font-size="14" font-weight="500">${esc(title)}</text>
        <circle cx="${x + 344}" cy="53" r="4" fill="${accentColor}" opacity="${isHot ? 1 : 0.4}" />
        ${rows}
      </g>`;
  };

  return `
    <svg class="anim-svg" viewBox="0 0 860 270" role="img" aria-label="${esc(anim.title)}">
      ${drawCol(36, leftTitle, leftItems, C.neg, side === 'left' || side === 'both')}
      <text x="430" y="128" text-anchor="middle" fill="${C.muted}" font-family="${C.fontMono}" font-size="11">vs</text>
      ${drawCol(454, rightTitle, rightItems, C.pos, side === 'right' || side === 'both')}
      ${step.metric ? `<rect x="200" y="236" width="460" height="26" rx="6" fill="${C.bgNode}" stroke="${C.line}" /><text x="430" y="253" text-anchor="middle" fill="${C.sub}" font-family="${C.fontMono}" font-size="11">${esc(step.metric)}</text>` : ''}
    </svg>`;
}

function renderKafka(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const parts = step.partitions || [];
  const consumers = step.consumers || [];
  let svg = '';

  parts.forEach((p, idx) => {
    const y = 44 + idx * 62;
    const isAct = idx === step.activePart;
    svg += `
      <rect x="40" y="${y}" width="530" height="46" rx="8" fill="${isAct ? C.bgActive : C.bgNode}" stroke="${isAct ? C.accent : C.line}" stroke-width="${isAct ? 1.5 : 1}" />
      <text x="64" y="${y + 27}" fill="${isAct ? C.accent : C.muted}" font-family="${C.fontMono}" font-size="12" font-weight="500">${esc(p.id)}</text>`;
    p.msgs.forEach((m, mi) => {
      const mx = 108 + mi * 145;
      const isOff = mi === p.offset;
      svg += `
        <g class="anim-pop">
          <rect x="${mx}" y="${y + 8}" width="132" height="30" rx="6" fill="${isOff ? C.accentBg : C.bgDeep}" stroke="${isOff ? C.accent : C.line}" />
          <text x="${mx + 66}" y="${y + 27}" text-anchor="middle" fill="${isOff ? C.accent : C.sub}" font-family="${C.fontMono}" font-size="10.5">${esc(m)}</text>
        </g>`;
    });
  });

  consumers.forEach((c, idx) => {
    const y = 44 + idx * 62;
    svg += `
      <line x1="572" y1="${y + 23}" x2="626" y2="${y + 23}" stroke="${C.pos}" stroke-width="1.4" class="anim-flow-dash" />
      <rect x="628" y="${y + 4}" width="196" height="38" rx="8" fill="${C.posBg}" stroke="${C.pos}" stroke-width="1" />
      <text x="726" y="${y + 27}" text-anchor="middle" fill="${C.text}" font-family="${C.fontMono}" font-size="11">${esc(c)}</text>`;
  });

  const badge = step.incoming
    ? `<rect x="320" y="8" width="220" height="24" rx="6" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="1" /><text x="430" y="24" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="10.5">${esc(step.incoming)}</text>`
    : '';

  return `<svg class="anim-svg" viewBox="0 0 860 246" role="img" aria-label="${esc(anim.title)}">${badge}${svg}</svg>`;
}

function renderK8s(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const pods = step.pods || [];
  const running = pods.filter(p => p.status === 'Running').length;

  const podSvg = pods.map((p, i) => {
    const x = 230 + i * 200;
    const col = p.status === 'Running' ? C.pos : p.status === 'Starting' ? C.accent : C.neg;
    const bg = p.status === 'Running' ? C.posBg : p.status === 'Starting' ? C.accentBg : C.negBg;
    return `
      <g class="anim-pop">
        <rect x="${x}" y="92" width="168" height="104" rx="10" fill="${bg}" stroke="${col}" stroke-width="1.4" />
        <text x="${x + 84}" y="124" text-anchor="middle" fill="${C.text}" font-family="${C.fontMono}" font-size="12.5" font-weight="500">${esc(p.name)}</text>
        <rect x="${x + 60}" y="138" width="48" height="20" rx="5" fill="${C.bgDeep}" stroke="${C.line}" />
        <text x="${x + 84}" y="152" text-anchor="middle" fill="${C.sub}" font-family="${C.fontMono}" font-size="10.5">${esc(p.ver)}</text>
        <text x="${x + 84}" y="180" text-anchor="middle" fill="${col}" font-size="11.5" font-weight="500">${esc(p.status)}</text>
      </g>`;
  }).join('');

  return `
    <svg class="anim-svg" viewBox="0 0 860 236" role="img" aria-label="${esc(anim.title)}">
      <rect x="38" y="88" width="164" height="112" rx="10" fill="${C.bgActive}" stroke="${C.line}" stroke-width="1.2" />
      <text x="120" y="122" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="500">Control Plane</text>
      <text x="120" y="148" text-anchor="middle" fill="${C.sub}" font-family="${C.fontMono}" font-size="11">Desired: ${step.desired}</text>
      <text x="120" y="170" text-anchor="middle" fill="${running === step.desired ? C.pos : C.accent}" font-family="${C.fontMono}" font-size="11">Healthy: ${running}</text>
      <line x1="202" y1="145" x2="228" y2="145" stroke="${C.accent}" stroke-width="1.4" class="anim-flow-dash" />
      <text x="530" y="54" text-anchor="middle" fill="${C.muted}" font-family="${C.fontMono}" font-size="11">Service: http://order-service:8080</text>
      <line x1="314" y1="68" x2="714" y2="68" stroke="${C.line}" stroke-width="1.4" />
      ${podSvg}
    </svg>`;
}

function wrapSvgText(str, maxChars = 40, maxLines = 3) {
  const clean = String(str ?? '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w.length > maxChars ? w.slice(0, maxChars - 1) + '…' : w;
    } else if ((cur + ' ' + w).length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] = last.length > maxChars - 1 ? last.slice(0, maxChars - 2) + '…' : last + '…';
        return lines;
      }
      cur = w.length > maxChars ? w.slice(0, maxChars - 1) + '…' : w;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function truncLine(str, max = 56) {
  const s = String(str ?? '');
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

// Bespoke minimalist geometric vector illustrations for motion-graphic scenes
function drawVectorGlyph(kind, cx, cy, color = C.accent, fill = C.accentBg) {
  const s = 1.65;
  switch (kind) {
    case 'blueprint':
      return `<g transform="translate(${cx},${cy})">
        <rect x="-26" y="-32" width="52" height="64" rx="7" fill="${fill}" stroke="${color}" stroke-width="${s}" />
        <line x1="-15" y1="-16" x2="15" y2="-16" stroke="${color}" stroke-width="2" stroke-linecap="round" />
        <line x1="-15" y1="-5" x2="10" y2="-5" stroke="${C.text}" stroke-width="1.6" stroke-linecap="round" opacity="0.8" />
        <line x1="-15" y1="6" x2="14" y2="6" stroke="${C.text}" stroke-width="1.6" stroke-linecap="round" opacity="0.6" />
        <circle cx="-11" cy="19" r="3" fill="${color}" />
        <line x1="-3" y1="19" x2="14" y2="19" stroke="${color}" stroke-width="1.6" stroke-linecap="round" opacity="0.7" />
      </g>`;
    case 'object':
      // 3D Isometric Cube representing a live object / instance in memory
      return `<g transform="translate(${cx},${cy})">
        <polygon points="0,-32 30,-16 0,0 -30,-16" fill="${fill}" stroke="${color}" stroke-width="${s}" stroke-linejoin="round" />
        <polygon points="-30,-16 0,0 0,32 -30,16" fill="${C.bgDeep}" stroke="${color}" stroke-width="${s}" stroke-linejoin="round" />
        <polygon points="30,-16 0,0 0,32 30,16" fill="${fill}" stroke="${color}" stroke-width="${s}" stroke-linejoin="round" opacity="0.85" />
        <circle cx="0" cy="-16" r="4" fill="${color}" />
      </g>`;
    case 'database':
      return `<g transform="translate(${cx},${cy})">
        <path d="M -28 -18 L -28 20 C -28 30 28 30 28 20 L 28 -18" fill="${C.bgDeep}" stroke="${color}" stroke-width="${s}" />
        <ellipse cx="0" cy="-18" rx="28" ry="10" fill="${fill}" stroke="${color}" stroke-width="${s}" />
        <path d="M -28 -4 C -28 6 28 6 28 -4" fill="none" stroke="${color}" stroke-width="1.2" opacity="0.7" />
        <path d="M -28 9 C -28 19 28 19 28 9" fill="none" stroke="${color}" stroke-width="1.2" opacity="0.55" />
        <circle cx="-12" cy="1" r="2.2" fill="${color}" />
        <circle cx="0" cy="1" r="2.2" fill="${C.text}" opacity="0.7" />
      </g>`;
    case 'container':
      return `<g transform="translate(${cx},${cy})">
        <rect x="-32" y="-18" width="64" height="42" rx="6" fill="${fill}" stroke="${color}" stroke-width="${s}" />
        <line x1="-18" y1="-10" x2="-18" y2="16" stroke="${color}" stroke-width="1.8" opacity="0.7" />
        <line x1="-6" y1="-10" x2="-6" y2="16" stroke="${color}" stroke-width="1.8" opacity="0.7" />
        <line x1="6" y1="-10" x2="6" y2="16" stroke="${color}" stroke-width="1.8" opacity="0.7" />
        <line x1="18" y1="-10" x2="18" y2="16" stroke="${color}" stroke-width="1.8" opacity="0.7" />
        <path d="M 0 -34 L 0 -18 M -10 -24 L 0 -18 L 10 -24" fill="none" stroke="${C.text}" stroke-width="1.6" stroke-linecap="round" />
      </g>`;
    case 'cluster':
      return `<g transform="translate(${cx},${cy})">
        <polygon points="0,-32 16,-22 16,-4 0,6 -16,-4 -16,-22" fill="${fill}" stroke="${color}" stroke-width="1.5" />
        <polygon points="-20,2 -4,12 -4,28 -20,38 -36,28 -36,12" fill="${C.bgDeep}" stroke="${color}" stroke-width="1.4" />
        <polygon points="20,2 36,12 36,28 20,38 4,28 4,12" fill="${C.bgDeep}" stroke="${color}" stroke-width="1.4" />
        <circle cx="0" cy="-13" r="4" fill="${color}" />
        <circle cx="-20" cy="20" r="3" fill="${C.pos}" />
        <circle cx="20" cy="20" r="3" fill="${C.pos}" />
      </g>`;
    case 'stream':
      return `<g transform="translate(${cx},${cy})">
        <rect x="-34" y="-22" width="68" height="14" rx="4" fill="${C.bgDeep}" stroke="${color}" stroke-width="1.2" />
        <rect x="-26" y="-19" width="14" height="8" rx="2" fill="${color}" />
        <rect x="-6" y="-19" width="14" height="8" rx="2" fill="${color}" opacity="0.65" />
        <rect x="-34" y="-3" width="68" height="14" rx="4" fill="${C.bgDeep}" stroke="${color}" stroke-width="1.2" />
        <rect x="-18" y="0" width="14" height="8" rx="2" fill="${C.pos}" />
        <rect x="4" y="0" width="14" height="8" rx="2" fill="${C.pos}" opacity="0.6" />
        <rect x="-34" y="16" width="68" height="14" rx="4" fill="${C.bgDeep}" stroke="${color}" stroke-width="1.2" />
        <rect x="-8" y="19" width="14" height="8" rx="2" fill="${color}" />
      </g>`;
    case 'cloud':
      return `<g transform="translate(${cx},${cy})">
        <path d="M -22 18 L 22 18 C 34 18 36 2 24 -2 C 22 -18 -2 -22 -12 -10 C -26 -10 -34 18 -22 18 Z" fill="${fill}" stroke="${color}" stroke-width="${s}" />
        <circle cx="-10" cy="6" r="3.2" fill="${C.pos}" />
        <circle cx="2" cy="2" r="3.2" fill="${color}" />
        <circle cx="14" cy="6" r="3.2" fill="${C.pos}" />
        <line x1="-10" y1="6" x2="2" y2="2" stroke="${C.text}" stroke-width="1" opacity="0.5" />
        <line x1="2" y1="2" x2="14" y2="6" stroke="${C.text}" stroke-width="1" opacity="0.5" />
      </g>`;
    case 'shield':
      return `<g transform="translate(${cx},${cy})">
        <path d="M 0 -30 L 26 -18 L 22 8 C 18 22 8 30 0 34 C -8 30 -18 22 -22 8 L -26 -18 Z" fill="${fill}" stroke="${color}" stroke-width="${s}" stroke-linejoin="round" />
        <path d="M -8 2 L -2 9 L 11 -7" fill="none" stroke="${C.pos}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      </g>`;
    case 'gear':
      return `<g transform="translate(${cx},${cy})">
        <g class="anim-spin-slow">
          <circle cx="0" cy="0" r="19" fill="${fill}" stroke="${color}" stroke-width="2.2" />
          <rect x="-4" y="-29" width="8" height="10" rx="2" fill="${color}" />
          <rect x="-4" y="19" width="8" height="10" rx="2" fill="${color}" />
          <rect x="-29" y="-4" width="10" height="8" rx="2" fill="${color}" />
          <rect x="19" y="-4" width="10" height="8" rx="2" fill="${color}" />
          <rect x="-4" y="-29" width="8" height="10" rx="2" fill="${color}" transform="rotate(45)" />
          <rect x="-4" y="19" width="8" height="10" rx="2" fill="${color}" transform="rotate(45)" />
          <rect x="-29" y="-4" width="10" height="8" rx="2" fill="${color}" transform="rotate(45)" />
          <rect x="19" y="-4" width="10" height="8" rx="2" fill="${color}" transform="rotate(45)" />
        </g>
        <circle cx="0" cy="0" r="7.5" fill="${C.bgDeep}" stroke="${C.text}" stroke-width="1.6" />
      </g>`;
    case 'code':
    default:
      return `<g transform="translate(${cx},${cy})">
        <rect x="-30" y="-24" width="60" height="48" rx="8" fill="${fill}" stroke="${color}" stroke-width="${s}" />
        <path d="M -10 -7 L -19 1 L -10 9" fill="none" stroke="${C.text}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 10 -7 L 19 1 L 10 9" fill="none" stroke="${C.text}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <line x1="3" y1="-10" x2="-3" y2="12" stroke="${color}" stroke-width="2.2" stroke-linecap="round" />
      </g>`;
  }
}

// Scene: Pure Visual Metaphor Motion Graphic (zero paragraph boxes!)
function renderAnalogyMap(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const tokens = (step.pairs || []).slice(0, 3);
  const leftGlyph = step.leftGlyph || 'blueprint';
  const rightGlyph = step.rightGlyph || 'object';
  const leftTitle = truncLine(step.leftTitle || 'Real-life picture', 20);
  const rightTitle = truncLine(step.rightTitle || 'Runtime object', 20);
  const width = 860;
  const height = 278;

  const chipW = 246;
  const chipGap = 24;
  const startX = Math.floor((width - (tokens.length * chipW + (tokens.length - 1) * chipGap)) / 2);

  const chipSvg = tokens.map((p, i) => {
    const x = startX + i * (chipW + chipGap);
    return `
      <g class="anim-pop">
        <rect x="${x}" y="210" width="${chipW}" height="46" rx="9" fill="${C.bgNode}" stroke="${i === 1 ? C.pos : C.line}" stroke-width="1" />
        <text x="${x + 14}" y="229" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5" font-weight="500">${esc(truncLine(p.tag || 'maps', 10).toUpperCase())}</text>
        <text x="${x + 14}" y="245" fill="${C.text}" font-family="${C.fontMono}" font-size="10.8">${esc(truncLine(p.tech, 27))}</text>
      </g>`;
  }).join('');

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <radialGradient id="glowAmber" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${C.accent}" stop-opacity="0.22" />
          <stop offset="100%" stop-color="${C.accent}" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="glowPos" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${C.pos}" stop-opacity="0.22" />
          <stop offset="100%" stop-color="${C.pos}" stop-opacity="0" />
        </radialGradient>
        <marker id="arrMet" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="${C.accent}" />
        </marker>
      </defs>

      <!-- Left illustrated metaphor stage -->
      <circle cx="195" cy="108" r="82" fill="url(#glowAmber)" class="anim-pulse" />
      <circle cx="195" cy="108" r="64" fill="none" stroke="${C.accent}" stroke-width="1" stroke-dasharray="4 6" opacity="0.5" />
      <g class="anim-float">
        ${drawVectorGlyph(leftGlyph, 195, 104, C.accent, C.accentBg)}
      </g>
      <text x="195" y="182" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5" font-weight="500">ANALOGY</text>
      <text x="195" y="198" text-anchor="middle" fill="${C.text}" font-size="13.5" font-weight="500">${esc(leftTitle)}</text>

      <!-- Center curved animated bridge with continuously traveling glowing orbs -->
      <path id="bridgeTop" d="M 272 90 Q 430 34 588 90" fill="none" stroke="${C.accent}" stroke-width="1.6" class="anim-flow-dash" marker-end="url(#arrMet)" />
      <path id="bridgeBot" d="M 272 126 Q 430 176 588 126" fill="none" stroke="${C.pos}" stroke-width="1.3" stroke-dasharray="4 5" opacity="0.6" />

      <circle r="5" fill="${C.accent}">
        <animateMotion dur="2.1s" repeatCount="indefinite"><mpath href="#bridgeTop" /></animateMotion>
      </circle>
      <circle r="4" fill="${C.pos}">
        <animateMotion dur="2.1s" begin="1.05s" repeatCount="indefinite"><mpath href="#bridgeTop" /></animateMotion>
      </circle>
      <circle r="3.5" fill="${C.pos}" opacity="0.85">
        <animateMotion dur="2.8s" repeatCount="indefinite"><mpath href="#bridgeBot" /></animateMotion>
      </circle>

      <rect x="372" y="94" width="116" height="28" rx="14" fill="${C.bgNode}" stroke="${C.accent}" stroke-width="1" />
      <text x="430" y="112" text-anchor="middle" fill="${C.text}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(step.bridgeLabel || 'maps straight to', 15))}</text>

      <!-- Right illustrated tech/object stage -->
      <circle cx="665" cy="108" r="82" fill="url(#glowPos)" class="anim-pulse" />
      <circle cx="665" cy="108" r="64" fill="none" stroke="${C.pos}" stroke-width="1" stroke-dasharray="4 6" opacity="0.55" />
      <g class="anim-float">
        ${drawVectorGlyph(rightGlyph, 665, 104, C.pos, C.posBg)}
      </g>
      <text x="665" y="182" text-anchor="middle" fill="${C.pos}" font-family="${C.fontMono}" font-size="9.5" font-weight="500">IN REAL CODE</text>
      <text x="665" y="198" text-anchor="middle" fill="${C.text}" font-size="13.5" font-weight="500">${esc(rightTitle)}</text>

      ${chipSvg}
    </svg>`;
}

// Scene: Animated Code Scanner firing orbs into Live Visual Object/Memory diagram
function renderCodeAnatomy(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const lines = (step.lines || []).slice(0, 6);
  const roles = (step.roles || []).slice(0, 3);
  const glyph = step.objectGlyph || 'object';
  const width = 860;
  const height = 278;

  const codeRows = lines.map((ln, i) => {
    const y = 76 + i * 28;
    const isHi = step.highlightLines ? step.highlightLines.includes(i) : false;
    return `
      ${isHi ? `<rect x="34" y="${y - 16}" width="396" height="24" rx="5" fill="rgba(224,130,68,0.14)" stroke="${C.accent}" stroke-width="0.9" />` : ''}
      <text x="44" y="${y}" fill="${isHi ? C.accent : C.muted}" font-family="${C.fontMono}" font-size="10.5">${String(ln.no ?? i + 1).padStart(2, ' ')}</text>
      <text x="68" y="${y}" fill="${isHi ? C.text : C.sub}" font-family="${C.fontMono}" font-size="10.6">${esc(truncLine(ln.text, 44))}</text>`;
  }).join('');

  const r0 = roles[0] || { label: 'Blueprint', value: step.file || 'Code' };
  const r1 = roles[1] || { label: 'Live Object', value: 'Runtime instance' };
  const r2 = roles[2] || { label: 'Action', value: 'Executes step' };

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <marker id="arrObj" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="${C.accent}" />
        </marker>
      </defs>

      <!-- Left: Compact Live Code Scanner -->
      <rect x="24" y="20" width="416" height="236" rx="12" fill="${C.bgDeep}" stroke="${C.line}" />
      <rect x="24" y="20" width="416" height="30" rx="12" fill="${C.bgNode}" stroke="${C.line}" />
      <rect x="24" y="38" width="416" height="12" fill="${C.bgNode}" />
      <line x1="24" y1="50" x2="440" y2="50" stroke="${C.line}" />
      <circle cx="42" cy="35" r="3.5" fill="${C.neg}" opacity="0.7" />
      <circle cx="54" cy="35" r="3.5" fill="${C.accent}" opacity="0.7" />
      <circle cx="66" cy="35" r="3.5" fill="${C.pos}" opacity="0.7" />
      <text x="84" y="39" fill="${C.sub}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(step.file || 'Example', 34))}</text>
      ${codeRows}
      <!-- Animated scanner bar gliding across lines -->
      <rect x="34" y="64" width="396" height="22" rx="4" fill="rgba(224,130,68,0.10)" stroke="${C.accent}" stroke-width="0.6" class="anim-scan" />

      <!-- Flying laser arc firing from code into live runtime object -->
      <path id="codeToObj" d="M 442 128 C 486 128 492 128 532 128" fill="none" stroke="${C.accent}" stroke-width="1.8" class="anim-flow-dash" marker-end="url(#arrObj)" />
      <circle r="4.5" fill="${C.accent}">
        <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#codeToObj" /></animateMotion>
      </circle>
      <circle r="3" fill="${C.pos}">
        <animateMotion dur="1.7s" begin="0.85s" repeatCount="indefinite"><mpath href="#codeToObj" /></animateMotion>
      </circle>

      <!-- Right: Visual Live Runtime Memory / Object Stage -->
      <rect x="536" y="20" width="300" height="236" rx="12" fill="${C.bgNode}" stroke="${C.pos}" stroke-width="1.2" />
      <text x="556" y="42" fill="${C.pos}" font-family="${C.fontMono}" font-size="10" font-weight="500">LIVE IN MEMORY / RUNTIME</text>

      <!-- Pulsing 3D Object / Entity visual -->
      <circle cx="686" cy="112" r="46" fill="rgba(76,195,138,0.10)" class="anim-pulse" />
      <g class="anim-float">
        ${drawVectorGlyph(glyph, 686, 110, C.pos, C.posBg)}
      </g>

      <!-- 3 ultra-clean label badges -->
      <rect x="556" y="162" width="260" height="26" rx="6" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="0.9" />
      <text x="568" y="179" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5">${esc(truncLine(r0.label, 14).toUpperCase())}:</text>
      <text x="804" y="179" text-anchor="end" fill="${C.text}" font-family="${C.fontMono}" font-size="10">${esc(truncLine(r0.value, 21))}</text>

      <rect x="556" y="194" width="260" height="26" rx="6" fill="${C.posBg}" stroke="${C.pos}" stroke-width="0.9" />
      <text x="568" y="211" fill="${C.pos}" font-family="${C.fontMono}" font-size="9.5">${esc(truncLine(r1.label, 14).toUpperCase())}:</text>
      <text x="804" y="211" text-anchor="end" fill="${C.text}" font-family="${C.fontMono}" font-size="10">${esc(truncLine(r1.value, 21))}</text>

      <rect x="556" y="226" width="260" height="22" rx="6" fill="${C.bgDeep}" stroke="${C.line}" />
      <text x="686" y="241" text-anchor="middle" fill="${C.sub}" font-family="${C.fontMono}" font-size="10">runs → ${esc(truncLine(r2.value, 26))}</text>
    </svg>`;
}

// Scene: Conveyor-Belt Engine Machine (Input -> Rotating Gear Engine -> Live Output)
function renderConversion(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const src = step.source || {};
  const eng = step.engine || {};
  const res = step.result || {};
  const srcGlyph = step.srcGlyph || 'blueprint';
  const resGlyph = step.resGlyph || 'object';
  const width = 860;
  const height = 266;

  const outToken = (res.items && res.items[0]) ? res.items[0] : (res.sub || 'Live output');

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <marker id="arrConvM" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="${C.accent}" />
        </marker>
      </defs>

      <!-- Conveyor Track spanning whole machine -->
      <line x1="150" y1="112" x2="710" y2="112" stroke="${C.line}" stroke-width="6" stroke-linecap="round" />
      <path id="convTrack" d="M 155 112 L 705 112" fill="none" stroke="${C.accent}" stroke-width="1.8" class="anim-flow-dash" marker-end="url(#arrConvM)" />

      <!-- Moving glowing data tokens riding the conveyor through the engine -->
      <g>
        <rect x="-12" y="-8" width="24" height="16" rx="4" fill="${C.accent}" stroke="${C.text}" stroke-width="0.9" />
        <animateMotion dur="3.1s" repeatCount="indefinite"><mpath href="#convTrack" /></animateMotion>
      </g>
      <g>
        <circle r="5" fill="${C.pos}" />
        <animateMotion dur="3.1s" begin="1.55s" repeatCount="indefinite"><mpath href="#convTrack" /></animateMotion>
      </g>

      <!-- Station 1: Source File / Blueprint -->
      <rect x="44" y="42" width="184" height="148" rx="14" fill="${C.bgNode}" stroke="${C.line}" stroke-width="1.2" />
      <g class="anim-float">
        ${drawVectorGlyph(srcGlyph, 136, 98, C.sub, C.bgDeep)}
      </g>
      <text x="136" y="150" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="500">${esc(truncLine(src.title, 20))}</text>
      <text x="136" y="168" text-anchor="middle" fill="${C.muted}" font-family="${C.fontMono}" font-size="10">${esc(truncLine(src.sub, 20))}</text>

      <!-- Station 2: Rotating Engine Machine -->
      <circle cx="430" cy="112" r="78" fill="rgba(224,130,68,0.08)" class="anim-pulse" />
      <rect x="330" y="34" width="200" height="162" rx="16" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="1.5" />
      <!-- Secondary counter-rotating tiny gear -->
      <g transform="translate(474,66)">
        <g class="anim-spin-rev">
          <circle cx="0" cy="0" r="10" fill="none" stroke="${C.accent}" stroke-width="2" stroke-dasharray="4 3" />
        </g>
      </g>
      ${drawVectorGlyph('gear', 426, 98, C.accent, C.bgDeep)}
      <text x="430" y="154" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="500">${esc(truncLine(eng.title, 22))}</text>
      <text x="430" y="172" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="10">${esc(truncLine(eng.sub, 22))}</text>

      <!-- Station 3: Runtime Output Artifact -->
      <rect x="632" y="42" width="184" height="148" rx="14" fill="${C.posBg}" stroke="${C.pos}" stroke-width="1.3" />
      <g class="anim-float">
        ${drawVectorGlyph(resGlyph, 724, 98, C.pos, C.bgDeep)}
      </g>
      <text x="724" y="150" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="500">${esc(truncLine(res.title, 20))}</text>
      <text x="724" y="168" text-anchor="middle" fill="${C.pos}" font-family="${C.fontMono}" font-size="10">${esc(truncLine(res.sub, 20))}</text>

      <!-- Compact Live Arrow Labels -->
      <rect x="242" y="82" width="76" height="20" rx="10" fill="${C.bgNode}" stroke="${C.accent}" stroke-width="0.9" />
      <text x="280" y="95" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5">${esc(truncLine(step.arrow1 || 'parses', 10))}</text>
      <rect x="542" y="82" width="76" height="20" rx="10" fill="${C.bgNode}" stroke="${C.pos}" stroke-width="0.9" />
      <text x="580" y="95" text-anchor="middle" fill="${C.pos}" font-family="${C.fontMono}" font-size="9.5">${esc(truncLine(step.arrow2 || 'runs', 10))}</text>

      <!-- Bottom slim output ticker -->
      <rect x="140" y="216" width="580" height="32" rx="16" fill="${C.bgNode}" stroke="${C.line}" />
      <circle cx="164" cy="232" r="4" fill="${C.pos}" class="anim-pulse" />
      <text x="180" y="236" fill="${C.muted}" font-family="${C.fontMono}" font-size="10">OUTPUT</text>
      <text x="236" y="236" fill="${C.text}" font-family="${C.fontMono}" font-size="11">${esc(truncLine(outToken, 58))}</text>
    </svg>`;
}

// Scene: Animated Pitfall (Avoid) vs Best Practice (Use When) split-screen contrast
function renderContrastFlow(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const avoidLines = wrapSvgText(step.avoidText || 'Using this blindly in the wrong scenario adds complexity.', 42, 2);
  const bestLines = wrapSvgText(step.bestText || 'Choose this when your workload benefits directly from it.', 42, 2);
  const altLine = truncLine(step.altText || 'Use the simpler built-in alternative when scale does not justify it.', 66);
  const width = 860;
  const height = 272;

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <marker id="arrBest" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="${C.pos}" />
        </marker>
      </defs>

      <!-- Left: Pitfall / Blocked Flow -->
      <rect x="28" y="20" width="388" height="190" rx="14" fill="${C.negBg}" stroke="${C.neg}" stroke-width="1.2" />
      <text x="50" y="46" fill="${C.neg}" font-family="${C.fontMono}" font-size="10" font-weight="500">AVOID · COMMON PITFALL</text>

      <!-- Animated blocked path -->
      <rect x="52" y="72" width="84" height="44" rx="8" fill="${C.bgDeep}" stroke="${C.line}" />
      <text x="94" y="98" text-anchor="middle" fill="${C.sub}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(step.leftFrom || 'Request', 10))}</text>
      <path id="blockedPath" d="M 138 94 L 222 94" stroke="${C.neg}" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.85" />
      <circle r="4.5" fill="${C.neg}">
        <animateMotion dur="1.8s" repeatCount="indefinite" path="M 140 94 L 214 94" />
      </circle>
      <!-- Pulsing X barrier -->
      <circle cx="238" cy="94" r="18" fill="none" stroke="${C.neg}" stroke-width="1.3" class="anim-pulse" />
      <circle cx="238" cy="94" r="14" fill="${C.bgDeep}" stroke="${C.neg}" stroke-width="1.5" />
      <path d="M 232 88 L 244 100 M 244 88 L 232 100" stroke="${C.neg}" stroke-width="2" stroke-linecap="round" />

      <rect x="278" y="72" width="112" height="44" rx="8" fill="${C.bgDeep}" stroke="${C.neg}" stroke-dasharray="4 4" opacity="0.7" />
      <text x="334" y="98" text-anchor="middle" fill="${C.neg}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(step.leftEnd || 'Friction / Bug', 13))}</text>

      ${avoidLines.map((ln, i) => `<text x="50" y="${152 + i * 18}" fill="${C.text}" font-size="12">${esc(ln)}</text>`).join('')}

      <!-- Right: Best Practice / Smooth Flow -->
      <rect x="444" y="20" width="388" height="190" rx="14" fill="${C.posBg}" stroke="${C.pos}" stroke-width="1.3" />
      <text x="466" y="46" fill="${C.pos}" font-family="${C.fontMono}" font-size="10" font-weight="500">USE WHEN · BEST PRACTICE</text>

      <!-- Animated smooth path -->
      <rect x="468" y="72" width="84" height="44" rx="8" fill="${C.bgDeep}" stroke="${C.pos}" stroke-width="1" />
      <text x="510" y="98" text-anchor="middle" fill="${C.text}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(step.rightFrom || 'Input', 10))}</text>
      <path id="smoothPath" d="M 554 94 L 690 94" fill="none" stroke="${C.pos}" stroke-width="2" class="anim-flow-dash" marker-end="url(#arrBest)" />
      <circle r="4.5" fill="${C.pos}">
        <animateMotion dur="2s" repeatCount="indefinite"><mpath href="#smoothPath" /></animateMotion>
      </circle>
      <!-- Check node -->
      <circle cx="718" cy="94" r="18" fill="none" stroke="${C.pos}" stroke-width="1.2" class="anim-pulse" />
      <rect x="698" y="72" width="110" height="44" rx="8" fill="${C.bgActive}" stroke="${C.pos}" stroke-width="1.4" />
      <text x="753" y="98" text-anchor="middle" fill="${C.pos}" font-family="${C.fontMono}" font-size="10.5" font-weight="500">${esc(truncLine(step.rightEnd || 'Clean Result', 13))}</text>

      ${bestLines.map((ln, i) => `<text x="466" y="${152 + i * 18}" fill="${C.text}" font-size="12">${esc(ln)}</text>`).join('')}

      <!-- Bottom alternative strip -->
      <rect x="28" y="224" width="804" height="32" rx="16" fill="${C.bgNode}" stroke="${C.line}" />
      <circle cx="52" cy="240" r="4" fill="${C.accent}" class="anim-pulse" />
      <text x="68" y="244" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5" font-weight="500">ALTERNATIVE</text>
      <text x="152" y="244" fill="${C.sub}" font-size="11.5">${esc(altLine)}</text>
    </svg>`;
}

export function renderAnimationFrame(anim, stepIdx = 0) {
  if (!anim || !anim.steps || anim.steps.length === 0) return '';
  const safeIdx = Math.max(0, Math.min(stepIdx, anim.steps.length - 1));
  const mode = anim.steps[safeIdx]?.mode || anim.mode;
  switch (mode) {
    case 'analogy-map': return renderAnalogyMap(anim, safeIdx);
    case 'code-anatomy': return renderCodeAnatomy(anim, safeIdx);
    case 'conversion': return renderConversion(anim, safeIdx);
    case 'contrast-flow': return renderContrastFlow(anim, safeIdx);
    case 'pipeline': return renderPipeline(anim, safeIdx);
    case 'hub': return renderHub(anim, safeIdx);
    case 'buckets': return renderBuckets(anim, safeIdx);
    case 'array': return renderArray(anim, safeIdx);
    case 'tree': return renderTree(anim, safeIdx);
    case 'compare': return renderCompare(anim, safeIdx);
    case 'kafka': return renderKafka(anim, safeIdx);
    case 'k8s': return renderK8s(anim, safeIdx);
    default: return renderPipeline(anim, safeIdx);
  }
}
