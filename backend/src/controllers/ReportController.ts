import { Request, Response, NextFunction } from 'express';
import { ExportService } from '../services/ExportService';
import { ResponseWrapper } from '../utils';

/**
 * ReportController — thin controller for report export endpoints.
 */
export class ReportController {
    constructor(private readonly exportService: ExportService) {}

    exportReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { sessionId, format } = req.body;
            if (format === 'markdown') {
                const markdown = await this.exportService.markdown(sessionId);
                res.status(200).json(ResponseWrapper.success({ content: markdown, format: 'markdown' }, 'Report exported.'));
            } else {
                await this.exportService.pdf(sessionId); // Will throw with production message
            }
        } catch (error: any) {
            next(error);
        }
    };
}
