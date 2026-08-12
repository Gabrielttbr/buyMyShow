import {
  parseServerEnv,
  resolveParameterName,
} from "@/lib/env/schema";

describe("parseServerEnv", () => {
  it("deve aceitar configuração local mínima válida", () => {
    const env = parseServerEnv({
      NODE_ENV: "development",
      APP_ENV: "local",
      PORT: "3000",
    });

    expect(env.NODE_ENV).toBe("development");
    expect(env.APP_ENV).toBe("local");
    expect(env.PORT).toBe(3000);
    expect(env.AWS_ENV_ENABLED).toBe(false);
  });

  it("deve exigir AWS_REGION quando AWS_ENV_ENABLED for true", () => {
    expect(() =>
      parseServerEnv({
        APP_ENV: "production",
        AWS_ENV_ENABLED: "true",
        NODE_ENV: "production"
      }),
    ).toThrow();
  });

  it("deve aceitar configuração AWS com Secrets Manager e SSM", () => {
    const env = parseServerEnv({
      NODE_ENV: "production",
      APP_ENV: "production",
      AWS_ENV_ENABLED: "true",
      AWS_REGION: "sa-east-1",
      AWS_SECRETS_MANAGER_SECRET_ID: "buymyshow/production",
      AWS_SSM_PARAMETER_PATH: "/buymyshow/production",
    });

    expect(env.AWS_ENV_ENABLED).toBe(true);
    expect(env.AWS_REGION).toBe("sa-east-1");
  });

  it("deve tratar strings vazias de variáveis AWS como undefined", () => {
    const env = parseServerEnv({
      APP_ENV: "local",
      AWS_ENV_ENABLED: "false",
      AWS_SSM_PARAMETER_PATH: "",
      AWS_SECRETS_MANAGER_SECRET_ID: "",
      NODE_ENV: "development"
    });

    expect(env.AWS_SSM_PARAMETER_PATH).toBeUndefined();
    expect(env.AWS_SECRETS_MANAGER_SECRET_ID).toBeUndefined();
  });

  it("deve aceitar DATABASE_URL na configuração local", () => {
    const env = parseServerEnv({
      APP_ENV: "local",
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/buymyshow",
      NODE_ENV: "development"
    });

    expect(env.DATABASE_URL).toBe(
      "postgresql://postgres:postgres@localhost:5432/buymyshow",
    );
  });
});

describe("resolveParameterName", () => {
  it("deve converter parâmetro SSM em nome de variável de ambiente", () => {
    const envKey = resolveParameterName(
      "/buymyshow/production/INTERNAL_BASE_URL",
      "/buymyshow/production",
    );

    expect(envKey).toBe("INTERNAL_BASE_URL");
  });

  it("deve retornar null para parâmetros fora do prefixo configurado", () => {
    const envKey = resolveParameterName(
      "/outra-app/production/PORT",
      "/buymyshow/production",
    );

    expect(envKey).toBeNull();
  });
});
