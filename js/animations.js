// Interactive SVG Animation Engine for JavaVerse
// Renders crisp, step-by-step animated visualizations tailored to each topic.

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPipeline(anim, stepIdx) {
  const baseNodes = anim.steps[0].nodes || [];
  const step = anim.steps[stepIdx] || anim.steps[0];
  const nodes = step.nodes || baseNodes;
  const count = nodes.length;
  const width = 860;
  const height = 230;
  const boxW = Math.min(138, Math.floor((width - 90 - (count - 1) * 34) / count));
  const boxH = 82;
  const gap = count > 1 ? Math.floor((width - 90 - count * boxW) / (count - 1)) : 0;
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
    lines += `<line x1="${x1 + 2}" y1="${cy}" x2="${x2 - 8}" y2="${cy}" stroke="${isHot ? '#22d3ee' : '#2d3f63'}" stroke-width="${isHot ? 3 : 2}" class="${isHot ? 'anim-flow-dash' : ''}" marker-end="url(#${isHot ? 'arrowHot' : 'arrowDim'})" />`;
  }

  let nodesSvg = '';
  nodes.forEach((n, i) => {
    const x = startX + i * (boxW + gap);
    const isActive = i === active;
    const isDone = i < active;
    const stroke = isActive ? n.color : isDone ? '#34d399' : '#2a3b5c';
    const bg = isActive ? '#17233b' : '#101829';
    nodesSvg += `
      <g class="${isActive ? 'anim-pulse-node' : ''}">
        <rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="14" fill="${bg}" stroke="${stroke}" stroke-width="${isActive ? 2.5 : 1.5}" />
        <rect x="${x + 12}" y="${y + 10}" width="${boxW - 24}" height="4" rx="2" fill="${n.color}" opacity="${isActive ? 1 : 0.45}" />
        <text x="${x + boxW / 2}" y="${y + 42}" text-anchor="middle" fill="#f1f5f9" font-size="12.5" font-weight="700">${esc(n.label)}</text>
        <text x="${x + boxW / 2}" y="${y + 62}" text-anchor="middle" fill="#8ea4c8" font-size="10.5">${esc(n.sub)}</text>
      </g>`;
  });

  let packetSvg = '';
  if (packet) {
    const fx = startX + packet.from * (boxW + gap) + boxW / 2;
    const tx = startX + packet.to * (boxW + gap) + boxW / 2;
    const midX = (fx + tx) / 2;
    const py = 46;
    const pillW = Math.max(82, packet.label.length * 8 + 20);
    packetSvg = `
      <g class="anim-pop">
        ${packet.from !== packet.to ? `<path d="M ${fx} ${y - 4} Q ${midX} ${py - 10} ${tx} ${y - 4}" fill="none" stroke="#22d3ee" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.7" />` : ''}
        <rect x="${midX - pillW / 2}" y="${py - 16}" width="${pillW}" height="26" rx="13" fill="#0d2238" stroke="#22d3ee" stroke-width="1.5" />
        <text x="${midX}" y="${py + 1}" text-anchor="middle" fill="#67e8f9" font-size="11" font-weight="700">${esc(packet.label)}</text>
      </g>`;
  }

  return `
    <svg class="anim-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(anim.title)}">
      <defs>
        <marker id="arrowHot" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#22d3ee" />
        </marker>
        <marker id="arrowDim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#3a4f78" />
        </marker>
      </defs>
      ${packetSvg}
      ${lines}
      ${nodesSvg}
      <text x="${width / 2}" y="206" text-anchor="middle" fill="#64748b" font-size="11">Step ${stepIdx + 1} of ${anim.steps.length} · ${esc(anim.title)}</text>
    </svg>`;
}

function renderHub(anim, stepIdx) {
  const base = anim.steps[0];
  const step = anim.steps[stepIdx] || base;
  const center = step.center || base.center;
  const sats = step.satellites || base.satellites || [];
  const active = step.active || [0];
  const cx = 430;
  const cy = 128;
  const positions = [
    { x: 155, y: 66 },
    { x: 705, y: 66 },
    { x: 155, y: 192 },
    { x: 705, y: 192 }
  ];

  let links = '';
  let satSvg = '';
  sats.forEach((s, i) => {
    const p = positions[i % positions.length];
    const isAct = active.includes(i + 1);
    links += `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="${isAct ? s.color : '#283857'}" stroke-width="${isAct ? 2.8 : 1.5}" class="${isAct ? 'anim-flow-dash' : ''}" />`;
    satSvg += `
      <g class="${isAct ? 'anim-pulse-node' : ''}">
        <rect x="${p.x - 86}" y="${p.y - 30}" width="172" height="60" rx="12" fill="${isAct ? '#16233d' : '#0f1729'}" stroke="${isAct ? s.color : '#2a3c5e'}" stroke-width="${isAct ? 2.4 : 1.4}" />
        <text x="${p.x}" y="${p.y - 3}" text-anchor="middle" fill="#f1f5f9" font-size="12.5" font-weight="700">${esc(s.label)}</text>
        <text x="${p.x}" y="${p.y + 16}" text-anchor="middle" fill="#8ea4c8" font-size="10.8">${esc(s.sub)}</text>
      </g>`;
  });

  const badge = step.packetLabel
    ? `<g class="anim-pop"><rect x="${cx - 66}" y="22" width="132" height="26" rx="13" fill="#0d2238" stroke="#22d3ee" stroke-width="1.5" /><text x="${cx}" y="39" text-anchor="middle" fill="#67e8f9" font-size="11" font-weight="700">${esc(step.packetLabel)}</text></g>`
    : '';

  return `
    <svg class="anim-svg" viewBox="0 0 860 256" role="img" aria-label="${esc(anim.title)}">
      ${links}
      ${badge}
      <g class="anim-pulse-node">
        <rect x="${cx - 88}" y="${cy - 40}" width="176" height="80" rx="16" fill="#172540" stroke="${center.color}" stroke-width="2.8" />
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">${esc(center.label)}</text>
        <text x="${cx}" y="${cy + 18}" text-anchor="middle" fill="#9fb0cb" font-size="11">${esc(center.sub)}</text>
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
      <rect x="110" y="${y}" width="84" height="32" rx="8" fill="${isHit ? '#1d2d50' : '#111a2e'}" stroke="${isHit ? '#fbbf24' : '#2c3f63'}" stroke-width="${isHit ? 2.2 : 1.3}" />
      <text x="152" y="${y + 20}" text-anchor="middle" fill="${isHit ? '#fde68a' : '#9fb0cb'}" font-size="12" font-weight="700">Bucket [${b.idx}]</text>`;
    if (b.items.length === 0) {
      rows += `<text x="220" y="${y + 20}" fill="#4b5e7f" font-size="12" font-style="italic">null (empty)</text>`;
    } else {
      b.items.forEach((item, j) => {
        const ix = 225 + j * 185;
        rows += `
          <line x1="${j === 0 ? 194 : ix - 22}" y1="${y + 16}" x2="${ix}" y2="${y + 16}" stroke="#22d3ee" stroke-width="2" />
          <g class="anim-pop">
            <rect x="${ix}" y="${y}" width="${b.tree ? 240 : 162}" height="32" rx="8" fill="${b.tree ? '#2a1d4a' : '#0f293b'}" stroke="${b.tree ? '#a78bfa' : '#22d3ee'}" stroke-width="1.6" />
            <text x="${ix + (b.tree ? 120 : 81)}" y="${y + 20}" text-anchor="middle" fill="#f1f5f9" font-size="11.5" font-weight="600">${esc(item)}</text>
          </g>`;
      });
    }
  });

  const badge = step.incoming
    ? `<g class="anim-pop"><rect x="330" y="6" width="210" height="26" rx="13" fill="#2b2109" stroke="#fbbf24" stroke-width="1.5" /><text x="435" y="23" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">${esc(step.incoming)}</text></g>`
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
      <g class="${inWin ? 'anim-pulse-node' : ''}">
        <rect x="${x}" y="96" width="${cellW}" height="74" rx="12" fill="${inWin ? '#122c44' : '#101829'}" stroke="${inWin ? '#22d3ee' : '#2a3d60'}" stroke-width="${inWin ? 2.5 : 1.4}" />
        <text x="${x + cellW / 2}" y="138" text-anchor="middle" fill="${inWin ? '#ffffff' : '#9fb0cb'}" font-size="22" font-weight="800">${esc(v)}</text>
        <text x="${x + cellW / 2}" y="192" text-anchor="middle" fill="#64748b" font-size="11">idx ${i}</text>
      </g>`;
  });

  const wx = startX + wl * (cellW + gap) - 8;
  const ww = (wr - wl + 1) * cellW + (wr - wl) * gap + 16;

  return `
    <svg class="anim-svg" viewBox="0 0 860 238" role="img" aria-label="${esc(anim.title)}">
      <rect x="${wx}" y="82" width="${ww}" height="96" rx="16" fill="rgba(34,211,238,0.06)" stroke="#22d3ee" stroke-width="1.8" stroke-dasharray="6 5" />
      <g class="anim-pop">
        <rect x="200" y="24" width="270" height="32" rx="16" fill="#10223d" stroke="#22d3ee" stroke-width="1.5" />
        <text x="335" y="45" text-anchor="middle" fill="#67e8f9" font-size="12.5" font-weight="700">${esc(step.label)}</text>
        <rect x="490" y="24" width="170" height="32" rx="16" fill="#0d2a22" stroke="#34d399" stroke-width="1.5" />
        <text x="575" y="45" text-anchor="middle" fill="#6ee7b7" font-size="12.5" font-weight="700">${esc(step.best)}</text>
      </g>
      ${cells}
    </svg>`;
}

function renderTree(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const nodes = {
    '50': { x: 430, y: 46 },
    '30': { x: 250, y: 112 },
    '70': { x: 610, y: 112 },
    '20': { x: 170, y: 184 },
    '40': { x: 330, y: 184 },
    '60': { x: 525, y: 184 },
    '80': { x: 695, y: 184 },
    '65': { x: 575, y: 238 }
  };
  const edges = [
    ['50', '30'], ['50', '70'], ['30', '20'], ['30', '40'], ['70', '60'], ['70', '80'], ['60', '65']
  ];
  const activeSet = new Set(step.active || []);
  const visitedSet = new Set(step.visited || []);

  let edgeSvg = edges.map(([a, b]) => {
    const na = nodes[a], nb = nodes[b];
    const lit = (visitedSet.has(a) || activeSet.has(a)) && (visitedSet.has(b) || activeSet.has(b));
    return `<line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}" stroke="${lit ? '#22d3ee' : '#2a3c5f'}" stroke-width="${lit ? 3 : 1.6}" />`;
  }).join('');

  let nodeSvg = Object.entries(nodes).map(([val, p]) => {
    const isAct = activeSet.has(val);
    const isVis = visitedSet.has(val);
    const isFound = isAct && step.found;
    const fill = isFound ? '#0e3a2b' : isAct ? '#192a4f' : isVis ? '#14273e' : '#0f172a';
    const stroke = isFound ? '#34d399' : isAct ? '#fbbf24' : isVis ? '#22d3ee' : '#2d4166';
    return `
      <g class="${isAct ? 'anim-pulse-node' : ''}">
        <circle cx="${p.x}" cy="${p.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 3 : 1.8}" />
        <text x="${p.x}" y="${p.y + 5}" text-anchor="middle" fill="#f1f5f9" font-size="13" font-weight="800">${val}</text>
      </g>`;
  }).join('');

  return `<svg class="anim-svg" viewBox="0 0 860 272" role="img" aria-label="${esc(anim.title)}">${edgeSvg}${nodeSvg}</svg>`;
}

function renderCompare(anim, stepIdx) {
  const base = anim.steps[0];
  const step = anim.steps[stepIdx] || base;
  const leftTitle = step.leftTitle || base.leftTitle;
  const rightTitle = step.rightTitle || base.rightTitle;
  const leftItems = step.leftItems || base.leftItems || [];
  const rightItems = step.rightItems || base.rightItems || [];
  const side = step.activeSide || 'both';

  const drawCol = (x, title, items, color, isHot) => {
    const rows = items.map((it, idx) => `
      <rect x="${x + 18}" y="${86 + idx * 42}" width="334" height="32" rx="8" fill="#0b1322" stroke="${isHot ? color : '#243452'}" stroke-opacity="${isHot ? 0.55 : 0.8}" />
      <text x="${x + 32}" y="${107 + idx * 42}" fill="#e2e8f0" font-size="12.2" font-weight="500">• ${esc(it)}</text>
    `).join('');
    return `
      <g class="${isHot ? 'anim-pop' : ''}">
        <rect x="${x}" y="24" width="370" height="202" rx="16" fill="${isHot ? '#142038' : '#0e1626'}" stroke="${isHot ? color : '#243452'}" stroke-width="${isHot ? 2.4 : 1.4}" />
        <rect x="${x + 18}" y="38" width="334" height="4" rx="2" fill="${color}" />
        <text x="${x + 18}" y="66" fill="#f8fafc" font-size="14.5" font-weight="800">${esc(title)}</text>
        ${rows}
      </g>`;
  };

  return `
    <svg class="anim-svg" viewBox="0 0 860 272" role="img" aria-label="${esc(anim.title)}">
      ${drawCol(36, leftTitle, leftItems, '#fb7185', side === 'left' || side === 'both')}
      <text x="430" y="132" text-anchor="middle" fill="#64748b" font-size="15" font-weight="800">VS</text>
      ${drawCol(454, rightTitle, rightItems, '#34d399', side === 'right' || side === 'both')}
      ${step.metric ? `<rect x="200" y="236" width="460" height="26" rx="13" fill="#13223e" stroke="#6366f1" stroke-width="1.3" /><text x="430" y="253" text-anchor="middle" fill="#c7d2fe" font-size="11.5" font-weight="700">${esc(step.metric)}</text>` : ''}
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
      <rect x="40" y="${y}" width="530" height="46" rx="10" fill="${isAct ? '#1b263d' : '#0f1729'}" stroke="${isAct ? '#fbbf24' : '#2a3c5f'}" stroke-width="${isAct ? 2.2 : 1.3}" />
      <text x="64" y="${y + 28}" fill="${isAct ? '#fde68a' : '#9fb0cb'}" font-size="12.5" font-weight="800">${esc(p.id)}</text>`;
    p.msgs.forEach((m, mi) => {
      const mx = 108 + mi * 145;
      const isOff = mi === p.offset;
      svg += `
        <g class="${isAct ? 'anim-pop' : ''}">
          <rect x="${mx}" y="${y + 8}" width="132" height="30" rx="7" fill="${isOff ? '#2e240b' : '#12263f'}" stroke="${isOff ? '#fbbf24' : '#38bdf8'}" stroke-width="1.4" />
          <text x="${mx + 66}" y="${y + 27}" text-anchor="middle" fill="#f1f5f9" font-size="10.8" font-weight="600">${esc(m)}</text>
        </g>`;
    });
  });

  consumers.forEach((c, idx) => {
    const y = 44 + idx * 62;
    svg += `
      <line x1="572" y1="${y + 23}" x2="626" y2="${y + 23}" stroke="#34d399" stroke-width="2" class="anim-flow-dash" />
      <rect x="628" y="${y + 4}" width="196" height="38" rx="10" fill="#0d2820" stroke="#34d399" stroke-width="1.6" />
      <text x="726" y="${y + 27}" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">${esc(c)}</text>`;
  });

  const badge = step.incoming
    ? `<rect x="290" y="8" width="210" height="24" rx="12" fill="#2b2109" stroke="#fbbf24" stroke-width="1.4" /><text x="395" y="24" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">${esc(step.incoming)}</text>`
    : '';

  return `<svg class="anim-svg" viewBox="0 0 860 246" role="img" aria-label="${esc(anim.title)}">${badge}${svg}</svg>`;
}

function renderK8s(anim, stepIdx) {
  const step = anim.steps[stepIdx] || anim.steps[0];
  const pods = step.pods || [];
  const running = pods.filter(p => p.status === 'Running').length;

  let podSvg = pods.map((p, i) => {
    const x = 230 + i * 200;
    const col = p.status === 'Running' ? '#34d399' : p.status === 'Starting' ? '#fbbf24' : '#fb7185';
    const bg = p.status === 'Running' ? '#0c2620' : p.status === 'Starting' ? '#2c220a' : '#2e1019';
    return `
      <g class="anim-pop ${p.status !== 'Running' ? 'anim-pulse-node' : ''}">
        <rect x="${x}" y="92" width="168" height="106" rx="14" fill="${bg}" stroke="${col}" stroke-width="2.4" />
        <text x="${x + 84}" y="126" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="800">${esc(p.name)}</text>
        <rect x="${x + 56}" y="138" width="56" height="22" rx="11" fill="#17243d" stroke="#6366f1" />
        <text x="${x + 84}" y="153" text-anchor="middle" fill="#c7d2fe" font-size="11" font-weight="700">${esc(p.ver)}</text>
        <text x="${x + 84}" y="182" text-anchor="middle" fill="${col}" font-size="12" font-weight="700">${esc(p.status)}</text>
      </g>`;
  }).join('');

  return `
    <svg class="anim-svg" viewBox="0 0 860 238" role="img" aria-label="${esc(anim.title)}">
      <rect x="38" y="88" width="164" height="114" rx="14" fill="#131f37" stroke="#6366f1" stroke-width="2" />
      <text x="120" y="122" text-anchor="middle" fill="#c7d2fe" font-size="12.5" font-weight="800">Control Plane</text>
      <text x="120" y="148" text-anchor="middle" fill="#9fb0cb" font-size="11.5">Desired: ${step.desired} pods</text>
      <text x="120" y="170" text-anchor="middle" fill="${running === step.desired ? '#34d399' : '#fbbf24'}" font-size="12" font-weight="700">Actual: ${running} healthy</text>
      <line x1="202" y1="145" x2="228" y2="145" stroke="#6366f1" stroke-width="2" class="anim-flow-dash" />
      <text x="530" y="54" text-anchor="middle" fill="#8ea4c8" font-size="12" font-weight="700">ClusterIP Service: http://order-service:8080</text>
      <line x1="314" y1="68" x2="714" y2="68" stroke="#22d3ee" stroke-width="2" class="anim-flow-dash" />
      ${podSvg}
    </svg>`;
}

export function renderAnimationFrame(anim, stepIdx = 0) {
  if (!anim || !anim.steps || anim.steps.length === 0) return '';
  const safeIdx = Math.max(0, Math.min(stepIdx, anim.steps.length - 1));
  switch (anim.mode) {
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
