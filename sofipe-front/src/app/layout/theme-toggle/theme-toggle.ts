import { Component, computed, inject } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';

/** Botão que alterna entre o modo escuro e o modo claro. */
@Component({
  selector: 'app-theme-toggle',
  template: `
    <button
      type="button"
      class="toggle"
      (click)="theme.toggle()"
      [attr.aria-label]="label()"
      [title]="label()"
    >
      @if (isDark()) {
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
        <span>Modo claro</span>
      } @else {
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
        <span>Modo escuro</span>
      }
    </button>
  `,
  styles: `
    .toggle {
      display: inline-flex; align-items: center; gap: 8px;
      min-height: 44px; padding: 0 14px;
      border-radius: 22px; border: 1px solid var(--line);
      background: transparent; color: var(--text);
      font: 600 14px var(--font-title); cursor: pointer;
      &:hover { border-color: var(--accent); }
      &:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    }
    svg { width: 18px; height: 18px; flex: none; }
  `,
})
export class ThemeToggle {
  protected theme = inject(ThemeService);
  protected isDark = computed(() => this.theme.theme() === 'dark');
  protected label = computed(() => (this.isDark() ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'));
}
