import "@testing-library/jest-dom";

jest.mock("server-only", () => ({}));

process.env.APP_ENV ??= "local";
process.env.AWS_ENV_ENABLED ??= "false";
delete process.env.AWS_SECRETS_MANAGER_SECRET_ID;
delete process.env.AWS_SSM_PARAMETER_PATH;
