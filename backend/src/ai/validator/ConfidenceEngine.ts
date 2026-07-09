import { EvidenceDTO } from '../../types';
import { ConfidenceDTO } from '../../types';

/**
 * ConfidenceEngine — calculates evidence-based confidence score.
 * This score reflects confidence in the EVIDENCE, not the AI model's certainty.
 * Inputs: source authority, freshness, count, evidence agreement, completeness.
 */
export class ConfidenceEngine {
    /**
     * Calculates a 0-100 confidence score based purely on evidence quality.
     */
    calculate(evidence: EvidenceDTO[], hasFinancials: boolean, hasNews: boolean): ConfidenceDTO {
        if (evidence.length === 0) {
            return {
                score: 20,
                reason: 'No evidence was retrieved. Confidence is very low.',
            };
        }

        const avgAuthority = this.average(evidence.map(e => e.authority));
        const avgFreshness = this.average(evidence.map(e => e.freshness));
        const avgRelevance = this.average(evidence.map(e => e.relevance));
        const countScore = Math.min(evidence.length / 5, 1) * 10;

        const completenessBonus = (hasFinancials ? 5 : 0) + (hasNews ? 5 : 0);

        const rawScore =
            avgAuthority * 4 +
            avgFreshness * 2.5 +
            avgRelevance * 2.5 +
            countScore +
            completenessBonus;

        const score = Math.round(Math.min(Math.max(rawScore, 20), 98));

        const reason = this.buildReason(score, evidence, hasFinancials, hasNews);

        return { score, reason };
    }

    private average(values: number[]): number {
        if (values.length === 0) return 0;
        return values.reduce((a, b) => a + b, 0) / values.length;
    }

    private buildReason(
        score: number,
        evidence: EvidenceDTO[],
        hasFinancials: boolean,
        hasNews: boolean
    ): string {
        const sourceNames = [...new Set(evidence.map(e => e.source))].slice(0, 3).join(', ');
        const parts: string[] = [];

        if (hasFinancials) parts.push('verified financial data');
        if (hasNews) parts.push('recent news coverage');
        parts.push(`${evidence.length} ranked evidence items`);
        if (sourceNames) parts.push(`sources: ${sourceNames}`);

        const quality = score >= 80 ? 'High' : score >= 60 ? 'Moderate' : 'Limited';
        return `${quality} evidence quality. Supported by ${parts.join(', ')}.`;
    }
}
