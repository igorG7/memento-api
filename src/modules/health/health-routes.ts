import { Router } from "express";

import controller from "./health-controller.js";

const routes = Router();

routes.get("/", controller.check);
routes.get("/detailed", controller.checkDetailed);

export default routes;
