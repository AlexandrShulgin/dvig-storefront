import { api } from '../instance';

export const callDaData = async (method: string, payload: Record<string, unknown>): Promise<unknown> => {
  const { data } = await api.post(`/dadata/${method}`, payload);
  return data;
};
