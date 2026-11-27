import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { iconMarkup } from './icon';

/**
 * Ilustrações em vidro 3D, desenhadas em SVG.
 *
 * O símbolo de cada assunto (os mesmos ícones do site) vira um objeto de vidro "inflado":
 * os traços engrossam e ganham volume em camadas, como um tubo de vidro iluminado de cima,
 * à esquerda:
 *  1. sombra colorida no chão e atrás do objeto;
 *  2. corpo: a cor no alto se dissolvendo em vidro transparente embaixo;
 *  3. miolo mais claro e desfocado (o volume do tubo);
 *  4. brilho especular branco no lado de cima.
 * Sem reflexo colorido deslocado embaixo: ele parecia um contorno solto, sem relação com a luz.
 */

export interface Art {
  icon: string;
  /** Cor do vidro (no alto do objeto). */
  tint: string;
  /** Inclinação, em graus. */
  rot?: number;
  /** Espessura do tubo, na grade de 24 do ícone. */
  w?: number;
  small?: boolean;
}

// Tons do vidro, na família do Zelo: ardósia-azulada, verde de "resolvido", o âmbar da
// marca (só em dois objetos) e vidro quase incolor.
const BLUE = '#7FA6E8';
const GREEN = '#4FD1A1';
const TEAL = '#5CC8D6';
const AMBER = '#FFC83D';
const ICE = '#A3BDEB'; // quase incolor, mas com cor bastante para aparecer no tema claro

export const GLASS_ARTS: Record<string, Art> = {
  conta: { icon: 'person', tint: BLUE, rot: -8 },
  registrar: { icon: 'pin', tint: AMBER, rot: 8 },
  acompanhar: { icon: 'up', tint: GREEN, rot: 10, w: 4.6 },
  solucao: { icon: 'check', tint: GREEN, rot: -6, w: 4.8 },
  orgaos: { icon: 'bank', tint: BLUE, rot: -6, w: 3.2 },
  moderacao: { icon: 'shield', tint: TEAL, rot: 7 },
  avisos: { icon: 'bell', tint: AMBER, rot: -10 },
  privacidade: { icon: 'lock', tint: ICE, rot: 8 },
  acessibilidade: { icon: 'access', tint: TEAL, rot: -6, w: 3.4 },
  ajuda: { icon: 'help', tint: ICE, rot: 6 },
};

/** Ícone de categoria em vidro 3D, na cor da categoria. */
export function categoryGlass(icon: string, color: string): Art {
  return { icon, tint: color, rot: -6, w: 3.2, small: true };
}

let seq = 0;

/** O desenho do ícone sem cor nem espessura própria: cada camada define as suas. */
function strokes(name: string): string {
  return iconMarkup(name)
    .replace(/\sstroke="[^"]*"/g, '')
    .replace(/\sstroke-width="[^"]*"/g, '')
    .replace(/\sfill="currentColor"/g, '');
}

function draw(art: Art): string {
  const id = `g3${++seq}`;
  const w = art.w ?? 4;
  const shape = strokes(art.icon);
  const [vw, vh] = art.small ? [72, 72] : [240, 200];
  const size = art.small ? 50 : 150;
  const cx = vw / 2;
  const cy = art.small ? 34 : 92;
  const k = size / 24;
  const place = `translate(${cx} ${cy}) rotate(${art.rot ?? 0}) scale(${k}) translate(-12 -12)`;
  const box = 'filterUnits="userSpaceOnUse" x="-8" y="-8" width="40" height="40"';

  const defs =
    `<linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="5" y1="2" x2="17" y2="23">` +
    `<stop offset="0" stop-color="${art.tint}" stop-opacity="0.98"/>` +
    `<stop offset="0.45" stop-color="${art.tint}" stop-opacity="0.62"/>` +
    `<stop offset="1" class="g3-ice"/>` +
    `</linearGradient>` +
    `<filter id="${id}s" ${box}><feGaussianBlur stdDeviation="1.1"/></filter>` +
    `<filter id="${id}m" ${box}><feGaussianBlur stdDeviation="0.38"/></filter>` +
    `<filter id="${id}t" ${box}><feGaussianBlur stdDeviation="0.1"/></filter>` +
    `<filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${art.small ? 3 : 9}"/></filter>`;

  const layer = (style: string, extra = '') => `<g style="${style}" ${extra}>${shape}</g>`;

  const object =
    // sombra colorida atrás e abaixo (a luz atravessa o vidro e tinge o chão)
    layer(`stroke:${art.tint};stroke-opacity:.45;stroke-width:${w}`, `transform="translate(.6 1.4)" filter="url(#${id}s)"`) +
    // borda fina do vidro: no escuro, um fio claro; no claro, a própria cor do objeto mais
    // suave (um contorno cinza escurecia as pontas)
    layer(`stroke:var(--g3-edge, ${art.tint});stroke-opacity:var(--g3-edge-op, 1);stroke-width:${w + 0.35}`) +
    // corpo
    layer(`stroke:url(#${id}b);stroke-width:${w}`) +
    // miolo claro: o volume do tubo
    layer(`stroke-width:${w * 0.42}`, `class="g3-core" transform="translate(-.18 -.22)" filter="url(#${id}m)"`) +
    // brilho especular branco no lado de cima, de onde vem a luz
    layer(`stroke-width:${w * 0.13}`, `class="g3-spec" transform="translate(${-w * 0.2} ${-w * 0.24})" filter="url(#${id}t)"`);

  const ground = art.small
    ? ''
    : `<ellipse cx="${cx}" cy="${vh - 18}" rx="62" ry="9" fill="${art.tint}" opacity=".28" filter="url(#${id}g)"/>`;

  return (
    `<svg viewBox="0 0 ${vw} ${vh}" aria-hidden="true" focusable="false">` +
    `<defs>${defs}</defs>${ground}` +
    `<g transform="${place}" fill="none" stroke-linecap="round" stroke-linejoin="round">${object}</g>` +
    `</svg>`
  );
}

@Component({
  selector: 'app-glass-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="ga" [innerHTML]="svg()"></span>`,
  styles: `
    :host {
      display: block;
      --g3-ice: rgb(226 236 255 / 0.42);
      --g3-edge: rgb(255 255 255 / 0.14);
      --g3-core: rgb(255 255 255 / 0.55);
      --g3-spec: rgb(255 255 255 / 0.95);
    }
    :host-context([data-theme='light']) {
      --g3-ice: rgb(236 242 250 / 0.85);
      --g3-edge: initial; /* usa a cor do objeto */
      --g3-edge-op: 0.55;
      --g3-core: rgb(255 255 255 / 0.8);
      --g3-spec: rgb(255 255 255 / 1);
    }
    @media (prefers-color-scheme: light) {
      :host-context(:root:not([data-theme='dark'])) {
        --g3-ice: rgb(236 242 250 / 0.85);
        --g3-edge: initial; /* usa a cor do objeto */
      --g3-edge-op: 0.55;
        --g3-core: rgb(255 255 255 / 0.8);
        --g3-spec: rgb(255 255 255 / 1);
      }
    }
    .ga {
      display: block;
    }
    :host ::ng-deep {
      svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
      }
      .g3-ice {
        stop-color: var(--g3-ice);
      }
      .g3-core {
        stroke: var(--g3-core);
      }
      .g3-spec {
        stroke: var(--g3-spec);
      }
    }
  `,
})
export class GlassArt {
  /** Ilustração pronta (pelo id da seção) ou montada (ex.: ícone de categoria). */
  readonly name = input<string | null>(null);
  readonly art = input<Art | null>(null);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly svg = computed(() => {
    const art = this.art() ?? (this.name() ? GLASS_ARTS[this.name()!] : null);
    return art ? this.sanitizer.bypassSecurityTrustHtml(draw(art)) : '';
  });
}
