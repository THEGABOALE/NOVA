const express = require("express");
const { loginAttemptsPerAccount, loginAttemptsPerIp } = require("../src/middleware/rate-limit.middleware");

// Un login de mentira con los límites reales: la contraseña "buena" entra y
// cualquier otra falla. El origen llega por X-Forwarded-For, como en producción.
const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.post("/login", loginAttemptsPerIp, loginAttemptsPerAccount, (req, res) => {
  res.sendStatus(req.body.password === "buena" ? 200 : 401);
});

let server;

beforeAll(
  () =>
    new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", resolve);
    })
);

afterAll(() => new Promise((resolve) => server.close(resolve)));

const login = async ({ loginId, password = "mala", ip }) => {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
    body: JSON.stringify({ loginId, password })
  });

  return response.status;
};

const failTimes = async (times, attempt) => {
  for (let i = 0; i < times; i += 1) {
    expect(await login(attempt)).toBe(401);
  }
};

describe("límite de intentos fallidos al iniciar sesión", () => {
  test("agotar los intentos en un origen no afecta a la misma cuenta desde otro", async () => {
    await failTimes(10, { loginId: "cuenta-a", ip: "200.10.0.1" });

    expect(await login({ loginId: "cuenta-a", password: "buena", ip: "200.10.0.1" })).toBe(429);
    expect(await login({ loginId: "cuenta-a", password: "buena", ip: "181.55.3.9" })).toBe(200);
  });

  test("en un mismo origen, una cuenta no gasta los intentos de otra", async () => {
    await failTimes(10, { loginId: "cuenta-b", ip: "200.10.0.2" });

    expect(await login({ loginId: "cuenta-b", ip: "200.10.0.2" })).toBe(429);
    expect(await login({ loginId: "cuenta-c", password: "buena", ip: "200.10.0.2" })).toBe(200);
  });

  test("entrar bien no gasta intentos", async () => {
    for (let i = 0; i < 12; i += 1) {
      expect(await login({ loginId: "cuenta-d", password: "buena", ip: "200.10.0.3" })).toBe(200);
    }
  });

  test("un mismo origen tiene un tope aunque cambie de cuenta", async () => {
    for (let i = 0; i < 60; i += 1) {
      expect(await login({ loginId: `cuenta-${i}`, ip: "200.10.0.4" })).toBe(401);
    }

    expect(await login({ loginId: "cuenta-e", ip: "200.10.0.4" })).toBe(429);
  });
});
