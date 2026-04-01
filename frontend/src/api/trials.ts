import api from './client';
import type { Trial } from '../types';

export async function searchTrials(condition?: string, terms?: string): Promise<Trial[]> {
  const params: Record<string, string> = {};
  if (condition) params.condition = condition;
  if (terms) params.terms = terms;
  const res = await api.get('/trials/search', { params });
  return res.data;
}

export async function getTrial(nctId: string): Promise<Trial> {
  const res = await api.get(`/trials/${nctId}`);
  return res.data;
}
