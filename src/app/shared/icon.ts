import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import {
  AccessibilityIcon,
  Add01Icon,
  AlertDiamondIcon,
  ArrowDataTransferHorizontalIcon,
  ArrowDown01Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowUp02Icon,
  BankIcon,
  Bone01Icon,
  Bug01Icon,
  BulbIcon,
  Bus01Icon,
  Camera01Icon,
  CameraOff01Icon,
  Cancel01Icon,
  CancelCircleIcon,
  Chatting01Icon,
  CheckListIcon,
  CheckmarkBadge01Icon,
  CheckmarkCircle02Icon,
  City01Icon,
  Clock01Icon,
  Comment01Icon,
  ConstructionIcon,
  Delete02Icon,
  Download04Icon,
  DropletIcon,
  FastWindIcon,
  FingerPrintIcon,
  Flag02Icon,
  FlashIcon,
  GiftIcon,
  HelpCircleIcon,
  HistoryIcon,
  Hospital01Icon,
  ImageAdd01Icon,
  InformationCircleIcon,
  Key01Icon,
  LeftToRightListBulletIcon,
  Location01Icon,
  Mail01Icon,
  Medicine01Icon,
  Megaphone02Icon,
  MinusSignCircleIcon,
  Moon02Icon,
  NotepadTextDashedIcon,
  Notification01Icon,
  SchoolIcon,
  Search01Icon,
  Share08Icon,
  Shield01Icon,
  ShieldUserIcon,
  SmartPhone01Icon,
  SquareLock02Icon,
  Sun03Icon,
  Tick02Icon,
  TrafficLightIcon,
  UserGroupIcon,
  UserIcon,
  UserLock01Icon,
  ViewOffIcon,
  VoteIcon,
  WalkingIcon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons';

/** Formato dos ícones do HugeIcons: as camadas do SVG ([tag, atributos]). */
type IconData = readonly (readonly [string, Record<string, string | number>])[];

/**
 * Ícones do HugeIcons, traço arredondado, os mesmos do app (zelo_app/lib/core/widgets/
 * app_icons.dart). Os nomes dizem para que o ícone serve, como lá.
 */
const ICONS: Record<string, IconData> = {
  sun: Sun03Icon,
  moon: Moon02Icon,
  up: ArrowUp02Icon, // apoiar
  camera: Camera01Icon,
  cameraOff: CameraOff01Icon,
  pin: Location01Icon,
  check: Tick02Icon,
  clock: Clock01Icon,
  chevron: ArrowDown01Icon,
  flag: Flag02Icon,
  build: Wrench01Icon,
  verified: CheckmarkBadge01Icon,
  shield: Shield01Icon,
  privacy: ShieldUserIcon,
  eyeOff: ViewOffIcon,
  gift: GiftIcon,
  chat: Chatting01Icon,
  phone: SmartPhone01Icon,
  arrow: ArrowRight02Icon,
  back: ArrowLeft02Icon,
  info: InformationCircleIcon,
  help: HelpCircleIcon,
  city: City01Icon,
  users: UserGroupIcon,
  team: UserGroupIcon,
  lock: SquareLock02Icon,
  accountLock: UserLock01Icon,
  bell: Notification01Icon,
  search: Search01Icon,
  share: Share08Icon,
  comment: Comment01Icon,
  list: LeftToRightListBulletIcon,
  bank: BankIcon,
  plus: Add01Icon,
  person: UserIcon,
  close: Cancel01Icon,
  // Votação da solução (solution_vote_card.dart)
  voteYes: CheckmarkCircle02Icon,
  votePartial: MinusSignCircleIcon,
  voteNo: CancelCircleIcon,
  imageAdd: ImageAdd01Icon,
  access: AccessibilityIcon,
  report: AlertDiamondIcon,
  vote: VoteIcon,
  checklist: CheckListIcon,
  fingerprint: FingerPrintIcon,
  history: HistoryIcon,
  key: Key01Icon,
  mail: Mail01Icon,
  swap: ArrowDataTransferHorizontalIcon,
  megaphone: Megaphone02Icon,
  draft: NotepadTextDashedIcon,
  download: Download04Icon,
  // Categorias, como em problem_visuals.dart
  construction: ConstructionIcon,
  bulb: BulbIcon,
  trash: Delete02Icon,
  walk: WalkingIcon,
  school: SchoolIcon,
  health: Hospital01Icon,
  water: DropletIcon,
  bolt: FlashIcon,
  medicine: Medicine01Icon,
  traffic: TrafficLightIcon,
  bus: Bus01Icon,
  dog: Bone01Icon,
  bug: Bug01Icon,
  smell: FastWindIcon,
};

const ATTR: Record<string, string> = {
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
};

function toSvg(data: IconData, weight: number | null): string {
  return data
    .map(([tag, attrs]) => {
      const parts = Object.entries(attrs)
        .filter(([k]) => k !== 'key')
        .map(([k, v]) => {
          const name = ATTR[k] ?? k;
          const value = name === 'stroke-width' && weight ? weight : v;
          return `${name}="${value}"`;
        });
      return `<${tag} ${parts.join(' ')}/>`;
    })
    .join('');
}

/** O desenho de um ícone (grade de 24), para usar dentro de outro SVG, como nas ilustrações. */
export function iconMarkup(name: string, weight: number | null = null): string {
  const data = ICONS[name];
  return data ? toSvg(data, weight) : '';
}

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" [innerHTML]="svg()"></svg>`,
  styles: `:host{display:inline-flex;width:var(--icon,22px);height:var(--icon,22px);flex:none;color:inherit} svg{width:100%;height:100%}`,
})
export class Icon {
  readonly name = input.required<string>();
  /** Espessura do traço (o HugeIcons usa 1,5). */
  readonly weight = input<number | null>(null);
  private readonly sanitizer = inject(DomSanitizer);
  // O desenho vem do pacote do HugeIcons, não de quem usa o site: pode entrar como HTML.
  protected readonly svg = computed(() => {
    const data = ICONS[this.name()];
    if (!data && typeof ngDevMode !== 'undefined' && ngDevMode) console.warn(`Ícone desconhecido: ${this.name()}`);
    const w = this.weight();
    return this.sanitizer.bypassSecurityTrustHtml(data ? toSvg(data, w ? Math.min(w, 2.2) : null) : '');
  });
}

declare const ngDevMode: boolean | undefined;
