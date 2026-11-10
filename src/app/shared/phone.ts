import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from './icon';

export type PhoneScreen = 'feed' | 'report' | 'support' | 'follow';

/**
 * Celular com telas do app reproduzidas em HTML a partir das capturas reais, no tema
 * do site (claro ou escuro, como no app). As fotos ficam em public/fotos (gere com tools/fotos.mjs).
 * Todas as telas ficam empilhadas; a página decide qual aparece (GSAP ou `only`).
 * Decorativo: o texto da página explica cada passo.
 */
@Component({
  selector: 'app-phone',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './phone.html',
  styleUrl: './phone.scss',
  host: { 'aria-hidden': 'true' },
})
export class Phone {
  /** Mostra uma tela só, sem troca. */
  readonly only = input<PhoneScreen | null>(null);

  protected readonly feed = [
    { votes: 54, icon: 'bulb', meta: 'Iluminação · Em andamento', title: 'Três postes apagados na praça. A rua fica escura à noite.', photo: 'fotos/postes.webp', days: 19, comments: 0, extra: '' },
    { votes: 17, icon: 'walk', meta: 'Calçada · 350 m', title: 'Calçada quebrada em frente ao posto de saúde.', photo: 'fotos/calcada.webp', days: 31, comments: 0, extra: '' },
    { votes: 128, icon: 'build', meta: 'Buraco na via · 600 m', title: 'Buraco profundo na faixa da direita, perto da entrada da escola.', photo: 'fotos/buraco.webp', days: 42, comments: 2, extra: '+2' },
    { votes: 23, icon: 'trash', meta: 'Lixo e limpeza · 1,2 km', title: 'Entulho acumulado na esquina, sem coleta há semanas.', photo: 'fotos/lixo.webp', days: 8, comments: 0, extra: '' },
  ];
}
