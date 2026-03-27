export const calculateAge = (dateOfBirth: Date): number => {
  const today = new Date();
  const birth = new Date(dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export const getAgeGroup = (dateOfBirth: Date): 'EARLY_CHILDHOOD' | 'CHILDREN' | 'TEENAGERS' => {
  const age = calculateAge(dateOfBirth);
  if (age <= 6) return 'EARLY_CHILDHOOD';
  if (age <= 12) return 'CHILDREN';
  return 'TEENAGERS';
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
};

export const paginate = (page: number, limit: number) => {
  const skip = (page - 1) * limit;
  return { skip, take: limit };
};

export const buildPaginationMeta = (total: number, page: number, limit: number) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export function param(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}
