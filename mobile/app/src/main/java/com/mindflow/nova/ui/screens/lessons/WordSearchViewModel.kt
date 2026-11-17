
package com.mindflow.nova.ui.screens.lessons

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlin.math.abs
import kotlin.math.max

data class WordSearchFoundWord(
    val word: String,
    val cells: List<Pair<Int, Int>>
)

data class WordSearchUiState(
    val grid: List<List<Char>> = listOf(
        "NCHCRNBSDD",
        "VERESPETOE",
        "HAQUUSBSSR",
        "MBLUHBREJE",
        "NEROIDSJRC",
        "VFDSRDSUGH",
        "LDRWCEASBO",
        "TGPVRNSDYS",
        "KJUSTICIAO",
        "SOLJHZFWYH"
    ).map { it.toList() },

    val targetWords: List<String> = listOf(
        "RESPETO",
        "EQUIDAD",
        "JUSTICIA",
        "VALORES",
        "DERECHOS"
    ),

    val selectedCells: List<Pair<Int, Int>> = emptyList(),

    val foundWords: List<WordSearchFoundWord> = emptyList(),

    val isLessonCompleted: Boolean = false
) {
    val progress: Float
        get() = if (targetWords.isEmpty()) {
            0f
        } else {
            foundWords.size.toFloat() / targetWords.size
        }

    val points: Int
        get() = foundWords.size * 2
}

class WordSearchViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(
        WordSearchUiState()
    )

    val uiState: StateFlow<WordSearchUiState> =
        _uiState.asStateFlow()

    private var startCell: Pair<Int, Int>? = null

    fun startSelection(row: Int, col: Int) {
        if (_uiState.value.isLessonCompleted) return
        if (!isValidCell(row, col)) return

        startCell = Pair(row, col)

        _uiState.value = _uiState.value.copy(
            selectedCells = listOf(Pair(row, col))
        )
    }

    fun updateSelection(row: Int, col: Int) {
        val start = startCell ?: return

        if (!isValidCell(row, col)) return

        val cells = calculateLine(
            start,
            Pair(row, col)
        )

        if (cells.isNotEmpty()) {
            _uiState.value = _uiState.value.copy(
                selectedCells = cells
            )
        }
    }

    fun finishSelection() {
        val currentState = _uiState.value
        val cells = currentState.selectedCells

        startCell = null

        if (cells.isEmpty()) {
            clearSelection()
            return
        }

        val selectedWord = cells.joinToString("") { (row, col) ->
            currentState.grid[row][col].toString()
        }

        val matchedWord = currentState.targetWords.find { word ->
            word.equals(selectedWord, ignoreCase = true) ||
                    word.equals(
                        selectedWord.reversed(),
                        ignoreCase = true
                    )
        }

        val alreadyFound = currentState.foundWords.any {
            it.word == matchedWord
        }

        if (matchedWord != null && !alreadyFound) {

            val updatedFoundWords = currentState.foundWords +
                    WordSearchFoundWord(
                        word = matchedWord,
                        cells = cells.toList()
                    )

            val completed =
                updatedFoundWords.size == currentState.targetWords.size

            _uiState.value = currentState.copy(
                selectedCells = emptyList(),
                foundWords = updatedFoundWords,
                isLessonCompleted = completed
            )

        } else {
            clearSelection()
        }
    }

    private fun calculateLine(
        start: Pair<Int, Int>,
        end: Pair<Int, Int>
    ): List<Pair<Int, Int>> {

        val rowDifference = end.first - start.first
        val colDifference = end.second - start.second

        val rowDistance = abs(rowDifference)
        val colDistance = abs(colDifference)

        val isHorizontal = rowDifference == 0
        val isVertical = colDifference == 0
        val isDiagonal = rowDistance == colDistance

        if (!isHorizontal && !isVertical && !isDiagonal) {
            return emptyList()
        }

        val rowStep = rowDifference.compareTo(0)
        val colStep = colDifference.compareTo(0)

        val steps = max(rowDistance, colDistance)

        return (0..steps).map { index ->
            Pair(
                start.first + index * rowStep,
                start.second + index * colStep
            )
        }
    }

    private fun isValidCell(
        row: Int,
        col: Int
    ): Boolean {
        val grid = _uiState.value.grid

        return row in grid.indices &&
                col in grid[row].indices
    }

    fun clearSelection() {
        startCell = null

        _uiState.value = _uiState.value.copy(
            selectedCells = emptyList()
        )
    }

    fun resetGame() {
        startCell = null
        _uiState.value = WordSearchUiState()
    }
}
