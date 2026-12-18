import { createApp } from "./app.js";
import { config } from "./config.js";

const app = createApp();

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(
    `sales-crm backend listening on http://localhost:${config.port} (${config.env})`
  );
});