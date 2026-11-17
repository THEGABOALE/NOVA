
package com.mindflow.nova.ui.screens.lessons

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.lifecycle.viewmodel.compose.viewModel

private val NovaPurple = Color(0xFF7545B8)
private val NovaLavender = Color(0xFFF2EAFF)
private val NovaLightPurple = Color(0xFFDCC6F5)
private val NovaText = Color(0xFF3D3151)
private val NovaGreen = Color(0xFF8ED7B1)
private val NovaYellow = Color(0xFFFFE29A)
private val NovaBackground = Color(0xFFFAF7FF)

// Conceptos temporales.
// Más adelante se obtendrán del backend de NOVA.
private data class WordConcept(
    val word: String,
    val meaning: String,
    val example: String
)

private val wordConcepts = listOf(
    WordConcept(
        word = "RESPETO",
        meaning = "Tratar bien a las demás personas, escuchar sus opiniones y aceptar nuestras diferencias.",
        example = "Escuchar con atención cuando un compañero está hablando."
    ),
    WordConcept(
        word = "EQUIDAD",
        meaning = "Dar a cada persona el apoyo que necesita para tener oportunidades justas.",
        example = "Ayudar a un compañero que necesita más apoyo para aprender."
    ),
    WordConcept(
        word = "JUSTICIA",
        meaning = "Actuar de manera justa y respetar los derechos de todas las personas.",
        example = "Escuchar a todos antes de tomar una decisión."
    ),
    WordConcept(
        word = "VALORES",
        meaning = "Son principios que nos ayudan a tomar buenas decisiones y convivir mejor.",
        example = "Ser honesto, amable y solidario con nuestros compañeros."
    ),
    WordConcept(
        word = "DERECHOS",
        meaning = "Son libertades y protecciones que todas las personas tenemos y deben ser respetadas.",
        example = "Todos los niños y las niñas tienen derecho a recibir educación."
    )
)

@Composable
fun WordSearchLessonScreen(
    viewModel: WordSearchViewModel = viewModel(),
    onLessonComplete: () -> Unit = {},
    onExitLesson: () -> Unit = {}
) {
    val uiState by viewModel.uiState.collectAsState()

    var showDictionary by remember {
        mutableStateOf(false)
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = NovaBackground
    ) {
        if (uiState.isLessonCompleted) {

            WordSearchCongratulations(
                points = uiState.points,
                onExplore = {
                    showDictionary = true
                },
                onContinue = onLessonComplete,
                onExit = onExitLesson,
                onRestart = {
                    showDictionary = false
                    viewModel.resetGame()
                }
            )

        } else {

            WordSearchGame(
                uiState = uiState,
                viewModel = viewModel,
                onExitLesson = onExitLesson
            )
        }
    }

    if (showDictionary) {
        WordSearchDictionaryDialog(
            onDismiss = {
                showDictionary = false
            },
            onContinue = {
                showDictionary = false
                onLessonComplete()
            }
        )
    }
}

@Composable
private fun WordSearchGame(
    uiState: WordSearchUiState,
    viewModel: WordSearchViewModel,
    onExitLesson: () -> Unit
) {
    val grid = uiState.grid

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {

        // Encabezado con X para salir.
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = "Sopa de letras",
                fontSize = 25.sp,
                fontWeight = FontWeight.ExtraBold,
                color = NovaPurple
            )

            IconButton(
                onClick = onExitLesson
            ) {
                Text(
                    text = "×",
                    fontSize = 30.sp,
                    fontWeight = FontWeight.Bold,
                    color = NovaPurple
                )
            }
        }

        Text(
            text = "Lección 4: Los valores",
            fontSize = 16.sp,
            fontWeight = FontWeight.SemiBold,
            color = NovaText
        )

        Text(
            text = "Encuentra las cinco palabras. " +
                    "Pueden estar en horizontal, vertical o diagonal.",
            fontSize = 14.sp,
            textAlign = TextAlign.Center,
            color = NovaText
        )

        // Progreso y puntos.
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(
                containerColor = NovaLavender
            )
        ) {
            Column(
                modifier = Modifier.padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "Encontradas: ${uiState.foundWords.size}/5",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = NovaPurple
                    )

                    Text(
                        text = "${uiState.points}/10 puntos",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = NovaPurple
                    )
                }

                LinearProgressIndicator(
                    progress = { uiState.progress },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(8.dp),
                    color = NovaPurple,
                    trackColor = NovaLightPurple
                )
            }
        }

        // Palabras por encontrar.
        Column(
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            uiState.targetWords.chunked(3).forEach { words ->

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    words.forEach { word ->

                        val isFound = uiState.foundWords.any {
                            it.word == word
                        }

                        Surface(
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp),
                            color = if (isFound) {
                                NovaGreen
                            } else {
                                NovaLavender
                            }
                        ) {
                            Text(
                                text = word,
                                modifier = Modifier.padding(
                                    horizontal = 4.dp,
                                    vertical = 10.dp
                                ),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = NovaText,
                                textAlign = TextAlign.Center,
                                textDecoration = if (isFound) {
                                    TextDecoration.LineThrough
                                } else {
                                    TextDecoration.None
                                }
                            )
                        }
                    }
                }
            }
        }

        // Cuadrícula interactiva.
        if (grid.isNotEmpty()) {

            val rowCount = grid.size
            val colCount = grid[0].size

            var gridSize by remember {
                mutableStateOf(IntSize.Zero)
            }

            fun positionToCell(
                position: Offset
            ): Pair<Int, Int>? {

                if (gridSize.width <= 0 ||
                    gridSize.height <= 0
                ) {
                    return null
                }

                if (position.x < 0f ||
                    position.y < 0f ||
                    position.x >= gridSize.width ||
                    position.y >= gridSize.height
                ) {
                    return null
                }

                val cellWidth =
                    gridSize.width.toFloat() / colCount

                val cellHeight =
                    gridSize.height.toFloat() / rowCount

                val col = (position.x / cellWidth).toInt()
                val row = (position.y / cellHeight).toInt()

                return Pair(row, col)
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(1f)
                    .background(
                        NovaLavender,
                        RoundedCornerShape(18.dp)
                    )
                    .padding(7.dp)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .onSizeChanged {
                            gridSize = it
                        }
                        .pointerInput(
                            rowCount,
                            colCount,
                            gridSize
                        ) {
                            detectDragGestures(
                                onDragStart = { offset ->
                                    val cell = positionToCell(offset)

                                    if (cell != null) {
                                        viewModel.startSelection(
                                            cell.first,
                                            cell.second
                                        )
                                    }
                                },

                                onDrag = { change, _ ->
                                    change.consume()

                                    val cell = positionToCell(
                                        change.position
                                    )

                                    if (cell != null) {
                                        viewModel.updateSelection(
                                            cell.first,
                                            cell.second
                                        )
                                    }
                                },

                                onDragEnd = {
                                    viewModel.finishSelection()
                                },

                                onDragCancel = {
                                    viewModel.clearSelection()
                                }
                            )
                        }
                ) {
                    Column(
                        modifier = Modifier.fillMaxSize()
                    ) {
                        grid.forEachIndexed { rowIndex, row ->

                            Row(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxWidth()
                            ) {
                                row.forEachIndexed { colIndex, char ->

                                    val cell = Pair(
                                        rowIndex,
                                        colIndex
                                    )

                                    val isSelected =
                                        uiState.selectedCells.contains(cell)

                                    val isFound =
                                        uiState.foundWords.any {
                                            it.cells.contains(cell)
                                        }

                                    val cellColor = when {
                                        isFound -> NovaGreen
                                        isSelected -> NovaYellow
                                        else -> Color.White
                                    }

                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .fillMaxHeight()
                                            .padding(1.dp)
                                            .background(
                                                cellColor,
                                                RoundedCornerShape(5.dp)
                                            )
                                            .border(
                                                0.5.dp,
                                                NovaLightPurple,
                                                RoundedCornerShape(5.dp)
                                            ),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = char.toString(),
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = NovaText
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        OutlinedButton(
            onClick = {
                viewModel.clearSelection()
            },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.outlinedButtonColors(
                contentColor = NovaPurple
            )
        ) {
            Text("Limpiar selección")
        }

        TextButton(
            onClick = {
                viewModel.resetGame()
            }
        ) {
            Text(
                text = "Reiniciar juego",
                color = NovaPurple
            )
        }
    }
}

@Composable
private fun WordSearchCongratulations(
    points: Int,
    onExplore: () -> Unit,
    onContinue: () -> Unit,
    onExit: () -> Unit,
    onRestart: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.End
        ) {
            IconButton(onClick = onExit) {
                Text(
                    text = "×",
                    fontSize = 30.sp,
                    fontWeight = FontWeight.Bold,
                    color = NovaPurple
                )
            }
        }

        Spacer(modifier = Modifier.height(18.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(
                containerColor = NovaLavender
            )
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text(
                    text = "¡Felicidades!",
                    fontSize = 30.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = NovaPurple,
                    textAlign = TextAlign.Center
                )

                Text(
                    text = "Completaste la sopa de letras",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = NovaText,
                    textAlign = TextAlign.Center
                )

                Text(
                    text = "Encontraste las cinco palabras.",
                    fontSize = 15.sp,
                    color = NovaText,
                    textAlign = TextAlign.Center
                )

                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White
                ) {
                    Text(
                        text = "$points / 10 puntos",
                        modifier = Modifier.padding(
                            horizontal = 22.dp,
                            vertical = 14.dp
                        ),
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = NovaPurple
                    )
                }

                Text(
                    text = "Descubre qué significan las palabras " +
                            "que encontraste.",
                    fontSize = 15.sp,
                    textAlign = TextAlign.Center,
                    color = NovaText
                )

                Button(
                    onClick = onExplore,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = NovaPurple
                    )
                ) {
                    Text("Explorar significados")
                }

                OutlinedButton(
                    onClick = onContinue,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.outlinedButtonColors(
                        contentColor = NovaPurple
                    )
                ) {
                    Text("Continuar lección")
                }
            }
        }

        TextButton(onClick = onRestart) {
            Text(
                text = "Volver a jugar",
                color = NovaPurple
            )
        }
    }
}

@Composable
private fun WordSearchDictionaryDialog(
    onDismiss: () -> Unit,
    onContinue: () -> Unit
) {
    var selectedConcept by remember {
        mutableStateOf<WordConcept?>(null)
    }

    Dialog(
        onDismissRequest = onDismiss
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.88f),
            shape = RoundedCornerShape(24.dp),
            color = NovaBackground
        ) {
            Column(
                modifier = Modifier.padding(16.dp)
            ) {

                // Encabezado fijo.
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "Diccionario de valores",
                        modifier = Modifier.weight(1f),
                        fontSize = 19.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = NovaPurple
                    )

                    IconButton(
                        onClick = onDismiss
                    ) {
                        Text(
                            text = "×",
                            fontSize = 28.sp,
                            fontWeight = FontWeight.Bold,
                            color = NovaPurple
                        )
                    }
                }

                Text(
                    text = "Selecciona cualquier palabra " +
                            "para conocer su significado.",
                    fontSize = 13.sp,
                    color = NovaText
                )

                Spacer(modifier = Modifier.height(12.dp))

                // Solo esta sección se desplaza.
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {

                    wordConcepts.chunked(2).forEach { conceptsRow ->

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            conceptsRow.forEach { concept ->

                                val isSelected =
                                    selectedConcept?.word == concept.word

                                OutlinedButton(
                                    onClick = {
                                        selectedConcept = concept
                                    },
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(12.dp),
                                    contentPadding = PaddingValues(
                                        horizontal = 3.dp,
                                        vertical = 10.dp
                                    ),
                                    colors = ButtonDefaults.outlinedButtonColors(
                                        containerColor = if (isSelected) {
                                            NovaLightPurple
                                        } else {
                                            Color.White
                                        },
                                        contentColor = NovaPurple
                                    )
                                ) {
                                    Text(
                                        text = concept.word,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 1
                                    )
                                }
                            }

                            if (conceptsRow.size == 1) {
                                Spacer(
                                    modifier = Modifier.weight(1f)
                                )
                            }
                        }
                    }

                    selectedConcept?.let { concept ->

                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = NovaLavender
                            )
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text(
                                    text = concept.word,
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = NovaPurple
                                )

                                Text(
                                    text = concept.meaning,
                                    fontSize = 14.sp,
                                    color = NovaText
                                )

                                Text(
                                    text = "Ejemplo",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = NovaPurple
                                )

                                Text(
                                    text = concept.example,
                                    fontSize = 14.sp,
                                    color = NovaText
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Botones fijos: no se desplazan con las tarjetas.
                OutlinedButton(
                    onClick = onDismiss,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.outlinedButtonColors(
                        contentColor = NovaPurple
                    )
                ) {
                    Text("Cerrar diccionario")
                }

                Spacer(modifier = Modifier.height(6.dp))

                Button(
                    onClick = onContinue,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = NovaPurple
                    )
                ) {
                    Text("Continuar lección")
                }
            }
        }
    }
}
