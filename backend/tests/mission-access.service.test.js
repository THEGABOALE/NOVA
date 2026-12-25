const { missionStartBlock, missionContentBlock } = require("../src/services/mission-access.service");

// Sala de Primaria alta (nivel 1).
const studentGroup = { level_id: 1 };

describe("missionStartBlock", () => {
  test("una mision de su nivel con la anterior completada se puede abrir", () => {
    expect(missionStartBlock({ studentGroup, mission: { level_id: 1 }, previousMissionCompleted: true })).toBeNull();
  });

  test("sin sala no puede abrir ninguna mision", () => {
    expect(missionStartBlock({ studentGroup: null, mission: { level_id: 1 }, previousMissionCompleted: true })).toBe(
      "Primero únete a una sala con el código de tu docente"
    );
  });

  test("una mision de otro nivel no se puede abrir", () => {
    expect(missionStartBlock({ studentGroup, mission: { level_id: 3 }, previousMissionCompleted: true })).toBe(
      "Esta misión no es de tu nivel"
    );
  });

  test("sin completar la anterior no se puede abrir", () => {
    expect(missionStartBlock({ studentGroup, mission: { level_id: 1 }, previousMissionCompleted: false })).toBe(
      "Primero completa la misión anterior"
    );
  });

  test("el nivel pesa mas que el orden: otro nivel se rechaza aunque no haya anterior", () => {
    expect(missionStartBlock({ studentGroup, mission: { level_id: 2 }, previousMissionCompleted: false })).toBe(
      "Esta misión no es de tu nivel"
    );
  });
});

describe("missionContentBlock", () => {
  const incomplete = "Esta misión todavía no está completa";

  test("sin preguntas no se puede jugar", () => {
    expect(missionContentBlock({ questions: [], options: [], pairs: [] })).toBe(
      "Esta misión todavía no tiene preguntas"
    );
  });

  test("relacionar sin pares no se puede jugar", () => {
    const questions = [{ id: 1, question_type: "matching" }];

    expect(missionContentBlock({ questions, options: [], pairs: [] })).toBe(incomplete);
    expect(missionContentBlock({ questions, options: [], pairs: [{ question_id: 2 }] })).toBe(incomplete);
  });

  test("preguntas sin opciones no se pueden jugar", () => {
    const questions = [{ id: 1, question_type: "multiple_choice" }];

    expect(missionContentBlock({ questions, options: [], pairs: [] })).toBe(incomplete);
    expect(missionContentBlock({ questions, options: [{ question_id: 2 }], pairs: [] })).toBe(incomplete);
  });

  test("basta una pregunta incompleta para que no se pueda jugar", () => {
    const questions = [
      { id: 1, question_type: "multiple_choice" },
      { id: 2, question_type: "true_false" }
    ];

    expect(missionContentBlock({ questions, options: [{ question_id: 1 }], pairs: [] })).toBe(incomplete);
    expect(missionContentBlock({ questions, options: [{ question_id: 1 }, { question_id: 2 }], pairs: [] })).toBeNull();
  });

  test("con una pregunta con opciones o con pares se puede jugar", () => {
    const answer = [{ question_id: 1 }];

    expect(
      missionContentBlock({ questions: [{ id: 1, question_type: "true_false" }], options: answer, pairs: [] })
    ).toBeNull();
    expect(
      missionContentBlock({ questions: [{ id: 1, question_type: "matching" }], options: [], pairs: answer })
    ).toBeNull();
  });
});
