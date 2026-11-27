import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

/**
 * Vetores das seções da página de recursos, no mesmo traço das ilustrações da
 * introdução do app (scene.ts): linha fina, preenchimento escuro, ardósia e um toque
 * de amarelo. Decorativos: o texto ao lado carrega o sentido.
 */
export type SpotName = 'account' | 'agency' | 'moderation' | 'bell' | 'privacy' | 'access' | 'help';

const DARK = '#15171A';

function sparkle(cx: number, cy: number, size: number, cls: string) {
  const w = size * 0.62;
  return `<path class="${cls}" d="M${cx} ${cy - size}Q${cx + 1} ${cy - 1} ${cx + w} ${cy}Q${cx + 1} ${cy + 1} ${cx} ${cy + size}Q${cx - 1} ${cy + 1} ${cx - w} ${cy}Q${cx - 1} ${cy - 1} ${cx} ${cy - size}Z"/>`;
}
function asterisk(cx: number, cy: number, size: number) {
  let out = '';
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    const dx = (Math.cos(a) * size).toFixed(2);
    const dy = (Math.sin(a) * size).toFixed(2);
    out += `<line class="t" x1="${cx - +dx}" y1="${cy - +dy}" x2="${cx + +dx}" y2="${cy + +dy}"/>`;
  }
  return out;
}
const ground = (y = 200) => `<line class="s" x1="20" y1="${y}" x2="280" y2="${y}"/>`;
const check = (x: number, y: number, s = 1) =>
  `<path d="M${x - 6 * s} ${y}L${x - 1.5 * s} ${y + 4.5 * s}L${x + 7 * s} ${y - 5 * s}" fill="none" stroke="${DARK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;

const SPOTS: Record<SpotName, string> = {
  // Conta: um documento com foto, linhas de dados e o selo de verificado.
  account:
    ground() +
    `<rect class="sl" x="66" y="58" width="172" height="114" rx="12"/>` +
    `<rect class="ink s" x="60" y="52" width="172" height="114" rx="12"/>` +
    `<circle class="s" cx="106" cy="98" r="19"/>` +
    `<path class="s" d="M80 144Q106 116 132 144"/>` +
    `<line class="s" x1="148" y1="88" x2="210" y2="88"/><line class="t" x1="148" y1="104" x2="196" y2="104"/><line class="t" x1="148" y1="120" x2="204" y2="120"/>` +
    `<circle class="y" cx="222" cy="160" r="17"/>` +
    check(222, 160) +
    sparkle(262, 64, 11, 'y') +
    sparkle(36, 120, 7, 'sl') +
    asterisk(44, 70, 7) +
    `<circle class="t" cx="258" cy="120" r="3.5"/>`,

  // Órgão público: prédio com colunas e a bandeira em amarelo.
  agency:
    ground() +
    `<path class="sl" d="M76 106L156 62L236 106Z"/>` +
    `<path class="ink s" d="M70 100L150 56L230 100Z"/>` +
    `<circle class="t" cx="150" cy="84" r="8"/>` +
    `<rect class="ink s" x="74" y="100" width="152" height="10" rx="2"/>` +
    [88, 118, 168, 198].map((x) => `<rect class="ink s" x="${x}" y="110" width="14" height="68" rx="2"/>`).join('') +
    `<rect class="ink s" x="66" y="178" width="168" height="10" rx="2"/>` +
    `<rect class="ink s" x="58" y="188" width="184" height="12" rx="2"/>` +
    `<line class="s" x1="150" y1="56" x2="150" y2="24"/>` +
    `<path class="y s" d="M150 24H174L168 31L174 38H150Z"/>` +
    sparkle(254, 70, 11, 'y') +
    sparkle(40, 84, 8, 'sl') +
    asterisk(258, 150, 7) +
    `<circle class="t" cx="36" cy="150" r="3.5"/>`,

  // Moderação: a lupa sobre um registro, com um olho que revisa.
  moderation:
    ground() +
    `<rect class="sl" x="76" y="44" width="118" height="148" rx="10"/>` +
    `<rect class="ink s" x="70" y="38" width="118" height="148" rx="10"/>` +
    `<rect class="t" x="84" y="52" width="90" height="46" rx="5"/>` +
    `<path class="t" d="M88 92L106 74L120 86L132 76L170 94"/>` +
    `<line class="s" x1="84" y1="114" x2="170" y2="114"/><line class="t" x1="84" y1="130" x2="150" y2="130"/><line class="t" x1="84" y1="146" x2="160" y2="146"/>` +
    `<line x1="214" y1="166" x2="246" y2="198" stroke="var(--line)" stroke-width="7" stroke-linecap="round"/>` +
    `<circle class="ink s" cx="192" cy="144" r="34"/>` +
    `<path class="s" d="M170 144Q192 126 214 144Q192 162 170 144Z"/>` +
    `<circle class="y" cx="192" cy="144" r="6"/>` +
    sparkle(250, 60, 11, 'y') +
    sparkle(40, 110, 7, 'sl') +
    asterisk(244, 108, 7),

  // Notificações: o sino, as ondas de som e a lua do horário silencioso.
  bell:
    ground() +
    `<path class="sl" d="M118 156V118A38 38 0 0 1 194 118V156L206 170H106Z"/>` +
    `<path class="ink s" d="M112 150V112A38 38 0 0 1 188 112V150L200 164H100Z"/>` +
    `<path class="s" d="M140 172A10 10 0 0 0 160 172"/>` +
    `<line class="s" x1="150" y1="74" x2="150" y2="64"/>` +
    `<circle class="y" cx="184" cy="88" r="11"/>` +
    `<path class="t" d="M86 92Q76 112 86 132M72 84Q58 112 72 140"/>` +
    `<path class="t" d="M214 92Q224 112 214 132"/>` +
    `<path class="y" d="M246 40A24 24 0 1 0 262 82A19 19 0 1 1 246 40Z"/>` +
    `<path class="t" d="M216 44H228L216 56H228"/>` +
    sparkle(48, 60, 9, 'sl') +
    asterisk(254, 150, 7) +
    `<circle class="t" cx="40" cy="170" r="3.5"/>`,

  // Privacidade: documento com dados e o cadeado na frente.
  privacy:
    ground() +
    `<path class="sl" d="M82 46H160L188 74V196H82Z"/>` +
    `<path class="ink s" d="M76 40H154L182 68V190H76Z"/>` +
    `<path class="t" d="M154 40V68H182"/>` +
    `<line class="s" x1="92" y1="88" x2="150" y2="88"/><line class="t" x1="92" y1="104" x2="164" y2="104"/><line class="t" x1="92" y1="120" x2="140" y2="120"/><line class="t" x1="92" y1="136" x2="120" y2="136"/>` +
    `<path class="s" style="stroke-width:5" d="M166 124V104A26 26 0 0 1 218 104V124"/>` +
    `<rect class="y s" x="150" y="122" width="84" height="66" rx="10"/>` +
    `<circle cx="192" cy="148" r="7" fill="${DARK}"/>` +
    `<rect x="189" y="150" width="6" height="18" rx="2" fill="${DARK}"/>` +
    sparkle(256, 64, 11, 'sl') +
    sparkle(46, 96, 8, 'y') +
    asterisk(258, 160, 7),

  // Acessibilidade: "Aa" crescendo, o controle de tamanho e a chave de contraste.
  access:
    ground() +
    `<text x="62" y="160" font-size="104" font-weight="700" fill="var(--line)" font-family="Inter Variable, system-ui, sans-serif">A</text>` +
    `<text x="140" y="160" font-size="62" font-weight="600" fill="var(--line)" font-family="Inter Variable, system-ui, sans-serif">a</text>` +
    `<line class="t" x1="62" y1="182" x2="238" y2="182"/>` +
    `<line class="s" style="stroke-width:3" x1="62" y1="182" x2="182" y2="182"/>` +
    `<circle class="y s" cx="182" cy="182" r="9"/>` +
    `<rect class="ink s" x="206" y="60" width="54" height="30" rx="15"/>` +
    `<circle class="y" cx="245" cy="75" r="10"/>` +
    `<circle class="s" cx="232" cy="122" r="16"/>` +
    `<path d="M232 106A16 16 0 0 1 232 138Z" fill="var(--line)"/>` +
    sparkle(46, 66, 10, 'y') +
    asterisk(36, 130, 7),

  // Ajuda: o balão com a pergunta e outro com a resposta chegando.
  help:
    ground() +
    `<path class="sl" d="M76 54H200A16 16 0 0 1 216 70V136A16 16 0 0 1 200 152H124L98 176V152H76A16 16 0 0 1 60 136V70A16 16 0 0 1 76 54Z" transform="translate(6 6)"/>` +
    `<path class="ink s" d="M76 54H200A16 16 0 0 1 216 70V136A16 16 0 0 1 200 152H124L98 176V152H76A16 16 0 0 1 60 136V70A16 16 0 0 1 76 54Z"/>` +
    `<path class="s" style="stroke-width:5" d="M124 90A14 14 0 1 1 144 103C139 106 138 109 138 116"/>` +
    `<circle cx="138" cy="132" r="3.6" fill="var(--line)"/>` +
    `<path class="y s" d="M196 128H252A12 12 0 0 1 264 140V166A12 12 0 0 1 252 178H244V192L230 178H196A12 12 0 0 1 184 166V140A12 12 0 0 1 196 128Z"/>` +
    `<circle cx="208" cy="153" r="3.5" fill="${DARK}"/><circle cx="224" cy="153" r="3.5" fill="${DARK}"/><circle cx="240" cy="153" r="3.5" fill="${DARK}"/>` +
    sparkle(254, 64, 11, 'y') +
    sparkle(36, 104, 7, 'sl') +
    asterisk(40, 172, 7),
};

@Component({
  selector: 'app-spot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 300 240" aria-hidden="true" focusable="false" [innerHTML]="svg()"></svg>`,
  styles: `
    :host { display: block; --line: var(--text); }
    svg { width: 100%; height: auto; overflow: visible; }
    :host ::ng-deep {
      .s, .t { fill: none; stroke: var(--line); stroke-linecap: round; stroke-linejoin: round; }
      .s { stroke-width: 1.7; }
      .t { stroke-width: 1.1; }
      .ink { fill: var(--ink); }
      .sl { fill: var(--slate); }
      .y { fill: var(--brand); }
    }
  `,
})
export class Spot {
  readonly name = input.required<SpotName>();
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly svg = computed(() => this.sanitizer.bypassSecurityTrustHtml(SPOTS[this.name()]));
}
