// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa a lógica da página usuários, coordenando os dados e as ações da interface. 𓆟
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ChangeUserRolesUseCase, CreateUserUseCase, ListUsersUseCase, ResetUserPasswordUseCase, SetUserActiveUseCase,
} from '@application/user/user.usecases';
import { Role, User } from '@domain/user/user.entity';
import { errorMessage } from '@presentation/core/error-message';
import { ToastService } from '@presentation/core/toast.service';
import { IconComponent } from '@presentation/ui/shared/icon.component';
import { ModalComponent } from '@presentation/ui/shared/modal.component';

@Component({
  selector: 'app-users',
  imports: [FormsModule, IconComponent, ModalComponent],
  template: `
    <section class="card">
      <div class="user-list-toolbar">
        <button class="btn primary" type="button" (click)="openNew()"><app-icon name="plus" [size]="18"/> Novo usuário</button>
      </div>
      @if (usersLoading() && !users().length) {
        <div class="empty" role="status"><p>Carregando usuários…</p></div>
      } @else if (loadError() && !users().length) {
        <div class="empty" role="alert">
          <p>{{ loadError() }}</p>
          <button class="link-button" type="button" (click)="load()">Tentar novamente</button>
        </div>
      } @else {
        @if (loadError()) {
          <div class="notice error-notice" role="alert">
            {{ loadError() }} <button class="link-button" type="button" (click)="load()">Tentar novamente</button>
          </div>
        }
        @if (usersLoading()) { <p class="muted" role="status">Atualizando usuários…</p> }
        @for (u of users(); track u.id) {
          <div class="row">
            <span class="avatar">{{ u.name[0] }}</span>
            <div class="grow">
              <div class="title">{{ u.name }}</div>
              <div class="muted">{{ u.email }}</div>
            </div>
            <select class="input slim" [ngModel]="roleOf(u)" (ngModelChange)="setRole(u, $event)" aria-label="Papel">
              <option value="EDITOR">Editor</option><option value="ADMIN">Administrador</option>
            </select>
            <button class="btn small" type="button" (click)="toggleActive(u)">
              @if (u.active) { Desativar } @else { Reativar }
            </button>
            <button class="btn small user-reset-button" type="button" (click)="resetPassword(u)" [disabled]="resettingUserId() === u.id">
              @if (resettingUserId() === u.id) { Gerando senha… } @else { Redefinir senha }
            </button>
          </div>
        } @empty {
          @if (!usersLoading()) { <div class="empty"><p>Nenhum usuário cadastrado.</p></div> }
        }
      }
    </section>

    @if (resetPasswordModal()) {
      <app-modal title="Senha temporária redefinida" (closed)="closePasswordReset()">
        <div class="stack">
          <p>Nova senha temporária para <strong>{{ resetPasswordUserName() }}</strong>:</p>
          <label class="field">Senha temporária<input class="input" type="text" [value]="temporaryPassword()" readonly aria-label="Senha temporária"></label>
          <p class="muted">Copie e compartilhe por um canal seguro. Esta senha será exibida somente agora; o usuário poderá alterá-la no perfil.</p>
          <button class="btn primary block" type="button" (click)="closePasswordReset()">Concluir</button>
        </div>
      </app-modal>
    }

    @if (modal()) {
      <app-modal title="Novo usuário" (closed)="modal.set(false)">
        <form class="stack" (ngSubmit)="create()">
          <input class="input" name="name" placeholder="Nome" [(ngModel)]="form.name" required>
          <input class="input" name="email" type="email" placeholder="E-mail" [(ngModel)]="form.email" required>
          <input class="input" name="password" type="password" placeholder="Senha" [(ngModel)]="form.password" required>
          <select class="input" name="role" [(ngModel)]="form.role">
            <option value="EDITOR">Editor — cuida do conteúdo</option>
            <option value="ADMIN">Administrador — acesso total</option>
          </select>
          @if (error()) { <p class="error">{{ error() }}</p> }
          <button class="btn primary block" type="submit" [disabled]="!form.name || !form.email || !form.password">Criar usuário</button>
        </form>
      </app-modal>
    }
  `,
})
export class UsersPage implements OnInit {
  private listUC = inject(ListUsersUseCase);
  private createUC = inject(CreateUserUseCase);
  private rolesUC = inject(ChangeUserRolesUseCase);
  private activeUC = inject(SetUserActiveUseCase);
  private resetPasswordUC = inject(ResetUserPasswordUseCase);
  private toast = inject(ToastService);

  users = signal<User[]>([]);
  usersLoading = signal(false);
  loadError = signal('');
  modal = signal(false);
  resetPasswordModal = signal(false);
  resetPasswordUserName = signal('');
  temporaryPassword = signal('');
  resettingUserId = signal<number | null>(null);
  error = signal('');
  form = { name: '', email: '', password: '', role: 'EDITOR' as Role };
  private loadRequestId = 0;

  // 𓆟 Inicializa o componente e prepara os dados necessários para a tela. 𓆟
  ngOnInit(): void { this.load(); }
  // 𓆟 Carrega valor correspondente. 𓆟
  load(): void {
    const requestId = ++this.loadRequestId;
    this.usersLoading.set(true);
    this.loadError.set('');
    this.listUC.execute().subscribe({
      next: users => {
        if (requestId !== this.loadRequestId) return;
        this.users.set(users);
        this.usersLoading.set(false);
      },
      error: error => {
        if (requestId !== this.loadRequestId) return;
        this.loadError.set(errorMessage(error));
        this.usersLoading.set(false);
      },
      complete: () => {
        if (requestId === this.loadRequestId) this.usersLoading.set(false);
      },
    });
  }

  // 𓆟 Abre new. 𓆟
  openNew(): void { this.form = { name: '', email: '', password: '', role: 'EDITOR' }; this.error.set(''); this.modal.set(true); }

  // 𓆟 Obtém o perfil de acesso atribuído ao usuário. 𓆟
  roleOf(user: User): Role {
    if (user.roles.includes('ADMIN')) return 'ADMIN';
    return 'EDITOR';
  }

  // 𓆟 Cria valor correspondente. 𓆟
  create(): void {
    this.createUC.execute({ name: this.form.name.trim(), email: this.form.email.trim(), password: this.form.password, roles: [this.form.role] })
      .subscribe({
        next: () => { this.modal.set(false); this.toast.show('Usuário criado'); this.load(); },
        error: e => this.error.set(errorMessage(e)),
      });
  }

  // 𓆟 Define perfil. 𓆟
  setRole(u: User, role: Role): void {
    this.rolesUC.execute(u.id, [role]).subscribe({
      next: () => { this.toast.show('Papel atualizado'); this.load(); },
      error: e => { this.toast.show(errorMessage(e)); this.load(); },
    });
  }

  // 𓆟 Alterna ativo. 𓆟
  toggleActive(u: User): void {
    this.activeUC.execute(u.id, !u.active).subscribe({
      next: () => {
        if (u.active) this.toast.show('Usuário desativado');
        else this.toast.show('Usuário reativado');
        this.load();
      },
      error: e => this.toast.show(errorMessage(e)),
    });
  }

  // 𓆟 Redefine senha. 𓆟
  resetPassword(user: User): void {
    this.resettingUserId.set(user.id);
    this.resetPasswordUC.execute(user.id).subscribe({
      next: temporaryPassword => {
        this.resettingUserId.set(null);
        this.resetPasswordUserName.set(user.name);
        this.temporaryPassword.set(temporaryPassword);
        this.resetPasswordModal.set(true);
      },
      error: error => {
        this.resettingUserId.set(null);
        this.toast.show(errorMessage(error));
      },
    });
  }

  // 𓆟 Fecha senha reset. 𓆟
  closePasswordReset(): void {
    this.resetPasswordModal.set(false);
    this.resetPasswordUserName.set('');
    this.temporaryPassword.set('');
  }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
