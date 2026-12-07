import axios from 'axios';
import type { ContactPayload, ContactResponse, EventItem, HealthResponse } from '../types/api';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/health');
  return data;
}

export async function sendContactMessage(payload: ContactPayload): Promise<ContactResponse> {
  const { data } = await api.post<ContactResponse>('/contact', payload);
  return data;
}

export async function getEvents(): Promise<EventItem[]> {
  const { data } = await api.get<{ success: boolean; data: EventItem[] }>('/events');
  return data.data;
}

export default api;
