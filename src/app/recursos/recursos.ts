import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterEveryRender,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CATEGORY_COLORS, NO_PHOTO_CATEGORIES } from '../shared/category-art';
import { GlassArt, categoryGlass } from '../shared/glass-art';
import { Crumbs } from '../shared/crumbs';
import { Icon } from '../shared/icon';
import { SideNav } from '../shared/side-nav';
import { SmoothDetails } from '../shared/smooth-details';
import { Logo } from '../shared/logo';
import { SECTIONS } from './recursos.data';

gsap.registerPlugin(ScrollTrigger);

/** "Tudo o que o Zelo faz": os recursos do app em detalhe, separados da página inicial. */
@Component({
  selector: 'app-recursos',
  imports: [RouterLink, Crumbs, Icon, Logo, GlassArt, SmoothDetails, SideNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './recursos.html',
  styleUrl: './recursos.scss',
})
export class Recursos {
  protected readonly sections = SECTIONS;
  /** Paradas do trilho lateral: as mesmas seções da barra de atalhos. */
  protected readonly sideStops = SECTIONS.map((s) => ({ id: s.id, label: s.nav }));
  protected readonly active = signal(SECTIONS[0].id);
  /** Categorias sem foto, cada uma com o seu ícone em vidro na cor dela. */
  protected readonly noPhoto = NO_PHOTO_CATEGORIES.map((c) => ({ ...c, art: categoryGlass(c.icon, CATEGORY_COLORS[c.slug]) }));
  /** Aba aberta em "Registrar": com foto ou sem foto. */
  protected readonly mode = signal<'photo' | 'nophoto'>('photo');
  protected readonly categories = [
    { icon: 'construction', label: 'Buraco na via' },
    { icon: 'bulb', label: 'Iluminação' },
    { icon: 'trash', label: 'Lixo e limpeza' },
    { icon: 'walk', label: 'Calçada' },
    { icon: 'school', label: 'Escola' },
    { icon: 'health', label: 'Saúde' },
  ];

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Depois de cada atualização, o indicador vai até o atalho da seção atual.
    afterEveryRender(() => this.placeIndicator());
    afterNextRender(() => {
      // Seção atual: a última cujo topo já passou de 45% da altura da tela.
      const secs = [...this.host.querySelectorAll<HTMLElement>('.rsec')];
      const onScroll = () => {
        const line = innerHeight * 0.45;
        let current = secs[0];
        for (const sec of secs) if (sec.getBoundingClientRect().top <= line) current = sec;
        this.setActive(current.id);
      };
      addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // Entrada leve dos blocos; quem pede menos movimento vê tudo parado.
      const mm = gsap.matchMedia(this.host);
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.r-hero-in > *', { y: 24, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power2.out' });
        this.host.querySelectorAll('.rsec').forEach((sec) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%' } });
          tl.from(sec.querySelectorAll('.r-head > *'), { y: 24, opacity: 0, stagger: 0.07, duration: 0.5, ease: 'power2.out' })
            .from(sec.querySelector('.r-art'), { y: 30, opacity: 0, rotate: -2, duration: 0.7, ease: 'power3.out' }, 0.1)
            .from(sec.querySelectorAll('.fact, .flow-step, .cat-list li'), { scale: 0.85, opacity: 0, stagger: 0.06, duration: 0.4, ease: 'back.out(2)' }, 0.2)
            .from(sec.querySelectorAll('.r-item, .group, .ways'), { y: 20, opacity: 0, stagger: 0.05, duration: 0.45, ease: 'power2.out' }, 0.25);
        });
      });
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      destroyRef.onDestroy(() => {
        removeEventListener('scroll', onScroll);
        mm.revert();
      });
    });
  }

  /** Abas pelo teclado: setas trocam e levam o foco junto (padrão de abas do ARIA). */
  protected tabKey(e: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === 'Home' ? 'photo' : e.key === 'End' ? 'nophoto' : this.mode() === 'photo' ? 'nophoto' : 'photo';
    this.mode.set(next);
    this.host.querySelector<HTMLElement>(next === 'photo' ? '#tab-photo' : '#tab-nophoto')?.focus();
  }

  protected jump(event: Event, id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /** Leva a pílula da barra até o atalho ativo; na primeira vez, aparece já no lugar. */
  private placeIndicator() {
    const bar = this.host.querySelector<HTMLElement>('.r-nav-in');
    const ind = bar?.querySelector<HTMLElement>('.r-nav-ind');
    const on = bar?.querySelector<HTMLElement>('a.on');
    if (!ind || !on) return;
    const fresh = !ind.classList.contains('show');
    if (fresh) ind.classList.add('snap');
    ind.style.width = `${on.offsetWidth}px`;
    ind.style.translate = `${on.offsetLeft}px 0`;
    ind.classList.add('show');
    if (fresh) requestAnimationFrame(() => ind.classList.remove('snap'));
  }

  private setActive(id: string) {
    if (this.active() === id) return;
    this.active.set(id);
    // Mantém o atalho da seção atual visível na barra (no celular ela rola de lado).
    const nav = this.host.querySelector<HTMLElement>('.r-nav-in');
    const chip = nav?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (nav && chip) nav.scrollTo({ left: chip.offsetLeft - 16, behavior: 'smooth' });
  }
}
