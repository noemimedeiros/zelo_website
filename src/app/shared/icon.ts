import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Ícones em traço, 24x24, no mesmo espírito dos Material Outlined usados no app. */
const PATHS: Record<string, string> = {
  sun: 'M12 4V2M12 22v-2M4 12H2m20 0h-2M5.6 5.6 4.2 4.2m15.6 15.6-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
  up: 'M12 19V5m-6 6 6-6 6 6',
  // Lente no centro do corpo da câmera (corpo de y 7 a 20, centro 13.5).
  camera: 'M3 9a2 2 0 0 1 2-2h2.5L9 5h6l1.5 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Zm12.5 4.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  chevron: 'm6 9 6 6 6-6',
  flag: 'M5 21V4m0 0h11l-2 4 2 4H5',
  build: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z',
  verified: 'm8.5 12.5 2.3 2.3 4.7-4.7M12 3l2.4 1.8 3 .1.9 2.8 2.4 1.8-.9 2.8.9 2.8-2.4 1.8-.9 2.8-3 .1L12 21l-2.4-1.8-3-.1-.9-2.8-2.4-1.8.9-2.8-.9-2.8 2.4-1.8.9-2.8 3-.1L12 3Z',
  shield: 'M12 3 5 6v5.5c0 4.4 3 8.2 7 9.5 4-1.3 7-5.1 7-9.5V6l-7-3Zm-3 9 2 2 4-4',
  eyeOff: 'M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.7 9.7 0 0 1 12 5c5 0 8.5 4.5 9.5 7a13 13 0 0 1-2.7 3.9M6.6 6.6A13 13 0 0 0 2.5 12c1 2.5 4.5 7 9.5 7a9.6 9.6 0 0 0 5.4-1.6',
  gift: 'M4 11h16v10H4V11Zm-1-4h18v4H3V7Zm9 0v14M12 7S10.5 3 8 3a2 2 0 0 0 0 4m4 0s1.5-4 4-4a2 2 0 0 1 0 4',
  chat: 'M4 5h16v11H9l-5 4V5Zm4 5h8m-8 3h5',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3 15h2',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  info: 'M12 11v6m0-9.5v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  city: 'M3 21h18M5 21V9l5-3v15m0-11h4V3h5v18M7 12h1m-1 3h1m8-8h1m-1 3h1m-1 3h1m-1 3h1',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c.5-3.4 3-5.5 6-5.5s5.5 2.1 6 5.5m1-9.2a3 3 0 1 0-1.5-5.6M17 14.5c2.2.4 3.7 2.4 4 5.5',
  lock: 'M6 10h12v11H6V10Zm2 0V7a4 4 0 1 1 8 0v3m-4 4v3',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2Zm4 4h4',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20',
  share: 'M12 15V3m-4 4 4-4 4 4M6 11H5v10h14V11h-1',
  comment: 'M4 4h16v12H8l-4 4V4Z',
  bulb: 'M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z',
  walk: 'M13 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM10 21l2-7 3 3v4m-5-11 2-3 4 4h3M8 13l2-6',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  bank: 'M3 10 12 4l9 6M5 10v8m4.7-8v8m4.6-8v8M19 10v8M3 20h18',
  plus: 'M12 5v14M5 12h14',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c.6-3.6 3.5-6 7-6s6.4 2.4 7 6',
  close: 'M6 6l12 12M18 6 6 18',
  imageAdd: 'M20 11v9H4V6h9M4 17l5-5 4 4 2-2 5 5M18 3v6m-3-3h6',
  back: 'M19 12H5m6-6-6 6 6 6',
  team: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 8c.4-2.8 2.5-4.5 5-4.5s4.6 1.7 5 4.5M17 11V7m-2 2h4',
};

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" [attr.stroke-width]="weight()"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="d()" /></svg>`,
  styles: `:host{display:inline-flex;width:var(--icon,22px);height:var(--icon,22px);flex:none} svg{width:100%;height:100%}`,
})
export class Icon {
  readonly name = input.required<string>();
  readonly weight = input(1.8);
  protected readonly d = computed(() => PATHS[this.name()] ?? '');
}
