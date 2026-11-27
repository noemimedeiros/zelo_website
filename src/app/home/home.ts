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
import { SmoothDetails } from '../shared/smooth-details';
import { Logo } from '../shared/logo';
import { Phone } from '../shared/phone';
import { JoinForm } from './join-form';
import { SideNav, SideStop } from '../shared/side-nav';
import { scrollToSection, setupHomeMotion } from './home.motion';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon, Logo, Phone, JoinForm, SmoothDetails, SideNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  /** Paradas do trilho lateral de seções. */
  protected readonly sideStops: SideStop[] = [
    { id: 'inicio', label: 'Início' },
    { id: 'dor', label: 'O problema' },
    { id: 'como-funciona', label: 'Como funciona' },
    { id: 'simples', label: 'Para qualquer pessoa' },
    { id: 'gratuito', label: 'Gratuito' },
    { id: 'detalhes', label: 'Dúvidas' },
    { id: 'participar', label: 'Participar' },
  ];
  /** Na inicial, o trilho leva às seções pelo mesmo deslize da rolagem por seção. */
  protected readonly sideJump = scrollToSection;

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
      text: 'Buraco, poste apagado, lixo acumulado: envie fotos e o local. Falta de água ou apagão entram sem foto, com uma ilustração.',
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
      q: 'E o que não dá para fotografar?',
      a: [
        'Falta de água, apagão, falta de remédio, trânsito, ônibus, coleta que não passa, cachorros nas ruas e outros problemas entram sem foto, com um título e uma lista de itens para marcar.',
        'No lugar da foto, o problema aparece com uma ilustração da categoria.',
      ],
    },
    {
      q: 'Como funciona a moderação?',
      a: [
        'Todo registro é revisado antes de aparecer. A moderação analisa o conteúdo sem saber quem publicou.',
        'Quem descumpre as regras pode receber advertência, ficar um tempo sem publicar ou ser suspenso. Você é avisado do motivo e pode pedir revisão.',
        'Qualquer pessoa pode denunciar um problema ou uma atualização. Quem publicou não fica sabendo quem denunciou, e denúncia abusiva também é punida.',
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
        'O órgão pode declarar a solução, mas quem confirma são os moradores: por 14 dias, eles votam Sim, Parcialmente ou Não. Com pelo menos 3 votos, a maioria de Sim confirma, e 60% de Não reabre o problema.',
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
      // Links do cabeçalho (ficam fora desta página) pedem o deslize por evento.
      const onGo = (e: Event) => {
        const el = document.getElementById((e as CustomEvent<string>).detail);
        if (el) scrollToSection(el);
      };
      window.addEventListener('zelo:ir-para', onGo);
      destroyRef.onDestroy(() => {
        window.removeEventListener('zelo:ir-para', onGo);
        revert();
      });
    });
  }

  /** Rolagem até a seção sem mudar a rota (a página tem trechos fixados pelo GSAP). */
  protected go(event: Event, id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    scrollToSection(el);
  }
}
