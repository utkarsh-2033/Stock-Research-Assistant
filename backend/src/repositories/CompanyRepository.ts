import { ICompanyRepository } from '../interfaces';
import { Company, ICompany } from '../models/Company';
import { logger } from '../utils';

/**
 * CompanyRepository — owns all persistence for the companies collection.
 * Primarily acts as a metadata cache layer.
 */
export class CompanyRepository implements ICompanyRepository {
    async save(companyData: Partial<ICompany>): Promise<ICompany> {
        const existing = await Company.findOne({ symbol: companyData.symbol });
        if (existing) {
            const updated = await Company.findByIdAndUpdate(
                existing._id,
                { $set: { ...companyData, lastUpdated: new Date() } },
                { new: true }
            );
            return updated as ICompany;
        }

        const company = new Company({ ...companyData, lastUpdated: new Date() });
        const saved = await company.save();
        logger.debug('Company persisted', { symbol: saved.symbol });
        return saved;
    }

    async findBySymbol(symbol: string): Promise<ICompany | null> {
        return Company.findOne({ symbol: symbol.toUpperCase() }).lean() as Promise<ICompany | null>;
    }
}
