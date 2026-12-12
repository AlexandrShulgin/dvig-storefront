export const getS3FallbackUrl = (url?: string | null): string => {
  if (!url || typeof url !== 'string') return '';
  return url.replace(/(https?:\/\/)cdn\./i, '$1s3.');
};

export const isCdnUrl = (url?: string | null): boolean => {
  if (!url || typeof url !== 'string') return false;
  return /(https?:\/\/)cdn\./i.test(url);
};
