export interface RequestApproval {
  id: number;
  accessRequestId: number;
  approverId: number;
  decision: string;
  comments: string | null;
  decidedAt: string;
  stepOrder: number;
  createdAt: string;
  updatedAt: string;
}
