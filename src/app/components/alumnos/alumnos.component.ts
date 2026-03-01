import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Alumno, Tutor } from '../../core/models.interfaces';
import { ApiService } from '../../services/api.service';
import { Textarea } from 'primeng/inputtextarea';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';

@Component({
  selector: 'app-alumnos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule, DialogModule,
    InputTextModule, Textarea, DropdownModule, CalendarModule,
    TagModule, TooltipModule, ConfirmDialogModule, InputIconModule, IconFieldModule, InputTextModule
  ],
  template: `
    <div class="page-header">
      <h1><i class="pi pi-users"></i> Alumnos</h1>
      <button pButton label="Nuevo alumno" icon="pi pi-plus" (click)="abrirDialog()" class="p-button-sm"></button>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:#e8f5e9">👧</div>
        <div class="stat-info">
          <div class="stat-value" style="color:var(--verde-principal)">{{ totalActivos }}</div>
          <div class="stat-label">Activos</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fff8e1">📋</div>
        <div class="stat-info">
          <div class="stat-value" style="color:#f59e0b">{{ alumnos.length }}</div>
          <div class="stat-label">Total</div>
        </div>
      </div>
    </div>

    <p-table
      [value]="alumnos"
      [paginator]="true"
      [rows]="10"
      [globalFilterFields]="['nombre','apellido','direccion']"
      styleClass="p-datatable-sm"
      [rowHover]="true"
    >
      <ng-template pTemplate="caption">
        <div style="display:flex;justify-content:flex-end">
          <span class="p-input-icon-left">
            <p-iconfield>
                <p-inputicon class="pi pi-search" />
                <input pInputText type="text" placeholder="Buscar..." (input)="filtrar($event)" style="border-radius:10px" />
            </p-iconfield>
          </span>
        </div>
      </ng-template>

      <ng-template pTemplate="header">
        <tr>
          <th>Nombre</th>
          <th>Fecha nacimiento</th>
          <th>Dirección</th>
          <th>Tutor</th>
          <th>Estado</th>
          <th style="width:130px">Acciones</th>
        </tr>
      </ng-template>

      <ng-template pTemplate="body" let-alumno>
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:0.5rem">
              <div class="mini-avatar">{{ alumno.nombre[0] }}{{ alumno.apellido[0] }}</div>
              <strong>{{ alumno.nombre }} {{ alumno.apellido }}</strong>
            </div>
          </td>
          <td>{{ alumno.fechaNacimiento | date:'dd/MM/yyyy' }} ({{ calcularEdad(alumno.fechaNacimiento) }} años)</td>
          <td>{{ alumno.direccion }}</td>
          <td>{{ alumno.tutor?.nombre }} {{ alumno.tutor?.apellido }}</td>
          <td>
            <p-tag
              [value]="alumno.estado"
              [severity]="alumno.estado === 'activo' ? 'success' : alumno.estado === 'inactivo' ? 'warning' : 'secondary'"
            />
          </td>
          <td>
            <button pButton icon="pi pi-pencil" class="p-button-sm p-button-text p-button-rounded" pTooltip="Editar" (click)="abrirDialog(alumno)"></button>
            <button pButton icon="pi pi-trash" class="p-button-sm p-button-text p-button-rounded p-button-danger" pTooltip="Eliminar" (click)="confirmarEliminar(alumno)"></button>
          </td>
        </tr>
      </ng-template>

      <ng-template pTemplate="emptymessage">
        <tr><td colspan="6" style="text-align:center;padding:2rem;color:#aaa">No hay alumnos registrados</td></tr>
      </ng-template>
    </p-table>

    <!-- Dialog crear/editar -->
    <p-dialog
      [(visible)]="dialogVisible"
      [header]="editando ? 'Editar Alumno' : 'Nuevo Alumno'"
      [modal]="true"
      [style]="{width: '560px'}"
      [draggable]="false"
    >
      <div class="form-grid">
        <div class="form-group">
          <label>Nombre *</label>
          <input pInputText [(ngModel)]="form.nombre" placeholder="Nombre" />
        </div>
        <div class="form-group">
          <label>Apellido *</label>
          <input pInputText [(ngModel)]="form.apellido" placeholder="Apellido" />
        </div>
        <div class="form-group">
          <label>Fecha de nacimiento *</label>
          <p-calendar [(ngModel)]="form.fechaNacimientoDate" dateFormat="dd/mm/yy" [showIcon]="true" [maxDate]="hoy" appendTo="body" />
        </div>
        <div class="form-group">
          <label>Teléfono de contacto</label>
          <input pInputText [(ngModel)]="form.telefonoContacto" placeholder="Teléfono" />
        </div>
        <div class="form-group full-width">
          <label>Dirección *</label>
          <input pInputText [(ngModel)]="form.direccion" placeholder="Dirección completa" />
        </div>
        <div class="form-group">
          <label>Tutor responsable *</label>
          <p-dropdown
            [(ngModel)]="form.tutorId"
            [options]="tutoresOpciones"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar tutor"
            [style]="{width:'100%'}"
          />
        </div>
        <div class="form-group">
          <label>Estado</label>
          <p-dropdown
            [(ngModel)]="form.estado"
            [options]="estadoOpciones"
            optionLabel="label"
            optionValue="value"
            [style]="{width:'100%'}"
          />
        </div>
        <div class="form-group full-width">
          <label>Observaciones</label>
          <textarea pInputTextarea [(ngModel)]="form.observaciones" rows="3" placeholder="Observaciones adicionales..." style="width:100%;border-radius:10px"></textarea>
        </div>
      </div>

      <ng-template pTemplate="footer">
        <button pButton label="Cancelar" icon="pi pi-times" class="p-button-sm p-button-text" (click)="dialogVisible=false"></button>
        <button pButton [label]="editando ? 'Guardar' : 'Crear'" icon="pi pi-check" class="p-button-sm" (click)="guardar()"></button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .mini-avatar {
      width:32px; height:32px; border-radius:50%;
      background:var(--verde-principal); color:white;
      display:flex; align-items:center; justify-content:center;
      font-weight:800; font-size:0.7rem; flex-shrink:0;
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      padding: 0.5rem 0;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      label { font-weight: 700; font-size: 0.85rem; color: #555; }
      input, p-dropdown { width: 100%; }
    }
    .full-width { grid-column: 1 / -1; }
  `],
})
export class AlumnosComponent implements OnInit {
  alumnos: Alumno[] = [];
  tutores: Tutor[] = [];
  dialogVisible = false;
  editando = false;
  hoy = new Date();

  form: any = {};

  tutoresOpciones: any[] = [];
  estadoOpciones = [
    { label: 'Activo', value: 'activo' },
    { label: 'Inactivo', value: 'inactivo' },
    { label: 'Egresado', value: 'egresado' },
  ];

  constructor(
    private api: ApiService,
    private msg: MessageService,
    private confirm: ConfirmationService,
  ) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.getAlumnos().subscribe(a => this.alumnos = a);
    this.api.getTutores().subscribe(t => {
      this.tutores = t;
      this.tutoresOpciones = t.map(tu => ({ label: `${tu.nombre} ${tu.apellido}`, value: tu.id }));
    });
  }

  get totalActivos() { return this.alumnos.filter(a => a.estado === 'activo').length; }

  abrirDialog(alumno?: Alumno) {
    this.editando = !!alumno;
    if (alumno) {
      this.form = { ...alumno, tutorId: alumno.tutor?.id, fechaNacimientoDate: new Date(alumno.fechaNacimiento) };
    } else {
      this.form = { estado: 'activo' };
    }
    this.dialogVisible = true;
  }

  guardar() {
    if (!this.form.nombre || !this.form.apellido || !this.form.fechaNacimientoDate || !this.form.direccion || !this.form.tutorId) {
      this.msg.add({ severity: 'warn', summary: 'Atención', detail: 'Completá los campos obligatorios' });
      return;
    }

    const payload = {
      nombre: this.form.nombre,
      apellido: this.form.apellido,
      fechaNacimiento: this.form.fechaNacimientoDate instanceof Date
        ? this.form.fechaNacimientoDate.toISOString().split('T')[0]
        : this.form.fechaNacimiento,
      direccion: this.form.direccion,
      telefonoContacto: this.form.telefonoContacto,
      observaciones: this.form.observaciones,
      estado: this.form.estado || 'activo',
      tutorId: this.form.tutorId,
    };

    const obs = this.editando
      ? this.api.updateAlumno(this.form.id, payload)
      : this.api.createAlumno(payload);

    obs.subscribe({
      next: () => {
        this.msg.add({ severity: 'success', summary: 'Éxito', detail: this.editando ? 'Alumno actualizado' : 'Alumno creado' });
        this.dialogVisible = false;
        this.cargar();
      },
      error: () => this.msg.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar' }),
    });
  }

  confirmarEliminar(alumno: Alumno) {
    this.confirm.confirm({
      message: `¿Eliminás a ${alumno.nombre} ${alumno.apellido}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-trash',
      accept: () => {
        this.api.deleteAlumno(alumno.id!).subscribe({
          next: () => { this.msg.add({ severity: 'success', summary: 'Eliminado' }); this.cargar(); },
          error: () => this.msg.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' }),
        });
      },
    });
  }

  filtrar(event: any) {
    // El filtro global se maneja por la tabla con dt.filterGlobal
  }

  calcularEdad(fecha: string): number {
    const fn = new Date(fecha);
    const hoy = new Date();
    let edad = hoy.getFullYear() - fn.getFullYear();
    if (hoy.getMonth() < fn.getMonth() || (hoy.getMonth() === fn.getMonth() && hoy.getDate() < fn.getDate())) edad--;
    return edad;
  }
}
