import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FORM_ACCESS_KEY, FORM_ENDPOINT } from '../core/site.config';

type State = 'idle' | 'sending' | 'sent' | 'error' | 'off';

@Component({
  selector: 'app-join-form',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './join-form.html',
  styleUrl: './join-form.scss',
})
export class JoinForm {
  protected readonly ways = [
    { value: 'beta', label: 'Testar o beta' },
    { value: 'entrevista', label: 'Conversar numa entrevista' },
    { value: 'orgao', label: 'Trabalho em um órgão público' },
    { value: 'outro', label: 'Outra forma' },
  ];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    city: ['', [Validators.required, Validators.maxLength(80)]],
    ways: [[] as string[], [Validators.required, Validators.minLength(1)]],
    message: ['', Validators.maxLength(1000)],
    consent: [false, Validators.requiredTrue],
    botcheck: [''], // armadilha para robôs: pessoas não veem este campo
  });

  protected readonly state = signal<State>('idle');
  protected readonly tried = signal(false);

  protected toggleWay(value: string, checked: boolean) {
    const c = this.form.controls.ways;
    c.setValue(checked ? [...c.value, value] : c.value.filter((v) => v !== value));
    c.markAsTouched();
  }

  protected invalid(name: keyof typeof this.form.controls) {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.tried());
  }

  protected async submit() {
    this.tried.set(true);
    if (this.form.invalid) {
      // Leva o foco ao primeiro campo com problema, na ordem da tela.
      const ids = { name: 'jf-name', email: 'jf-email', city: 'jf-city', ways: 'jf-ways', consent: 'jf-consent' } as const;
      const first = (Object.keys(ids) as (keyof typeof ids)[]).find((k) => this.form.controls[k].invalid);
      if (first) document.getElementById(ids[first])?.focus();
      return;
    }
    if (this.form.value.botcheck) return;
    if (!FORM_ACCESS_KEY) {
      this.state.set('off');
      return;
    }
    this.state.set('sending');
    const v = this.form.getRawValue();
    const labels = this.ways.filter((w) => v.ways.includes(w.value)).map((w) => w.label);
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: FORM_ACCESS_KEY,
          subject: `Zelo: ${v.name} quer participar`,
          from_name: 'Site do Zelo',
          name: v.name,
          email: v.email,
          cidade: v.city,
          participacao: labels.join(', '),
          mensagem: v.message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      this.state.set(res.ok && data.success !== false ? 'sent' : 'error');
      if (res.ok) this.form.reset();
    } catch {
      this.state.set('error');
    }
  }
}
