jest.mock("../src/repositories/mission.repository", () => ({
  findQuestions: jest.fn(),
  findOptions: jest.fn(),
  findPairs: jest.fn()
}));

jest.mock("../src/repositories/attempt.repository", () => ({
  hasCompletedMission: jest.fn(),
  countPaidReviewsNear: jest.fn(),
  findSeedBalance: jest.fn(),
  insertAnswer: jest.fn()
}));

jest.mock("../src/repositories/level-progress.repository", () => ({
  countLevelMissions: jest.fn(),
  saveLevelProgress: jest.fn()
}));

const missionRepository = require("../src/repositories/mission.repository");
const attemptRepository = require("../src/repositories/attempt.repository");
const levelProgressRepository = require("../src/repositories/level-progress.repository");
const { settleAttempt } = require("../src/services/attempt-settlement.service");

describe("settleAttempt", () => {
  let save;

  const settle = (args = {}) =>
    settleAttempt({}, {
      userId: 2,
      missionId: 4,
      levelId: 2,
      pointsReward: 100,
      maxPlumas: 3,
      timeLimitSeconds: null,
      answers: [],
      timedOut: false,
      elapsedSeconds: 30,
      save,
      ...args
    });

  beforeEach(() => {
    jest.clearAllMocks();
    save = jest.fn().mockResolvedValue(9);

    missionRepository.findQuestions.mockResolvedValue([]);
    missionRepository.findOptions.mockResolvedValue([]);
    missionRepository.findPairs.mockResolvedValue([]);
    attemptRepository.hasCompletedMission.mockResolvedValue(false);
    attemptRepository.findSeedBalance.mockResolvedValue(1000);
    levelProgressRepository.countLevelMissions.mockResolvedValue({ total: 1, completed: 1 });
    levelProgressRepository.saveLevelProgress.mockResolvedValue({
      level_id: 2,
      progress_percentage: "100.00",
      status: "completed"
    });
  });

  const expectNothingSaved = () => {
    expect(save).not.toHaveBeenCalled();
    expect(attemptRepository.insertAnswer).not.toHaveBeenCalled();
    expect(levelProgressRepository.saveLevelProgress).not.toHaveBeenCalled();
  };

  test("una misión sin preguntas no se completa ni guarda nada", async () => {
    const result = await settle({ usedExtraTime: true, timeLimitSeconds: 60 });

    expect(result).toEqual({ block: "Esta misión todavía no tiene preguntas" });
    expectNothingSaved();
  });

  test("una misión de relacionar sin pares tampoco", async () => {
    missionRepository.findQuestions.mockResolvedValue([{ id: 1, question_type: "matching" }]);

    expect(await settle()).toEqual({ block: "Esta misión todavía no tiene preguntas" });
    expectNothingSaved();
  });

  test("una misión con preguntas se completa y paga como siempre", async () => {
    missionRepository.findQuestions.mockResolvedValue([{ id: 1, question_type: "multiple_choice" }]);
    missionRepository.findOptions.mockResolvedValue([{ id: 10, question_id: 1, is_correct: true }]);

    const result = await settle({ answers: [{ questionId: 1, selectedOptionId: 10 }] });

    expect(result).toMatchObject({ status: "completed", pointsEarned: 100, score: 100 });
    expect(save).toHaveBeenCalledTimes(1);
  });
});
