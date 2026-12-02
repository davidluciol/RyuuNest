import { useState } from "react";
import FocusPressable from "./FocusPressable";
// expo-image: el Image de react-native no envía `source.headers` en Android (F35).
import { Image } from "expo-image";
import { StyleSheet, Text, View, type ImageSourcePropType } from "react-native";

import { MoreVertical } from "../icons";
import { t } from "../i18n";
import { nsfwCoverBlurRadius, spacing, touchTarget, typography } from "@ryuunest/ui-tokens";

import Badge from "./Badge";
import {
  LIBRARY_CARD_TITLE_LINES,
  libraryCardBadgeStyle,
  libraryCardNsfwBadgeStyle,
  libraryCardMenuStyle,
  libraryCardMetaStyle,
  libraryCardProgressStyle,
  libraryCardStyle,
  libraryCardTitleStyle,
} from "./libraryCardStyles";
import { textStyle } from "./textStyle";

/**
 * F14a — tarjeta de serie de la cuadrícula de Biblioteca (SPEC §11.10,
 * RF-41, V7, T7): portada 2:3 con insignia de tipo neutra sobre ella y
 * barra de progreso de 3 px cuando hay avance, título a **dos líneas**
 * sin «…» debajo. **Sin contador de no leídos** (RF-42, v2). Área
 * táctil mínima de 48 dp (RNF-7).
 */

export interface LibraryCardProps {
  /** Fuente de la portada. */
  cover?: ImageSourcePropType;
  /** Tipo de obra para el badge (p. ej. «Manhwa»); sin él no hay insignia. */
  kind?: string;
  /** Título de la serie (completo si cabe; máx. 3 líneas, T7). */
  title: string;
  /** Avance 0–1; si > 0 muestra la barra de progreso (RF-41). */
  progress?: number;
  /** Dato secundario bajo el título (F15 Descubrir: tipo · pista). */
  meta?: string;
  /** Accesibilidad: nombre completo de la serie. */
  accessibilityLabel?: string;
  onPress?: () => void;
  /** F54 — pulsación larga: abre el menú de la serie. */
  onLongPress?: () => void;
  /**
   * F54 — alternativa a la pulsación larga para teclado y D-pad: un «⋮» que aparece con el
   * foco (el táctil usa la pulsación larga). Siempre montado para que el foco pueda llegar.
   */
  onMenuPress?: () => void;
  /** Etiqueta accesible del «⋮». */
  menuLabel?: string;
  /** F94 — serie NSFW: borde naranja e insignia «18+» (el color nunca va solo). */
  nsfw?: boolean;
  /** F97 — solo el borde naranja, por etiquetas de la obra, sin afirmar que es +18. */
  nsfwBorder?: boolean;
  /** RF-36: portada difuminada (obra NSFW con el interruptor apagado). */
  blurCover?: boolean;
  /** T42 — la portada no cargó; `message` es lo que dijo el motor de imágenes. */
  onCoverError?: (message: string) => void;
}

export default function LibraryCard({
  cover,
  kind,
  title,
  progress = 0,
  meta,
  accessibilityLabel,
  onPress,
  onLongPress,
  onMenuPress,
  menuLabel,
  nsfw = false,
  nsfwBorder = false,
  blurCover = false,
  onCoverError,
}: LibraryCardProps) {
  const [cardFocused, setCardFocused] = useState(false);
  const [menuFocused, setMenuFocused] = useState(false);
  const menuStyle = libraryCardMenuStyle();
  const menuVisible = cardFocused || menuFocused;
  const cardStyle = libraryCardStyle(nsfw || nsfwBorder);
  const nsfwBadgeStyle = libraryCardNsfwBadgeStyle();
  const titleStyle = libraryCardTitleStyle();
  const badgeStyle = libraryCardBadgeStyle();
  const metaStyle = libraryCardMetaStyle();
  const hasProgress = progress > 0;

  return (
    // El menú es hermano de la tarjeta, no hijo: en web un botón dentro de otro es HTML inválido.
    <View style={styles.container}>
      <FocusPressable
        accessibilityRole="button"
        accessibilityLabel={
          nsfw
            ? `${accessibilityLabel ?? title}, ${t("library.nsfw.a11y")}`
            : (accessibilityLabel ?? title)
        }
        onPress={onPress}
        onLongPress={onLongPress}
        onFocus={() => setCardFocused(true)}
        onBlur={() => setCardFocused(false)}
      >
        <View
          style={[
            styles.coverWrap,
            {
              aspectRatio: cardStyle.aspectRatio,
              borderRadius: cardStyle.borderRadius,
              borderWidth: cardStyle.borderWidth,
              borderColor: cardStyle.borderColor,
              backgroundColor: cardStyle.backgroundColor,
            },
          ]}
        >
          {cover ? (
            <Image
              source={cover}
              // #182: en listas recicladas, la celda no muestra la portada anterior mientras carga.
              recyclingKey={coverKey(cover)}
              style={styles.cover}
              blurRadius={blurCover ? nsfwCoverBlurRadius : 0}
              onError={onCoverError ? (event) => onCoverError(event.error) : undefined}
            />
          ) : null}
          {kind ? (
            <View
              style={[
                styles.badgeWrap,
                {
                  top: badgeStyle.top,
                  left: badgeStyle.left,
                  height: badgeStyle.height,
                  borderRadius: badgeStyle.borderRadius,
                  backgroundColor: badgeStyle.backgroundColor,
                },
              ]}
            >
              <Badge label={kind} />
            </View>
          ) : null}
          {nsfw ? (
            <View
              testID="library-card-nsfw"
              style={[
                styles.badgeWrap,
                {
                  top: nsfwBadgeStyle.top,
                  left: nsfwBadgeStyle.left,
                  height: nsfwBadgeStyle.height,
                  borderRadius: nsfwBadgeStyle.borderRadius,
                  backgroundColor: nsfwBadgeStyle.backgroundColor,
                },
              ]}
            >
              <Badge label={t("library.nsfw.badge")} />
            </View>
          ) : null}
          {hasProgress ? (
            <View style={styles.progressTrack}>
              <View style={libraryCardProgressStyle(progress)} />
            </View>
          ) : null}
        </View>
        <Text
          style={[styles.title, { ...textStyle(titleStyle), color: titleStyle.color }]}
          numberOfLines={LIBRARY_CARD_TITLE_LINES}
        >
          {title}
        </Text>
        {meta ? (
          <Text
            style={[styles.meta, { ...textStyle(metaStyle), color: metaStyle.color }]}
            numberOfLines={metaStyle.numberOfLines}
          >
            {meta}
          </Text>
        ) : null}
      </FocusPressable>
      {onMenuPress !== undefined ? (
        <FocusPressable
          accessibilityRole="button"
          accessibilityLabel={menuLabel}
          onPress={onMenuPress}
          onFocus={() => setMenuFocused(true)}
          onBlur={() => setMenuFocused(false)}
          hitSlop={menuStyle.hitSlop}
          // Invisible y sin tacto hasta recibir el foco: el táctil usa la pulsación larga.
          pointerEvents={menuVisible ? "auto" : "none"}
          style={[
            styles.menu,
            {
              width: menuStyle.size,
              height: menuStyle.size,
              borderRadius: menuStyle.size / 2,
              backgroundColor: menuStyle.backgroundColor,
              opacity: menuVisible ? 1 : 0,
            },
          ]}
        >
          <MoreVertical size={menuStyle.iconSize} color={menuStyle.iconColor} />
        </FocusPressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minWidth: 0,
    minHeight: touchTarget.min, // área táctil mínima (RNF-7)
  },
  coverWrap: {
    overflow: "hidden",
  },
  cover: {
    width: "100%",
    height: "100%",
  },
  badgeWrap: {
    position: "absolute",
    paddingHorizontal: spacing.xs,
    justifyContent: "center",
  },
  menu: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  progressTrack: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  title: {
    ...textStyle(typography.labelMd),
    marginTop: spacing.xs,
  },
  meta: {
    ...textStyle(typography.labelMd),
    marginTop: spacing.xxs,
  },
});

/** Clave estable de la portada para reciclar la celda (la URL, si la hay). */
function coverKey(cover: ImageSourcePropType): string | null {
  return typeof cover === "object" && cover !== null && "uri" in cover ? (cover.uri ?? null) : null;
}
