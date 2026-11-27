import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterEveryRender,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ThemeService } from './core/theme.service';
import { Icon } from './shared/icon';
import { Logo } from './shared/logo';

/** Destinos do menu: seções da página inicial (id) ou páginas (route). */
interface NavLink {
  label: string;
  id?: string;
  route?: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { '(document:keydown.escape)': 'closeMenu(true)' },
})
export class App {
  protected readonly theme = inject(ThemeService);
  protected readonly year = new Date().getFullYear();
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly meta = inject(Meta);

  protected readonly links: NavLink[] = [
    { label: 'Como funciona', id: 'como-funciona' },
    { label: 'Recursos', route: '/recursos' },
    { label: 'Dúvidas', id: 'detalhes' },
    { label: 'Participar', id: 'participar' },
  ];

  /** O botão de voltar ao topo aparece depois de uma tela rolada. */
  protected readonly showTop = signal(false);
  /** Seção da página inicial que está na tela agora, para marcar no menu. */
  protected readonly current = signal<string | null>(null);
  protected readonly menuOpen = signal(false);
  private readonly menuBtn = viewChild<ElementRef<HTMLButtonElement>>('menuBtn');

  constructor() {
    const destroy = inject(DestroyRef);
    // Depois de cada atualização da tela, o indicador do menu vai até o link ativo.
    afterEveryRender(() => this.placeIndicator());

    afterNextRender(() => {
      /**
       * Scrollspy: cada seção da página inicial diz, em data-spy, a que link do menu
       * pertence (as seções "Feito para qualquer pessoa" e "Gratuito" contam como "Como
       * funciona"). Vale a última seção cujo topo já passou de 40% da tela; depois do fim
       * dela (rodapé), nenhum link fica marcado.
       */
      const onScroll = () => {
        this.showTop.set(scrollY > innerHeight * 0.9);
        let hit: HTMLElement | null = null;
        for (const el of document.querySelectorAll<HTMLElement>('main [data-spy]')) {
          if (el.getBoundingClientRect().top <= innerHeight * 0.4) hit = el;
        }
        if (hit && hit.getBoundingClientRect().bottom < innerHeight * 0.3) hit = null;
        this.current.set(hit?.dataset['spy'] ?? null);
      };
      const onResize = () => this.placeIndicator();
      addEventListener('resize', onResize, { passive: true });
      addEventListener('scroll', onScroll, { passive: true });
      const sub = this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
        this.menuOpen.set(false);
        this.describe();
        requestAnimationFrame(onScroll);
      });
      onScroll();
      destroy.onDestroy(() => {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', onResize);
        sub.unsubscribe();
      });
    });
  }

  /**
   * Indicador deslizante do menu: uma pílula com a marca amarela que vai até o link ativo
   * (a seção na tela, ou a página "Recursos"). Sem link ativo, some. Na primeira aparição
   * ele surge já no lugar, sem deslizar a partir do canto.
   */
  private placeIndicator() {
    const nav = document.querySelector<HTMLElement>('.site-header .nav');
    const ind = nav?.querySelector<HTMLElement>('.nav-ind');
    if (!nav || !ind) return;
    const on = nav.querySelector<HTMLElement>('a.on');
    if (!on) {
      ind.classList.remove('show');
      return;
    }
    const fresh = !ind.classList.contains('show');
    if (fresh) ind.classList.add('snap');
    ind.style.width = `${on.offsetWidth}px`;
    ind.style.translate = `${on.offsetLeft}px 0`;
    ind.classList.add('show');
    if (fresh) requestAnimationFrame(() => ind.classList.remove('snap'));
  }

  /** Descrição da página (busca e prévias de link), vinda dos dados da rota. */
  private describe() {
    let r = this.route.snapshot;
    while (r.firstChild) r = r.firstChild;
    const d = r.data['description'] as string | undefined;
    const title = document.title;
    if (d) {
      this.meta.updateTag({ name: 'description', content: d });
      this.meta.updateTag({ property: 'og:description', content: d });
    }
    this.meta.updateTag({ property: 'og:title', content: title });
  }

  protected toggleMenu() {
    this.menuOpen.update((v) => !v);
    if (this.menuOpen()) {
      // foco no primeiro destino, para quem navega pelo teclado
      requestAnimationFrame(() => document.querySelector<HTMLElement>('#menu a')?.focus());
    }
  }

  /** Fecha o menu; pelo Esc, o foco volta para o botão que o abriu. */
  protected closeMenu(returnFocus = false) {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    if (returnFocus) this.menuBtn()?.nativeElement.focus();
  }

  /** Volta ao topo deslizando; direto para quem pede menos movimento. O foco vai para o início. */
  protected toTop() {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    document.querySelector<HTMLElement>('.brand')?.focus({ preventScroll: true });
  }

  /**
   * Links para seções da página inicial. Nela, a própria página desliza até a seção (via
   * evento), sem mexer no endereço: assim, recarregar sempre abre no topo. Em outra
   * página, o roteador leva até a inicial já na seção. Ctrl/Shift+clique segue o normal.
   */
  protected goTo(event: MouseEvent, id: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (document.getElementById(id)) {
      window.dispatchEvent(new CustomEvent('zelo:ir-para', { detail: id }));
    } else {
      this.router.navigate(['/'], { fragment: id });
    }
  }
}
