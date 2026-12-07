/**
 * Cartoon-Style Switch Canvas Renderer for Switch Network (Puzzle G0020).
 * Completely separated from switch state, network logic, and hit-detection.
 * Supports 6 customizable switch themes with clear ON (lever UP) / OFF (lever DOWN) states.
 */

const THEME_PALETTES = {
  antique_brass: {
    onLight: '#F8DF7A',
    onMid: '#D6A928',
    onDark: '#8F6815',
    offLight: '#A8926A',
    offMid: '#786342',
    offDark: '#473822',
    rim: '#2B1711',
    innerRing: '#5E4212',
    leverStem: '#C99B2C',
    leverKnobOn: '#F2C94C',
    leverKnobOff: '#8C7451',
    screw: '#B89242',
    hasGears: false,
    hasWoodGrain: false,
  },
  wooden: {
    onLight: '#C99B63',
    onMid: '#9B6C3A',
    onDark: '#5E3D1C',
    offLight: '#8E6A47',
    offMid: '#684A2E',
    offDark: '#3E2A17',
    rim: '#2B1711',
    innerRing: '#4A2D20',
    leverStem: '#B58A20',
    leverKnobOn: '#D6A928',
    leverKnobOff: '#78804A',
    screw: '#8C7451',
    hasGears: false,
    hasWoodGrain: true,
  },
  stone: {
    onLight: '#B7B2A3',
    onMid: '#8A8475',
    onDark: '#575247',
    offLight: '#827E74',
    offMid: '#5E5B53',
    offDark: '#3A3833',
    rim: '#2B1711',
    innerRing: '#3D3A34',
    leverStem: '#A59E8E',
    leverKnobOn: '#D6A928',
    leverKnobOff: '#68645B',
    screw: '#6B675E',
    hasGears: false,
    hasWoodGrain: false,
  },
  royal_gold: {
    onLight: '#FFF0A8',
    onMid: '#F2C94C',
    onDark: '#B58A20',
    offLight: '#C59E3A',
    offMid: '#8D6B18',
    offDark: '#5A410B',
    rim: '#2B1711',
    innerRing: '#7A5608',
    leverStem: '#F2C94C',
    leverKnobOn: '#FFF4BD',
    leverKnobOff: '#9C7A22',
    screw: '#F2C94C',
    hasGears: false,
    hasWoodGrain: false,
  },
  steampunk: {
    onLight: '#E59A5C',
    onMid: '#B86B35',
    onDark: '#6B3716',
    offLight: '#9C6B49',
    offMid: '#6E462C',
    offDark: '#3E2414',
    rim: '#2B1711',
    innerRing: '#4A2810',
    leverStem: '#D6A928',
    leverKnobOn: '#F2C94C',
    leverKnobOff: '#78804A',
    screw: '#D6A928',
    hasGears: true,
    hasWoodGrain: false,
  },
  ceramic: {
    onLight: '#FFF8EB',
    onMid: '#F2E3C9',
    onDark: '#C2AE8E',
    offLight: '#D8C7AE',
    offMid: '#A6957D',
    offDark: '#6E6150',
    rim: '#2B1711',
    innerRing: '#268C83',
    leverStem: '#268C83',
    leverKnobOn: '#D6A928',
    leverKnobOff: '#78804A',
    screw: '#268C83',
    hasGears: false,
    hasWoodGrain: false,
  },
};

/**
 * Draw the cartoon switch plate + lever at (cx, cy) with radius r.
 */
export function drawCartoonSwitchArtwork(ctx, cx, cy, r, isOn, themeId = 'antique_brass') {
  const pal = THEME_PALETTES[themeId] || THEME_PALETTES.antique_brass;

  ctx.save();

  // Optional Steampunk gear teeth behind plate
  if (pal.hasGears) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = isOn ? '#B58A20' : '#6E563B';
    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = 2;
    const teeth = 10;
    for (let i = 0; i < teeth; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / teeth);
      ctx.beginPath();
      ctx.roundRect(-r * 0.16, -r - 5, r * 0.32, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Drop shadow & ON glow
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy + 2, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fill();
  ctx.restore();

  // Circular Plate with warm gradient
  const grad = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.1, cx, cy, r);
  if (isOn) {
    grad.addColorStop(0, pal.onLight);
    grad.addColorStop(0.55, pal.onMid);
    grad.addColorStop(1, pal.onDark);
  } else {
    grad.addColorStop(0, pal.offLight);
    grad.addColorStop(0.6, pal.offMid);
    grad.addColorStop(1, pal.offDark);
  }

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  if (isOn) {
    ctx.shadowColor = '#F2C94C';
    ctx.shadowBlur = 14;
  }
  ctx.fill();
  ctx.shadowBlur = 0;

  // Dark brown cartoon outline
  ctx.lineWidth = 3;
  ctx.strokeStyle = pal.rim;
  ctx.stroke();

  // Subtle antique curved highlight arc (top-left)
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.82, Math.PI * 1.1, Math.PI * 1.65);
  ctx.strokeStyle = isOn ? 'rgba(255, 250, 220, 0.55)' : 'rgba(255, 245, 220, 0.22)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Optional wood grain lines
  if (pal.hasWoodGrain) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(43, 23, 17, 0.22)';
    ctx.lineWidth = 1.5;
    for (let offset = -r * 0.5; offset <= r * 0.5; offset += r * 0.35) {
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + offset);
      ctx.quadraticCurveTo(cx, cy + offset + 4, cx + r, cy + offset - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Concentric decorative rings
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = pal.innerRing;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.strokeStyle = pal.rim;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = isOn ? 'rgba(43, 23, 17, 0.25)' : 'rgba(43, 23, 17, 0.42)';
  ctx.fill();
  ctx.stroke();

  // Two small decorative side screws (left & right)
  const screwOffset = r * 0.57;
  const screwRadius = Math.max(3, r * 0.1);
  for (const sx of [cx - screwOffset, cx + screwOffset]) {
    ctx.beginPath();
    ctx.arc(sx, cy, screwRadius, 0, Math.PI * 2);
    ctx.fillStyle = pal.screw;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = pal.rim;
    ctx.stroke();

    // Screw slot
    ctx.beginPath();
    ctx.moveTo(sx - screwRadius * 0.55, cy - screwRadius * 0.35);
    ctx.lineTo(sx + screwRadius * 0.55, cy + screwRadius * 0.35);
    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Central Toggle Lever: UP when ON, DOWN when OFF
  const dir = isOn ? -1 : 1;
  const stemLen = r * 0.56;
  const knobY = cy + dir * stemLen;
  const knobR = Math.max(5.5, r * 0.22);

  // Lever shadow
  ctx.beginPath();
  ctx.moveTo(cx + 2, cy + 2);
  ctx.lineTo(cx + 2, knobY + 2);
  ctx.strokeStyle = 'rgba(43, 23, 17, 0.45)';
  ctx.lineWidth = Math.max(5, r * 0.2);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Lever shaft
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, knobY);
  ctx.strokeStyle = pal.rim;
  ctx.lineWidth = Math.max(6.5, r * 0.24);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, knobY);
  ctx.strokeStyle = pal.leverStem;
  ctx.lineWidth = Math.max(3.8, r * 0.14);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Rounded Lever Handle Knob
  const knobGrad = ctx.createRadialGradient(
    cx - knobR * 0.3,
    knobY - knobR * 0.3,
    1,
    cx,
    knobY,
    knobR
  );
  knobGrad.addColorStop(0, isOn ? '#FFF8D6' : '#C9B38C');
  knobGrad.addColorStop(1, isOn ? pal.leverKnobOn : pal.leverKnobOff);

  ctx.beginPath();
  ctx.arc(cx, knobY, knobR, 0, Math.PI * 2);
  ctx.fillStyle = knobGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = pal.rim;
  ctx.stroke();

  ctx.restore();
}

/**
 * Render a full SwitchNode inside the game arena (target ring, selection halo, cartoon switch, ID label).
 */
export function renderSwitchNode(ctx, node, themeId, ambientTime, isLinkedToActive) {
  ctx.save();

  const shakeX = node.shakeTimer > 0 ? Math.sin(node.shakeTimer * 60) * 5 : 0;
  const cx = node.x + shakeX;
  const cy = node.y;
  const scale = 1 + node.toggleAnim * 0.16;
  const r = node.radius * scale;

  // 1. Outer Target Configuration Ring (#B58A20 / #D6A928 for Target ON, #78804A for Target OFF)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.strokeStyle = node.targetOn ? '#D6A928' : '#78804A';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.restore();

  // 2. Selection / Hover / Linked-Neighbor Halo (#F2C94C)
  if (node.selected || node.hovered) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ambientTime * 1.2);
    ctx.beginPath();
    ctx.arc(0, 0, r + 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([10, 6]);
    ctx.stroke();
    ctx.restore();
  } else if (isLinkedToActive) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 13, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(242, 201, 76, 0.5)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // 3. Cartoon Switch Artwork (lever UP = ON, lever DOWN = OFF)
  drawCartoonSwitchArtwork(ctx, cx, cy, r, node.isOn, themeId);

  // 4. Hazard / Lock Overlay
  if (node.hazardState === 'danger') {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#D96B55';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (node.locked) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(214, 169, 40, 0.38)';
    ctx.fill();
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (node.hazardState === 'warning') {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // 4b. Hint Ring & Tag (when Hint is active for this switch)
  if (node.hinted) {
    const pulse = 0.5 + 0.5 * Math.sin(ambientTime * 6);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 18 + pulse * 3, 0, Math.PI * 2);
    ctx.strokeStyle = '#268C83';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(cx - 20, cy - r - 30, 40, 15, 4);
    ctx.fillStyle = '#268C83';
    ctx.fill();
    ctx.fillStyle = '#F2E3C9';
    ctx.font = '700 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HINT', cx, cy - r - 22.5);
    ctx.restore();
  }

  // 5. Crisp ID & State Pill below the switch plate
  const pillW = 48;
  const pillH = 16;
  const pillX = cx - pillW / 2;
  const pillY = cy + r + 12;

  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 5);
  ctx.fillStyle = '#2B1711';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = node.isMatched() ? '#D6A928' : '#8C7451';
  ctx.stroke();

  ctx.fillStyle = '#F2E3C9';
  ctx.font = '700 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const stateLabel = node.locked ? 'LOCK' : node.isOn ? 'ON' : 'OFF';
  ctx.fillText(`${node.id}:${stateLabel}`, cx, pillY + pillH / 2 + 0.5);

  ctx.restore();
}

/**
 * Render a small live preview of a switch theme onto a preview <canvas>.
 */
export function renderSwitchPreview(canvas, themeId, isOn = true) {
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#3A2118';
  ctx.fillRect(0, 0, w, h);

  drawCartoonSwitchArtwork(ctx, w / 2, h / 2, Math.min(w, h) * 0.34, isOn, themeId);
}
