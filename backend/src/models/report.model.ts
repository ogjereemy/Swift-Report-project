export type ReportStatus = 'pending' | 'in_progress' | 'resolved';

export interface Report {
  id: string;
  title: string;
  type: string;
  scope: string;
  description: string;
  status: ReportStatus;
  createdAt: Date;
}
