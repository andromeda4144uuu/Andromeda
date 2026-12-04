export async function resolve(specifier, context, nextResolve) {
  if (
    specifier.endsWith(".js") &&
    typeof context.parentURL === "string" &&
    context.parentURL.includes("/cursor/identity")
  ) {
    return nextResolve(specifier.slice(0, -3) + ".ts", context);
  }
  return nextResolve(specifier, context);
}
