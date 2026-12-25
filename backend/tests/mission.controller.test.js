jest.mock("../src/database/connection", () => ({}));

jest.mock("../src/database/transaction", () => ({
  withTransaction: jest.fn(async (callback) => callback({}))
}));

jest.mock("../src/repositories/mission.repository", () => ({
  findPublishedMission: jest.fn(),
  findPreviousMission: jest.fn(),
  findQuestions: jest.fn(),
  findOptions: jest.fn(),
  findPairs: jest.fn()
}));

jest.mock("../src/repositories/attempt.repository", () => ({
  hasCompletedMission: jest.fn(),
  findAttemptWithMission: jest.fn(),
  closeAttempt: jest.fn()
}));

jest.mock("../src/repositories/group.repository", () => ({ findActiveGroup: jest.fn() }));
jest.mock("../src/repositories/user.repository", () => ({ lockUser: jest.fn() }));
jest.mock("../src/services/attempt-settlement.service", () => ({ settleAttempt: jest.fn() }));
jest.mock("../src/services/attempt-start.service", () => ({ startFreshAttempt: jest.fn() }));
jest.mock("../src/services/streak-query.service", () => ({ loadStreak: jest.fn() }));

jest.mock("../src/services/teacher-cache.service", () => ({
  invalidateTeacherStudentsForStudent: jest.fn()
}));

const missionRepository = require("../src/repositories/mission.repository");
const attemptRepository = require("../src/repositories/attempt.repository");
const groupRepository = require("../src/repositories/group.repository");
const { settleAttempt } = require("../src/services/attempt-settlement.service");
const { startFreshAttempt } = require("../src/services/attempt-start.service");
const { loadStreak } = require("../src/services/streak-query.service");
const { startAttempt, finishAttempt } = require("../src/controllers/mission.controller");

const emptyMission = { message: "Esta misión todavía no tiene preguntas", status: "ERROR" };

describe("misiones sin preguntas en las rutas en línea", () => {
  let res;

  beforeEach(() => {
    jest.clearAllMocks();
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    missionRepository.findPublishedMission.mockResolvedValue({ id: 4, level_id: 2, order_index: 1, max_plumas: 3 });
    missionRepository.findPreviousMission.mockResolvedValue(null);
    missionRepository.findQuestions.mockResolvedValue([]);
    missionRepository.findOptions.mockResolvedValue([]);
    missionRepository.findPairs.mockResolvedValue([]);
    groupRepository.findActiveGroup.mockResolvedValue({ level_id: 2 });
    attemptRepository.hasCompletedMission.mockResolvedValue(false);
    attemptRepository.findAttemptWithMission.mockResolvedValue({ user_id: 2, mission_id: 4, status: "in_progress" });
    startFreshAttempt.mockResolvedValue({ id: 7, started_at: "2026-12-24T10:00:00.000Z" });
  });

  test("no se puede abrir un intento", async () => {
    await startAttempt({ params: { missionId: "4" }, user: { id: 2 } }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(emptyMission);
    expect(startFreshAttempt).not.toHaveBeenCalled();
  });

  test("con preguntas se abre como siempre", async () => {
    missionRepository.findQuestions.mockResolvedValue([{ id: 1, question_type: "multiple_choice" }]);
    missionRepository.findOptions.mockResolvedValue([{ id: 10, question_id: 1, is_correct: true }]);

    await startAttempt({ params: { missionId: "4" }, user: { id: 2 } }, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(startFreshAttempt).toHaveBeenCalledTimes(1);
  });

  test("no se puede cerrar un intento que ya estaba abierto", async () => {
    settleAttempt.mockResolvedValue({ block: emptyMission.message });

    await finishAttempt({ params: { attemptId: "7" }, user: { id: 2 }, body: { answers: [] } }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(emptyMission);
    expect(loadStreak).not.toHaveBeenCalled();
  });
});
