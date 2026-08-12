import { parseServerEnv } from "@/lib/env/schema";

describe("configuração de banco de dados", () => {
  it("deve aceitar DATABASE_URL como string de conexão", () => {
    const env = parseServerEnv({
      APP_ENV: "local",
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/buymyshow",
      NODE_ENV: "development"
    });

    expect(env.DATABASE_URL).toBe(
      "postgresql://postgres:postgres@localhost:5432/buymyshow",
    );
  });

  it("deve tratar DATABASE_URL vazia como undefined", () => {
    const env = parseServerEnv({
      APP_ENV: "local",
      DATABASE_URL: "",
      NODE_ENV: "development"
    });

    expect(env.DATABASE_URL).toBeUndefined();
  });
});
