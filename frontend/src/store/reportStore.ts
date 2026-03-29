import { create } from 'zustand';
import { reportService } from '../services/api';

export type ReportStatus = 'pending' | 'in_progress' | 'resolved';

export interface Report {
  id: string;
  title: string;
  type: string;
  scope: string;
  description: string;
  status: ReportStatus;
  createdAt: string;
}

interface ReportState {
  reports: Report[];
  loading: boolean;
  error: string | null;
  usingFallbackData: boolean;
  updatingReportId: string | null;
  fetchReports: (options?: { silent?: boolean }) => Promise<void>;
  fetchReportById: (id: string) => Promise<Report | null>;
  addReport: (reportData: Partial<Report>) => Promise<Report>;
  updateReportStatus: (id: string, status: ReportStatus) => Promise<Report | null>;
}

const mockReports: Report[] = [
  {
    id: '30D50009',
    title: 'Utility Issue',
    type: 'power',
    scope: 'building',
    description: 'The transformer behind Block A tripped and the building has been dark since dawn.',
    status: 'pending',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: '19B25ED7',
    title: 'Utility Issue',
    type: 'power',
    scope: 'estate',
    description: 'Street lights and homes in the estate have no power after the evening storm.',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '14756792',
    title: 'Power outage',
    type: 'power',
    scope: 'estate',
    description: 'The entire block has been without power since morning.',
    status: 'resolved',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const normalizeReport = (raw: Partial<Report> & Record<string, unknown>, index = 0): Report => {
  const createdAt =
    typeof raw.createdAt === 'string' && Number.isFinite(new Date(raw.createdAt).getTime())
      ? raw.createdAt
      : new Date().toISOString();

  const status: ReportStatus =
    raw.status === 'pending' || raw.status === 'in_progress' || raw.status === 'resolved'
      ? raw.status
      : 'pending';

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : `report-${index + 1}`,
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'Power outage',
    type: typeof raw.type === 'string' && raw.type.trim() ? raw.type : 'power',
    scope: typeof raw.scope === 'string' && raw.scope.trim() ? raw.scope : 'estate',
    description:
      typeof raw.description === 'string' && raw.description.trim()
        ? raw.description
        : 'No description provided.',
    status,
    createdAt,
  };
};

const normalizeReports = (items: unknown[]): Report[] =>
  items.map((item, index) =>
    normalizeReport((item ?? {}) as Partial<Report> & Record<string, unknown>, index)
  );

const upsertReport = (reports: Report[], incoming: Report) => [
  incoming,
  ...reports.filter((item) => item.id !== incoming.id),
];

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [],
  loading: false,
  error: null,
  usingFallbackData: false,
  updatingReportId: null,

  fetchReports: async (options) => {
    const isSilent = options?.silent === true;
    set((state) => ({
      loading: isSilent ? state.loading : true,
      error: isSilent ? state.error : null,
    }));

    try {
      const response = await reportService.getReports();
      const reports = Array.isArray(response.data) ? normalizeReports(response.data) : [];
      set({
        reports: reports.length > 0 ? reports : mockReports,
        loading: false,
        usingFallbackData: reports.length === 0,
      });
    } catch (error: any) {
      set((state) => ({
        reports: state.reports.length > 0 ? state.reports : mockReports,
        error: error.message || 'Failed to fetch reports.',
        loading: false,
        usingFallbackData: true,
      }));
    }
  },

  fetchReportById: async (id) => {
    const existingReport = get().reports.find((report) => report.id === id);
    if (existingReport) {
      return existingReport;
    }

    set({ loading: true, error: null });
    try {
      const response = await reportService.getReportById(id);
      const report = normalizeReport(response.data);
      set((state) => ({
        reports: upsertReport(state.reports, report),
        loading: false,
      }));
      return report;
    } catch (error: any) {
      set({
        loading: false,
        error: error.message || 'Failed to fetch report details.',
      });
      return get().reports.find((report) => report.id === id) ?? null;
    }
  },

  addReport: async (reportData) => {
    set({ loading: true, error: null });
    try {
      const response = await reportService.createReport(reportData);
      const newReport = normalizeReport(response.data);
      set((state) => ({
        reports: upsertReport(state.reports, newReport),
        loading: false,
        usingFallbackData: false,
      }));
      return newReport;
    } catch (error: any) {
      const optimisticReport = normalizeReport(
        {
          ...reportData,
          id: `OFF-${Date.now().toString().slice(-6)}`,
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
        0
      );

      set((state) => ({
        reports: upsertReport(state.reports, optimisticReport),
        loading: false,
        error: error.message || 'Backend unavailable. Saved locally for demo purposes.',
        usingFallbackData: true,
      }));

      return optimisticReport;
    }
  },

  updateReportStatus: async (id, status) => {
    const existingReport = get().reports.find((report) => report.id === id);
    if (!existingReport) {
      return null;
    }

    const previousStatus = existingReport.status;

    set((state) => ({
      updatingReportId: id,
      reports: state.reports.map((report) =>
        report.id === id ? { ...report, status } : report
      ),
      error: null,
    }));

    try {
      const response = await reportService.updateStatus(id, status);
      const updatedReport = normalizeReport(response.data);
      set((state) => ({
        reports: upsertReport(state.reports.filter((report) => report.id !== id), updatedReport),
        updatingReportId: null,
        usingFallbackData: false,
      }));
      return updatedReport;
    } catch (error: any) {
      set((state) => ({
        reports: state.reports.map((report) =>
          report.id === id ? { ...report, status } : report
        ),
        updatingReportId: null,
        usingFallbackData: true,
        error: error.message || 'Saved locally. Backend status update failed.',
      }));

      return {
        ...existingReport,
        status,
        createdAt: existingReport.createdAt,
      };
    } finally {
      const reportStillExists = get().reports.find((report) => report.id === id);
      if (reportStillExists?.status === previousStatus && get().updatingReportId === id) {
        set({ updatingReportId: null });
      }
    }
  },
}));
