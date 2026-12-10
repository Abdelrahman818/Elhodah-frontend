export function shouldIndexDeployment({
  nodeEnv,
  vercelEnv,
  indexingSetting,
}) {
  if (indexingSetting?.toLowerCase() === "false") return false;
  if (indexingSetting?.toLowerCase() === "true") return true;
  if (vercelEnv === "preview") return false;
  return nodeEnv === "production";
}
