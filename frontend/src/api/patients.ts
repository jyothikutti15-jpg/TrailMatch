import api from './client';
import type { Patient, PatientCreate } from '../types';

export async function createPatient(data: PatientCreate): Promise<Patient> {
  const res = await api.post('/patients', data);
  return res.data;
}

export async function listPatients(): Promise<Patient[]> {
  const res = await api.get('/patients');
  return res.data;
}

export async function getPatient(id: string): Promise<Patient> {
  const res = await api.get(`/patients/${id}`);
  return res.data;
}

export async function updatePatient(id: string, data: Partial<PatientCreate>): Promise<Patient> {
  const res = await api.put(`/patients/${id}`, data);
  return res.data;
}

export async function deletePatient(id: string): Promise<void> {
  await api.delete(`/patients/${id}`);
}
