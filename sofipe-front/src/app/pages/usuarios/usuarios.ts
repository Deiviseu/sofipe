import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { PROFILES, User } from '../../core/models/api.models';
import { apiErrorMessage } from '../../core/interceptors/auth.interceptor';

type Mode = { kind: 'closed' } | { kind: 'new' } | { kind: 'edit'; id: number };

@Component({
  selector: 'app-usuarios',
  imports: [ReactiveFormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class UsuariosPage {
  private fb = inject(NonNullableFormBuilder);
  private users = inject(UserService);
  protected auth = inject(AuthService);

  readonly profiles = PROFILES;
  readonly idOf = UserService.idOf;

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly info = signal<string | null>(null);
  readonly list = signal<User[]>([]);
  readonly mode = signal<Mode>({ kind: 'closed' });
  /** Id do usuário com a confirmação de exclusão aberta. */
  readonly confirmDelete = signal<number | null>(null);

  readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    profile: ['ADMIN', Validators.required],
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.users.list().subscribe({
      next: (data) => {
        this.list.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Não foi possível carregar os usuários.'));
        this.loading.set(false);
      },
    });
  }

  openNew(): void {
    this.info.set(null);
    this.form.reset({ name: '', email: '', password: '', profile: 'ADMIN' });
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(6)]);
    this.form.controls.password.updateValueAndValidity();
    this.mode.set({ kind: 'new' });
  }

  openEdit(u: User): void {
    const id = this.idOf(u);
    if (id == null) {
      this.error.set('A API não devolveu o id deste usuário, então não dá para editar.');
      return;
    }
    this.info.set(null);
    this.form.reset({ name: u.name, email: u.email, password: '', profile: u.profile });
    this.form.controls.password.clearValidators();
    this.form.controls.password.updateValueAndValidity();
    this.mode.set({ kind: 'edit', id });
  }

  close(): void {
    this.mode.set({ kind: 'closed' });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const m = this.mode();
    const { name, email, password, profile } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    const req =
      m.kind === 'edit'
        ? this.users.update(m.id, { name, email, profile })
        : this.users.register({ name, email, password, profile });
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.info.set(m.kind === 'edit' ? 'Usuário atualizado.' : 'Usuário cadastrado.');
        this.close();
        this.load();
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Não foi possível salvar o usuário.'));
        this.saving.set(false);
      },
    });
  }

  remove(u: User): void {
    const id = this.idOf(u);
    if (id == null) return;
    this.error.set(null);
    this.users.delete(id).subscribe({
      next: () => {
        this.confirmDelete.set(null);
        this.info.set(`${u.name} foi excluído.`);
        this.load();
      },
      error: (err) => {
        this.confirmDelete.set(null);
        this.error.set(apiErrorMessage(err, 'Não foi possível excluir o usuário.'));
      },
    });
  }

  isMe(u: User): boolean {
    return u.email === this.auth.session()?.email;
  }

  invalid(key: 'name' | 'email' | 'password' | 'profile'): boolean {
    const c = this.form.controls[key];
    return c.touched && c.invalid;
  }
}
