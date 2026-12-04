import "server-only";
import path from "node:path";

/** The project folder: the Next.js app, with companions/, skills/ and data/ beside app/. */
export const PROJECT_ROOT = process.cwd();

export const COMPANIONS_DIR = path.join(PROJECT_ROOT, "companions");
export const SKILLS_DIR = path.join(PROJECT_ROOT, "skills");
export const DATA_DIR = path.join(PROJECT_ROOT, "data");
