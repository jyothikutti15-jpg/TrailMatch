import api from './client';
import type { MatchResponse } from '../types';

export async function runMatching(patientId: string): Promise<MatchResponse> {
  const res = await api.post(`/matching/${patientId}`);
  return res.data;
}
