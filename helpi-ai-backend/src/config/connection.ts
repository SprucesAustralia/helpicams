import { createConnection, Connection } from "mongoose";

const mongoConfig: { link: string } = {
  link: process.env.MONGO_CON as string,
};

export const dbConnection: Connection = createConnection(mongoConfig.link);
dbConnection.on("error", (error) => {
  console.log("Could NOT connect to stats mongodb: ", error);
});
dbConnection.on("connected", () => {
  console.log(`Connected to ${process.env.MONGO_CON}`);
});
