import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../shared/icon';
import { Phone } from '../shared/phone';
import { Scene, SceneName } from '../shared/scene';
import { JoinForm } from './join-form';
import { setupHomeMotion } from './home.motion';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon, Phone, Scene, JoinForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly pains = [
    {
      before: 'Já reclamei e ninguém respondeu.',
      after: 'No Zelo, os órgãos respondem pelo app, e todo mundo vê a resposta.',
    },
    {
      before: 'Nem sei para quem reclamar.',
      after: 'O Zelo mostra quem é o provável responsável.',
    },
    {
      before: 'Parece que só eu me importo.',
      after: 'Cada apoio mostra que mais gente quer ver isso resolvido.',
    },
    {
      before: 'Isso está assim há meses.',
      after: 'Você vê há quantos dias cada problema espera.',
    },
  ];

  protected readonly steps = [
    {
      title: 'Registre o que precisa de atenção',
      text: 'Buraco, poste apagado, lixo acumulado: envie fotos e o local. Todo registro é revisado antes de aparecer.',
    },
    {
      title: 'Impulsione o que importa',
      text: 'Apoie os problemas que também afetam você. Quanto mais apoios, mais visível o problema fica.',
    },
    {
      title: 'Acompanhe até resolver',
      text: 'Veja há quantos dias cada problema espera, quem é o provável responsável e o que os órgãos respondem. Quando resolver, os moradores confirmam.',
    },
  ];

  protected readonly perks = [
    { icon: 'gift', title: 'Gratuito', text: 'Baixar e usar não custa nada.' },
    { icon: 'camera', title: 'Poucos toques', text: 'Foto, local e pronto. Sem protocolo, sem fila de atendimento.' },
    { icon: 'shield', title: 'Revisado antes de aparecer', text: 'Todo registro passa por moderação antes de ficar público.' },
    { icon: 'eyeOff', title: 'Seu nome não aparece', text: 'O público vê a foto, a descrição e o local. Nunca seu nome, CPF ou e-mail.' },
  ];

  protected readonly scenes: { name: SceneName; caption: string }[] = [
    { name: 'neighborhood', caption: 'Você vê o problema na sua rua' },
    { name: 'report', caption: 'Registra com foto e local' },
    { name: 'support', caption: 'Os vizinhos apoiam' },
    { name: 'followUp', caption: 'Todo mundo acompanha até resolver' },
  ];

  protected readonly faq = [
    {
      q: 'Quem vê o que eu publico?',
      a: [
        'Foto, descrição e local do problema ficam visíveis para todos, inclusive para os órgãos responsáveis.',
        'Seu nome, CPF e e-mail nunca são publicados, nem mostrados à moderação junto dos registros.',
      ],
    },
    {
      q: 'E se a foto mostrar rostos ou placas?',
      a: [
        'No celular, o app procura rostos e placas e os borra antes do envio, sem mandar a imagem a terceiros.',
        'Essa checagem pode falhar. Se algo passou, toque na imagem e use Borrar com o dedo antes de publicar.',
      ],
    },
    {
      q: 'Como funciona a moderação?',
      a: [
        'Todo registro é revisado antes de aparecer. A moderação analisa o conteúdo sem saber quem publicou.',
        'Quem descumpre as regras pode receber advertência, ficar um tempo sem publicar ou ser suspenso. Você é avisado do motivo e pode pedir revisão.',
      ],
    },
    {
      q: 'Como os órgãos públicos participam?',
      a: [
        'Órgãos têm contas próprias para responder pelos problemas. Eles não registram, não apoiam e não votam.',
        'Para aprovar o cadastro, pedimos um comprovante de vínculo com o órgão. É proibido promover políticos ou partidos.',
      ],
    },
    {
      q: 'Quem decide que o problema foi resolvido?',
      a: [
        'O órgão pode declarar a solução, mas quem confirma são os moradores. Se não foi resolvido de verdade, o problema pode reabrir.',
      ],
    },
    {
      q: 'Por que o cadastro pede CPF?',
      a: [
        'Para garantir uma conta por pessoa e evitar abusos.',
        'Não guardamos o número do CPF nem a data de nascimento: mantemos apenas códigos irreversíveis, usados para impedir contas duplicadas e confirmar que é você se precisar recuperar a senha.',
      ],
    },
  ];

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const revert = setupHomeMotion(host);
      destroyRef.onDestroy(revert);
    });
  }

  /** Rolagem até a seção sem mudar a rota (a página tem trechos fixados pelo GSAP). */
  protected go(event: Event, id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  }
}
