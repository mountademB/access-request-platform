export interface AccessRequest {
  id: number;
  requesterId: number;
  requestedForUserId: number;
  resourceType: string;
  resourceName: string;
  requestedRoleId: number | null;
  justification: string | null;
  businessNeed: string | null;
  status: string;
  currentApproverId: number | null;
  submittedAt: string;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
