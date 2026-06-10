import path from "path";
import { DataSource } from "typeorm";
import { config } from "./config/config";

let dataSource: DataSource | undefined;

export function getDataSource(): DataSource {
  if (!dataSource) {
    dataSource = new DataSource({
      type: "postgres",
      host: config.dbHost,
      database: config.dbName,
      username: config.dbUser,
      password: config.dbPass,
      ssl: { rejectUnauthorized: false },
      entities: [path.join(__dirname, "entity", "*{.js,.ts}")],
      synchronize: true, // fpr development
    });
  }
  return dataSource;
}

export async function connectDatabase(): Promise<void> {
  const ds = getDataSource();
  if (!ds.isInitialized) {
    await ds.initialize();
  }
}
