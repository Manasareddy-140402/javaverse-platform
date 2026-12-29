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

  let nodesSvg = '';
  nodes.forEach((n, i) => {
    const x = startX + i * (boxW + gap);
    const isActive = i === active;
    const isDone = i < active;
    const stroke = isActive ? C.accent : isDone ? C.pos : C.line;
    const bg = isActive ? C.bgActive : C.bgNode;
    nodesSvg += `
      <g>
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
    packetSvg = `
      <g class="anim-pop">
        ${packet.from !== packet.to ? `<path d="M ${fx} ${y - 6} Q ${midX} ${py - 6} ${tx} ${y - 6}" fill="none" stroke="${C.accent}" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.6" />` : ''}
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
      <text x="${width / 2}" y="200" text-anchor="middle" fill="${C.muted}" font-family="${C.fontMono}" font-size="10.5">Step ${stepIdx + 1} / ${anim.steps.length} · ${esc(anim.title)}</text>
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

function renderAnalogyMap(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const pairs = (step.pairs || []).slice(0, 4);
  const analogyLines = wrapSvgText(step.analogy || '', 44, 3);
  const width = 860;
  const height = 278;

  const pairSvg = pairs.map((p, i) => {
    const y = 96 + i * 40;
    const isHot = i === (step.activePair ?? -1) || step.activePair === undefined;
    return `
      <g class="anim-pop">
        <rect x="40" y="${y}" width="332" height="32" rx="7" fill="${C.bgDeep}" stroke="${isHot ? C.line : C.lineDim}" />
        <text x="54" y="${y + 20}" fill="${C.sub}" font-size="11.5">${esc(truncLine(p.life, 40))}</text>

        <line x1="376" y1="${y + 16}" x2="478" y2="${y + 16}" stroke="${C.accent}" stroke-width="1.4" class="anim-flow-dash" marker-end="url(#arrHotA)" />
        <rect x="400" y="${y + 6}" width="56" height="20" rx="5" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="0.9" />
        <text x="428" y="${y + 19}" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5">${esc(truncLine(p.tag || 'maps', 9))}</text>

        <rect x="488" y="${y}" width="332" height="32" rx="7" fill="${C.bgActive}" stroke="${C.pos}" stroke-width="1" />
        <text x="502" y="${y + 20}" fill="${C.text}" font-family="${C.fontMono}" font-size="11">${esc(truncLine(p.tech, 38))}</text>
      </g>`;
  }).join('');

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <marker id="arrHotA" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="${C.accent}" />
        </marker>
      </defs>
      <rect x="26" y="14" width="360" height="248" rx="12" fill="${C.bgNode}" stroke="${C.line}" />
      <text x="44" y="38" fill="${C.accent}" font-family="${C.fontMono}" font-size="10.5" font-weight="500">REAL-LIFE ANALOGY</text>
      ${analogyLines.map((ln, idx) => `<text x="44" y="${57 + idx * 14}" fill="${C.text}" font-size="11">${esc(ln)}</text>`).join('')}

      <rect x="474" y="14" width="360" height="248" rx="12" fill="${C.bgNode}" stroke="${C.pos}" stroke-width="1.1" />
      <text x="492" y="38" fill="${C.pos}" font-family="${C.fontMono}" font-size="10.5" font-weight="500">${esc((step.techHeading || 'IN REAL CODE & RUNTIME').toUpperCase())}</text>
      ${wrapSvgText(step.techSummary || 'Exact objects, roles, and execution parts in this scenario.', 44, 2).map((ln, idx) => `<text x="492" y="${57 + idx * 14}" fill="${C.sub}" font-size="11">${esc(ln)}</text>`).join('')}

      ${pairSvg}
    </svg>`;
}

function renderCodeAnatomy(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const lines = (step.lines || []).slice(0, 8);
  const roles = (step.roles || []).slice(0, 4);
  const width = 860;
  const height = 282;

  const codeRows = lines.map((ln, i) => {
    const y = 66 + i * 24;
    const isHi = step.highlightLines ? step.highlightLines.includes(i) : false;
    return `
      ${isHi ? `<rect x="34" y="${y - 14}" width="484" height="21" rx="4" fill="rgba(224,130,68,0.13)" stroke="${C.accent}" stroke-width="0.8" />` : ''}
      <text x="44" y="${y}" fill="${isHi ? C.accent : C.muted}" font-family="${C.fontMono}" font-size="10.5">${String(ln.no ?? i + 1).padStart(2, ' ')}</text>
      <text x="68" y="${y}" fill="${isHi ? C.text : C.sub}" font-family="${C.fontMono}" font-size="10.8">${esc(truncLine(ln.text, 54))}</text>`;
  }).join('');

  const roleCards = roles.map((r, i) => {
    const y = 48 + i * 52;
    const col = i === 0 ? C.accent : i === 1 ? C.pos : C.sub;
    const bg = i === 0 ? C.accentBg : i === 1 ? C.posBg : C.bgDeep;
    return `
      <g class="anim-pop">
        <line x1="528" y1="${y + 22}" x2="548" y2="${y + 22}" stroke="${col}" stroke-width="1.2" class="anim-flow-dash" />
        <rect x="550" y="${y}" width="282" height="44" rx="8" fill="${bg}" stroke="${i < 2 ? col : C.line}" stroke-width="1" />
        <text x="564" y="${y + 17}" fill="${col}" font-family="${C.fontMono}" font-size="9.5" font-weight="500">${esc(truncLine(r.label, 28).toUpperCase())}</text>
        <text x="564" y="${y + 34}" fill="${C.text}" font-family="${C.fontMono}" font-size="11">${esc(truncLine(r.value, 31))}</text>
      </g>`;
  }).join('');

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <rect x="26" y="14" width="500" height="252" rx="12" fill="${C.bgDeep}" stroke="${C.line}" />
      <rect x="26" y="14" width="500" height="30" rx="12" fill="${C.bgNode}" stroke="${C.line}" />
      <rect x="26" y="32" width="500" height="12" fill="${C.bgNode}" />
      <line x1="26" y1="44" x2="526" y2="44" stroke="${C.line}" />
      <circle cx="44" cy="29" r="3.5" fill="${C.neg}" opacity="0.7" />
      <circle cx="56" cy="29" r="3.5" fill="${C.accent}" opacity="0.7" />
      <circle cx="68" cy="29" r="3.5" fill="${C.pos}" opacity="0.7" />
      <text x="86" y="33" fill="${C.sub}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(step.file || 'Example.java', 42))}</text>
      <text x="512" y="33" text-anchor="end" fill="${C.muted}" font-family="${C.fontMono}" font-size="10">${esc((step.lang || 'code').toUpperCase())}</text>
      ${codeRows}

      <text x="550" y="33" fill="${C.muted}" font-family="${C.fontMono}" font-size="10.5" font-weight="500">ANATOMY · WHICH PART IS WHAT</text>
      ${roleCards}
    </svg>`;
}

function renderConversion(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const src = step.source || {};
  const eng = step.engine || {};
  const res = step.result || {};
  const width = 860;
  const height = 270;

  const drawStage = (x, w, stage, stroke, bg, labelColor, idxLabel) => {
    const bullets = (stage.items || []).slice(0, 3);
    return `
      <g class="anim-pop">
        <rect x="${x}" y="38" width="${w}" height="156" rx="12" fill="${bg}" stroke="${stroke}" stroke-width="1.3" />
        <text x="${x + 16}" y="60" fill="${labelColor}" font-family="${C.fontMono}" font-size="10" font-weight="500">${esc(idxLabel)}</text>
        <text x="${x + 16}" y="82" fill="${C.text}" font-size="13.5" font-weight="500">${esc(truncLine(stage.title, 22))}</text>
        <text x="${x + 16}" y="100" fill="${C.muted}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(stage.sub, 25))}</text>
        <line x1="${x + 16}" y1="112" x2="${x + w - 16}" y2="112" stroke="${C.lineDim}" />
        ${bullets.map((b, i) => `<text x="${x + 16}" y="${132 + i * 21}" fill="${C.sub}" font-family="${C.fontMono}" font-size="10.5">${esc(truncLine(b, 26))}</text>`).join('')}
      </g>`;
  };

  const whyLines = wrapSvgText(step.whyNote || '', 96, 2);

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <marker id="arrConv" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="${C.accent}" />
        </marker>
      </defs>
      <text x="430" y="22" text-anchor="middle" fill="${C.muted}" font-family="${C.fontMono}" font-size="10.5" font-weight="500">HOW CODE CONVERTS &amp; EXECUTES AT RUNTIME</text>
      ${drawStage(30, 232, src, C.line, C.bgNode, C.sub, '01 · SOURCE / BLUEPRINT')}
      <line x1="266" y1="116" x2="306" y2="116" stroke="${C.accent}" stroke-width="1.8" class="anim-flow-dash" marker-end="url(#arrConv)" />
      <text x="286" y="106" text-anchor="middle" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5">${esc(truncLine(step.arrow1 || 'parses', 10))}</text>

      ${drawStage(314, 232, eng, C.accent, C.accentBg, C.accent, '02 · ENGINE / CONVERTER')}
      <line x1="550" y1="116" x2="590" y2="116" stroke="${C.pos}" stroke-width="1.8" class="anim-flow-dash" marker-end="url(#arrConv)" />
      <text x="570" y="106" text-anchor="middle" fill="${C.pos}" font-family="${C.fontMono}" font-size="9.5">${esc(truncLine(step.arrow2 || 'runs', 10))}</text>

      ${drawStage(598, 232, res, C.pos, C.posBg, C.pos, '03 · RUNTIME / OUTPUT')}

      <rect x="30" y="210" width="800" height="46" rx="9" fill="${C.bgNode}" stroke="${C.line}" />
      <text x="48" y="228" fill="${C.accent}" font-family="${C.fontMono}" font-size="9.5" font-weight="500">WHY THIS MATTERS</text>
      ${whyLines.map((ln, idx) => `<text x="48" y="${245 + idx * 14}" fill="${C.text}" font-size="11.5">${esc(ln)}</text>`).join('')}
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
