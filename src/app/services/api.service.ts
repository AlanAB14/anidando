import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Alumno, CreatePagoRequest, Pago, PersonaAutorizada, ResumenPagos, Tutor } from '../core/models.interfaces';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // ===== ALUMNOS =====
  getAlumnos(): Observable<Alumno[]> {
    return this.http.get<Alumno[]>(`${this.base}/alumnos`);
  }
  getAlumno(id: number): Observable<Alumno> {
    return this.http.get<Alumno>(`${this.base}/alumnos/${id}`);
  }
  createAlumno(data: Partial<Alumno>): Observable<Alumno> {
    return this.http.post<Alumno>(`${this.base}/alumnos`, data);
  }
  updateAlumno(id: number, data: Partial<Alumno>): Observable<Alumno> {
    return this.http.put<Alumno>(`${this.base}/alumnos/${id}`, data);
  }
  deleteAlumno(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/alumnos/${id}`);
  }

  // ===== TUTORES =====
  getTutores(): Observable<Tutor[]> {
    return this.http.get<Tutor[]>(`${this.base}/tutores`);
  }
  createTutor(data: Partial<Tutor>): Observable<Tutor> {
    return this.http.post<Tutor>(`${this.base}/tutores`, data);
  }
  updateTutor(id: number, data: Partial<Tutor>): Observable<Tutor> {
    return this.http.put<Tutor>(`${this.base}/tutores/${id}`, data);
  }
  deleteTutor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/tutores/${id}`);
  }

  // ===== PERSONAS AUTORIZADAS =====
  getPersonasAutorizadas(alumnoId: number): Observable<PersonaAutorizada[]> {
    return this.http.get<PersonaAutorizada[]>(
      `${this.base}/personas-autorizadas/alumno/${alumnoId}`,
    );
  }
  createPersonaAutorizada(data: Partial<PersonaAutorizada>): Observable<PersonaAutorizada> {
    return this.http.post<PersonaAutorizada>(`${this.base}/personas-autorizadas`, data);
  }
  updatePersonaAutorizada(
    id: number,
    data: Partial<PersonaAutorizada>,
  ): Observable<PersonaAutorizada> {
    return this.http.put<PersonaAutorizada>(`${this.base}/personas-autorizadas/${id}`, data);
  }
  deletePersonaAutorizada(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/personas-autorizadas/${id}`);
  }

  // ===== PAGOS =====
  getPagos(): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.base}/pagos`);
  }
  getPagosByAlumno(alumnoId: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.base}/pagos/alumno/${alumnoId}`);
  }
  getResumenPagos(alumnoId: number): Observable<ResumenPagos> {
    return this.http.get<ResumenPagos>(`${this.base}/pagos/alumno/${alumnoId}/resumen`);
  }
  createPago(data: Partial<Pago>): Observable<Pago> {
    return this.http.post<Pago>(`${this.base}/pagos`, data);
  }
  createPagosMasivo(data: CreatePagoRequest[]): Observable<{ creados: number }> {
    return this.http.post<{ creados: number }>(
      `${this.base}/pagos/masivo`,
      { pagos: data }
    );
  }
  confirmarPago(
    id: number,
    data: { fechaPago: string; metodoPago: string; comprobante?: string },
  ): Observable<Pago> {
    return this.http.patch<Pago>(`${this.base}/pagos/${id}/confirmar`, data);
  }
  marcarVencido(id: number): Observable<Pago> {
    return this.http.patch<Pago>(`${this.base}/pagos/${id}/vencido`, {});
  }
  deletePago(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/pagos/${id}`);
  }
}
