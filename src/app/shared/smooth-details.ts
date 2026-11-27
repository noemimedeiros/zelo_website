import { Directive, ElementRef, inject } from '@angular/core';

/**
 * Sanfona suave: abre e fecha um <details> animando a altura, com o conteúdo aparecendo
 * de leve. Funciona em qualquer navegador (a transição só por CSS ainda não), continua
 * acessível (o clique e o Enter/Espaço no <summary> seguem iguais) e, para quem pede menos
 * movimento no sistema, abre e fecha na hora.
 */
@Directive({
  selector: 'details[appSmooth]',
  host: { '(click)': 'toggle($event)' },
})
export class SmoothDetails {
  private readonly el = inject<ElementRef<HTMLDetailsElement>>(ElementRef).nativeElement;
  private anim: Animation | null = null;

  protected toggle(event: MouseEvent) {
    const summary = this.el.querySelector(':scope > summary');
    if (!summary || !(event.target instanceof Element) || event.target.closest('summary') !== summary) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // o navegador abre e fecha sozinho
    event.preventDefault();

    const el = this.el;
    const body = [...el.children].filter((c) => c !== summary) as HTMLElement[];
    const from = el.offsetHeight;
    this.anim?.cancel();

    const opening = !el.open;
    if (opening) el.open = true;
    const to = opening ? el.scrollHeight : (summary as HTMLElement).offsetHeight;

    el.style.overflow = 'hidden';
    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const duration = Math.min(480, Math.max(260, Math.abs(to - from) * 0.9));
    this.anim = el.animate({ height: [`${from}px`, `${to}px`] }, { duration, easing: ease });
    body.forEach((b) =>
      b.animate(
        opening
          ? { opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }
          : { opacity: [1, 0], transform: ['none', 'translateY(-6px)'] },
        { duration: duration * 0.8, easing: ease, fill: 'backwards' },
      ),
    );
    this.anim.onfinish = () => {
      if (!opening) el.open = false;
      el.style.overflow = '';
      this.anim = null;
    };
  }
}
