import { Router } from "express";

import { launchError } from "./shared/middlewares/globalError-middleware.js";

import photosRoutes from "./modules/photos/photos-routes.js";
import healthRoutes from "./modules/health/health-routes.js";
import eventRoutes from "./modules/event/event-routes.js";

const routes = Router();

routes.use("/photos", photosRoutes);
routes.use("/health", healthRoutes);
routes.use("/event", eventRoutes);

routes.use(launchError);

export default routes;
