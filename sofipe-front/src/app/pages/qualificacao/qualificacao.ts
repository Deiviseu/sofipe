import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CompanyService } from '../../core/services/company.service';
import { IaService } from '../../core/services/ia.service';
import { Company, Priority } from '../../core/models/api.models';
import { apiErrorMessage } from '../../core/interceptors/auth.interceptor';

/** Atalho para qualificar uma empresa já cadastrada + histórico de análises. */
@Component({
  selector: 'app-qualificacao',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './qualificacao.html',
  styleUrl: './qualificacao.scss',
})
export class QualificacaoPage {
  private fb = inject(NonNullableFormBuilder);
  private companies = inject(CompanyService);
  private ia = inject(IaService);
  private router = inject(Router);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly list = signal<Company[]>([]);

  readonly form = this.fb.group({
    companyId: ['', Validators.required],
    interest: ['', Validators.required],
  });

  readonly sorted = computed(() =>
    [...this.list()].sort((a, b) =>
      (a.tradeName || a.legalName).localeCompare(b.tradeName || b.legalName, 'pt-BR'),
    ),
  );

  /** Análises feitas neste navegador, da mais recente para a mais antiga. */
  readonly recent = computed(() => {
    const byId = new Map(this.list().map((c) => [c.companyId, c]));
    return Object.values(this.ia.analyses())
      .filter((a) => byId.has(a.companyId))
      .sort((a, b) => b.analyzedAt.localeCompare(a.analyzedAt))
      .map((a) => ({ analysis: a, company: byId.get(a.companyId)! }));
  });

  constructor() {
    this.companies.list().subscribe({
      next: (data) => {
        this.list.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Não foi possível carregar as empresas.'));
        this.loading.set(false);
      },
    });
  }

  /** Ao escolher a empresa, reaproveita o interesse da última análise dela. */
  onCompanyChange(id: string): void {
    const last = this.ia.analyses()[Number(id)];
    if (last && !this.form.controls.interest.value) {
      this.form.controls.interest.setValue(last.interest);
    }
  }

  run(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { companyId, interest } = this.form.getRawValue();
    this.router.navigate(['/empresas', companyId, 'analise'], {
      state: { interest: interest.trim(), autoRun: true },
    });
  }

  label(p: Priority): string {
    return p === 'MEDIA' ? 'MÉDIA' : p;
  }
}
