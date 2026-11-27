import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

/**
 * Ilustração no lugar da foto, nos problemas sem foto. Tradução direta de
 * zelo_app/lib/features/problems/view/category_illustration.dart (grade de 72 por 72,
 * traço fino com um detalhe colorido; cada categoria com a sua cor, nunca o amarelo da
 * marca nem o vermelho de alerta). Se mudar lá, mude aqui.
 */
export type NoPhotoCategory =
  | 'water_shortage'
  | 'power_outage'
  | 'medicine_shortage'
  | 'health_service'
  | 'school_service'
  | 'traffic'
  | 'public_transport'
  | 'waste_collection'
  | 'stray_dogs'
  | 'pests'
  | 'bad_smell';

export const NO_PHOTO_CATEGORIES: { slug: NoPhotoCategory; label: string; icon: string }[] = [
  { slug: 'water_shortage', label: 'Falta de água', icon: 'water' },
  { slug: 'power_outage', label: 'Falta de energia', icon: 'bolt' },
  { slug: 'medicine_shortage', label: 'Falta de medicamentos', icon: 'medicine' },
  { slug: 'health_service', label: 'Atendimento na saúde', icon: 'health' },
  { slug: 'school_service', label: 'Vagas e professores', icon: 'school' },
  { slug: 'traffic', label: 'Trânsito e sinalização', icon: 'traffic' },
  { slug: 'public_transport', label: 'Transporte público', icon: 'bus' },
  { slug: 'waste_collection', label: 'Coleta que não passa', icon: 'trash' },
  { slug: 'stray_dogs', label: 'Cachorros nas ruas', icon: 'dog' },
  { slug: 'pests', label: 'Mosquitos e pragas', icon: 'bug' },
  { slug: 'bad_smell', label: 'Mau cheiro', icon: 'smell' },
];

export const CATEGORY_COLORS: Record<NoPhotoCategory, string> = {
  water_shortage: '#4FA3E0',
  power_outage: '#E08A3C',
  medicine_shortage: '#DB6C8B',
  health_service: '#3FA796',
  school_service: '#6F8FD8',
  traffic: '#58A86B',
  public_transport: '#8C7BD6',
  waste_collection: '#7FA650',
  stray_dogs: '#B98352',
  pests: '#A66FB5',
  bad_smell: '#8F9E57',
};

/** A cor misturada com preto (o saco da frente, no Flutter Color.lerp com preto). */
function darken(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.round(((n >> s) & 255) * (1 - t));
  return `rgb(${ch(16)} ${ch(8)} ${ch(0)})`;
}

const pen = (w = 1.8, tint = 'var(--line)') =>
  `fill="none" stroke="${tint}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const seg = (list: number[][], attrs: string) =>
  list.map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" ${attrs}/>`).join('');
const rr = (l: number, t: number, r: number, b: number, rad: number, attrs: string, dx = 0) =>
  `<rect x="${l + dx}" y="${t + dx}" width="${r - l}" height="${b - t}" rx="${rad}" ${attrs}/>`;

function draw(cat: NoPhotoCategory, color: string): string {
  const fill = `fill="${color}"`;
  const soft = `fill="${color}" fill-opacity="0.45"`;
  const P = pen();
  switch (cat) {
    case 'water_shortage': {
      const body = 'M12 27L38 27Q52 27 52 40L52 43L42 43L42 41Q42 37 38 37L12 37Z';
      return (
        `<path d="${body}" transform="translate(1.5 1.5)" ${soft}/><path d="${body}" ${P}/>` +
        seg([[12, 22, 12, 42], [29, 27, 29, 19]], P) +
        seg([[21, 18, 37, 18]], pen(2.6)) +
        `<path d="M47 48Q52.5 55 52.5 58A5.5 5.5 0 0 1 41.5 58Q41.5 55 47 48Z" ${fill}/>` +
        seg([[18, 52, 18, 56], [25, 49, 25, 53], [32, 52, 32, 56]], pen(1.2))
      );
    }
    case 'power_outage': {
      const glass = 'M30 47Q30 42 25 38A15 15 0 1 1 47 38Q42 42 42 47Z';
      return (
        `<path d="${glass}" transform="translate(1.5 1.5)" ${soft}/><path d="${glass}" ${P}/>` +
        seg([[30, 52, 42, 52], [33, 57, 39, 57]], P) +
        `<path d="M38 19L31 30L36 30L34 39L42 27L37 27Z" ${fill}/>` +
        seg([[15, 14, 57, 60]], pen(2.2))
      );
    }
    case 'medicine_shortage':
      return (
        rr(19, 27, 45, 59, 5, soft, 1.5) +
        rr(19, 27, 45, 59, 5, P) +
        rr(22, 16, 42, 24, 2.5, P) +
        seg([[25, 24, 25, 27], [39, 24, 39, 27]], P) +
        `<rect x="24" y="35" width="16" height="16" ${pen(1.3)}/>` +
        seg([[32, 38.5, 32, 47.5], [27.5, 43, 36.5, 43]], pen(2.8, color)) +
        `<g transform="translate(53 52) rotate(${((-0.7 * 180) / Math.PI).toFixed(2)})">` +
        `<rect x="-8" y="-4" width="16" height="8" rx="4" ${pen(1.6)}/>` +
        `<path d="M0 -4H-4A4 4 0 0 0 -4 4H0Z" ${fill}/></g>`
      );
    case 'health_service':
      return (
        rr(15, 17, 45, 57, 4, soft, 1.5) +
        rr(15, 17, 45, 57, 4, P) +
        rr(23, 13, 37, 21, 2.5, fill) +
        rr(23, 13, 37, 21, 2.5, pen(1.5)) +
        `<path d="M20 33L26 33L29 27L33 38L36 33L41 33" ${pen(1.8, color)}/>` +
        seg([[21, 43, 33, 43], [21, 49, 29, 49]], pen(1.3)) +
        `<circle cx="48" cy="49" r="11" fill="${color}" fill-opacity="0.9"/><circle cx="48" cy="49" r="11" ${P}/>` +
        seg([[48, 49, 48, 42], [48, 49, 53, 51.5]], pen(1.8))
      );
    case 'school_service':
      return (
        rr(14, 13, 58, 35, 2.5, soft) +
        rr(14, 13, 58, 35, 2.5, P) +
        `<path d="M31 22Q31 17 36 17Q41 17 41 21Q41 24 36 26" ${pen(1.8)}/>` +
        `<circle cx="36" cy="30" r="1.2" fill="var(--line)"/>` +
        rr(18, 42, 45, 46, 1.5, fill) +
        rr(18, 42, 45, 46, 1.5, pen(1.5)) +
        seg([[21, 46, 19, 60], [42, 46, 44, 60], [52, 41, 50, 51], [50, 51, 58, 51], [50, 51, 49, 60], [57, 51, 58, 60]], P)
      );
    case 'traffic':
      return (
        rr(25, 10, 47, 50, 7, soft, 1.5) +
        rr(25, 10, 47, 50, 7, P) +
        `<circle cx="36" cy="18.5" r="4.2" ${pen(1.5)}/><circle cx="36" cy="30" r="4.2" ${pen(1.5)}/>` +
        `<circle cx="36" cy="41.5" r="4.2" ${fill}/><circle cx="36" cy="41.5" r="4.2" ${pen(1.5)}/>` +
        seg([[36, 50, 36, 62]], pen(2.4)) +
        seg([[28, 62, 44, 62], [25, 16, 20, 18], [25, 27, 20, 29], [25, 38, 20, 40], [47, 16, 52, 18], [47, 27, 52, 29], [47, 38, 52, 40]], P) +
        seg([[56, 45, 60, 47], [57, 40, 61, 39], [16, 45, 12, 47], [15, 40, 11, 39]], pen(1.4, color))
      );
    case 'public_transport':
      return (
        rr(17, 13, 55, 54, 6, soft, 1.5) +
        rr(17, 13, 55, 54, 6, P) +
        rr(26, 16.5, 46, 21.5, 2, fill) +
        rr(21, 25, 51, 41, 3, pen(1.5)) +
        seg([[36, 25, 36, 41]], pen(1.3)) +
        `<circle cx="24" cy="47.5" r="2.2" ${fill}/><circle cx="48" cy="47.5" r="2.2" ${fill}/>` +
        rr(22, 54, 28, 60, 1.5, P) +
        rr(44, 54, 50, 60, 1.5, P) +
        seg([[17, 28, 12, 28], [12, 28, 12, 35], [55, 28, 60, 28], [60, 28, 60, 35], [31, 48, 41, 48]], P)
      );
    case 'waste_collection': {
      const bag = (x: number, top: number, w: number, base: number) =>
        `M${x - 4} ${top + 5}Q${x - w} ${top + 14} ${x - w + 1} ${base - 5}Q${x - w + 1} ${base} ${x - w + 7} ${base}` +
        `L${x + w - 7} ${base}Q${x + w - 1} ${base} ${x + w - 1} ${base - 5}Q${x + w} ${top + 14} ${x + 4} ${top + 5}Z`;
      const back = bag(46, 18, 14, 57);
      const front = bag(27, 26, 14, 59);
      return (
        `<path d="${back}" ${fill}/><path d="${back}" ${P}/>` +
        `<path d="${front}" fill="${darken(color, 0.35)}"/><path d="${front}" ${P}/>` +
        seg([[46, 23, 41, 16], [46, 23, 51, 16], [27, 31, 22, 24], [27, 31, 32, 24]], P) +
        seg([[21, 43, 20, 50], [10, 60, 62, 60]], pen(1.4))
      );
    }
    case 'stray_dogs': {
      const body =
        'M47 16Q54 18 55 23L61 25Q62 31 56 31.5L51 32Q49 40 49 59L43 59L42 47Q39 52 38 59L22 59Q16 50 24 41Q33 34 37 24Q40 15 47 16Z';
      const ear = 'M42 17Q35 19 36 30Q43 29 44 19Z';
      return (
        `<path d="${body}" transform="translate(1.5 1.5)" ${soft}/><path d="${body}" ${P}/>` +
        `<path d="${ear}" ${fill}/><path d="${ear}" ${pen(1.5)}/>` +
        `<path d="M21 56Q10 54 11 43" ${pen(2.4)}/>` +
        `<circle cx="50" cy="22.5" r="1.3" fill="var(--line)"/><circle cx="60" cy="26.5" r="1.8" fill="var(--line)"/>`
      );
    }
    case 'pests': {
      const wing = (s: number) => `M0 -4C${s * 8} -20 ${s * 25} -16 ${s * 24} -6C${s * 22} 2 ${s * 8} 2 0 -4Z`;
      return (
        `<g transform="translate(36 35) rotate(${((-0.35 * 180) / Math.PI).toFixed(2)})">` +
        [-1, 1].map((s) => `<path d="${wing(s)}" ${soft}/><path d="${wing(s)}" ${pen(1.5)}/>`).join('') +
        `<circle cx="0" cy="-9" r="4" ${fill}/><circle cx="0" cy="-9" r="4" ${P}/>` +
        `<ellipse cx="0" cy="8" rx="3.6" ry="13" ${fill}/><ellipse cx="0" cy="8" rx="3.6" ry="13" ${P}/>` +
        seg([[0, -13, 0, -23]], pen(1.5)) +
        seg([[-3, 3, -13, 9], [-13, 9, -16, 19], [3, 3, 13, 9], [13, 9, 16, 19], [-3, 9, -9, 16], [-9, 16, -10, 25], [3, 9, 9, 16], [9, 16, 10, 25]], pen(1.3)) +
        seg([[-3, 6, 3, 6], [-3, 11, 3, 11], [-2, 16, 2, 16]], pen(1.1)) +
        `</g>`
      );
    }
    case 'bad_smell': {
      let waves = '';
      for (const [x, top, tint] of [
        [24, 20, color],
        [36, 12, 'var(--line)'],
        [48, 20, color],
      ] as const) {
        let d = `M${x} 42`;
        let y = 42;
        let side = 1;
        while (y > top) {
          const next = Math.max(top, y - 8);
          d += `Q${x + 5 * side} ${(y + next) / 2} ${x} ${next}`;
          y = next;
          side = -side;
        }
        waves += `<path d="${d}" ${pen(2.2, tint)}/>`;
      }
      return (
        waves +
        `<ellipse cx="36" cy="54" rx="25" ry="7" ${soft}/><ellipse cx="36" cy="54" rx="25" ry="7" ${P}/>` +
        `<ellipse cx="36" cy="54" rx="19" ry="4" ${pen(1.2)}/>` +
        seg([[26, 51.5, 26, 56.5], [32.5, 50.5, 32.5, 57.5], [39.5, 50.5, 39.5, 57.5], [46, 51.5, 46, 56.5]], pen(1.6))
      );
    }
  }
}

@Component({
  selector: 'app-category-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 72 72" aria-hidden="true" focusable="false"><g transform="translate(36 36) scale(1.15) translate(-36 -36)" [innerHTML]="svg()"></g></svg>`,
  styles: `:host { display: block; --line: var(--text); } svg { width: 100%; height: 100%; overflow: visible; }`,
})
export class CategoryArt {
  readonly slug = input.required<NoPhotoCategory>();
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly svg = computed(() =>
    this.sanitizer.bypassSecurityTrustHtml(draw(this.slug(), CATEGORY_COLORS[this.slug()])),
  );
}
