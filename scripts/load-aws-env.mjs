import {
  GetSecretValueCommand,
  SecretsManagerClient,
} from "@aws-sdk/client-secrets-manager";
import {
  GetParametersByPathCommand,
  SSMClient,
} from "@aws-sdk/client-ssm";

function applyEnvVariables(variables, source) {
  for (const [key, value] of Object.entries(variables)) {
    if (process.env[key] === undefined && value !== undefined && value !== null) {
      process.env[key] = String(value);
    } else {
      console.info(`[env] ${key} already set to ${process.env[key]}`);
    }
  }

  console.info(`[env] Loaded ${Object.keys(variables).length} variables from ${source}`);
}

function resolveParameterName(parameterPath, basePath) {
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

async function loadSsmParameters(region, basePath) {
  const client = new SSMClient({ region });
  let nextToken;
  const variables = {};

  do {
    const response = await client.send(
      new GetParametersByPathCommand({
        Path: basePath,
        Recursive: true,
        WithDecryption: true,
        NextToken: nextToken,
      }),
    );

    for (const parameter of response.Parameters ?? []) {
      if (!parameter.Name || parameter.Value === undefined) {
        continue;
      }

      const envKey = resolveParameterName(parameter.Name, basePath);

      if (envKey) {
        variables[envKey] = parameter.Value;
      }
    }

    nextToken = response.NextToken;
  } while (nextToken);

  applyEnvVariables(variables, "AWS SSM Parameter Store");
}

async function loadSecretsManagerSecret(region, secretId) {
  const client = new SecretsManagerClient({ region });
  const response = await client.send(
    new GetSecretValueCommand({
      SecretId: secretId,
    }),
  );

  if (!response.SecretString) {
    throw new Error(`Secret ${secretId} does not contain SecretString`);
  }

  const secretPayload = JSON.parse(response.SecretString);

  if (typeof secretPayload !== "object" || secretPayload === null || Array.isArray(secretPayload)) {
    throw new Error(`Secret ${secretId} must be a JSON object`);
  }

  applyEnvVariables(secretPayload, "AWS Secrets Manager");
}

export async function loadAwsEnv() {
  if (process.env.AWS_ENV_ENABLED !== "true") {
    return;
  }

  const region = process.env.AWS_REGION;

  if (!region) {
    throw new Error("AWS_REGION is required when AWS_ENV_ENABLED=true");
  }

  const secretId = process.env.AWS_SECRETS_MANAGER_SECRET_ID;
  const parameterPath = process.env.AWS_SSM_PARAMETER_PATH;

  if (!secretId && !parameterPath) {
    throw new Error(
      "Define AWS_SECRETS_MANAGER_SECRET_ID and/or AWS_SSM_PARAMETER_PATH when AWS_ENV_ENABLED=true",
    );
  }

  if (parameterPath) {
    await loadSsmParameters(region, parameterPath);
  }

  if (secretId) {
    await loadSecretsManagerSecret(region, secretId);
  }
}
