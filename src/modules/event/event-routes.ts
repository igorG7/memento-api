import { Router } from "express";

import controller from "./event-controller.js";

const routes = Router();

routes.get("/", controller.list);
routes.post("/", controller.create);

export default routes;
