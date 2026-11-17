
const express = require("express");

const {
  getMissionContent,
  getWordSearchWords,
  startAttempt,
  finishAttempt
} = require("../controllers/mission.controller");

const {
  authenticate,
  requireRole
} = require("../middleware/auth.middleware");

const router = express.Router();

// Finalizar un intento de misión
router.post(
  "/attempts/:attemptId/finish",
  authenticate,
  requireRole("student"),
  finishAttempt
);

// Obtener las palabras de una sopa de letras
router.get(
  "/:missionId/words",
  authenticate,
  getWordSearchWords
);

// Obtener el contenido de una misión
router.get(
  "/:missionId",
  authenticate,
  getMissionContent
);

// Iniciar un intento de misión
router.post(
  "/:missionId/attempts",
  authenticate,
  requireRole("student"),
  startAttempt
);

console.log(
  "RUTAS DE MISIONES:",
  router.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      ruta: layer.route.path,
      metodos: Object.keys(layer.route.methods)
    }))
);

module.exports = router;
