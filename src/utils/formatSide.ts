export const formatSide = (
  side_rl: string | null | undefined,
  side_fr: string | null | undefined,
  side_ud: string | null | undefined
): string => {
  const parts: string[] = [];

  if (side_fr) {
    const val = side_fr.toLowerCase();
    if (val === 'front' || val === 'f') parts.push('передняя');
    else if (val === 'rear' || val === 'r') parts.push('задняя');
    else parts.push(side_fr);
  }

  if (side_ud) {
    const val = side_ud.toLowerCase();
    if (val === 'upper' || val === 'u') parts.push('верхняя');
    else if (val === 'lower' || val === 'l' || val === 'd') parts.push('нижняя');
    else parts.push(side_ud);
  }

  if (side_rl) {
    const val = side_rl.toLowerCase();
    if (val === 'right' || val === 'r') parts.push('правая');
    else if (val === 'left' || val === 'l') parts.push('левая');
    else parts.push(side_rl);
  }

  if (parts.length === 0) return '';

  const result = parts.join(', ');
  return result.charAt(0).toUpperCase() + result.slice(1);
};
