import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, input, signal } from '@angular/core';

/** Uma parada do trilho: a seção (pelo id) e o nome curto que aparece no rótulo. */
export interface SideStop {
  id: string;
  label: string;
}

/**
 * Trilho lateral de seções (scrollspy): um ponto por seção, ligados por uma linha que se
 * preenche conforme a rolagem. O ponto da seção na tela fica maior, com a marca amarela,
 * e o nome dela aparece numa pílula de vidro ao lado. Clicar num ponto leva à seção.
 * Só no desktop; no celular, o trilho ocuparia o espaço do conteúdo.
 * Usado na página inicial e em Recursos: cada página passa as suas seções e, se quiser,
 * o seu jeito de rolar até elas (a inicial desliza com a rolagem por seção).
 */
@Component({
  selector: 'app-side-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="rail" aria-label="Seções da página">
      <span class="track" aria-hidden="true"><span class="fill" [style.height.%]="fill()"></span></span>
      <ol>
        @for (s of stops(); track s.id; let i = $index) {
          <li [class.on]="active() === i" [class.done]="i < active()">
            <button
              type="button"
              (click)="go(s.id)"
              [attr.aria-current]="active() === i ? 'location' : null"
              [attr.aria-label]="s.label"
            >
              <span class="label glass-toast">{{ s.label }}</span>
              <span class="dot" aria-hidden="true"></span>
            </button>
          </li>
        }
      </ol>
    </nav>
  `,
  styleUrl: './side-nav.scss',
})
export class SideNav {
  readonly stops = input.required<SideStop[]>();
  /** Como chegar à seção; sem isso, rola suave até o começo dela. */
  readonly jump = input<((el: HTMLElement) => void) | null>(null);

  /** Índice da seção na tela. */
  protected readonly active = signal(0);
  /** Quanto da linha está preenchido (%), contínuo entre um ponto e o próximo. */
  protected readonly fill = signal(0);

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const onScroll = () => {
        const stops = this.stops();
        const line = innerHeight * 0.45;
        const tops = stops.map((s) => document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity);
        let i = 0;
        tops.forEach((t, k) => {
          if (t <= line) i = k;
        });
        // No fim da página, a última seção pode não chegar à linha: marca ela mesmo assim.
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = stops.length - 1;
        this.active.set(i);
        // Preenchimento: até o ponto atual e, dentro da seção, o quanto já foi rolado dela.
        const next = tops[i + 1];
        const part = next === undefined || !isFinite(next) ? 0 : Math.min(1, Math.max(0, (line - tops[i]) / (next - tops[i])));
        this.fill.set(((i + part) / Math.max(1, stops.length - 1)) * 100);
      };
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll, { passive: true });
      onScroll();
      destroy.onDestroy(() => {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', onScroll);
      });
    });
  }

  protected go(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    const jump = this.jump();
    if (jump) return jump(el);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
}
