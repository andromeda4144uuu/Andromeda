import { register } from "node:module";
import { pathToFileURL } from "node:url";

register(new URL("./identity-resolver.mjs", import.meta.url).href, pathToFileURL(`${process.cwd()}/`).href);
