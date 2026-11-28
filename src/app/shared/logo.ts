import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Logo "Sinal de atenção" + a palavra zelo (zelo_app/docs/logo). */
@Component({
  selector: 'app-logo',
  host: { '[class.round]': 'round()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg class="icon" viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" rx="22" fill="#3D3D39" />
      <path fill="#1C1C1A" d="M22 0H78A22 22 0 0 1 100 22V72H26L74 28H0V22A22 22 0 0 1 22 0Z" />
      <circle cx="26" cy="28" r="6" fill="#1C1C1A" />
      <path d="M35.5 28H74L26 72H66M0 28H17M83 72H100" fill="none" stroke="#FFF" stroke-width="10.5" stroke-linejoin="round" />
      <circle cx="26" cy="28" r="9.5" fill="none" stroke="#FFC400" stroke-width="7.5" />
      <circle cx="74" cy="72" r="13.25" fill="#FFF" />
    </svg>
    @if (word()) {
      <svg class="word" viewBox="0 -29 178 78" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
          <path d="M4.5 0H36.5L4.5 40H36.5" />
          <path d="M55.5 20H95.5A20 20 0 1 0 89.6 34.1" />
          <path d="M114.5 -24V40" />
          <circle cx="153.5" cy="20" r="20" />
        </g>
      </svg>
    }
    <span class="sr-only">Zelo</span>
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 8px; color: var(--text); }
    .icon { width: var(--logo-size, 36px); height: var(--logo-size, 36px); }
    /* redondo (cabeçalho): o ícone preenche o círculo e os cantos ficam de fora, como uma
       imagem em cover; os desenhos do sinal cabem inteiros no círculo */
    :host(.round) .icon { border-radius: 50%; }
    .word { height: calc(var(--logo-size, 36px) * 0.62); width: auto; }
  `,
})
export class Logo {
  readonly word = input(true);
  /** Ícone em círculo, concêntrico com a pílula do cabeçalho. */
  readonly round = input(false, { transform: booleanAttribute });
}
