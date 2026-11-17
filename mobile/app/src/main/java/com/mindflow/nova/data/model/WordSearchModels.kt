package com.mindflow.nova.data.model

data class WordSearchCell(
    val row: Int,
    val col: Int,
    val letter: Char
)

data class FoundWord(
    val word: String,
    val cells: List<Pair<Int, Int>>
)

data class WordSearchGame(
    val grid: List<List<Char>>,
    val targetWords: List<String>
)