/**
 * Pre-start is where we want to place things that must run BEFORE the express 
 * server is started. This is useful for environment variables, command-line 
 * arguments, and cron-jobs.
 */

// NOTE: DO NOT IMPORT ANY SOURCE CODE HERE
import path from 'path';
import dotenv from 'dotenv';
import { parse } from 'ts-command-line-args';


// **** Types **** //
// Define allowed environment strings
type EnvType = 'development' | 'production';

// Command-line args interface
interface IArgs {
  env: EnvType;
}

// Custom type parser
const parseEnv: (val: string) => EnvType = (val: string) => {
  if (val !== 'development' && val !== 'production') {
    throw new Error(`Invalid environment: ${val}`);
  }
  return val as EnvType;
};

// **** Setup **** //

// Command line arguments
const args = parse<IArgs>({
  env: {
    type: parseEnv,
    defaultValue: 'development',
    alias: 'e',
  },
});

// Set the env file
const result2 = dotenv.config({
  path: path.join(__dirname, `../env/${args.env}.env`),
});
if (result2.error) {
  console.error('❌ Failed to load .env file:', result2.error);
  throw result2.error;
}

["JWT_SECRET", "JWT_EXPIRY", "REFRESH_EXPIRY", "MONGO_CON"].forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`❌ Environment variable "${key}" is not defined.`);
  }
});

dotenv.config(); // Load .env variables

console.log("✅ Environment variables loaded:");
console.log("PORT:", process.env.PORT);
console.log("NODE_ENV:", process.env.NODE_ENV);
console.log("JWT_SECRET:", process.env.JWT_SECRET ? "[SET]" : "[NOT SET]");
console.log("JWT_EXPIRY:", process.env.JWT_EXPIRY);
console.log("REFRESH_EXPIRY:", process.env.REFRESH_EXPIRY);
console.log("API_HOST:", process.env.API_HOST);
console.log("UI_HOST:", process.env.UI_HOST);
console.log("MONGO_CON:", process.env.MONGO_CON ? "[SET]" : "[NOT SET]");
console.log("EMAIL:", process.env.EMAIL);
