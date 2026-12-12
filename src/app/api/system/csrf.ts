import { getCsrfToken } from '../instance';

export const fetchCsrfToken = async () => ({ csrfToken: await getCsrfToken() });
