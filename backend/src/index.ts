import express from "express";
import config from "./config";
import { apiRouter } from "./routes/api";
import path from "path";

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.use("/api", apiRouter);

app.listen(config.PORT, "0.0.0.0", () => {
  console.log(`Server is running on http://localhost:${config.PORT}`);
});
