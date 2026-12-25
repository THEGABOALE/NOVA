const { loginAccountKey } = require("../src/middleware/rate-limit.middleware");

describe("loginAccountKey", () => {
  test("la misma cuenta desde orígenes distintos tiene cupos separados", () => {
    const desdeUnaIp = loginAccountKey({ ip: "200.10.0.1", body: { loginId: "alumno.demo" } });
    const desdeOtraIp = loginAccountKey({ ip: "181.55.3.9", body: { loginId: "alumno.demo" } });

    expect(desdeUnaIp).toBe("account:alumno.demo|ip:200.10.0.1");
    expect(desdeOtraIp).not.toBe(desdeUnaIp);
  });

  test("el ID se normaliza igual que en el login", () => {
    expect(loginAccountKey({ ip: "200.10.0.1", body: { loginId: "  Alumno.DEMO " } })).toBe(
      "account:alumno.demo|ip:200.10.0.1"
    );
  });

  test("las direcciones IPv6 de una misma red cuentan como un solo origen", () => {
    const a = loginAccountKey({ ip: "2001:db8:1:1::1", body: { loginId: "alumno.demo" } });
    const b = loginAccountKey({ ip: "2001:db8:1:1::2", body: { loginId: "alumno.demo" } });

    expect(a).toBe(b);
  });

  test("cuentas distintas desde la misma IP no se mezclan", () => {
    const a = loginAccountKey({ ip: "200.10.0.1", body: { loginId: "alumno.demo" } });
    const b = loginAccountKey({ ip: "200.10.0.1", body: { loginId: "docente.demo" } });

    expect(a).not.toBe(b);
  });

  test("sin ID se cuenta por IP", () => {
    expect(loginAccountKey({ ip: "200.10.0.1", body: {} })).toBe("ip:200.10.0.1");
    expect(loginAccountKey({ ip: "200.10.0.1", body: { loginId: 123 } })).toBe("ip:200.10.0.1");
  });
});
