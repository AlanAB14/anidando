import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { Alumno } from '../../core/models.interfaces';
import { ApiService } from '../../services/api.service';

interface DiaCalendario {
  numero: number;
  esDelMes: boolean;
  esHoy: boolean;
  cumpleaneros: Alumno[];
}

@Component({
  selector: 'app-calendario',
  standalone: true,
  imports: [CommonModule, CardModule, TagModule, AvatarModule, BadgeModule],
  template: `
    <div class="page-header">
      <h1><i class="pi pi-calendar"></i> Calendario de Cumpleaños</h1>
    </div>

    <!-- Stats rápidas -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:#e8f5e9">🎂</div>
        <div class="stat-info">
          <div class="stat-value" style="color:var(--verde-principal)">{{ cumpleMesActual.length }}</div>
          <div class="stat-label">Este mes</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fff8e1">🎉</div>
        <div class="stat-info">
          <div class="stat-value" style="color:#f59e0b">{{ cumpleHoy.length }}</div>
          <div class="stat-label">Hoy</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fce4ec">⏰</div>
        <div class="stat-info">
          <div class="stat-value" style="color:#e91e63">{{ proximosCumple.length }}</div>
          <div class="stat-label">Próximos 7 días</div>
        </div>
      </div>
    </div>

    <div class="calendario-layout">
      <!-- Calendario -->
      <div class="calendario-card">
        <div class="cal-header">
          <button class="cal-nav" (click)="cambiarMes(-1)">‹</button>
          <div class="cal-titulo">
            <span class="cal-mes">{{ nombreMes }}</span>
            <span class="cal-anio">{{ anioActual }}</span>
          </div>
          <button class="cal-nav" (click)="cambiarMes(1)">›</button>
        </div>

        <div class="cal-dias-semana">
          <span *ngFor="let d of diasSemana">{{ d }}</span>
        </div>

        <div class="cal-grid">
          <div
            *ngFor="let dia of diasCalendario"
            class="cal-dia"
            [class.otro-mes]="!dia.esDelMes"
            [class.hoy]="dia.esHoy"
            [class.con-cumple]="dia.cumpleaneros.length > 0"
          >
            <span class="dia-numero">{{ dia.numero }}</span>
            <div class="cumple-dots" *ngIf="dia.cumpleaneros.length > 0">
              <span
                *ngFor="let a of dia.cumpleaneros.slice(0, 3)"
                class="cumple-dot"
                [title]="a.nombre + ' ' + a.apellido"
              >🎂</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel lateral -->
      <div class="lateral-panel">
        <!-- Cumpleaños hoy -->
        <div class="panel-section" *ngIf="cumpleHoy.length > 0">
          <h3 class="panel-title">🎉 ¡Hoy es su día!</h3>
          <div class="cumple-item hoy-item" *ngFor="let a of cumpleHoy">
            <div class="cumple-avatar">{{ a.nombre[0] }}{{ a.apellido[0] }}</div>
            <div class="cumple-info">
              <strong>{{ a.nombre }} {{ a.apellido }}</strong>
              <span>{{ calcularEdad(a.fechaNacimiento) }} años 🥳</span>
            </div>
          </div>
        </div>

        <!-- Próximos cumpleaños -->
        <div class="panel-section">
          <h3 class="panel-title">📅 Próximos 30 días</h3>
          <div *ngIf="proximosCumple30.length === 0" class="sin-cumples">
            No hay cumpleaños próximos
          </div>
          <div class="cumple-item" *ngFor="let item of proximosCumple30">
            <div class="cumple-avatar" [style.background]="colorAvatar(item.alumno)">
              {{ item.alumno.nombre[0] }}{{ item.alumno.apellido[0] }}
            </div>
            <div class="cumple-info">
              <strong>{{ item.alumno.nombre }} {{ item.alumno.apellido }}</strong>
              <span>{{ item.fecha | date:'d MMMM':'':'es' }}</span>
            </div>
            <span class="dias-restantes" [class.pronto]="item.diasRestantes <= 7">
              {{ item.diasRestantes === 0 ? '¡Hoy!' : 'En ' + item.diasRestantes + 'd' }}
            </span>
          </div>
        </div>

        <!-- Todos los cumpleaños del mes -->
        <div class="panel-section">
          <h3 class="panel-title">🗓️ Este mes ({{ nombreMes }})</h3>
          <div *ngIf="cumpleMesActual.length === 0" class="sin-cumples">
            No hay cumpleaños este mes
          </div>
          <div class="cumple-item" *ngFor="let a of cumpleMesActual">
            <div class="cumple-avatar" [style.background]="colorAvatar(a)">
              {{ a.nombre[0] }}{{ a.apellido[0] }}
            </div>
            <div class="cumple-info">
              <strong>{{ a.nombre }} {{ a.apellido }}</strong>
              <span>{{ getDiaDelMes(a) }} de {{ nombreMes }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .calendario-layout {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 1.5rem;
      align-items: start;
    }

    .calendario-card {
      background: white;
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      padding: 1.5rem;
    }

    .cal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }

    .cal-nav {
      background: var(--verde-claro);
      border: none;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      font-size: 1.4rem;
      cursor: pointer;
      color: var(--verde-oscuro);
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      &:hover { background: var(--verde-principal); color: white; }
    }

    .cal-titulo {
      text-align: center;
      .cal-mes { display: block; font-size: 1.4rem; font-weight: 800; color: var(--verde-oscuro); text-transform: capitalize; }
      .cal-anio { font-size: 0.85rem; color: #999; font-weight: 600; }
    }

    .cal-dias-semana {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      margin-bottom: 0.5rem;
      span {
        text-align: center;
        font-size: 0.75rem;
        font-weight: 800;
        color: var(--verde-principal);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        padding: 0.3rem 0;
      }
    }

    .cal-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
    }

    .cal-dia {
      aspect-ratio: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      cursor: default;
      padding: 2px;
      transition: all 0.2s;
      position: relative;

      .dia-numero {
        font-weight: 700;
        font-size: 0.9rem;
        color: #444;
      }

      .cumple-dots {
        display: flex;
        gap: 1px;
        font-size: 0.6rem;
      }

      &.otro-mes .dia-numero { color: #ccc; }

      &.hoy {
        background: var(--verde-principal);
        .dia-numero { color: white; }
      }

      &.con-cumple:not(.hoy) {
        background: #fff8e1;
        border: 2px solid var(--amarillo);
      }

      &:hover:not(.otro-mes) { background: var(--verde-claro); }
    }

    /* Panel lateral */
    .lateral-panel {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .panel-section {
      background: white;
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      padding: 1.2rem;
    }

    .panel-title {
      font-size: 0.9rem;
      font-weight: 800;
      color: var(--verde-oscuro);
      margin-bottom: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .cumple-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 0;
      border-bottom: 1px solid #f0f0f0;
      &:last-child { border-bottom: none; }
    }

    .hoy-item { background: #fff8e1; border-radius: 10px; padding: 0.75rem; margin-bottom: 0.5rem; border-bottom: none !important; }

    .cumple-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--verde-principal);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 0.75rem;
      flex-shrink: 0;
    }

    .cumple-info {
      flex: 1;
      strong { display: block; font-size: 0.85rem; color: #333; }
      span { font-size: 0.75rem; color: #888; }
    }

    .dias-restantes {
      font-size: 0.7rem;
      font-weight: 700;
      background: #f0f0f0;
      padding: 2px 8px;
      border-radius: 20px;
      color: #666;
      &.pronto { background: #fce4ec; color: #e91e63; }
    }

    .sin-cumples {
      font-size: 0.85rem;
      color: #aaa;
      text-align: center;
      padding: 0.5rem 0;
    }
  `],
})
export class CalendarioComponent implements OnInit {
  alumnos: Alumno[] = [];
  mesActual = new Date().getMonth();
  anioActual = new Date().getFullYear();
  hoy = new Date();

  diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  diasCalendario: DiaCalendario[] = [];
  cumpleHoy: Alumno[] = [];
  cumpleMesActual: Alumno[] = [];
  proximosCumple: Alumno[] = [];
  proximosCumple30: { alumno: Alumno; fecha: Date; diasRestantes: number }[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getAlumnos().subscribe(alumnos => {
      this.alumnos = alumnos.filter(a => a.estado === 'activo');
      this.calcularCumples();
      this.generarCalendario();
    });
  }

  get nombreMes() { return this.meses[this.mesActual]; }

  cambiarMes(delta: number) {
    this.mesActual += delta;
    if (this.mesActual > 11) { this.mesActual = 0; this.anioActual++; }
    if (this.mesActual < 0) { this.mesActual = 11; this.anioActual--; }
    this.calcularCumples();
    this.generarCalendario();
  }

  calcularCumples() {
    const hoy = this.hoy;

    this.cumpleHoy = this.alumnos.filter(a => {
      const fn = new Date(a.fechaNacimiento);
      return fn.getDate() === hoy.getDate() && fn.getMonth() === hoy.getMonth();
    });

    this.cumpleMesActual = this.alumnos
      .filter(a => new Date(a.fechaNacimiento).getMonth() === this.mesActual)
      .sort((a, b) => new Date(a.fechaNacimiento).getDate() - new Date(b.fechaNacimiento).getDate());

    // Próximos 7 días
    this.proximosCumple = this.alumnos.filter(a => {
      const dias = this.diasHastaCumple(a);
      return dias >= 0 && dias <= 7;
    });

    // Próximos 30 días
    this.proximosCumple30 = this.alumnos
      .map(a => {
        const dias = this.diasHastaCumple(a);
        const fn = new Date(a.fechaNacimiento);
        const proxima = new Date(hoy.getFullYear(), fn.getMonth(), fn.getDate());
        if (proxima < hoy) proxima.setFullYear(hoy.getFullYear() + 1);
        return { alumno: a, fecha: proxima, diasRestantes: dias };
      })
      .filter(item => item.diasRestantes >= 0 && item.diasRestantes <= 30)
      .sort((a, b) => a.diasRestantes - b.diasRestantes);
  }

  diasHastaCumple(a: Alumno): number {
    const hoy = this.hoy;
    const fn = new Date(a.fechaNacimiento);
    let proxima = new Date(hoy.getFullYear(), fn.getMonth(), fn.getDate());
    if (proxima < hoy) proxima.setFullYear(hoy.getFullYear() + 1);
    return Math.round((proxima.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  }

  generarCalendario() {
    const primerDia = new Date(this.anioActual, this.mesActual, 1).getDay();
    const diasEnMes = new Date(this.anioActual, this.mesActual + 1, 0).getDate();
    const diasMesAnterior = new Date(this.anioActual, this.mesActual, 0).getDate();

    this.diasCalendario = [];

    // Días del mes anterior
    for (let i = primerDia - 1; i >= 0; i--) {
      this.diasCalendario.push({ numero: diasMesAnterior - i, esDelMes: false, esHoy: false, cumpleaneros: [] });
    }

    // Días del mes actual
    for (let d = 1; d <= diasEnMes; d++) {
      const esHoy = d === this.hoy.getDate() && this.mesActual === this.hoy.getMonth() && this.anioActual === this.hoy.getFullYear();
      const cumpleaneros = this.alumnos.filter(a => {
        const fn = new Date(a.fechaNacimiento);
        return fn.getDate() === d && fn.getMonth() === this.mesActual;
      });
      this.diasCalendario.push({ numero: d, esDelMes: true, esHoy, cumpleaneros });
    }

    // Completar con días del mes siguiente
    const restantes = 42 - this.diasCalendario.length;
    for (let d = 1; d <= restantes; d++) {
      this.diasCalendario.push({ numero: d, esDelMes: false, esHoy: false, cumpleaneros: [] });
    }
  }

  calcularEdad(fecha: string): number {
    const fn = new Date(fecha);
    const hoy = this.hoy;
    let edad = hoy.getFullYear() - fn.getFullYear();
    if (hoy.getMonth() < fn.getMonth() || (hoy.getMonth() === fn.getMonth() && hoy.getDate() < fn.getDate())) edad--;
    return edad;
  }

  getDiaDelMes(a: Alumno): number {
    return new Date(a.fechaNacimiento).getDate();
  }

  colorAvatar(a: Alumno): string {
    const colores = ['#4caf7d', '#f48fb1', '#81d4fa', '#ffb74d', '#ce93d8', '#80cbc4'];
    return colores[(a.nombre.charCodeAt(0) + a.apellido.charCodeAt(0)) % colores.length];
  }
}
