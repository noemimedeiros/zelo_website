import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PRIVACY_CONTACT, TERMS_SECTIONS, TERMS_VERSION } from './terms.data';

/** Política de privacidade e termos: o mesmo texto e a mesma versão mostrados no app. */
@Component({
  selector: 'app-privacy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="wrap doc">
      <p class="eyebrow">Zelo</p>
      <h1>Política de privacidade e termos de uso</h1>
      <p class="version">Versão {{ version }}. É o mesmo texto que aparece no app antes de criar a conta.</p>

      <nav class="toc glass" aria-label="Seções">
        <ol>
          @for (s of sections; track s.title; let i = $index) {
            <li><a [href]="'privacidade#s' + i" (click)="jump($event, i)">{{ s.title }}</a></li>
          }
        </ol>
      </nav>

      @for (s of sections; track s.title; let i = $index) {
        <section [id]="'s' + i">
          <h2>{{ s.title }}</h2>
          <p>{{ s.body }}</p>
        </section>
      }

      <section class="contact glass">
        <h2>Fale sobre seus dados</h2>
        <p>Pedidos sobre privacidade e dados pessoais (LGPD) são feitos dentro do app, em <strong>{{ contact }}</strong>.</p>
      </section>
    </article>
  `,
  styles: `
    .doc { max-width: 760px; padding-top: 112px; padding-bottom: 72px; }
    h1 { font-size: clamp(1.9rem, 7vw, 2.8rem); font-weight: 800; margin: 8px 0 12px; }
    .version { color: var(--text-2); }
    .toc { margin: 28px 0 8px; padding: 18px 20px; }
    .toc ol { margin: 0; padding-left: 1.3em; display: grid; gap: 4px; }
    .toc a { color: var(--text); text-underline-offset: 3px; display: inline-block; padding: 4px 0; }
    section { padding-top: 28px; scroll-margin-top: 90px; }
    h2 { font-size: 1.3rem; margin-bottom: 8px; }
    section p { color: var(--text-2); }
    .contact { margin-top: 40px; padding: 20px; }
  `,
})
export class Privacy {
  protected readonly version = TERMS_VERSION;
  protected readonly contact = PRIVACY_CONTACT;
  protected readonly sections = TERMS_SECTIONS;

  protected jump(event: Event, i: number) {
    event.preventDefault();
    document.getElementById(`s${i}`)?.scrollIntoView({ block: 'start' });
  }
}
