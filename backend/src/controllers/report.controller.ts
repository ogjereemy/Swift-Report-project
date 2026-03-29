import type { Request, Response } from 'express';
import type { ReportStatus } from '../models/report.model.js';
import { reportService } from '../services/report.service.js';

const isValidStatus = (value: string): value is ReportStatus =>
  ['pending', 'in_progress', 'resolved'].includes(value);

export const createReport = (req: Request, res: Response) => {
  const { title, type, scope, description } = req.body;

  if (!title || !type || !scope || !description) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const report = reportService.create({ title, type, scope, description });
  return res.status(201).json(report);
};

export const getAllReports = (_req: Request, res: Response) => {
  return res.json(reportService.getAll());
};

export const getReportById = (req: Request, res: Response) => {
  const reportId = typeof req.params.id === 'string' ? req.params.id : '';
  const report = reportService.getById(reportId);

  if (!report) {
    return res.status(404).json({ message: 'Report not found' });
  }

  return res.json(report);
};

export const updateReportStatus = (req: Request, res: Response) => {
  const { status } = req.body;
  const reportId = typeof req.params.id === 'string' ? req.params.id : '';

  if (typeof status !== 'string' || !isValidStatus(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const updatedReport = reportService.updateStatus(reportId, status);

  if (!updatedReport) {
    return res.status(404).json({ message: 'Report not found' });
  }

  return res.json(updatedReport);
};
