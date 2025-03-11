import morgan from "morgan";
import path from "path";
import helmet from "helmet";
import express, { Request, Response, NextFunction } from "express";
import logger from "jet-logger";

import "express-async-errors";

import BaseRouter from "./routes";
import HttpStatusCodes from "./common/HttpStatusCodes";
import RouteError from "./common/RouteError";
import { TokenData, CameraTokenData } from "./middleware/authenticate";
import cors from "cors";

require("./config/connection");

declare global {
  namespace Express {
    export interface Request {
      userData?: TokenData;
      cameraUserData?: CameraTokenData;
    }
  }
}

// **** Variables **** //

const app = express();

// **** Setup **** //

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
// app.use(cookieParser(EnvVars.CookieProps.Secret));

// Show routes called in console during development
if (process.env.NODE_ENV == "development") {
  app.use(morgan("dev"));
}

// Security
if (process.env.NODE_ENV == "production") {
  app.use(helmet());
}

// Add APIs, must be after middleware
app.use("/api/v1", BaseRouter);

// Add error handler
app.use(
  (
    err: Error,
    _: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    next: NextFunction
  ) => {
    if (process.env.NODE_ENV == "development") {
      logger.err(err, true);
    }
    let status = HttpStatusCodes.BAD_REQUEST;
    if (err instanceof RouteError) {
      status = err.status;
    }
    return res.status(status).json({ error: err.message });
  }
);

// **** Front-End Content **** //

// Set views directory (html)
const viewsDir = path.join(__dirname, "views");
app.set("views", viewsDir);

// Set static directory (js and css).
const staticDir = path.join(__dirname, "public");
app.use(express.static(staticDir));

// Nav to users pg by default
app.get("/", (_: Request, res: Response) => {
  return res.json({ message: "Server is Healthy" });
});

app;

// **** Export default **** //

export default app;
