function webBasePath(value) {
  const trimmed = String(value || "").trim().replace(/\/+$/, "");
  if (!trimmed || trimmed === "/") return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

const basePath = webBasePath(process.env.EXPO_PUBLIC_BASE_PATH);

module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(basePath ? { baseUrl: basePath } : {}),
  },
  extra: {
    ...config.extra,
    deploymentStage:
      process.env.EXPO_PUBLIC_DEMO_MODE === "true"
        ? "public-feedback-demo"
        : "local-demo",
  },
});
