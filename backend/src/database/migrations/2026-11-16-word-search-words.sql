
-- Migración: palabras y significados de la sopa de letras NOVA

CREATE TABLE IF NOT EXISTS word_search_words (
    id SERIAL PRIMARY KEY,
    mission_id INTEGER NOT NULL
        REFERENCES missions(id) ON DELETE CASCADE,
    word VARCHAR(50) NOT NULL,
    meaning TEXT NOT NULL,
    example TEXT,
    order_index INTEGER NOT NULL DEFAULT 1,
    UNIQUE (mission_id, word)
);

-- Palabras de la misión 4: Sopa de Letras - Valores

INSERT INTO word_search_words
    (mission_id, word, meaning, example, order_index)
VALUES
    (
        4,
        'RESPETO',
        'Tratar bien a las demás personas, escuchar sus opiniones y aceptar nuestras diferencias.',
        'Escuchar con atención cuando un compañero está hablando.',
        1
    ),
    (
        4,
        'EQUIDAD',
        'Dar a cada persona el apoyo que necesita para tener oportunidades justas.',
        'Ayudar a un compañero que necesita más apoyo para aprender.',
        2
    ),
    (
        4,
        'JUSTICIA',
        'Actuar de manera justa y respetar los derechos de todas las personas.',
        'Escuchar a todos antes de tomar una decisión.',
        3
    ),
    (
        4,
        'VALORES',
        'Son principios que nos ayudan a tomar buenas decisiones y convivir mejor.',
        'Ser honesto, amable y solidario con nuestros compañeros.',
        4
    ),
    (
        4,
        'DERECHOS',
        'Son libertades y protecciones que todas las personas tenemos y deben ser respetadas.',
        'Todos los niños y las niñas tienen derecho a recibir educación.',
        5
    )
ON CONFLICT (mission_id, word) DO NOTHING;
git add src/database/migrations/2026-11-16-word-search-words.sql