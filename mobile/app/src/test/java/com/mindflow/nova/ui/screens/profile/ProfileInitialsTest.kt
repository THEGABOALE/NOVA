package com.mindflow.nova.ui.screens.profile

import org.junit.Assert.assertEquals
import org.junit.Test

class ProfileInitialsTest {

    @Test
    fun `toma la inicial de las dos primeras palabras`() {
        assertEquals("AD", initialsOf("Alumno Demo"))
        assertEquals("AU", initialsOf("Alumno Uno Demo Prueba"))
    }

    @Test
    fun `una sola palabra da una sola inicial y las minúsculas se suben`() {
        assertEquals("E", initialsOf("estudiante"))
    }

    @Test
    fun `ignora espacios sobrantes y nombre vacío`() {
        assertEquals("AD", initialsOf("  Alumno   Demo "))
        assertEquals("", initialsOf(""))
    }
}
