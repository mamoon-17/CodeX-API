import path from "path";
import { DataSource } from "typeorm";
import { config } from "./config/config";

let dataSource: DataSource | undefined;

export function getDataSource(): DataSource {
  if (!dataSource) {
    const isLocalDb =
      config.dbHost === "localhost" || config.dbHost === "127.0.0.1";

    dataSource = new DataSource({
      type: "postgres",
      host: config.dbHost,
      port: config.dbPort,
      database: config.dbName,
      username: config.dbUser,
      password: config.dbPass,
      ssl: isLocalDb ? false : { rejectUnauthorized: false },
      entities: [path.join(__dirname, "modules", "**", "*.entity.{js,ts}")],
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
