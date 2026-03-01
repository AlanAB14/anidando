import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Textarea } from 'primeng/inputtextarea';
import { Alumno, PersonaAutorizada } from '../../core/models.interfaces';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-personas-autorizadas',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule, DialogModule,
    InputTextModule, Textarea, DropdownModule, TagModule, TooltipModule,
  ],
  template: `
    <div class="page-header">
      <h1><i class="pi pi-id-card"></i> Personas Autorizadas</h1>
      <button pButton label="Nueva persona" icon="pi pi-plus" (click)="abrirDialog()" class="p-button-sm"></button>
    </div>

    <!-- Filtro por alumno -->
    <div class="filtro-bar">
      <label style="font-weight:700;color:#555">Filtrar por alumno:</label>
      <p-dropdown
        [(ngModel)]="alumnoFiltro"
        [options]="alumnosOpciones"
        optionLabel="label"
        optionValue="value"
        placeholder="Todos los alumnos"
        [showClear]="true"
        (onChange)="aplicarFiltro()"
        [style]="{minWidth:'250px'}"
      />
    </div>

    <p-table [value]="personasFiltradas" [paginator]="true" [rows]="10" styleClass="p-datatable-sm" [rowHover]="true">
      <ng-template pTemplate="header">
        <tr>
          <th>Nombre</th>
          <th>DNI</th>
          <th>Teléfono</th>
          <th>Relación</th>
          <th>Alumno</th>
          <th>Observaciones</th>
          <th style="width:120px">Acciones</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-p>
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:0.5rem">
              <div class="mini-avatar" style="background:var(--celeste)">{{ p.nombre[0] }}{{ p.apellido[0] }}</div>
              <strong>{{ p.nombre }} {{ p.apellido }}</strong>
            </div>
          </td>
          <td>{{ p.dni }}</td>
          <td>{{ p.telefono }}</td>
          <td><p-tag [value]="p.relacion" severity="info" /></td>
          <td>
            <span *ngIf="p.alumno" class="alumno-chip">
              {{ p.alumno.nombre }} {{ p.alumno.apellido }}
            </span>
          </td>
          <td style="font-size:0.85rem;color:#888">{{ p.observaciones || '-' }}</td>
          <td>
            <button pButton icon="pi pi-pencil" class="p-button-sm p-button-text p-button-rounded" (click)="abrirDialog(p)"></button>
            <button pButton icon="pi pi-trash" class="p-button-sm p-button-text p-button-rounded p-button-danger" (click)="confirmarEliminar(p)"></button>
          </td>
        </tr>
      </ng-template>
      <ng-template pTemplate="emptymessage">
        <tr><td colspan="7" style="text-align:center;padding:2rem;color:#aaa">No hay personas autorizadas registradas</td></tr>
      </ng-template>
    </p-table>

    <p-dialog [(visible)]="dialogVisible" [header]="editando ? 'Editar Persona Autorizada' : 'Nueva Persona Autorizada'" [modal]="true" [style]="{width:'540px'}" [draggable]="false">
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
          <label>DNI *</label>
          <input pInputText [(ngModel)]="form.dni" placeholder="DNI" />
        </div>
        <div class="form-group">
          <label>Teléfono *</label>
          <input pInputText [(ngModel)]="form.telefono" placeholder="Teléfono" />
        </div>
        <div class="form-group">
          <label>Relación con el alumno *</label>
          <input pInputText [(ngModel)]="form.relacion" placeholder="Ej: tío, abuelo, vecino..." />
        </div>
        <div class="form-group">
          <label>Alumno *</label>
          <p-dropdown [(ngModel)]="form.alumnoId" [options]="alumnosOpciones" optionLabel="label" optionValue="value" placeholder="Seleccionar alumno" [style]="{width:'100%'}" />
        </div>
        <div class="form-group full-width">
          <label>Observaciones</label>
          <textarea pInputTextarea [(ngModel)]="form.observaciones" rows="2" placeholder="Ej: Solo puede retirar los viernes..." style="width:100%;border-radius:10px"></textarea>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <button pButton label="Cancelar" icon="pi pi-times" class="p-button-sm p-button-text" (click)="dialogVisible=false"></button>
        <button pButton [label]="editando ? 'Guardar' : 'Crear'" icon="pi pi-check" class="p-button-sm" (click)="guardar()"></button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .filtro-bar { display:flex; align-items:center; gap:1rem; margin-bottom:1rem; background:white; padding:1rem 1.5rem; border-radius:var(--radius); box-shadow:var(--shadow); }
    .mini-avatar { width:32px; height:32px; border-radius:50%; color:white; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:0.7rem; flex-shrink:0; }
    .alumno-chip { background:var(--verde-claro); color:var(--verde-oscuro); padding:2px 10px; border-radius:20px; font-size:0.82rem; font-weight:600; }
    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; padding:0.5rem 0; }
    .form-group { display:flex; flex-direction:column; gap:0.4rem; label { font-weight:700; font-size:0.85rem; color:#555; } input { width:100%; } }
    .full-width { grid-column: 1 / -1; }
  `],
})
export class PersonasAutorizadasComponent implements OnInit {
  personas: PersonaAutorizada[] = [];
  personasFiltradas: PersonaAutorizada[] = [];
  alumnos: Alumno[] = [];
  alumnosOpciones: any[] = [];
  alumnoFiltro: number | null = null;

  dialogVisible = false;
  editando = false;
  form: any = {};

  constructor(private api: ApiService, private msg: MessageService, private confirm: ConfirmationService) {}

  ngOnInit() {
    this.api.getAlumnos().subscribe(alumnos => {
      this.alumnos = alumnos;
      this.alumnosOpciones = alumnos.map(a => ({ label: `${a.nombre} ${a.apellido}`, value: a.id }));
      this.cargarPersonas();
    });
  }

  cargarPersonas() {
    // Cargar personas de todos los alumnos
    const promises = this.alumnos.map(a =>
      this.api.getPersonasAutorizadas(a.id!).toPromise().then(ps => ps?.map(p => ({ ...p, alumno: a })) || [])
    );
    Promise.all(promises).then(results => {
      this.personas = results.flat();
      this.aplicarFiltro();
    });
  }

  aplicarFiltro() {
    this.personasFiltradas = this.alumnoFiltro
      ? this.personas.filter(p => p.alumno?.id === this.alumnoFiltro)
      : this.personas;
  }

  abrirDialog(p?: PersonaAutorizada) {
    this.editando = !!p;
    this.form = p ? { ...p, alumnoId: p.alumno?.id } : {};
    this.dialogVisible = true;
  }

  guardar() {
    if (!this.form.nombre || !this.form.apellido || !this.form.dni || !this.form.telefono || !this.form.relacion || !this.form.alumnoId) {
      this.msg.add({ severity: 'warn', summary: 'Atención', detail: 'Completá los campos obligatorios' });
      return;
    }
    const obs = this.editando
      ? this.api.updatePersonaAutorizada(this.form.id, this.form)
      : this.api.createPersonaAutorizada(this.form);
    obs.subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: 'Guardado' }); this.dialogVisible = false; this.cargarPersonas(); },
      error: () => this.msg.add({ severity: 'error', summary: 'Error' }),
    });
  }

  confirmarEliminar(p: PersonaAutorizada) {
    this.confirm.confirm({
      message: `¿Eliminás a ${p.nombre} ${p.apellido}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-trash',
      accept: () => {
        this.api.deletePersonaAutorizada(p.id!).subscribe({
          next: () => { this.msg.add({ severity: 'success', summary: 'Eliminado' }); this.cargarPersonas(); },
          error: () => this.msg.add({ severity: 'error', summary: 'Error' }),
        });
      },
    });
  }
}
