export function validateEnvironment() {
  const requiredVariables = ["GROQ_API_KEY", "GROQ_MODEL", "GROQ_API_ORIGIN"];
  for (const variable of requiredVariables) {
    if (!process.env[variable]?.trim()) {
      throw new Error(`${variable} is missing in environment variables`);
    }
  }
}
