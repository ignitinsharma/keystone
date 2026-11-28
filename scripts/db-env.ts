import { config } from "dotenv";

export function loadDbEnv() {
  config({ path: ".env", quiet: true });
}
