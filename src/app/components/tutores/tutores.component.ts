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
import { Tutor } from '../../core/models.interfaces';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-tutores',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule, DialogModule,
    InputTextModule, DropdownModule, TagModule, TooltipModule,
  ],
  template: `
    <div class="page-header">
      <h1><i class="pi pi-heart"></i> Tutores</h1>
      <button pButton label="Nuevo tutor" icon="pi pi-plus" (click)="abrirDialog()" class="p-button-sm"></button>
    </div>

    <p-table [value]="tutores" [paginator]="true" [rows]="10" styleClass="p-datatable-sm" [rowHover]="true">
      <ng-template pTemplate="header">
        <tr>
          <th>Nombre</th>
          <th>DNI</th>
          <th>Teléfono</th>
          <th>Relación</th>
          <th>Email</th>
          <th>Alumnos</th>
          <th style="width:120px">Acciones</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-t>
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:0.5rem">
              <div class="mini-avatar" style="background:var(--rosa)">{{ t.nombre[0] }}{{ t.apellido[0] }}</div>
              <strong>{{ t.nombre }} {{ t.apellido }}</strong>
            </div>
          </td>
          <td>{{ t.dni }}</td>
          <td>
            {{ t.telefono }}
            <span *ngIf="t.telefonoAlternativo" style="color:#aaa;font-size:0.8rem"><br>{{ t.telefonoAlternativo }}</span>
          </td>
          <td><p-tag [value]="t.relacion" severity="info" /></td>
          <td>{{ t.email || '-' }}</td>
          <td>
            <span class="cantidad-badge">{{ t.alumnos?.length || 0 }}</span>
          </td>
          <td>
            <button pButton icon="pi pi-pencil" class="p-button-sm p-button-text p-button-rounded" (click)="abrirDialog(t)"></button>
            <button pButton icon="pi pi-trash" class="p-button-sm p-button-text p-button-rounded p-button-danger" (click)="confirmarEliminar(t)"></button>
          </td>
        </tr>
      </ng-template>
      <ng-template pTemplate="emptymessage">
        <tr><td colspan="7" style="text-align:center;padding:2rem;color:#aaa">No hay tutores registrados</td></tr>
      </ng-template>
    </p-table>

    <p-dialog [(visible)]="dialogVisible" [header]="editando ? 'Editar Tutor' : 'Nuevo Tutor'" [modal]="true" [style]="{width:'520px'}" [draggable]="false">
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
          <label>Relación *</label>
          <p-dropdown [(ngModel)]="form.relacion" [options]="relacionOpciones" optionLabel="label" optionValue="value" placeholder="Relación" [style]="{width:'100%'}" />
        </div>
        <div class="form-group">
          <label>Teléfono *</label>
          <input pInputText [(ngModel)]="form.telefono" placeholder="Teléfono principal" />
        </div>
        <div class="form-group">
          <label>Teléfono alternativo</label>
          <input pInputText [(ngModel)]="form.telefonoAlternativo" placeholder="Teléfono alternativo" />
        </div>
        <div class="form-group full-width">
          <label>Email</label>
          <input pInputText [(ngModel)]="form.email" placeholder="email@ejemplo.com" />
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
      color:white; display:flex; align-items:center; justify-content:center;
      font-weight:800; font-size:0.7rem; flex-shrink:0;
    }
    .cantidad-badge {
      background:var(--verde-claro); color:var(--verde-oscuro);
      font-weight:700; padding:2px 10px; border-radius:20px; font-size:0.85rem;
    }
    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; padding:0.5rem 0; }
    .form-group { display:flex; flex-direction:column; gap:0.4rem;
      label { font-weight:700; font-size:0.85rem; color:#555; }
      input { width:100%; }
    }
    .full-width { grid-column: 1 / -1; }
  `],
})
export class TutoresComponent implements OnInit {
  tutores: Tutor[] = [];
  dialogVisible = false;
  editando = false;
  form: any = {};

  relacionOpciones = [
    { label: 'Madre', value: 'madre' },
    { label: 'Padre', value: 'padre' },
    { label: 'Abuelo/a', value: 'abuelo/a' },
    { label: 'Otro', value: 'otro' },
  ];

  constructor(private api: ApiService, private msg: MessageService, private confirm: ConfirmationService) {}

  ngOnInit() { this.cargar(); }
  cargar() { this.api.getTutores().subscribe(t => this.tutores = t); }

  abrirDialog(tutor?: Tutor) {
    this.editando = !!tutor;
    this.form = tutor ? { ...tutor } : {};
    this.dialogVisible = true;
  }

  guardar() {
    if (!this.form.nombre || !this.form.apellido || !this.form.dni || !this.form.telefono || !this.form.relacion) {
      this.msg.add({ severity: 'warn', summary: 'Atención', detail: 'Completá los campos obligatorios' });
      return;
    }
    const obs = this.editando ? this.api.updateTutor(this.form.id, this.form) : this.api.createTutor(this.form);
    obs.subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: 'Guardado' }); this.dialogVisible = false; this.cargar(); },
      error: () => this.msg.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar' }),
    });
  }

  confirmarEliminar(t: Tutor) {
    this.confirm.confirm({
      message: `¿Eliminás a ${t.nombre} ${t.apellido}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-trash',
      accept: () => {
        this.api.deleteTutor(t.id!).subscribe({
          next: () => { this.msg.add({ severity: 'success', summary: 'Eliminado' }); this.cargar(); },
          error: () => this.msg.add({ severity: 'error', summary: 'Error' }),
        });
      },
    });
  }
}
