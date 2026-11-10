import { Injectable, signal } from '@angular/core';

type Theme = 'light' | 'dark';
const KEY = 'zelo-tema';

/** Segue o sistema até a pessoa trocar; a escolha fica guardada só neste navegador. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly media = window.matchMedia('(prefers-color-scheme: light)');
  private readonly chosen = signal<Theme | null>(this.read());
  private readonly system = signal<Theme>(this.media.matches ? 'light' : 'dark');

  constructor() {
    this.media.addEventListener('change', (e) => this.system.set(e.matches ? 'light' : 'dark'));
    this.apply();
  }

  current(): Theme {
    return this.chosen() ?? this.system();
  }

  toggle(): void {
    const next: Theme = this.current() === 'dark' ? 'light' : 'dark';
    this.chosen.set(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* navegação privada: vale só nesta visita */
    }
    this.apply();
  }

  private apply(): void {
    const theme = this.chosen();
    if (theme) document.documentElement.dataset['theme'] = theme;
    else delete document.documentElement.dataset['theme'];
  }

  private read(): Theme | null {
    try {
      const v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  }
}
