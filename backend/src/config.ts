import "dotenv/config";
import { z } from "zod";

export const configSchema = z.object({
  PORT: z.coerce.number().default(3000),
  MONGO_URI: z.url(),
});

export default configSchema.parse(process.env);
