import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Trilha "Início › Página" das páginas internas: mostra onde a pessoa está e o caminho de volta. */
@Component({
  selector: 'app-crumbs',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Você está em">
      <ol>
        <li><a routerLink="/">Início</a></li>
        <li aria-current="page">{{ here() }}</li>
      </ol>
    </nav>
  `,
  styles: `
    ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      font-size: var(--fs-small);
      color: var(--text-2);
    }
    li + li::before {
      content: '›';
      margin: 0 8px;
      color: var(--text-2);
    }
    a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      color: var(--text-2);
      text-decoration: underline;
      text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
      &:hover {
        color: var(--text);
        text-decoration-color: currentColor;
      }
    }
    [aria-current] {
      color: var(--text);
      font-weight: 600;
    }
  `,
})
export class Crumbs {
  readonly here = input.required<string>();
}
