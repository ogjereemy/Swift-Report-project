import { v4 as uuidv4 } from 'uuid';
import type { Report, ReportStatus } from '../models/report.model.js';

export interface CreateReportInput {
  title: string;
  type: string;
  scope: string;
  description: string;
}

const reports: Report[] = [
  {
    id: '14756792',
    title: 'Power outage',
    type: 'power',
    scope: 'estate',
    description: 'The entire block has been without power since morning.',
    status: 'pending',
    createdAt: new Date(Date.now() - 15 * 60 * 60 * 1000),
  },
  {
    id: '19B25ED7',
    title: 'Transformer fault',
    type: 'power',
    scope: 'building',
    description: 'Power keeps cutting in and out after a loud pop from the transformer.',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
];

export const reportService = {
  getAll(): Report[] {
    return reports;
  },

  getById(id: string): Report | undefined {
    return reports.find((report) => report.id === id);
  },

  create(input: CreateReportInput): Report {
    const ticketId = uuidv4().split('-')[0] ?? uuidv4().slice(0, 8);

    const newReport: Report = {
      id: ticketId.toUpperCase(),
      title: input.title,
      type: input.type,
      scope: input.scope,
      description: input.description,
      status: 'pending',
      createdAt: new Date(),
    };

    reports.unshift(newReport);
    return newReport;
  },

  updateStatus(id: string, status: ReportStatus): Report | undefined {
    const report = reports.find((item) => item.id === id);

    if (!report) {
      return undefined;
    }

    report.status = status;
    return report;
  },
};
