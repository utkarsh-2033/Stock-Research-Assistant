import { IExportService } from '../interfaces';
import { SessionRepository } from '../repositories/SessionRepository';
import { ApiError, ErrorCodes } from '../errors';
import { logger } from '../utils';

/**
 * ExportService — owns report generation from research sessions.
 * PDF generation is a production-roadmap feature as per TDS §4.10.
 * Markdown export is fully implemented.
 */
export class ExportService implements IExportService {
    constructor(private readonly sessionRepository: SessionRepository) {}

    async markdown(sessionId: string): Promise<string> {
        const session = await this.sessionRepository.findById(sessionId);
        if (!session) {
            throw new ApiError(ErrorCodes.SESSION_NOT_FOUND, `Session not found: ${sessionId}`);
        }

        const analysis = session.analysis ?? {};
        const company = session.company;

        return [
            `# MoneyLogix Research Report`,
            `## ${company}`,
            `**Session:** ${sessionId}`,
            `**Generated:** ${new Date().toISOString()}`,
            `**Mode:** ${session.mode}`,
            ``,
            `---`,
            `## Summary`,
            analysis.summary ?? 'No summary available.',
            ``,
            `## Bull Case`,
            ...(analysis.bullPoints ?? []).map((p: string) => `- ${p}`),
            ``,
            `## Bear Case`,
            ...(analysis.bearPoints ?? []).map((p: string) => `- ${p}`),
            ``,
            `## Key Risks`,
            ...(analysis.keyRisks ?? []).map((r: string) => `- ${r}`),
            ``,
            `## Sources`,
            ...(analysis.sources ?? []).map((s: any) => `- [${s.title}](${s.url}) — ${s.type} (Confidence: ${s.confidence}/10)`),
        ].join('\n');
    }

    async pdf(sessionId: string): Promise<string> {
        // PDF generation is deferred to production per TDS §4.10 scope management decision.
        // The interface exists; implementation is production roadmap.
        logger.info('PDF export requested', { sessionId, status: 'deferred_to_production' });
        throw new ApiError(
            ErrorCodes.VALIDATION_ERROR,
            'PDF export is available in the production version. Use markdown export for now.'
        );
    }
}
