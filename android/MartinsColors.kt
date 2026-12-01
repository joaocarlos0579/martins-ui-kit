package com.martins.ui.theme

import androidx.compose.ui.graphics.Color

/** Família gold por tema. Hexadecimais de cor existem somente neste arquivo de tokens. */
data class GoldColors(
    val gold: Color,
    val onGold: Color,
    val goldSoft: Color,
    val goldHover: Color,
    val goldPress: Color,
)

object MartinsColors {
    val GoldDark = GoldColors(
        gold = Color(0xFFFFC857),
        onGold = Color(0xFF2A1D02),
        goldSoft = Color(0xFF4D3A0A),
        goldHover = Color(0xFFFFD47A),
        goldPress = Color(0xFFE8AD34),
    )
    val GoldLight = GoldColors(
        gold = Color(0xFF8F5A00),
        onGold = Color(0xFFFFFFFF),
        goldSoft = Color(0xFFFAF0D8),
        goldHover = Color(0xFF764A00),
        goldPress = Color(0xFF5E3B00),
    )
}
