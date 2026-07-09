import { IPromptService } from '../interfaces';
import { BuiltContext } from '../ai/parser/ContextBuilder';
import { getResearchPrompt, getComparisonPrompt, getFollowupPrompt } from '../ai/prompts';

export class PromptService implements IPromptService {
    async buildPrompt(context: BuiltContext): Promise<string> {
        return getResearchPrompt(context);
    }

    async buildComparisonPrompt(context: any): Promise<string> {
        return getComparisonPrompt(context);
    }

    async buildFollowupPrompt(context: any): Promise<string> {
        return getFollowupPrompt(context);
    }
}
