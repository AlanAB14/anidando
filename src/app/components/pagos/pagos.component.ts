import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { TagModule } from 'primeng/tag';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';
import { TabViewModule } from 'primeng/tabview';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Alumno, CreatePagoRequest, Pago } from '../../core/models.interfaces';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule, DialogModule,
    InputTextModule, DropdownModule, CalendarModule, TagModule,
    InputNumberModule, TooltipModule, TabViewModule, CurrencyPipe,
  ],
  template: `
    <div class="page-header">
      <h1><i class="pi pi-dollar"></i> Pagos</h1>
      <button pButton label="Registrar pago" icon="pi pi-plus" (click)="abrirDialogNuevo()" class="p-button-sm"></button>
      <button
        pButton
        label="Crear pagos mensuales"
        icon="pi pi-calendar-plus"
        class="p-button-sm p-button-outlined"
        (click)="abrirDialogMasivo()">
      </button>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:#e8f5e9">✅</div>
        <div class="stat-info">
          <div class="stat-value" style="color:var(--verde-principal)">{{ totalCobrado | currency:'ARS':'$':'1.0-0' }}</div>
          <div class="stat-label">Cobrado total</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fff8e1">⏳</div>
        <div class="stat-info">
          <div class="stat-value" style="color:#f59e0b">{{ totalPendiente | currency:'ARS':'$':'1.0-0' }}</div>
          <div class="stat-label">Pendiente</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fce4ec">⚠️</div>
        <div class="stat-info">
          <div class="stat-value" style="color:#e91e63">{{ pagosPendientes.length }}</div>
          <div class="stat-label">Cuotas sin pagar</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#f3e5f5">🎓</div>
        <div class="stat-info">
          <div class="stat-value" style="color:#9c27b0">{{ pagosMatricula.length }}</div>
          <div class="stat-label">Matrículas</div>
        </div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filtro-bar">
      <p-dropdown
        [(ngModel)]="filtroAlumno"
        [options]="alumnosOpciones"
        optionLabel="label"
        optionValue="value"
        placeholder="Todos los alumnos"
        [showClear]="true"
        (onChange)="aplicarFiltros()"
        [style]="{minWidth:'220px'}"
      />
      <p-dropdown
        [(ngModel)]="filtroEstado"
        [options]="estadoOpciones"
        optionLabel="label"
        optionValue="value"
        placeholder="Todos los estados"
        [showClear]="true"
        (onChange)="aplicarFiltros()"
        [style]="{minWidth:'180px'}"
      />
      <p-dropdown
        [(ngModel)]="filtroTipo"
        [options]="tipoOpciones"
        optionLabel="label"
        optionValue="value"
        placeholder="Todos los tipos"
        [showClear]="true"
        (onChange)="aplicarFiltros()"
        [style]="{minWidth:'180px'}"
      />
    </div>

    <p-table [value]="pagosFiltrados" [paginator]="true" [rows]="12" styleClass="p-datatable-sm" [rowHover]="true" [sortField]="'creadoEn'" [sortOrder]="-1">
      <ng-template pTemplate="header">
        <tr>
          <th pSortableColumn="alumno.apellido">Alumno <p-sortIcon field="alumno.apellido" /></th>
          <th>Tipo</th>
          <th pSortableColumn="periodo">Periodo <p-sortIcon field="periodo" /></th>
          <th pSortableColumn="monto">Monto <p-sortIcon field="monto" /></th>
          <th>Estado</th>
          <th>Vencimiento</th>
          <th>Fecha pago</th>
          <th>Método</th>
          <th style="width:140px">Acciones</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-p>
        <tr [class.fila-vencida]="p.estado === 'vencido'">
          <td><strong>{{ p.alumno?.nombre }} {{ p.alumno?.apellido }}</strong></td>
          <td>
            <p-tag
              [value]="p.tipo === 'matricula' ? 'Matrícula' : 'Cuota'"
              [severity]="p.tipo === 'matricula' ? 'warning' : 'info'"
            />
          </td>
          <td>{{ p.periodo || '-' }}</td>
          <td><strong>{{ p.monto | currency:'ARS':'$':'1.0-0' }}</strong></td>
          <td>
            <p-tag
              [value]="p.estado"
              [severity]="p.estado === 'pagado' ? 'success' : p.estado === 'vencido' ? 'danger' : 'warning'"
            />
          </td>
          <td [class.texto-vencido]="estaVencido(p)">{{ p.fechaVencimiento ? (p.fechaVencimiento | date:'dd/MM/yy') : '-' }}</td>
          <td>{{ p.fechaPago ? (p.fechaPago | date:'dd/MM/yy') : '-' }}</td>
          <td>{{ p.metodoPago || '-' }}</td>
          <td>
            <button
              *ngIf="p.estado !== 'pagado'"
              pButton icon="pi pi-check-circle"
              class="p-button-sm p-button-text p-button-rounded p-button-success"
              pTooltip="Confirmar cobro"
              (click)="abrirConfirmar(p)"
            ></button>
            <button
              *ngIf="p.estado === 'pendiente'"
              pButton icon="pi pi-exclamation-circle"
              class="p-button-sm p-button-text p-button-rounded p-button-warning"
              pTooltip="Marcar como vencido"
              (click)="marcarVencido(p)"
            ></button>
            <button
              pButton icon="pi pi-trash"
              class="p-button-sm p-button-text p-button-rounded p-button-danger"
              pTooltip="Eliminar"
              (click)="confirmarEliminar(p)"
            ></button>
          </td>
        </tr>
      </ng-template>
      <ng-template pTemplate="emptymessage">
        <tr><td colspan="9" style="text-align:center;padding:2rem;color:#aaa">No hay pagos registrados</td></tr>
      </ng-template>
    </p-table>

    <!-- Dialog nuevo pago -->
    <p-dialog [(visible)]="dialogNuevo" header="Registrar Pago" [modal]="true" [style]="{width:'500px'}" [draggable]="false">
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Alumno *</label>
          <p-dropdown [(ngModel)]="formNuevo.alumnoId" [options]="alumnosOpciones" optionLabel="label" optionValue="value" placeholder="Seleccionar alumno" [style]="{width:'100%'}" />
        </div>
        <div class="form-group">
          <label>Tipo *</label>
          <p-dropdown [(ngModel)]="formNuevo.tipo" [options]="tipoOpciones" optionLabel="label" optionValue="value" placeholder="Tipo de pago" [style]="{width:'100%'}" />
        </div>
        <div class="form-group">
          <label>Periodo</label>
          <input pInputText [(ngModel)]="formNuevo.periodo" placeholder="Ej: 2024-03 o 2024" />
        </div>
        <div class="form-group">
          <label>Monto *</label>
          <p-inputNumber [(ngModel)]="formNuevo.monto" mode="currency" currency="ARS" locale="es-AR" [style]="{width:'100%'}" />
        </div>
        <div class="form-group">
          <label>Fecha de vencimiento</label>
          <p-calendar [(ngModel)]="formNuevo.fechaVencimientoDate" dateFormat="dd/mm/yy" [showIcon]="true" appendTo="body" />
        </div>
        <div class="form-group">
          <label>Fecha de pago (si ya pagó)</label>
          <p-calendar [(ngModel)]="formNuevo.fechaPagoDate" dateFormat="dd/mm/yy" [showIcon]="true" appendTo="body" />
        </div>
        <div class="form-group">
          <label>Método de pago</label>
          <p-dropdown [(ngModel)]="formNuevo.metodoPago" [options]="metodoOpciones" optionLabel="label" optionValue="value" placeholder="Método" [style]="{width:'100%'}" />
        </div>
        <div class="form-group">
          <label>Comprobante</label>
          <input pInputText [(ngModel)]="formNuevo.comprobante" placeholder="Nro. de recibo" />
        </div>
        <div class="form-group full-width">
          <label>Observaciones</label>
          <input pInputText [(ngModel)]="formNuevo.observaciones" placeholder="Observaciones..." />
        </div>
      </div>
      <ng-template pTemplate="footer">
        <button pButton label="Cancelar" icon="pi pi-times" class="p-button-sm p-button-text" (click)="dialogNuevo=false"></button>
        <button pButton label="Registrar" icon="pi pi-check" class="p-button-sm" (click)="crearPago()"></button>
      </ng-template>
    </p-dialog>

    <!-- Dialog confirmar cobro -->
    <p-dialog [(visible)]="dialogConfirmar" header="Confirmar Cobro" [modal]="true" [style]="{width:'400px'}" [draggable]="false">
      <div class="form-grid" *ngIf="pagoAConfirmar">
        <div class="info-pago full-width">
          <strong>{{ pagoAConfirmar.alumno?.nombre }} {{ pagoAConfirmar.alumno?.apellido }}</strong>
          <span>{{ pagoAConfirmar.tipo === 'matricula' ? 'Matrícula' : 'Cuota' }} {{ pagoAConfirmar.periodo }} — {{ pagoAConfirmar.monto | currency:'ARS':'$':'1.0-0' }}</span>
        </div>
        <div class="form-group">
          <label>Fecha de pago *</label>
          <p-calendar [(ngModel)]="formConfirmar.fechaPagoDate" dateFormat="dd/mm/yy" [showIcon]="true" appendTo="body" />
        </div>
        <div class="form-group">
          <label>Método *</label>
          <p-dropdown [(ngModel)]="formConfirmar.metodoPago" [options]="metodoOpciones" optionLabel="label" optionValue="value" [style]="{width:'100%'}" />
        </div>
        <div class="form-group full-width">
          <label>Comprobante</label>
          <input pInputText [(ngModel)]="formConfirmar.comprobante" placeholder="Nro. de recibo" />
        </div>
      </div>
      <ng-template pTemplate="footer">
        <button pButton label="Cancelar" icon="pi pi-times" class="p-button-sm p-button-text" (click)="dialogConfirmar=false"></button>
        <button pButton label="Confirmar cobro" icon="pi pi-check" class="p-button-sm p-button-success" (click)="confirmarCobro()"></button>
      </ng-template>
    </p-dialog>


    <p-dialog
    [(visible)]="dialogMasivo"
    header="Crear Pagos Mensuales"
    [modal]="true"
    [style]="{width:'400px'}"
    [draggable]="false"
  >
    <div class="form-grid">
      <div class="form-group">
        <label>Monto de la cuota *</label>
        <p-inputNumber
          [(ngModel)]="formMasivo.monto"
          mode="currency"
          currency="ARS"
          locale="es-AR"
          [style]="{width:'100%'}"
        />
      </div>

      <div class="form-group">
        <label>Periodo *</label>
        <input pInputText [(ngModel)]="formMasivo.periodo" placeholder="Ej: 2024-03" />
      </div>

      <div class="form-group full-width">
        <label>Fecha de vencimiento *</label>
        <p-calendar
          [(ngModel)]="formMasivo.fechaVencimientoDate"
          dateFormat="dd/mm/yy"
          [showIcon]="true"
          appendTo="body"
        />
      </div>
    </div>

    <ng-template pTemplate="footer">
      <button
        pButton
        label="Cancelar"
        class="p-button-text p-button-sm"
        (click)="dialogMasivo=false">
      </button>

      <button
        pButton
        label="Crear pagos"
        icon="pi pi-check"
        class="p-button-sm p-button-success"
        (click)="crearPagosMasivos()">
      </button>
    </ng-template>
  </p-dialog>
  `,
  styles: [`
    .filtro-bar { display:flex; align-items:center; gap:1rem; margin-bottom:1rem; background:white; padding:1rem 1.5rem; border-radius:var(--radius); box-shadow:var(--shadow); flex-wrap:wrap; }
    .fila-vencida td { background:#fff5f5 !important; }
    .texto-vencido { color:#e91e63; font-weight:700; }
    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; padding:0.5rem 0; }
    .form-group { display:flex; flex-direction:column; gap:0.4rem; label { font-weight:700; font-size:0.85rem; color:#555; } input { width:100%; } }
    .full-width { grid-column: 1 / -1; }
    .info-pago { background:var(--verde-claro); border-radius:10px; padding:0.75rem 1rem;
      strong { display:block; font-size:0.95rem; color:var(--verde-oscuro); }
      span { font-size:0.85rem; color:#666; }
    }
  `],
})
export class PagosComponent implements OnInit {
  pagos: Pago[] = [];
  pagosFiltrados: Pago[] = [];
  alumnos: Alumno[] = [];
  alumnosOpciones: any[] = [];
  dialogMasivo = false;
  formMasivo: any = {};

  filtroAlumno: number | null = null;
  filtroEstado: string | null = null;
  filtroTipo: string | null = null;

  dialogNuevo = false;
  dialogConfirmar = false;
  formNuevo: any = {};
  formConfirmar: any = {};
  pagoAConfirmar: Pago | null = null;

  estadoOpciones = [
    { label: 'Pendiente', value: 'pendiente' },
    { label: 'Pagado', value: 'pagado' },
    { label: 'Vencido', value: 'vencido' },
  ];
  tipoOpciones = [
    { label: 'Matrícula', value: 'matricula' },
    { label: 'Cuota mensual', value: 'cuota_mensual' },
  ];
  metodoOpciones = [
    { label: 'Efectivo', value: 'efectivo' },
    { label: 'Transferencia', value: 'transferencia' },
    { label: 'Débito', value: 'debito' },
    { label: 'Otro', value: 'otro' },
  ];

  constructor(private api: ApiService, private msg: MessageService, private confirm: ConfirmationService) {}

  ngOnInit() {
    this.api.getAlumnos().subscribe(a => {
      this.alumnos = a;
      this.alumnosOpciones = a.map(al => ({ label: `${al.nombre} ${al.apellido}`, value: al.id }));
    });
    this.cargar();
  }

  cargar() {
    this.api.getPagos().subscribe(p => {
      this.pagos = p;
      this.aplicarFiltros();
    });
  }

  aplicarFiltros() {
    this.pagosFiltrados = this.pagos.filter(p => {
      if (this.filtroAlumno && p.alumno?.id !== this.filtroAlumno) return false;
      if (this.filtroEstado && p.estado !== this.filtroEstado) return false;
      if (this.filtroTipo && p.tipo !== this.filtroTipo) return false;
      return true;
    });
  }

  get totalCobrado() { return this.pagos.filter(p => p.estado === 'pagado').reduce((s, p) => s + Number(p.monto), 0); }
  get totalPendiente() { return this.pagos.filter(p => p.estado !== 'pagado').reduce((s, p) => s + Number(p.monto), 0); }
  get pagosPendientes() { return this.pagos.filter(p => p.estado === 'pendiente'); }
  get pagosMatricula() { return this.pagos.filter(p => p.tipo === 'matricula'); }

  estaVencido(p: Pago) {
    if (!p.fechaVencimiento || p.estado === 'pagado') return false;
    return new Date(p.fechaVencimiento) < new Date();
  }

  abrirDialogNuevo() {
    this.formNuevo = { tipo: 'cuota_mensual' };
    this.dialogNuevo = true;
  }

  crearPago() {
    if (!this.formNuevo.alumnoId || !this.formNuevo.tipo || !this.formNuevo.monto) {
      this.msg.add({ severity: 'warn', summary: 'Atención', detail: 'Completá alumno, tipo y monto' });
      return;
    }
    const payload: any = {
      alumnoId: this.formNuevo.alumnoId,
      tipo: this.formNuevo.tipo,
      monto: this.formNuevo.monto,
      periodo: this.formNuevo.periodo,
      metodoPago: this.formNuevo.metodoPago,
      comprobante: this.formNuevo.comprobante,
      observaciones: this.formNuevo.observaciones,
    };
    if (this.formNuevo.fechaVencimientoDate) payload.fechaVencimiento = this.toDateStr(this.formNuevo.fechaVencimientoDate);
    if (this.formNuevo.fechaPagoDate) payload.fechaPago = this.toDateStr(this.formNuevo.fechaPagoDate);

    this.api.createPago(payload).subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: 'Pago registrado' }); this.dialogNuevo = false; this.cargar(); },
      error: (err) => this.msg.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo guardar' }),
    });
  }

  abrirConfirmar(p: Pago) {
    this.pagoAConfirmar = p;
    this.formConfirmar = { fechaPagoDate: new Date() };
    this.dialogConfirmar = true;
  }

  confirmarCobro() {
    if (!this.formConfirmar.fechaPagoDate || !this.formConfirmar.metodoPago) {
      this.msg.add({ severity: 'warn', summary: 'Atención', detail: 'Completá fecha y método de pago' });
      return;
    }
    this.api.confirmarPago(this.pagoAConfirmar!.id!, {
      fechaPago: this.toDateStr(this.formConfirmar.fechaPagoDate),
      metodoPago: this.formConfirmar.metodoPago,
      comprobante: this.formConfirmar.comprobante,
    }).subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: '¡Cobro confirmado!' }); this.dialogConfirmar = false; this.cargar(); },
      error: () => this.msg.add({ severity: 'error', summary: 'Error' }),
    });
  }

  marcarVencido(p: Pago) {
    this.api.marcarVencido(p.id!).subscribe({
      next: () => { this.msg.add({ severity: 'warn', summary: 'Marcado como vencido' }); this.cargar(); },
      error: () => this.msg.add({ severity: 'error', summary: 'Error' }),
    });
  }

  confirmarEliminar(p: Pago) {
    this.confirm.confirm({
      message: `¿Eliminás este pago de ${p.alumno?.nombre} ${p.alumno?.apellido}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-trash',
      accept: () => {
        this.api.deletePago(p.id!).subscribe({
          next: () => { this.msg.add({ severity: 'success', summary: 'Eliminado' }); this.cargar(); },
          error: () => this.msg.add({ severity: 'error', summary: 'Error' }),
        });
      },
    });
  }

  abrirDialogMasivo() {
    this.formMasivo = {};
    this.dialogMasivo = true;
  }

  crearPagosMasivos() {
    if (!this.formMasivo.monto || !this.formMasivo.fechaVencimientoDate || !this.formMasivo.periodo) {
      this.msg.add({
        severity: 'warn',
        summary: 'Atención',
        detail: 'Completá monto, periodo y fecha de vencimiento'
      });
      return;
    }

    const fechaVencimiento = this.toDateStr(this.formMasivo.fechaVencimientoDate);

    const pagos: CreatePagoRequest[] = this.alumnos.map(al => ({
      alumnoId: al.id!,
      tipo: 'cuota_mensual',
      monto: this.formMasivo.monto,
      periodo: this.formMasivo.periodo,
      fechaVencimiento
    }));

    // Si tu API soporta creación masiva:
    this.api.createPagosMasivo(pagos).subscribe({
      next: () => {
        this.msg.add({
          severity: 'success',
          summary: 'Pagos creados',
          detail: `Se generaron ${pagos.length} cuotas`
        });
        this.dialogMasivo = false;
        this.cargar();
      },
      error: () => {
        this.msg.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron crear los pagos'
        });
      }
    });
  }

  private toDateStr(d: Date): string {
    return d.toISOString().split('T')[0];
  }
}
