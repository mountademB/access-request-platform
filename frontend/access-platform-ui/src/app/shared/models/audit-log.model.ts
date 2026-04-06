export interface AuditLog {
  id: number;
  actorUserId: number | null;
  actionType: string;
  entityType: string;
  entityId: number | null;
  details: string | null;
  createdAt: string;
  updatedAt: string;
}
