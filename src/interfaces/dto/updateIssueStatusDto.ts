// 2. อัปเดตสถานะงาน (Update Status)
export interface updateIssueStatusDto {
  issueId: number;
  status: string;
  assignedToId?: string;
}