import { z } from "zod";

export const serverEnvSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    APP_ENV: z.enum(["local", "production"]).default("local"),
    PORT: z.coerce.number().int().positive().default(3000),
    INTERNAL_BASE_URL: z.string().url().optional(),
    AWS_ENV_ENABLED: z
      .string()
      .default("false")
      .pipe(z.enum(["true", "false"]))
      .transform((value) => value === "true"),
    AWS_REGION: z.string().min(1).optional(),
    AWS_SECRETS_MANAGER_SECRET_ID: z.string().min(1).optional(),
    AWS_SSM_PARAMETER_PATH: z.string().min(1).optional(),
  })
  .superRefine((env, context) => {
    if (!env.AWS_ENV_ENABLED) {
      return;
    }

    if (!env.AWS_REGION) {
      context.addIssue({
        code: "custom",
        message: "AWS_REGION is required when AWS_ENV_ENABLED is true",
        path: ["AWS_REGION"],
      });
    }

    if (!env.AWS_SECRETS_MANAGER_SECRET_ID && !env.AWS_SSM_PARAMETER_PATH) {
      context.addIssue({
        code: "custom",
        message:
          "Define AWS_SECRETS_MANAGER_SECRET_ID and/or AWS_SSM_PARAMETER_PATH when AWS_ENV_ENABLED is true",
        path: ["AWS_SECRETS_MANAGER_SECRET_ID"],
      });
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(
  source: NodeJS.ProcessEnv = process.env,
): ServerEnv {
  return serverEnvSchema.parse(source);
}

export function resolveParameterName(
  parameterPath: string,
  basePath: string,
): string | null {
  const normalizedBasePath = basePath.endsWith("/")
    ? basePath.slice(0, -1)
    : basePath;

  if (!parameterPath.startsWith(`${normalizedBasePath}/`)) {
    return null;
  }

  const parameterName = parameterPath.slice(normalizedBasePath.length + 1);

  if (!/^[A-Z0-9_]+$/.test(parameterName)) {
    return null;
  }

  return parameterName;
}
