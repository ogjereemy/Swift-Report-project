import { Router } from 'express';
import { 
  createReport, 
  getAllReports, 
  getReportById, 
  updateReportStatus 
} from '../controllers/report.controller.js';

const router = Router();

router.post('/', createReport);
router.get('/', getAllReports);
router.get('/:id', getReportById);
router.patch('/:id/status', updateReportStatus);

export default router;
