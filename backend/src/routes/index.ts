import { Router } from "express";
import { leadsRouter } from "./leads.js";
import { dealsRouter, stagesRouter, convertRouter } from "./deals.js";
import {
  activitiesRouter,
  attachmentsRouter,
  companiesRouter,
  contactsRouter,
  tasksRouter,
  usersRouter,
} from "./crm.js";

import { integrationsRouter } from "./integrations.js";
import { analyticsRouter } from "./analytics.js";

export const apiRouter = Router();

apiRouter.get("/ping", (_req, res) => {
  res.json({ message: "pong" });
});

apiRouter.use("/integrations", integrationsRouter);
apiRouter.use("/analytics", analyticsRouter);

apiRouter.use("/leads", leadsRouter);
apiRouter.use("/leads", convertRouter); // /leads/:id/convert
apiRouter.use("/stages", stagesRouter);
apiRouter.use("/deals", dealsRouter);
apiRouter.use("/contacts", contactsRouter);
apiRouter.use("/companies", companiesRouter);
apiRouter.use("/tasks", tasksRouter);
apiRouter.use("/activities", activitiesRouter);
apiRouter.use("/attachments", attachmentsRouter);
apiRouter.use("/users", usersRouter);