import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/** Altura do cabeçalho flutuante, para nada ficar escondido atrás dele. */
const HEADER = 84;
/** Onde o cabeçalho termina para o olho: a base das pílulas (10 px de margem + 56 de altura). */
const HEADER_SEEN = 66;
/**
 * Seções mais altas que a tela (dúvidas, formulário): folga entre o cabeçalho e o começo do
 * conteúdo quando a página para no início delas, e entre o fim do conteúdo e o pé da tela
 * quando para no fim. Sem isso, o fio de luz do título encostava no menu e a última dúvida
 * encostava na borda de baixo.
 */
const TALL_TOP = 64;
const TALL_BOTTOM = 72;
/** O conteúdo cabe na tela com as folgas acima (senão, a seção vira trecho de rolagem livre). */
const isTall = (height: number) => height > innerHeight - HEADER - TALL_TOP - TALL_BOTTOM;
/**
 * Centro óptico: o olho acha "no meio" um ponto um pouco acima do centro geométrico, e um
 * bloco centrado em pixels parece caído. Por isso a sobra de espaço fica 44% em cima e
 * 56% embaixo, medida da base do cabeçalho até o pé da tela.
 */
const OPTICAL = 0.44;

/**
 * Leva até a seção deslizando (ou direto, para quem pede menos movimento).
 *
 * Se o caminho atravessa o trecho fixo do "Como funciona", deslizar faria todas as etapas
 * passarem pela tela. Nesse caso o conteúdo esmaece, a página salta direto para o destino
 * e o conteúdo volta: as etapas só aparecem para quem rola por dentro delas.
 */
export function scrollToSection(el: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    scrollTo({ top: sectionPoint(el) });
    return;
  }
  const y = sectionPoint(el);
  const pin = ScrollTrigger.getAll().find((st) => st.pin);
  const low = Math.min(scrollY, y);
  const high = Math.max(scrollY, y);
  if (pin && low < pin.end - 4 && high > pin.start + 4) {
    const main = document.querySelector('main');
    gsap
      .timeline()
      .to(main, { opacity: 0, duration: 0.18, ease: 'power1.in' })
      .add(() => {
        gsap.set(window, { scrollTo: { y, autoKill: false } });
        ScrollTrigger.update();
      })
      .to(main, { opacity: 1, duration: 0.35, ease: 'power1.out' }, '+=0.05')
      .set(main, { clearProps: 'opacity' });
    return;
  }
  gsap.to(window, {
    scrollTo: { y, autoKill: true },
    duration: Math.min(1.4, Math.max(0.6, Math.abs(y - scrollY) / 2500)),
    ease: 'power2.inOut',
  });
}

/**
 * Entrada com ponto de chegada explícito: como tl.from, mas com o fim fixado no estado
 * natural (posição 0, escala 1, opacidade 1). Com .from, se a página se recalcula no meio da
 * entrada, o fim ficava preso no meio do caminho (botões 20 px abaixo, cartão encolhido).
 */
const NEUTRAL: Record<string, number> = { x: 0, y: 0, yPercent: 0, opacity: 1, scale: 1, scaleX: 1, scaleY: 1, rotate: 0 };
const TIMING = ['duration', 'ease', 'stagger', 'transformOrigin'];
function enter(tl: gsap.core.Timeline, sel: gsap.TweenTarget, vars: gsap.TweenVars, pos?: gsap.Position) {
  const from: gsap.TweenVars = {};
  const to: gsap.TweenVars = {};
  for (const [k, v] of Object.entries(vars)) {
    if (TIMING.includes(k)) to[k] = v;
    else {
      from[k] = v;
      to[k] = NEUTRAL[k] ?? v;
    }
  }
  if ('transformOrigin' in vars) from['transformOrigin'] = vars['transformOrigin'];
  return tl.fromTo(sel, from, to, pos);
}

/** Topo do elemento na página, sem contar transformações (as animações de entrada deslocam). */
function docTop(el: HTMLElement): number {
  let y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
  return y;
}

/**
 * Caixa do que se vê numa seção: do primeiro ao último bloco do conteúdo (o .wrap). O
 * título de seção conta pelos seus filhos, sem o fio de luz decorativo acima do chip; o
 * respiro da seção também não conta. Assim, centralizar centraliza o que a pessoa lê.
 */
function contentBox(section: HTMLElement): { top: number; height: number } {
  const wrap = section.querySelector<HTMLElement>(':scope > .wrap');
  if (!wrap) return { top: docTop(section), height: section.offsetHeight };
  const parts = [...wrap.children].flatMap((c) => (c.classList.contains('sec-head') ? [...c.children] : [c])) as HTMLElement[];
  const shown = parts.filter((e) => e.offsetParent && e.offsetHeight > 0);
  if (!shown.length) return { top: docTop(wrap), height: wrap.offsetHeight };
  const top = Math.min(...shown.map(docTop));
  const bottom = Math.max(...shown.map((e) => docTop(e) + e.offsetHeight));
  return { top, height: bottom - top };
}

/**
 * Onde a página para em cada seção: com o conteúdo visível no centro óptico do espaço
 * abaixo do cabeçalho, se ele cabe na tela; senão, com o início logo abaixo do cabeçalho.
 */
function sectionPoint(section: HTMLElement): number {
  // Trecho fixo (o "Como funciona" com animação): a parada é o começo da fixação, quando o
  // conteúdo já está centralizado na tela pelo próprio CSS. É o mesmo ponto da roda do mouse.
  if (section.querySelector(':scope > .pin-spacer')) {
    return Math.max(0, Math.min(docTop(section), ScrollTrigger.maxScroll(window)));
  }
  const { top, height } = contentBox(section);
  const room = innerHeight - HEADER_SEEN;
  const pos = !isTall(height) ? top - HEADER_SEEN - (room - height) * OPTICAL : top - HEADER - TALL_TOP;
  return Math.max(0, Math.min(pos, ScrollTrigger.maxScroll(window)));
}

/**
 * Animações da página inicial. Quem pede menos movimento no sistema vê a página
 * parada, já no estado final, sem trechos fixados.
 * Devolve uma função que desfaz tudo (troca de rota).
 */
export function setupHomeMotion(host: HTMLElement): () => void {
  const q = <T extends Element = HTMLElement>(sel: string) => host.querySelector<T>(sel)!;
  const qa = <T extends Element = HTMLElement>(sel: string) => [...host.querySelectorAll<T>(sel)];
  const how = q('.how');

  const mm = gsap.matchMedia(host);
  /** Atraso das animações presas à rolagem (veja abaixo). */
  let lag: number | true = 0.5;

  mm.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 900px)',
      mouse: '(pointer: fine)',
    },
    (ctx) => {
      const { motion, desktop, mouse } = ctx.conditions as { motion: boolean; desktop: boolean; mouse: boolean };
      if (!motion) return;

      // Com a roda por seção, o deslize já é suave: as animações seguem a rolagem na hora,
      // e quando a página para o conteúdo já está completo. No toque, um leve atraso suaviza.
      lag = desktop && mouse ? true : 0.5;
      host.classList.add('motion-on');
      how.classList.add('motion');

      hero();
      pains();
      const howTl = howItWorks();
      simple();
      free();
      reveal();
      // Rolagem por seção só no desktop com mouse; no toque, a rolagem é a do sistema.
      const stopWheel = desktop && mouse ? wheelBySection(howTl) : null;

      return () => {
        stopWheel?.();
        host.classList.remove('motion-on');
        how.classList.remove('motion');
      };
    },
  );

  // Fontes e imagens mudam as alturas: recalcula os pontos de rolagem quando chegam.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => mm.revert();

  // 1. Abertura: entra na carga e se desfaz ao rolar.
  function hero() {
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    const api = { from: (sel: string, vars: gsap.TweenVars, pos?: gsap.Position) => (enter(intro, sel, vars, pos), api) };
    api
      .from('.hero-badge', { scale: 0.6, opacity: 0, duration: 0.6, ease: 'back.out(2)' })
      .from('.beam', { opacity: 0, scaleY: 0.4, transformOrigin: '50% 0%', duration: 1.1 }, 0)
      .from('.hero .chip', { y: 16, opacity: 0, duration: 0.5 }, '-=0.3')
      .from('.hero-title .line', { yPercent: 60, opacity: 0, stagger: 0.12, duration: 0.8 }, '-=0.25')
      .from('.hero-lead', { y: 20, opacity: 0, duration: 0.6 }, '-=0.5')
      .from('.hero-cta .btn', { y: 20, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.4')
      .from('.hero-stats li', { y: 16, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.3')
      .from('.horizon', { opacity: 0, scaleX: 0.6, duration: 1.2 }, 0.5)
      .from('.hero-phone', { y: 90, rotate: 6, opacity: 0, duration: 1.1 }, 0.2);

    // Notas: escondidas na primeira tela (o título é o foco ali). Entram quando a página
    // chega à parada do celular: o ponto acende na tela, a linha corre até a borda e o
    // cartão aparece. Seguem à mostra nas seções seguintes; voltando ao topo, a animação
    // volta e elas somem de novo.
    const notes = gsap
      .timeline({ paused: true, defaults: { ease: 'power3.out' } })
      .fromTo('.note-dot, .note-btn', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.12, duration: 0.4, ease: 'back.out(3)' }, 0)
      .fromTo('.note-line', { scaleX: 0 }, { scaleX: 1, stagger: 0.12, duration: 0.45, ease: 'power2.out' }, 0.15)
      .fromTo(
        '.note-card',
        { opacity: 0, x: (_i: number, el: Element) => (el.closest('.right') ? -12 : 12) },
        { opacity: 1, x: 0, stagger: 0.12, duration: 0.45 },
        0.35,
      );

    // Telas estreitas: na primeira vez que os números aparecem, um cursor pequeno pousa no
    // número 1 (de maior e desfocado para o tamanho certo e nítido), balança para cima e
    // para baixo, e some de vez depois de 1,2 s. Tocar num número antes disso o tira na hora.
    const hint = q('.tap-hint');
    let hinted = false;
    const hintTl = gsap
      .timeline({ paused: true })
      .fromTo(hint, { autoAlpha: 0, scale: 1.9, filter: 'blur(6px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out' })
      .to(hint, { y: -7, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 3 })
      .to(hint, { autoAlpha: 0, scale: 0.8, duration: 0.3, ease: 'power1.in' });
    const dropHint = () => {
      hinted = true;
      hintTl.kill();
      gsap.set(hint, { autoAlpha: 0 });
    };
    window.addEventListener('zelo:nota-tocada', dropHint, { once: true });
    notes.eventCallback('onComplete', () => {
      if (hinted || !matchMedia('(max-width: 1023px)').matches) return;
      hinted = true;
      hintTl.play();
    });
    ScrollTrigger.create({
      // um pouco antes da parada do celular, para a entrada já ter começado ao parar
      start: () => Math.max(1, sectionPoint(q('.hero-visual')) - innerHeight * 0.2),
      end: 'max',
      invalidateOnRefresh: true,
      onEnter: () => notes.timeScale(1).play(),
      onLeaveBack: () => notes.timeScale(1.6).reverse(),
    });

    // Rolando, o texto sai primeiro; o celular só se despede depois de ficar inteiro na
    // tela (a parada do meio da abertura), aí sobe e encolhe um pouco e as notas se apagam.
    // O texto some por completo até a parada do celular: nada fica meio apagado e cortado
    // atrás do cabeçalho enquanto o celular está na tela.
    gsap.to('.hero-text', {
      yPercent: -12,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: () => Math.max(1, sectionPoint(q('.hero-visual')) - 40),
        scrub: lag,
        invalidateOnRefresh: true,
      },
    });
    gsap.to('.scroll-hint', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=200', scrub: true } });
    const out = gsap.timeline({
      scrollTrigger: { trigger: '.hero-visual', start: 'center 40%', end: 'bottom top', scrub: lag },
    });
    out
      // no celular, ele fica parado (nem sobe nem encolhe): subindo, colava nos botões
      .fromTo('.hero-phone', { yPercent: 0, scale: 1 }, matchMedia('(min-width: 900px)').matches ? { yPercent: -18, scale: 0.92, ease: 'none', immediateRender: false } : { yPercent: 0, scale: 1, ease: 'none', immediateRender: false }, 0)
      // fromTo: o ponto de partida é sempre "visível". Com .to, a saída guardava a
      // opacidade do momento em que começava (zero, se a entrada ainda não tinha acabado
      // ou a página abriu rolada), e as notas sumiam de vez ao voltar ao topo.
      .fromTo('.note', { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.5, immediateRender: false }, 0);
  }

  // 2. Cada queixa é riscada e vira o que o Zelo faz. Uma sequência só, no tempo (não presa
  // à rolagem): as queixas entram da esquerda, ainda sem risco; depois, card a card, o risco
  // corre da esquerda para a direita, a resposta desce de cima e o check aparece.
  function pains() {
    const cards = qa('.pain-card');
    const tl = gsap
      .timeline({ paused: true, defaults: { ease: 'power3.out' } })
      .fromTo(cards, { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.45 }, 0)
      .fromTo(qa('.pain-card .before'), { opacity: 0, x: -28 }, { opacity: 1, x: 0, stagger: 0.12, duration: 0.5 }, 0.15);
    cards.forEach((card, i) => {
      // o primeiro risco começa quando a última queixa termina de entrar; os seguintes,
      // um pouco antes do check do card anterior acabar
      const at = i === 0 ? 0.15 + 0.12 * (cards.length - 1) + 0.5 : '-=0.15';
      // fromTo (e não .to): voltando a linha do tempo, cada parte volta ao ponto de partida
      tl.fromTo(card.querySelector('.strike'), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power1.inOut' }, at)
        .fromTo(card.querySelector('.answer'), { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.4 })
        .fromTo(card.querySelector('.ok'), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, '-=0.1');
    });
    // a linha do tempo pausada não pinta o estado inicial sozinha: uma ida e volta deixa
    // tudo escondido desde o carregamento
    tl.progress(1).progress(0);
    ScrollTrigger.create({
      // um pouco antes da parada da seção, para a entrada já ter começado ao parar
      start: () => Math.max(1, sectionPoint(q('.pain')) - innerHeight * 0.25),
      end: 'max',
      invalidateOnRefresh: true,
      onEnter: () => tl.timeScale(1).play(),
      // voltando para a abertura, desfaz rápido, para tocar de novo na próxima descida
      onLeaveBack: () => tl.timeScale(2.5).reverse(),
    });
  }

  // 3. O trecho fica fixo; o celular troca de tela ao lado do passo.
  function howItWorks() {
    const steps = qa('.step');
    const dots = qa('.how .step-dot');
    const phone = q('.how-phone');
    const s = (name: string) => q(`.how-phone .screen-${name}`);

    const active = (i: number) => dots.forEach((d, j) => d.classList.toggle('active', i === j));
    active(0);

    // Capturas reais em cada passo: registrar com foto e sem foto; um problema já apoiado;
    // a votação da solução. Uma tela por parada, nunca duas seguidas no mesmo passo.
    const shots = ['report', 'reportNoPhoto', 'supported', 'vote'].map(s);
    gsap.set(steps.slice(1), { autoAlpha: 0, xPercent: 40 });
    gsap.set(shots.slice(1), { autoAlpha: 0 });
    gsap.set(shots[0], { autoAlpha: 1 });
    const tag = q('.mode-tag');

    // Entrada: o título e o cartão do passo chegam juntos da esquerda, suaves. Toca uma vez
    // ao chegar no trecho; voltando para cima, desfaz, para tocar de novo na próxima descida.
    const intro = gsap
      .timeline({ paused: true })
      .fromTo(['.how-head', '.steps'], { autoAlpha: 0, x: -48 }, { autoAlpha: 1, x: 0, duration: 0.9, ease: 'power3.out' });
    intro.progress(1).progress(0);
    ScrollTrigger.create({
      trigger: how,
      start: 'top 65%',
      invalidateOnRefresh: true,
      onEnter: () => intro.timeScale(1).play(),
      onLeaveBack: () => intro.timeScale(2).reverse(),
    });

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: how,
        pin: '.how-pin',
        start: 'top top',
        end: () => `+=${innerHeight * 3}`,
        scrub: lag,
        // sem anticipatePin: ele fixa o trecho antes da hora conforme a velocidade, e no
        // deslize da rolagem por seção isso virava um salto de ~110 px (stuttering)
        invalidateOnRefresh: true,
      },
    });

    /** Troca de captura dentro do celular: a nova sobe por cima da anterior. */
    const swap = (from: Element, to: Element, at: string | number) =>
      tl
        .to(from, { autoAlpha: 0, duration: 0.3 }, at)
        .fromTo(to, { autoAlpha: 0, yPercent: 6 }, { autoAlpha: 1, yPercent: 0, duration: 0.35 }, at);

    /**
     * Troca de passo: o cartão novo chega da direita, já nítido e inteiro (sem esmaecer, que
     * deixava o texto turvo), e desliza por cima do atual. O de trás recua, desfoca e some
     * devagar por baixo dele (como cartas colocadas uma sobre a outra).
     */
    // A parada da roda fica exatamente no rótulo do passo (ainda mostrando o passo anterior):
    // a troca começa um pouco depois dele, senão o cartão novo já aparecia parado ali, pela metade.
    const SLIDE = 0.8;
    const arrivals: { el: HTMLElement; label: string }[] = [];
    const nextStep = (from: Element, to: HTMLElement, label: string) => {
      arrivals.push({ el: to, label });
      const at = label + '+=0.08';
      return tl
        .set(to, { autoAlpha: 1 }, at)
        .fromTo(to, { xPercent: 40 }, { xPercent: 0, duration: SLIDE, ease: 'power2.out' }, at)
        .fromTo(
          from,
          { filter: 'blur(0px)' },
          { autoAlpha: 0, filter: 'blur(8px)', scale: 0.94, xPercent: -4, duration: 1, ease: 'power1.inOut' },
          at,
        );
    };

    // Passo 1: com foto, depois sem foto. A troca é de lado, como trocar de aba no app, e o
    // seletor do cartão e a etiqueta do celular mudam junto.
    gsap.set(tag, { autoAlpha: 1 });
    tl.to({}, { duration: 0.35 });
    tl.addLabel('mode');
    tl.to(shots[0], { xPercent: -35, autoAlpha: 0, duration: 0.45 }, 'mode')
      .fromTo(shots[1], { xPercent: 35, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.45 }, 'mode')
      .fromTo(tag, { scale: 1 }, { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1 }, 'mode+=0.1');
    tl.to({}, { duration: 0.35 });

    // Passo 2: um problema já apoiado, com o Apoiar em amarelo.
    tl.addLabel('two');
    tl.to(tag, { autoAlpha: 0, duration: 0.2 }, 'two');
    swap(shots[1], shots[2], 'two+=0.1');
    nextStep(steps[0], steps[1], 'two');
    // O celular fica na mesma coluna; só inclina de leve a cada passo.
    tl.to(phone, { rotate: -3, duration: 0.4 }, 'two');
    tl.to({}, { duration: 0.25 });

    // Passo 3: a votação da solução.
    tl.addLabel('three');
    swap(shots[2], shots[3], 'three+=0.1');
    nextStep(steps[1], steps[2], 'three');
    tl.to(phone, { rotate: 2, duration: 0.4 }, 'three');
    tl.to({}, { duration: 0.35 });

    // Com foto / sem foto: o seletor muda na metade da troca (classe no trecho; o CSS anima).
    const modeAt = tl.labels['mode'] + 0.22;
    // Voltando um passo, o cartão que chegou por último sai deslizando para a direita e se
    // apaga aos poucos no caminho (indo para a frente ele segue nítido desde o início).
    const backFade = () => {
      const back = (tl.scrollTrigger?.direction ?? 1) < 0;
      for (const { el, label } of arrivals) {
        const p = (tl.time() - (tl.labels[label] + 0.08)) / SLIDE;
        if (p <= 0 || p >= 1) continue; // fora da troca, quem manda é a linha do tempo
        el.style.opacity = back ? String(Math.min(1, p * 1.3) ** 1.5) : '1';
      }
    };
    tl.eventCallback('onUpdate', () => {
      how.classList.toggle('no-photo', tl.time() >= modeAt);
      backFade();
    });

    // Ponto do passo atual: pelo rótulo mais próximo, não por terços exatos.
    const marks = [0, tl.labels['two'] + 0.3, tl.labels['three'] + 0.3].map((t) => t / tl.duration());
    ScrollTrigger.create({
      trigger: how,
      start: 'top top',
      end: () => `+=${innerHeight * 3}`,
      onUpdate: (st) => active(marks.filter((m) => st.progress >= m).length - 1),
      // enquanto o trecho está fixo, o botão de voltar ao topo some no celular (cobriria o passo)
      toggleClass: { targets: document.documentElement, className: 'how-pinned' },
    });
    return tl;
  }

  /**
   * Rolagem por seção: cada movimento da roda do mouse leva a página, deslizando, até a
   * próxima parada no sentido da rolagem, com a seção centralizada. No "Como funciona",
   * cada passo é uma parada. Seções mais altas que a tela (dúvidas, formulário) rolam
   * normalmente por dentro; a roda só pula quando chega à borda delas.
   * Nada acontece sozinho: sem roda, a página não se mexe (teclado e barra seguem livres).
   */
  function wheelBySection(howTl: gsap.core.Timeline): () => void {
    const zones = () =>
      ['.simple', '.details', '.join-sec']
        .map((sel) => q(sel))
        .filter((el) => isTall(contentBox(el).height))
        .map((el) => {
          const a = sectionPoint(el);
          const { top, height } = contentBox(el);
          return [a, Math.min(Math.max(a, top + height - innerHeight + TALL_BOTTOM), ScrollTrigger.maxScroll(window))] as const;
        });
    const points = () => {
      const max = ScrollTrigger.maxScroll(window);
      const st = howTl.scrollTrigger!;
      const at = (t: number) => st.start + (st.end - st.start) * (t / howTl.duration());
      const list = [
        0,
        sectionPoint(q('.hero-visual')), // o celular da abertura, inteiro na tela
        sectionPoint(q('.pain')),
        at(0),
        at(howTl.labels['two']),
        at(howTl.labels['three']),
        st.end,
        sectionPoint(q('.simple')), // centralizada quando cabe na tela; senão vira trecho livre
        sectionPoint(q('.free')),
        // dúvidas e participar: paradas próprias também quando cabem na tela (em telas altas
        // não viram trecho livre, e sem isto a roda pulava do rodapé direto para as dúvidas)
        sectionPoint(q('.details')),
        sectionPoint(q('.join-sec')),
        ...zones().flat(),
        max,
      ];
      const sorted = list.map((p) => Math.round(Math.max(0, Math.min(p, max)))).sort((a, b) => a - b);
      // paradas a menos de 48 px uma da outra viram uma só (pareciam a rolagem travando)
      return sorted.filter((p, i) => i === 0 || p - sorted[i - 1] >= 48);
    };

    let moving = false;
    let doneAt = 0;
    let lastEvent = 0;
    let lastDir = 1;

    const inZone = (y: number) => zones().some(([a, b]) => y >= a - 2 && y <= b + 2);

    /** Desliza até uma parada; ao terminar (ou se for interrompido), confere onde parou. */
    const slide = (target: number, dir: number) => {
      moving = true;
      lastDir = dir;
      // Entre os passos do Como funciona, o deslize é mais lento e uniforme: a troca de cartão
      // e de tela acontece durante ele, e precisa de tempo para ser vista.
      const st = howTl.scrollTrigger!;
      const inHow = (y: number) => y >= st.start - 2 && y <= st.end + 2;
      const step = inHow(scrollY) && inHow(target);
      gsap.to(window, {
        scrollTo: { y: target, autoKill: false },
        duration: step ? 1.4 : Math.min(1.1, Math.max(0.6, Math.abs(target - scrollY) / 1400)),
        ease: step ? 'power1.inOut' : 'power2.inOut',
        overwrite: true,
        onComplete: done,
        onInterrupt: done,
      });
    };
    const done = () => {
      moving = false;
      doneAt = performance.now();
      settle();
    };

    /**
     * Garante que a página nunca fique parada entre duas seções. Se o deslize foi
     * interrompido, ou se a página se recalculou depois (fontes e imagens chegando mudam as
     * alturas), a parada antiga deixa de bater com o conteúdo: segue até a parada certa no
     * mesmo sentido. Dentro de uma seção alta, onde a rolagem é livre, não mexe.
     */
    const settle = () => {
      if (moving) return;
      const y = scrollY;
      if (inZone(y)) return;
      const pts = points();
      if (pts.some((p) => Math.abs(p - y) <= 4)) return;
      const ahead = lastDir > 0 ? pts.find((p) => p > y) : [...pts].reverse().find((p) => p < y);
      const near = pts.reduce((a, p) => (Math.abs(p - y) < Math.abs(a - y) ? p : a), pts[0]);
      const target = ahead ?? near;
      if (Math.abs(target - y) > 4) slide(target, lastDir);
    };
    // Depois de cada recálculo do ScrollTrigger, confere a parada (só se a roda foi usada).
    let used = false;
    const onRefresh = () => used && settle();
    ScrollTrigger.addEventListener('refresh', onRefresh);

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 2) return; // zoom e toques mínimos
      const now = performance.now();
      const gap = now - lastEvent;
      lastEvent = now;
      // Durante o deslize, e enquanto o touchpad ainda solta a inércia do gesto, ignora.
      if (moving || (now - doneAt < 700 && gap < 160)) {
        e.preventDefault();
        return;
      }
      used = true;
      const y = scrollY;
      const dir = Math.sign(e.deltaY);
      // Dentro de uma seção alta: rola normal até a borda.
      const zone = zones().find(([a, b]) => y >= a - 2 && y <= b + 2);
      if (zone && ((dir > 0 && y < zone[1] - 2) || (dir < 0 && y > zone[0] + 2))) {
        // Se o passo da roda atravessaria a borda da seção, para na borda: a rolagem livre
        // passava dela, a página ficava entre duas paradas e o próximo giro pulava a seção
        // inteira (do rodapé direto para as Dúvidas).
        const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
        const edge = dir > 0 ? zone[1] : zone[0];
        if ((dir > 0 && y + px > edge) || (dir < 0 && y + px < edge)) {
          e.preventDefault();
          slide(edge, dir);
        }
        return;
      }

      const pts = points();
      const target = dir > 0 ? pts.find((p) => p > y + 24) : [...pts].reverse().find((p) => p < y - 24);
      if (target === undefined) return;
      e.preventDefault();
      slide(target, dir);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
    };
  }

  // 4. Os cartões entram e encenam o que prometem, em duas rodadas: primeiro a parte "base"
  // de todos ao mesmo tempo (a conta, os toques, a leitura, os campos) e, depois, a conclusão
  // de cada um, card a card (o total zero, "Enviado", "Publicado", o nome oculto).
  // Sem animação, o CSS já mostra o estado final.
  function simple() {
    const cards = qa('.perk');
    type Scene = {
      /** Ponto de partida: tudo o que a base e a conclusão vão revelar fica escondido. */
      init: (c: HTMLElement) => gsap.core.Timeline;
      base: (c: HTMLElement) => gsap.core.Timeline;
      done: (c: HTMLElement) => gsap.core.Timeline;
    };
    const scenes: Record<string, Scene> = {
      // A conta: cada item sai de graça, e o total fecha em zero.
      free: {
        init: (c) =>
          gsap
            .timeline()
            .set(c.querySelectorAll('.bill li'), { x: -14, autoAlpha: 0 })
            .set(c.querySelector('.bill-total'), { autoAlpha: 0, y: 8 }),
        base: (c) =>
          gsap.timeline().to(c.querySelectorAll('.bill li'), { x: 0, autoAlpha: 1, stagger: 0.14, duration: 0.35, ease: 'power2.out' }),
        done: (c) =>
          gsap
            .timeline()
            .to(c.querySelector('.bill-total'), { autoAlpha: 1, y: 0, duration: 0.3 })
            .fromTo(c.querySelector('.bill-total b'), { scale: 0.5 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' }, '<'),
      },
      // Três toques: cada etapa acende em sequência, e o envio confirma.
      taps: {
        init: (c) => {
          const items = c.querySelectorAll('.taps li');
          return gsap
            .timeline()
            .call(() => {
              c.querySelector('.taps')!.classList.add('idle');
              items.forEach((li) => li.classList.remove('on'));
            })
            .set(c.querySelector('.sent'), { autoAlpha: 0, y: 8 });
        },
        base: (c) => {
          const tl = gsap.timeline();
          c.querySelectorAll('.taps li').forEach((li, i) => {
            tl.call(() => li.classList.add('on'), [], i ? '+=0.3' : 0).fromTo(
              li,
              { scale: 1 },
              { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' },
              '<',
            );
          });
          return tl;
        },
        done: (c) =>
          gsap
            .timeline()
            .to(c.querySelector('.sent'), { autoAlpha: 1, y: 0, duration: 0.35, ease: 'back.out(2)' })
            .call(() => c.querySelector('.taps')!.classList.remove('idle')),
      },
      // A moderação: o registro entra "Em análise" e uma leitura passa por ele; depois, "Publicado".
      review: {
        init: (c) =>
          gsap
            .timeline()
            .set(c.querySelector('.st-ok'), { autoAlpha: 0, y: 6 })
            .set(c.querySelector('.st-wait'), { autoAlpha: 0, y: 6 })
            .set(c.querySelector('.scan'), { autoAlpha: 0 }),
        base: (c) =>
          gsap
            .timeline()
            .to(c.querySelector('.st-wait'), { autoAlpha: 1, y: 0, duration: 0.3 })
            .fromTo(c.querySelector('.scan'), { xPercent: -120, autoAlpha: 1 }, { xPercent: 420, duration: 0.9, ease: 'power1.inOut' }, '<')
            .set(c.querySelector('.scan'), { autoAlpha: 0 }),
        done: (c) =>
          gsap
            .timeline()
            .to(c.querySelector('.st-wait'), { autoAlpha: 0, y: -6, duration: 0.25 })
            .to(c.querySelector('.st-ok'), { autoAlpha: 1, y: 0, duration: 0.35, ease: 'back.out(2)' }, '<0.1'),
      },
      // O que o público vê: foto, local e descrição; depois o nome some.
      private: {
        init: (c) =>
          gsap
            .timeline()
            .set(c.querySelectorAll('.fields li:not(.name) app-icon'), { scale: 0 })
            .set(c.querySelector('.val'), { filter: 'blur(0px)', opacity: 1 })
            .set(c.querySelector('.bar'), { scaleX: 0 }),
        base: (c) =>
          gsap.timeline().to(c.querySelectorAll('.fields li:not(.name) app-icon'), { scale: 1, stagger: 0.15, duration: 0.3, ease: 'back.out(3)' }),
        done: (c) =>
          gsap
            .timeline()
            .to(c.querySelector('.val'), { filter: 'blur(6px)', opacity: 0.45, duration: 0.5 })
            .to(c.querySelector('.bar'), { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, '<0.1'),
      },
    };
    const staged = cards.map((c) => ({ c, s: scenes[c.dataset['perk'] ?? ''] })).filter((x) => x.s);

    // escondidos até a vez deles (a linha do tempo pausada não pinta nada antes de tocar)
    // Celular (cartões um abaixo do outro): cada cartão entra sozinho quando surge na tela,
    // vindo de um lado, o seguinte do lado oposto (esquerda, direita, esquerda...), e a sua
    // cena começa na hora, base e conclusão em seguida.
    if (matchMedia('(max-width: 639px)').matches) {
      staged.forEach(({ c, s }, i) => {
        const side = i % 2 ? 1 : -1;
        const one = gsap
          .timeline({ paused: true })
          .add(s.init(c), 0)
          .fromTo(c, { opacity: 0, x: 70 * side }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' }, 0)
          .add(s.base(c), 0.3)
          .add(s.done(c), '+=0.3');
        gsap.set(c, { opacity: 0, x: 70 * side });
        ScrollTrigger.create({ trigger: c, start: 'top 85%', once: true, onEnter: () => one.play() });
      });
      return;
    }
    gsap.set(cards, { opacity: 0, y: 40 });
    const tl = gsap.timeline({ paused: true });
    staged.forEach(({ c, s }) => tl.add(s.init(c), 0));
    tl.to(cards, { opacity: 1, y: 0, stagger: 0.1, duration: 0.6, ease: 'power2.out' }, 0);
    // as bases tocam juntas; as conclusões vêm depois, uma por vez
    staged.forEach(({ c, s }) => tl.add(s.base(c), 0.5));
    staged.forEach(({ c, s }, i) => tl.add(s.done(c), i ? '+=0.1' : '+=0.35'));
    ScrollTrigger.create({ trigger: '.perks', start: 'top 85%', once: true, onEnter: () => tl.play() });

    // Passar o mouse repete a cena daquele cartão inteira (só depois da sequência toda).
    staged.forEach(({ c, s }) => {
      let again: gsap.core.Timeline | null = null;
      c.addEventListener('mouseenter', () => {
        if (tl.progress() < 1 || again?.isActive()) return;
        again = gsap.timeline().add(s.init(c)).add(s.base(c)).add(s.done(c), '+=0.25');
      });
    });
  }

  // 5. O zero cresce e gira até assentar.
  function free() {
    // Tudo preso à rolagem e terminado na parada da seção: ao parar, a cena está completa.
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.free',
        start: 'top 95%',
        end: () => Math.min(sectionPoint(q('.free')) - 8, docTop(q('.free-in')) + q('.free-in').offsetHeight / 2 - innerHeight * 0.5),
        scrub: lag,
        invalidateOnRefresh: true,
      },
    });
    const api = { from: (sel: string, vars: gsap.TweenVars, pos?: gsap.Position) => (enter(tl, sel, vars, pos), api) };
    api
      .from('.free-in', { scale: 0.94, y: 40, opacity: 0, duration: 0.25 })
      // o zero entra girando
      .from('.free .zero', { scale: 0.4, rotate: -25, opacity: 0, duration: 0.3 }, 0.1)
      .from('.free .cur', { x: -30, opacity: 0, duration: 0.2 }, 0.15)
      // o título sobe palavra por palavra; o texto e as ações vêm em seguida
      .from('.free .w', { yPercent: 70, opacity: 0, stagger: 0.05, duration: 0.2 }, 0.2)
      .from('.free .lead', { y: 16, opacity: 0, duration: 0.2 }, 0.4)
      .from('.free-list li', { scale: 0.6, opacity: 0, stagger: 0.05, duration: 0.15, ease: 'back.out(3)' }, 0.5)
      .from('.free-cta', { y: 16, scale: 0.9, opacity: 0, duration: 0.2, ease: 'back.out(2)' }, 0.75);
    tl
      // um brilho atravessa o vidro no fim, como luz batendo no painel
      .fromTo('.free .shine', { xPercent: -120, opacity: 1 }, { xPercent: 420, opacity: 1, duration: 0.45, ease: 'power1.inOut' }, 0.6)
      .set('.free .shine', { opacity: 0 });
  }

  // Títulos e blocos restantes sobem de leve ao entrar.
  function reveal() {
    qa('.pain .section-title, .simple .section-title, .details .section-title, .faq details, .join-text, app-join-form').forEach(
      (el) =>
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
        }),
    );
  }
}
