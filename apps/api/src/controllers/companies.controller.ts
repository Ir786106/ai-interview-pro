import { Response, NextFunction } from "express";
import { Company } from "../models/Company.model";
import { cacheGet, cacheSet } from "../services/redis.service";
import { AuthRequest } from "../middleware/auth.middleware";

export async function listCompanies(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { tier, city, difficulty, type, search } = req.query;
    const cacheKey = `companies:list:${tier || ""}:${city || ""}:${difficulty || ""}:${type || ""}:${search || ""}`;
    const cached = await cacheGet<unknown[]>(cacheKey);
    if (cached) return res.json({ companies: cached, cached: true });

    const filter: Record<string, unknown> = {};
    if (tier) filter.tier = Number(tier);
    if (difficulty) filter.difficulty = difficulty;
    if (type) filter.type = new RegExp(String(type), "i");
    if (city) filter.city = city;

    let companies;
    if (search) {
      companies = await Company.find({
        $text: { $search: String(search) },
        ...filter,
      }).limit(50);
    } else {
      companies = await Company.find(filter).sort({ tier: 1, name: 1 });
    }

    await cacheSet(cacheKey, companies, 600);
    res.json({ companies, count: companies.length });
  } catch (err) {
    next(err);
  }
}

export async function getCompanyBySlug(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cacheKey = `company:${req.params.slug}`;
    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return res.json({ company: cached, cached: true });

    const company = await Company.findOne({ slug: req.params.slug });
    if (!company) return res.status(404).json({ error: "Company not found" });

    await cacheSet(cacheKey, company, 3600);
    res.json({ company });
  } catch (err) {
    next(err);
  }
}

export async function getCompanyPositions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const company = await Company.findOne({ slug: req.params.slug });
    if (!company) return res.status(404).json({ error: "Company not found" });
    res.json({ positions: company.positions, levels: ["junior", "mid", "senior"] });
  } catch (err) {
    next(err);
  }
}

export async function searchCompanies(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.json({ companies: [] });
    const companies = await Company.find({ $text: { $search: q } }).limit(20);
    res.json({ companies });
  } catch (err) {
    next(err);
  }
}
