import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompanyService } from '../../core/services/company.service';
import { IaService } from '../../core/services/ia.service';
import { Company, Priority } from '../../core/models/api.models';
import { apiErrorMessage } from '../../core/interceptors/auth.interceptor';

/** Cadastro de empresas: lista completa, com acesso a editar e analisar. */
@Component({
  selector: 'app-empresas',
  imports: [RouterLink],
  templateUrl: './empresas.html',
  styleUrl: './empresas.scss',
})
export class EmpresasPage {
  private companies = inject(CompanyService);
  protected ia = inject(IaService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly list = signal<Company[]>([]);
  readonly search = signal('');

  readonly visible = computed(() => {
    const q = this.search().trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    return [...this.list()]
      .sort((a, b) => (a.tradeName || a.legalName).localeCompare(b.tradeName || b.legalName, 'pt-BR'))
      .filter(
        (c) =>
          !q ||
          c.legalName.toLowerCase().includes(q) ||
          (c.tradeName ?? '').toLowerCase().includes(q) ||
          (c.city ?? '').toLowerCase().includes(q) ||
          (!!digits && c.taxId.includes(digits)),
      );
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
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

  priority(id: number): Priority | undefined {
    return this.ia.analyses()[id]?.priorityScore;
  }

  label(p?: Priority): string {
    return p === 'MEDIA' ? 'MÉDIA' : (p ?? 'Sem análise');
  }

  cnpj(taxId: string): string {
    const d = (taxId ?? '').replace(/\D/g, '');
    return d.length === 14 ? d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : taxId;
  }
}
