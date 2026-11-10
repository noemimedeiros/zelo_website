import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

/**
 * As quatro ilustrações da introdução do app, em traço fino com detalhes coloridos.
 * Tradução direta de zelo_app/lib/features/onboarding/view/intro_illustration.dart:
 * se mudar lá, mude aqui. Decorativas: o texto ao lado carrega o sentido.
 */
export type SceneName = 'neighborhood' | 'report' | 'support' | 'followUp';

const DARK = '#15171A';
const f = (n: number) => +n.toFixed(2);

const line = (x1: number, y1: number, x2: number, y2: number, cls = 's') =>
  `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;

function sparkle(cx: number, cy: number, size: number, cls: string) {
  const w = size * 0.62;
  return `<path class="${cls}" d="M${cx} ${cy - size}Q${cx + 1} ${cy - 1} ${f(cx + w)} ${cy}Q${cx + 1} ${cy + 1} ${cx} ${cy + size}Q${cx - 1} ${cy + 1} ${f(cx - w)} ${cy}Q${cx - 1} ${cy - 1} ${cx} ${cy - size}Z"/>`;
}

function asterisk(cx: number, cy: number, size: number) {
  let out = '';
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    const dx = Math.cos(a) * size;
    const dy = Math.sin(a) * size;
    out += line(cx - dx, cy - dy, cx + dx, cy + dy, 't');
  }
  return out;
}

function rays(cx: number, cy: number, from: number, to: number, angles: number[]) {
  return angles
    .map((deg) => {
      const a = (deg * Math.PI) / 180;
      return line(cx + Math.cos(a) * from, cy + Math.sin(a) * from, cx + Math.cos(a) * to, cy + Math.sin(a) * to, 't');
    })
    .join('');
}

function windows(x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number, lit: number[]) {
  let out = '';
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const cls = lit.includes(r * cols + c) ? 'y t' : 't';
      out += `<rect class="${cls}" x="${x + c * (w + gx)}" y="${y + r * (h + gy)}" width="${w}" height="${h}" rx="1.5"/>`;
    }
  return out;
}

function tree(x: number, g: number) {
  const crown = `M${x - 20} ${g - 44}C${x - 32} ${g - 66} ${x - 12} ${g - 92} ${x} ${g - 86}C${x + 16} ${g - 96} ${x + 34} ${g - 68} ${x + 20} ${g - 46}C${x + 14} ${g - 34} ${x - 12} ${g - 32} ${x - 20} ${g - 44}Z`;
  return (
    `<path class="sl" transform="translate(4 4)" d="${crown}"/><path class="ink s" d="${crown}"/>` +
    `<path class="s" d="M${x} ${g}V${g - 56}M${x} ${g - 40}L${x + 9} ${g - 50}M${x} ${g - 30}L${x - 8} ${g - 40}"/>`
  );
}

function cone(x: number, g: number, small = false) {
  const s = small ? 0.72 : 1;
  const body = `M${f(x - 12 * s)} ${f(g - 7 * s)}L${f(x - 3 * s)} ${f(g - 44 * s)}Q${x} ${f(g - 47 * s)} ${f(x + 3 * s)} ${f(g - 44 * s)}L${f(x + 12 * s)} ${f(g - 7 * s)}Z`;
  const band = `M${f(x - 9.324 * s)} ${f(g - 18 * s)}L${f(x - 6.649 * s)} ${f(g - 29 * s)}H${f(x + 6.649 * s)}L${f(x + 9.324 * s)} ${f(g - 18 * s)}Z`;
  return (
    `<path class="ink" d="${body}"/><path class="y" d="${band}"/><path class="s" d="${body}"/>` +
    `<rect class="s" x="${f(x - 18 * s)}" y="${f(g - 7 * s)}" width="${f(36 * s)}" height="${f(7 * s)}" rx="2"/>`
  );
}

function pin(x: number, y: number) {
  return (
    `<path class="y" d="M${x} ${y + 26}C${x - 8} ${y + 12} ${x - 18} ${y + 4} ${x - 18} ${y - 8}A18 18 0 0 1 ${x + 18} ${y - 8}C${x + 18} ${y + 4} ${x + 8} ${y + 12} ${x} ${y + 26}Z"/>` +
    `<circle cx="${x}" cy="${y - 8}" r="7" fill="${DARK}"/>` +
    `<ellipse class="t" cx="${x}" cy="${y + 31}" rx="13" ry="3"/>`
  );
}

/** Balão de fala com a seta de apoio do app. */
function bubble(l: number, t: number, w: number, h: number, fill: string, arrow: string) {
  const r = h * 0.3;
  const R = l + w;
  const b = t + h;
  const d =
    `M${f(l + r)} ${t}H${f(R - r)}A${f(r)} ${f(r)} 0 0 1 ${R} ${f(t + r)}V${f(b - r)}A${f(r)} ${f(r)} 0 0 1 ${f(R - r)} ${b}` +
    `H${f(l + w * 0.42)}L${f(l + w * 0.08)} ${f(b + h * 0.28)}L${f(l + w * 0.18)} ${b}H${f(l + r)}` +
    `A${f(r)} ${f(r)} 0 0 1 ${l} ${f(b - r)}V${f(t + r)}A${f(r)} ${f(r)} 0 0 1 ${f(l + r)} ${t}Z`;
  const cx = l + w / 2;
  const cy = t + h / 2;
  const sz = h * 0.28;
  return (
    `<path class="${fill} s" d="${d}"/>` +
    `<path d="M${f(cx)} ${f(cy + sz)}V${f(cy - sz)}M${f(cx - sz * 0.7)} ${f(cy - sz * 0.3)}L${f(cx)} ${f(cy - sz)}L${f(cx + sz * 0.7)} ${f(cy - sz * 0.3)}" fill="none" stroke="${arrow}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

function arc(cx: number, cy: number, r: number, start: number, sweep: number, cls: string) {
  const x1 = cx + r * Math.cos(start);
  const y1 = cy + r * Math.sin(start);
  const x2 = cx + r * Math.cos(start + sweep);
  const y2 = cy + r * Math.sin(start + sweep);
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}A${r} ${r} 0 0 1 ${f(x2)} ${f(y2)}"/>`;
}

const deg = (rad: number) => f((rad * 180) / Math.PI);

const SCENES: Record<SceneName, () => string> = {
  neighborhood: () =>
    `<rect class="sl" x="127" y="57" width="66" height="139" rx="3"/>` +
    `<rect class="ink s" x="122" y="52" width="66" height="144" rx="3"/>` +
    windows(132, 66, 3, 5, 11, 14, 7, 9, [4, 9]) +
    `<path class="ink s" d="M70 196V108L96 92L122 108V196"/>` +
    windows(80, 118, 2, 2, 12, 13, 8, 9, []) +
    `<path class="t" d="M89 196V177A7 7 0 0 1 96 170A7 7 0 0 1 103 177V196"/>` +
    `<path class="ink s" d="M188 196V124H222A10 10 0 0 1 232 134V196"/>` +
    windows(197, 136, 2, 2, 10, 11, 7, 9, [3]) +
    tree(40, 196) +
    `<path class="s" d="M258 196V104Q258 88 243 88H236"/>` +
    `<rect class="s" x="224" y="85" width="16" height="7" rx="3"/>` +
    `<circle class="y" cx="232" cy="98" r="5"/>` +
    rays(232, 98, 9, 15, [40, 90, 140]) +
    line(14, 196, 286, 196) +
    Array.from({ length: 7 }, (_, i) => line(34 + i * 36, 208, 52 + i * 36, 208, 't')).join('') +
    sparkle(58, 58, 12, 'y') +
    sparkle(246, 44, 8, 'sl') +
    asterisk(214, 72, 8) +
    `<circle class="t" cx="22" cy="72" r="3.5"/><circle class="sl" cx="274" cy="76" r="2.5"/><circle class="ln" cx="104" cy="42" r="2"/>`,

  report: () =>
    `<path class="s" d="M10 192Q70 176 124 182M196 186Q250 192 292 178"/>` +
    cone(250, 188) +
    `<g transform="translate(150 112) rotate(${deg(-0.09)})">` +
    `<rect class="sl" x="-46" y="-92" width="104" height="196" rx="17"/>` +
    `<rect class="ink s" x="-52" y="-98" width="104" height="196" rx="17"/>` +
    `<rect class="t" x="-14" y="-90" width="28" height="6" rx="3"/>` +
    `<clipPath id="scene-screen"><rect x="-43" y="-74" width="86" height="122" rx="7"/></clipPath>` +
    `<g clip-path="url(#scene-screen)">` +
    `<rect x="-43" y="-74" width="86" height="44" fill="rgb(127 151 171 / 0.25)"/>` +
    `<path class="t" d="M-43 -30L-14 -34L43 -28"/>` +
    [0, 1, 2].map((i) => line(-30 + i * 30, -14, -20 + i * 30, -14, 't')).join('') +
    // Buraco de borda quebrada, com lascas e rachaduras em ponta (no app era oval).
    `<path class="s" style="fill:#000" d="M-31 15L-25 9L-27 3L-17 5L-12 -2L-4 2L3 -4L9 1L17 -1L21 5L30 4L27 11L35 16L27 20L28 27L19 25L13 33L6 27L-3 34L-8 27L-17 31L-19 24L-28 25L-25 19Z"/>` +
    `<path class="t" d="M-12 12L-6 16L0 11L7 15L14 10"/>` +
    `<path class="t" d="M30 4L36 -1L37 -7M35 16L41 17L44 13M28 27L33 33L32 39M13 33L15 40L21 44M-3 34L-6 41M-17 31L-23 37L-30 38M-31 15L-38 12L-41 6M-12 -2L-15 -8L-21 -10M9 1L11 -6"/>` +
    `</g>` +
    `<rect class="t" x="-43" y="-74" width="86" height="122" rx="7"/>` +
    `<path class="s ys" d="M-34 -1V-10H-25M25 -10H34V-1M34 31V40H25M-25 40H-34V31"/>` +
    `<circle class="s" cx="0" cy="74" r="13"/><circle class="y" cx="0" cy="74" r="9"/>` +
    `</g>` +
    pin(64, 92) +
    sparkle(230, 60, 11, 'y') +
    sparkle(38, 132, 7, 'sl') +
    asterisk(262, 112, 7) +
    `<circle class="t" cx="36" cy="44" r="3"/><circle class="sl" cx="268" cy="150" r="2.5"/>` +
    rays(150, 12, 4, 10, [-120, -90, -60]),

  support: () =>
    line(14, 200, 286, 200) +
    bubble(122, 124, 44, 34, 'ink', 'var(--line)') +
    bubble(160, 78, 56, 42, 'sl', DARK) +
    bubble(202, 18, 72, 54, 'y', DARK) +
    `<g transform="translate(70 138) rotate(${deg(-0.42)})">` +
    `<path class="ink s" d="M-34 -10L-6 -10L32 -32Q38 0 32 32L-6 10L-34 10Q-39 0 -34 -10Z"/>` +
    line(-6, -10, -6, 10, 't') +
    line(24, -27, 24, 27, 't') +
    `<path class="ink s" d="M-22 10L-26 36Q-26 42 -19 42Q-13 42 -13 36L-10 10"/>` +
    `</g>` +
    arc(80, 134, 44, -1.28, 0.5, 't') +
    arc(80, 134, 54, -1.28, 0.5, 's ys') +
    arc(80, 134, 64, -1.28, 0.5, 't') +
    sparkle(248, 112, 12, 'y') +
    sparkle(36, 60, 8, 'sl') +
    asterisk(150, 40, 7) +
    `<circle class="t" cx="262" cy="160" r="3.5"/><circle class="sl" cx="98" cy="36" r="2.5"/><circle class="ln" cx="208" cy="158" r="2"/>`,

  followUp: () =>
    line(14, 204, 286, 204) +
    `<g transform="translate(126 102) rotate(${deg(-0.06)})">` +
    `<rect class="sl" x="-56" y="-82" width="124" height="176" rx="10"/>` +
    `<rect class="ink s" x="-62" y="-88" width="124" height="176" rx="10"/>` +
    `<path class="ink s" d="M-24 -82V-92Q-24 -97 -18 -97H-9A9 9 0 0 1 9 -97H18Q24 -97 24 -92V-82Z"/>` +
    [0, 1, 2]
      .map((i) => {
        const y = -54 + i * 46;
        const last = i === 2;
        const check = `M-45 ${y}L-41.5 ${y + 3.5}L-35 ${y - 4}`;
        return (
          `<circle class="${last ? 'y' : 't'}" cx="-40" cy="${y}" r="10"/>` +
          (last
            ? `<path d="${check}" fill="none" stroke="${DARK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
            : `<path class="t" d="${check}"/>`) +
          line(-22, y - 5, i === 1 ? 36 : 46, y - 5) +
          line(-22, y + 6, i === 0 ? 22 : 30, y + 6, 't')
        );
      })
      .join('') +
    `</g>` +
    `<g transform="translate(226 204) rotate(${deg(0.2)})">` +
    line(0, -24, 0, -128) +
    line(-9, -128, 9, -128) +
    `<path class="sl s" d="M-10 -26L10 -26L10 -8Q0 6 -10 -8Z"/>` +
    `</g>` +
    cone(262, 204, true) +
    `<rect class="y t" x="150" y="200" width="56" height="8" rx="4"/>` +
    sparkle(42, 66, 12, 'y') +
    sparkle(272, 72, 8, 'sl') +
    asterisk(38, 144, 7) +
    `<circle class="t" cx="256" cy="36" r="3.5"/><circle class="sl" cx="52" cy="110" r="2.5"/>` +
    rays(236, 66, 5, 11, [-150, -115, -80]),
};

@Component({
  selector: 'app-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 300 240" aria-hidden="true" focusable="false" [innerHTML]="svg()"></svg>`,
  styles: `
    :host { display: block; --line: var(--text); }
    svg { width: 100%; height: auto; overflow: visible; }
    :host ::ng-deep {
      .s, .t { fill: none; stroke: var(--line); stroke-linecap: round; stroke-linejoin: round; }
      .s { stroke-width: 1.7; }
      .t { stroke-width: 1.1; }
      .ink { fill: var(--ink); }
      .sl { fill: var(--slate); }
      .y { fill: var(--brand); }
      .ys { stroke: var(--brand); }
      .ln { fill: var(--line); }
      .s.ink, .s.sl, .s.y, .t.y { stroke: var(--line); }
    }
  `,
})
export class Scene {
  readonly name = input.required<SceneName>();
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly svg = computed(() => this.sanitizer.bypassSecurityTrustHtml(SCENES[this.name()]()));
}
