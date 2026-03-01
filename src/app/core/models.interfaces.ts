export interface Tutor {
  id?: number;
  nombre: string;
  apellido: string;
  telefono: string;
  telefonoAlternativo?: string;
  dni: string;
  relacion: string;
  email?: string;
  alumnos?: Alumno[];
}

export interface PersonaAutorizada {
  id?: number;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  relacion: string;
  observaciones?: string;
  alumnoId: number;
  alumno?: Alumno;
}

export interface Alumno {
  id?: number;
  nombre: string;
  apellido: string;
  fechaNacimiento: string;
  direccion: string;
  telefonoContacto?: string;
  estado: 'activo' | 'inactivo' | 'egresado';
  observaciones?: string;
  tutorId?: number;
  tutor?: Tutor;
  personasAutorizadas?: PersonaAutorizada[];
  pagos?: Pago[];
}

export interface Pago {
  id?: number;
  tipo: 'matricula' | 'cuota_mensual';
  monto: number;
  estado: 'pendiente' | 'pagado' | 'vencido';
  periodo?: string;
  fechaVencimiento?: string;
  fechaPago?: string;
  metodoPago?: string;
  comprobante?: string;
  observaciones?: string;
  alumnoId: number;
  alumno?: Alumno;
  creadoEn?: string;
}

export type TipoPago = 'matricula' | 'cuota_mensual';

export interface CreatePagoRequest {
  alumnoId: number;
  tipo: TipoPago;
  monto: number;
  periodo?: string;
  fechaVencimiento?: string;
}

export interface ResumenPagos {
  alumno: string;
  totalPagado: number;
  totalPendiente: number;
  pagos: Pago[];
}

export interface SelectOption {
  label: string;
  value: string | number;
}
