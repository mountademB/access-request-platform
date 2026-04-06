export function getStatusClass(status: string): string {
  switch (status) {
    case 'APPROVED':
      return 'badge approved';
    case 'REJECTED':
      return 'badge rejected';
    case 'CANCELLED':
      return 'badge cancelled';
    case 'REVOKED':
      return 'badge revoked';
    case 'UNDER_REVIEW':
      return 'badge review';
    case 'PENDING':
      return 'badge pending';
    default:
      return 'badge';
  }
}
