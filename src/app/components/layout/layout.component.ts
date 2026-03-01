import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialog } from 'primeng/confirmdialog';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastModule, ConfirmDialog],
  template: `
    <p-toast position="top-right" />
    <p-confirmdialog />

    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <img src="logo.jfif" alt="Logo" class="brand-icon" />
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/calendario" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📅</span>
            <span>Calendario</span>
          </a>

          <div class="nav-section-label">Gestión</div>

          <a routerLink="/alumnos" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">👧</span>
            <span>Alumnos</span>
          </a>
          <a routerLink="/tutores" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">👨‍👩‍👧</span>
            <span>Tutores</span>
          </a>
          <a routerLink="/personas-autorizadas" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🪪</span>
            <span>Autorizados</span>
          </a>

          <div class="nav-section-label">Administración</div>

          <a routerLink="/pagos" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">💰</span>
            <span>Pagos</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <span>🌱 Jardín de Infantes</span>
        </div>
      </aside>

      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: var(--sidebar-width);
      background: white;
      box-shadow: 4px 0 24px rgba(0, 0, 0, 0.06);
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      z-index: 100;
    }

    .sidebar-brand {
      padding: .5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      border-bottom: 2px solid var(--verde-claro);

      .brand-icon { font-size: 1.9rem; max-width: 8rem}
      .brand-name {
        font-family: var(--font-display);
        font-size: 1.6rem;
        color: var(--verde-principal);
        letter-spacing: -0.5px;
      }
    }

    .sidebar-nav {
      flex: 1;
      padding: 0.75rem 0.75rem;
      overflow-y: auto;
    }

    .nav-section-label {
      font-size: 0.65rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: #c8d9ce;
      padding: 1rem 0.75rem 0.35rem;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.7rem 1rem;
      border-radius: 12px;
      text-decoration: none;
      color: #7a9585;
      font-weight: 700;
      font-size: 0.92rem;
      transition: all 0.18s ease;
      margin-bottom: 0.2rem;

      .nav-icon { font-size: 1.15rem; }

      &:hover {
        background: var(--verde-claro);
        color: var(--verde-oscuro);
        transform: translateX(3px);
      }

      &.active {
        background: var(--verde-principal);
        color: white;
        box-shadow: 0 4px 14px rgba(76, 175, 125, 0.4);
        transform: translateX(3px);
      }
    }

    .sidebar-footer {
      padding: 1rem 1.5rem;
      border-top: 2px solid var(--verde-claro);
      font-size: 0.72rem;
      color: #b0c9b8;
      font-weight: 700;
      text-align: center;
    }

    .main-content {
      margin-left: var(--sidebar-width);
      flex: 1;
      padding: 2rem 2.5rem;
      min-height: 100vh;
    }
  `],
})
export class LayoutComponent {}
