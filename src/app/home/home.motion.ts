import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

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

  mm.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 900px)',
    },
    (ctx) => {
      const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
      if (!motion) return;

      host.classList.add('motion-on');
      how.classList.add('motion');

      hero();
      pains();
      howItWorks(desktop);
      simple(desktop);
      free();
      reveal();

      return () => {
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
    intro
      .from('.hero .pill span', { y: 16, opacity: 0, stagger: 0.07, duration: 0.5 })
      .from('.hero-title .line', { yPercent: 60, opacity: 0, stagger: 0.12, duration: 0.8 }, '-=0.25')
      .from('.hero-lead', { y: 20, opacity: 0, duration: 0.6 }, '-=0.5')
      .from('.hero-cta .btn', { y: 20, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.4')
      .from('.hero-phone', { y: 90, rotate: 6, opacity: 0, duration: 1.1 }, 0.2)
      .from('.float', { scale: 0.6, opacity: 0, stagger: 0.15, duration: 0.5, ease: 'back.out(2)' }, 0.9);

    // Os balões flutuam devagar, cada um no seu ritmo.
    qa('.float').forEach((el, i) => {
      gsap.to(el, { y: i % 2 ? 8 : -8, duration: 2.4 + i * 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.6 });
    });

    // Rolando, o celular sobe e gira um pouco; os balões se espalham.
    const out = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
    out
      .to('.hero-phone', { yPercent: -18, rotate: -5, scale: 0.92, ease: 'none' }, 0)
      .to('.f1', { xPercent: -60, yPercent: -120, opacity: 0, ease: 'none' }, 0)
      .to('.f2', { xPercent: 60, yPercent: -60, opacity: 0, ease: 'none' }, 0)
      .to('.f3', { xPercent: -50, yPercent: 80, opacity: 0, ease: 'none' }, 0)
      .to('.hero-text', { yPercent: -12, opacity: 0.2, ease: 'none' }, 0)
      .to('.scroll-hint', { opacity: 0, ease: 'none' }, 0);
  }

  // 2. Cada queixa é riscada e vira o que o Zelo faz.
  function pains() {
    qa('.pain-card').forEach((card) => {
      const tl = gsap.timeline({
        // Termina cedo: com a seção centralizada na tela, os cards de baixo já estão completos.
        scrollTrigger: { trigger: card, start: 'top 98%', end: 'top 68%', scrub: 0.5 },
      });
      tl.from(card, { y: 40, opacity: 0, duration: 0.35, ease: 'power2.out' })
        .from(card.querySelector('.quote'), { scale: 1.12, transformOrigin: 'left center', duration: 0.3 }, 0)
        .from(card.querySelector('.strike'), { scaleX: 0, duration: 0.3, ease: 'none' }, 0.35)
        .from(card.querySelector('.after'), { y: 18, opacity: 0, duration: 0.3, ease: 'power2.out' }, 0.6)
        .from(card.querySelector('.after .ok'), { scale: 0, rotate: -90, duration: 0.25, ease: 'back.out(3)' }, 0.7);
    });
  }

  // 3. O trecho fica fixo; o celular troca de tela e muda de lado no desktop.
  function howItWorks(desktop: boolean) {
    const steps = qa('.step');
    const dots = qa('.step-dot');
    const phone = q('.how-phone');
    const s = (name: string) => q(`.how-phone .screen-${name}`);
    const count = { v: 54 };
    const setCount = () => {
      const n = String(Math.round(count.v));
      qa('.how-phone .count').forEach((el) => (el.textContent = n));
    };
    const r = (sel: string) => `.how-phone .screen-report ${sel}`;
    const f = (sel: string) => `.how-phone .screen-follow ${sel}`;

    const active = (i: number) => dots.forEach((d, j) => d.classList.toggle('active', i === j));
    active(0);

    gsap.set(steps.slice(1), { autoAlpha: 0, y: 30 });
    gsap.set([s('support'), s('follow')], { autoAlpha: 0, y: 40 });
    gsap.set(s('report'), { autoAlpha: 1 });
    // Registrar começa vazio, como no app: sem foto, sem categoria, botão apagado.
    gsap.set(r('.cover'), { scale: 0.4, opacity: 0 });
    gsap.set(f('.updates li'), { opacity: 0, x: -14 });

    const stageWidth = () => q('.how-stage').offsetWidth;

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: how,
        pin: '.how-pin',
        start: 'top top',
        end: () => `+=${innerHeight * 3}`,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    // Passo 1: foto, categoria, endereço, descrição; o botão acende.
    tl.to(r('.cover'), { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' })
      .to(r('.cat-pothole'), { '--on': 1, duration: 0.15 })
      .to(r('.addr .ph'), { opacity: 0, duration: 0.1 })
      .to(r('.addr .val'), { opacity: 1, duration: 0.1 }, '<')
      .to(r('.desc .ph'), { opacity: 0, duration: 0.1 })
      .fromTo(r('.desc .val'), { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.35, ease: 'none' }, '<')
      .to(r('.send'), { '--on': 1, duration: 0.15 })
      .to({}, { duration: 0.3 });

    // Para o passo 2
    tl.addLabel('two')
      .to(s('report'), { autoAlpha: 0, y: -40, duration: 0.4 }, 'two')
      .to(s('support'), { autoAlpha: 1, y: 0, duration: 0.4 }, 'two+=0.15')
      .to(steps[0], { autoAlpha: 0, y: -30, duration: 0.35 }, 'two')
      .to(steps[1], { autoAlpha: 1, y: 0, duration: 0.35 }, 'two+=0.2');
    if (desktop) {
      tl.to(phone, { x: () => -stageWidth() * 0.55, rotate: -3, duration: 0.6 }, 'two').to(
        '.steps',
        { x: () => stageWidth() * 0.56, duration: 0.6 },
        'two',
      );
    } else {
      tl.to(phone, { rotate: -3, duration: 0.4 }, 'two');
    }
    tl.to('.how-phone .support-btn', { scale: 1.12, duration: 0.15, ease: 'power1.out' }, 'two+=0.6')
      .to(count, { v: 55, duration: 0.15, ease: 'none', onUpdate: setCount }, '<')
      .fromTo('.how-phone .burst', { opacity: 0, y: 6 }, { opacity: 1, y: -18, duration: 0.25 }, '<')
      .to('.how-phone .support-btn', { scale: 1, duration: 0.15 })
      .to('.how-phone .burst', { opacity: 0, y: -30, duration: 0.2 })
      .to(count, { v: 61, duration: 0.5, ease: 'none', onUpdate: setCount })
      .to({}, { duration: 0.3 });

    // Para o passo 3
    tl.addLabel('three')
      .to(s('support'), { autoAlpha: 0, y: -40, duration: 0.4 }, 'three')
      .to(s('follow'), { autoAlpha: 1, y: 0, duration: 0.4 }, 'three+=0.15')
      .to(steps[1], { autoAlpha: 0, y: -30, duration: 0.35 }, 'three')
      .to(steps[2], { autoAlpha: 1, y: 0, duration: 0.35 }, 'three+=0.2');
    if (desktop) {
      tl.to(phone, { x: 0, rotate: 2, duration: 0.6 }, 'three').to('.steps', { x: 0, duration: 0.6 }, 'three');
    } else {
      tl.to(phone, { rotate: 2, duration: 0.4 }, 'three');
    }
    // Passo 3: o órgão responde, os moradores confirmam e o status vira Resolvido.
    tl.to(f('.u1'), { opacity: 1, x: 0, duration: 0.25 }, 'three+=0.5')
      .to(f('.u2'), { opacity: 1, x: 0, duration: 0.25 }, '+=0.15')
      .to(f('.state-open'), { opacity: 0, y: -6, duration: 0.15 })
      .fromTo(f('.state-done'), { opacity: 0, y: 6, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'back.out(2)' }, '<')
      .to({}, { duration: 0.4 });

    // Ponto do passo atual: pelo rótulo mais próximo, não por terços exatos.
    const marks = [0, tl.labels['two'] + 0.3, tl.labels['three'] + 0.3].map((t) => t / tl.duration());
    ScrollTrigger.create({
      trigger: how,
      start: 'top top',
      end: () => `+=${innerHeight * 3}`,
      onUpdate: (st) => active(marks.filter((m) => st.progress >= m).length - 1),
    });
  }

  // 4. Cartões entram em sequência; as ilustrações andam de lado ao rolar.
  function simple(desktop: boolean) {
    gsap.from('.perk', {
      y: 40,
      opacity: 0,
      stagger: 0.1,
      duration: 0.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.perks', start: 'top 85%' },
    });

    if (desktop) {
      gsap.from('.scene-card', {
        y: 60,
        rotate: (i) => (i % 2 ? 3 : -3),
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.scenes', start: 'top 85%' },
      });
    } else {
      // A faixa anda só enquanto está inteira na tela: começa quando a base dela entra
      // (primeiro item parado e completo) e termina antes de o topo chegar ao cabeçalho
      // (último item completo antes de a seção sair).
      const row = q('.scenes');
      gsap.to(row, {
        x: () => -(row.scrollWidth - row.clientWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: '.scenes-clip',
          start: 'bottom 95%',
          end: 'top 14%',
          scrub: 0.3,
          invalidateOnRefresh: true,
        },
      });
    }
  }

  // 5. O zero cresce e gira até assentar.
  function free() {
    gsap.from('.free .zero', {
      scale: 0.4,
      rotate: -25,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.free', start: 'top 90%', end: 'center 55%', scrub: 0.5 },
    });
    gsap.from('.free .cur', {
      x: -30,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.free', start: 'top 85%', end: 'center 60%', scrub: 0.5 },
    });
  }

  // Títulos e blocos restantes sobem de leve ao entrar.
  function reveal() {
    qa('.pain .section-title, .simple .section-title, .details .section-title, .faq details, .emergency, .join-text, app-join-form').forEach(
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
