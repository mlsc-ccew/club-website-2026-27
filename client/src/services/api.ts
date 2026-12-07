import axios from 'axios';
import type { ContactPayload, ContactResponse, HealthResponse } from '../types';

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
  try {
    const { data } = await api.post<ContactResponse>('/contact', payload);
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const serverMessage = (error.response?.data as { message?: string } | undefined)?.message;
      if (serverMessage) {
        throw new Error(serverMessage);
      }
      if (!error.response) {
        throw new Error('Unable to reach the contact server right now. Please try again later.');
      }
    }
    throw new Error('Failed to send contact message.');
  }
}

export default api;
