import { Router } from 'express';
import {
    validateRequest,
    ResearchStartSchema,
    ResearchFollowUpSchema,
    ResearchCompareSchema,
    SessionSaveSchema,
    ReportExportSchema,
} from '../middleware';
import { container } from '../config/container';

const router = Router();

const { researchController, sessionController, reportController } = container;

/**
 * Research Routes — POST /api/v1/research/*
 * Mapped directly to user intentions (business commands), not CRUD operations.
 * TDS §4.3: "We are NOT building REST CRUD. We're building Business Commands."
 */
router.post(
    '/research/start',
    validateRequest(ResearchStartSchema),
    researchController.startResearch
);

router.post(
    '/research/follow-up',
    validateRequest(ResearchFollowUpSchema),
    researchController.followUp
);

router.post(
    '/research/compare',
    validateRequest(ResearchCompareSchema),
    researchController.compare
);

/**
 * Session Routes — GET/POST /api/v1/session/*
 */
router.post(
    '/session/save',
    validateRequest(SessionSaveSchema),
    sessionController.saveSession
);

router.get(
    '/session/history',
    sessionController.getHistory
);

/**
 * Report Routes — POST /api/v1/report/*
 */
router.post(
    '/report/export',
    validateRequest(ReportExportSchema),
    reportController.exportReport
);

/**
 * Health check — GET /api/v1/health
 */
router.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
