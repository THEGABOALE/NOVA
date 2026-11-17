
const pool = require("../database/connection");
const { withTransaction } = require("../database/transaction");

const missionRepository = require("../repositories/mission.repository");
const attemptRepository = require("../repositories/attempt.repository");
const groupRepository = require("../repositories/group.repository");
const userRepository = require("../repositories/user.repository");

const {
  missionStartBlock
} = require("../services/mission-access.service");

const {
  settleAttempt
} = require("../services/attempt-settlement.service");

const {
  startFreshAttempt
} = require("../services/attempt-start.service");

const {
  normalizeTzOffset
} = require("../services/streak.service");

const {
  loadStreak
} = require("../services/streak-query.service");

const {
  invalidateTeacherStudentsForStudent
} = require("../services/teacher-cache.service");

const {
  respondServerError
} = require("../utils/server-error");

// Obtener contenido de una misión
const getMissionContent = async (req, res) => {
  const { missionId } = req.params;

  if (!/^\d+$/.test(missionId)) {
    return res.status(400).json({
      message: "El ID de la misión debe ser numérico",
      status: "ERROR"
    });
  }

  try {
    const mission = await missionRepository.findPublishedMission(
      pool,
      missionId
    );

    if (!mission) {
      return res.status(404).json({
        message: "No se encontró la misión",
        status: "ERROR"
      });
    }

    const questionRows = await missionRepository.findQuestions(
      pool,
      missionId
    );

    const optionRows = await missionRepository.findOptions(
      pool,
      missionId
    );

    const pairRows = await missionRepository.findPairs(
      pool,
      missionId
    );

    const questions = questionRows.map((question) => ({
      id: question.id,
      prompt: question.question_text,
      type: question.question_type,
      feedback: question.feedback,
      orderIndex: question.order_index,
      points: question.points,

      options: optionRows
        .filter((option) => option.question_id === question.id)
        .map((option) => ({
          id: option.id,
          text: option.option_text,
          isCorrect: option.is_correct,
          feedback: option.feedback,
          orderIndex: option.order_index
        })),

      pairs: pairRows
        .filter((pair) => pair.question_id === question.id)
        .map((pair) => ({
          id: pair.id,
          term: pair.term,
          match: pair.match_text,
          orderIndex: pair.order_index
        }))
    }));

    return res.status(200).json({
      message: "Contenido de la misión obtenido correctamente",
      status: "OK",
      mission: {
        id: mission.id,
        levelId: mission.level_id,
        title: mission.title,
        description: mission.description,
        topic: mission.topic,
        orderIndex: mission.order_index,
        pointsReward: mission.points_reward,
        mechanic: mission.mechanic,
        timeLimitSeconds: mission.time_limit_seconds,
        maxPlumas: mission.max_plumas,
        questions
      }
    });

  } catch (error) {
    return respondServerError(
      res,
      "Error al obtener el contenido de la misión",
      error
    );
  }
};

// Obtener palabras de la sopa de letras
const getWordSearchWords = async (req, res) => {
  const { missionId } = req.params;

  if (!/^\d+$/.test(missionId)) {
    return res.status(400).json({
      message: "El ID de la misión debe ser numérico",
      status: "ERROR"
    });
  }

  try {
    const mission = await missionRepository.findPublishedMission(
      pool,
      missionId
    );

    if (!mission) {
      return res.status(404).json({
        message: "No se encontró la misión",
        status: "ERROR"
      });
    }

    if (mission.mechanic !== "word_search") {
      return res.status(400).json({
        message: "Esta misión no es una sopa de letras",
        status: "ERROR"
      });
    }

    const rows = await missionRepository.findWordSearchWords(
      pool,
      missionId
    );

    const words = rows.map((row) => ({
      id: row.id,
      word: row.word,
      meaning: row.meaning,
      example: row.example,
      orderIndex: row.order_index
    }));

    return res.status(200).json({
      message: "Palabras obtenidas correctamente",
      status: "OK",
      words
    });

  } catch (error) {
    return respondServerError(
      res,
      "Error al obtener las palabras de la sopa de letras",
      error
    );
  }
};

// Iniciar un intento de misión
const startAttempt = async (req, res) => {
  const { missionId } = req.params;

  if (!/^\d+$/.test(missionId)) {
    return res.status(400).json({
      message: "El ID de la misión debe ser numérico",
      status: "ERROR"
    });
  }

  try {
    const mission = await missionRepository.findPublishedMission(
      pool,
      missionId
    );

    if (!mission) {
      return res.status(404).json({
        message: "No se encontró la misión",
        status: "ERROR"
      });
    }

    const studentGroup = await groupRepository.findActiveGroup(
      pool,
      req.user.id
    );

    const previousMission =
      await missionRepository.findPreviousMission(
        pool,
        mission.level_id,
        mission.order_index
      );

    const previousMissionCompleted =
      !previousMission ||
      (await attemptRepository.hasCompletedMission(
        pool,
        req.user.id,
        previousMission.id
      ));

    const block = missionStartBlock({
      studentGroup,
      mission,
      previousMissionCompleted
    });

    if (block) {
      return res.status(403).json({
        message: block,
        status: "ERROR"
      });
    }

    const isReview =
      await attemptRepository.hasCompletedMission(
        pool,
        req.user.id,
        missionId
      );

    const attempt = await withTransaction((db) =>
      startFreshAttempt(db, {
        userId: req.user.id,
        missionId,
        isReview
      })
    );

    return res.status(201).json({
      message: "Intento iniciado",
      status: "OK",
      attempt: {
        id: attempt.id,
        missionId: Number(missionId),
        isReview,
        maxPlumas: mission.max_plumas,
        timeLimitSeconds: mission.time_limit_seconds,
        startedAt: attempt.started_at
      }
    });

  } catch (error) {
    return respondServerError(
      res,
      "Error al iniciar el intento",
      error
    );
  }
};

// Finalizar intento y registrar resultado
const finishAttempt = async (req, res) => {
  const { attemptId } = req.params;
  const { answers, timedOut } = req.body || {};

  const tzOffsetMinutes = normalizeTzOffset(
    (req.body || {}).tzOffsetMinutes
  );

  if (!/^\d+$/.test(attemptId)) {
    return res.status(400).json({
      message: "El ID del intento debe ser numérico",
      status: "ERROR"
    });
  }

  if (!Array.isArray(answers)) {
    return res.status(400).json({
      message: "answers debe ser una lista",
      status: "ERROR"
    });
  }

  if (
    answers.some(
      (answer) =>
        answer === null ||
        typeof answer !== "object" ||
        Array.isArray(answer)
    )
  ) {
    return res.status(400).json({
      message: "Cada respuesta debe ser un objeto",
      status: "ERROR"
    });
  }

  try {
    const outcome = await withTransaction(async (db) => {
      await userRepository.lockUser(db, req.user.id);

      const attempt =
        await attemptRepository.findAttemptWithMission(
          db,
          attemptId
        );

      if (!attempt) {
        return {
          httpStatus: 404,
          body: {
            message: "No se encontró el intento",
            status: "ERROR"
          }
        };
      }

      if (attempt.user_id !== req.user.id) {
        return {
          httpStatus: 403,
          body: {
            message: "Este intento no es tuyo",
            status: "ERROR"
          }
        };
      }

      if (attempt.status !== "in_progress") {
        return {
          httpStatus: 409,
          body: {
            message: "Este intento ya fue cerrado",
            status: "ERROR"
          }
        };
      }

      const settled = await settleAttempt(db, {
        userId: req.user.id,
        missionId: attempt.mission_id,
        levelId: attempt.level_id,
        pointsReward: attempt.points_reward,
        maxPlumas: attempt.max_plumas,
        timeLimitSeconds: attempt.time_limit_seconds,
        answers,
        timedOut,
        elapsedSeconds: Number(attempt.elapsed_seconds),

        save: async (fields) => {
          await attemptRepository.closeAttempt(
            db,
            attemptId,
            fields
          );

          return Number(attemptId);
        }
      });

      const { streak, attemptsToday } = await loadStreak(
        db,
        req.user.id,
        tzOffsetMinutes
      );

      return {
        httpStatus: 200,
        body: {
          message:
            settled.status === "failed"
              ? "Misión no superada"
              : "Misión completada",

          status: "OK",

          attempt: {
            id: settled.attemptId,
            missionId: settled.missionId,
            score: settled.score,
            correctAnswers: settled.correctAnswers,
            wrongAnswers: settled.wrongAnswers,
            plumasLeft: settled.plumasLeft,
            pointsEarned: settled.pointsEarned,
            isReview: settled.isReview,
            status: settled.status
          },

          levelProgress: settled.levelProgress,

          streak: {
            days: streak.days,
            isActive: streak.isActive,
            justActivated: attemptsToday === 1
          }
        }
      };
    });

    if (outcome.httpStatus === 200) {
      await invalidateTeacherStudentsForStudent(
        pool,
        req.user.id
      );
    }

    return res
      .status(outcome.httpStatus)
      .json(outcome.body);

  } catch (error) {
    return respondServerError(
      res,
      "Error al cerrar el intento",
      error
    );
  }
};

module.exports = {
  getMissionContent,
  getWordSearchWords,
  startAttempt,
  finishAttempt
};