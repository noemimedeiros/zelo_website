import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** As telas que o celular sabe mostrar. */
export type PhoneScreen = 'feed' | 'report' | 'reportNoPhoto' | 'supported' | 'noPhoto' | 'vote';

/** Capturas reais do app no celular (Galaxy A54), nos dois temas (public/telas, geradas por tools/telas.mjs). */
const SHOTS: Record<PhoneScreen, { dark: string; light: string; alt: string }> = {
  feed: {
    dark: 'telas/lista-escuro.webp',
    light: 'telas/lista-claro.webp',
    alt: 'Lista de problemas perto de você: buraco, animais em situação de rua perto de uma escola, postes apagados e calçada, com apoios e há quantos dias cada um espera',
  },
  report: {
    dark: 'telas/registrar-foto-escuro.webp',
    light: 'telas/registrar-foto-claro.webp',
    alt: 'Registrar problema com foto: Buraco na via, a foto como capa, o local e a descrição',
  },
  reportNoPhoto: {
    dark: 'telas/registrar-semfoto-escuro.webp',
    light: 'telas/registrar-semfoto-claro.webp',
    alt: 'Registrar problema sem foto: Falta de água, itens marcados e o título "Torneiras secas toda noite na Vila Nova"',
  },
  supported: {
    dark: 'telas/apoiado-escuro.webp',
    light: 'telas/apoiado-claro.webp',
    alt: 'Problema da calçada já apoiado, com 18 apoios e o repasse para a Secretaria de Obras',
  },
  noPhoto: {
    dark: 'telas/semfoto-escuro.webp',
    light: 'telas/semfoto-claro.webp',
    alt: 'Problema sem foto sobre animais em situação de rua perto de uma escola, com a ilustração de vidro, os itens marcados e o apoio dado',
  },
  vote: {
    dark: 'telas/votacao-escuro.webp',
    light: 'telas/votacao-claro.webp',
    alt: 'Problema com a solução declarada e a votação dos moradores: Sim, Parcialmente ou Não',
  },
};

/**
 * Celular com capturas de tela reais do app. Mostra uma tela só (`only`) ou várias
 * empilhadas (`screens`), para a página trocar entre elas com animação.
 * A descrição de cada tela fica no contêiner (role=img), valendo para o tema que estiver à mostra.
 */
@Component({
  selector: 'app-phone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="device">
      <div class="screen-area">
        @for (s of list(); track s.key; let first = $first) {
          <div class="screen screen-{{ s.key }}" [class.on]="first" role="img" [attr.aria-label]="s.alt">
            <img class="shot dark" [src]="s.dark" alt="" width="640" height="1424" decoding="async"
              [attr.loading]="eager() ? 'eager' : 'lazy'" [attr.fetchpriority]="eager() ? 'high' : null" />
            <img class="shot light" [src]="s.light" alt="" width="640" height="1424" decoding="async"
              [attr.loading]="eager() ? 'eager' : 'lazy'" [attr.fetchpriority]="eager() ? 'high' : null" />
          </div>
        }
        <span class="cam" aria-hidden="true"></span>
      </div>
    </div>
  `,
  styleUrl: './phone.scss',
})
export class Phone {
  /** Mostra uma tela só, sem troca. */
  readonly only = input<PhoneScreen | null>(null);
  /** Telas empilhadas, na ordem; a primeira começa visível. */
  readonly screens = input<PhoneScreen[]>([]);
  /** Celular da primeira dobra: carrega já e com prioridade (é a maior imagem da abertura). */
  readonly eager = input(false);

  protected readonly list = computed(() => {
    const only = this.only();
    const keys = only ? [only] : this.screens();
    return keys.map((key) => ({ key, ...SHOTS[key] }));
  });
}
