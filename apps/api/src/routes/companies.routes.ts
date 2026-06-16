import { Router, type IRouter } from "express";
import * as companiesController from "../controllers/companies.controller";
import { optionalAuth } from "../middleware/auth.middleware";

const router: IRouter = Router();

router.get("/", optionalAuth, companiesController.listCompanies);
router.get("/search", optionalAuth, companiesController.searchCompanies);
router.get("/:slug", optionalAuth, companiesController.getCompanyBySlug);
router.get("/:slug/positions", optionalAuth, companiesController.getCompanyPositions);

export default router;
