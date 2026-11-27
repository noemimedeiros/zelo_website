import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './shared/icon';

/** Endereço que não existe: diz o que houve e oferece os caminhos mais procurados. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap nf" aria-labelledby="nf-t">
      <p class="chip"><app-icon name="search" />Erro 404</p>
      <h1 id="nf-t">Esta página não existe.</h1>
      <p class="lead">O endereço pode ter mudado ou ter sido digitado com algum erro. Estes caminhos levam ao que mais procuram:</p>
      <div class="go">
        <a class="btn btn-brand" routerLink="/">Ir para o início</a>
        <a class="btn btn-ghost" routerLink="/recursos">Ver os recursos</a>
        <a class="btn btn-ghost" routerLink="/privacidade">Privacidade e termos</a>
      </div>
    </section>
  `,
  styles: `
    .nf {
      display: grid;
      justify-items: center;
      gap: 16px;
      min-height: 70svh;
      align-content: center;
      padding-top: 96px;
      padding-bottom: 48px;
      text-align: center;
    }
    h1 {
      font-size: var(--fs-h2);
      font-weight: 800;
    }
    .go {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-top: 8px;
    }
  `,
})
export class NotFound {}
