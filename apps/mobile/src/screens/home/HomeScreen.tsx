import { useWindowDimensions, ScrollView, View } from "react-native";
import { Flame, History, Gem } from "../../icons";
import { activeColors, gridMaxWidth, layoutForWidth, spacing } from "@ryuunest/ui-tokens";

import { cardCapacity, cardWidth, carouselCardWidth } from "../../components/cardCapacity";
import { FOLDER_CARD_MIN_WIDTH } from "../../components/folderCardStyles";
import { RECENT_CARD_WIDTH } from "../../components/recentCardStyles";

import { contentColumnStyle } from "../../components/cardStyles";
import ContinueCard from "../../components/ContinueCard";
import DragonTreasure from "../../components/DragonTreasure";
import EmptyState from "../../components/EmptyState";
import FolderCard from "../../components/FolderCard";
import RecentCard from "../../components/RecentCard";
import SectionHeader from "../../components/SectionHeader";
import { t } from "../../i18n";

import { EMPTY_HOME_DATA, type HomeData, type HomeProgress } from "./homeFixtures";
import { themedStyles } from "../../components/themedStyles";

/**
 * F13 — pantalla Inicio (RF-14, RF-33, RF-41, SPEC §11.5): máximo 4
 * secciones — Continuar (hero), Lecturas Recientes (carrusel) y Tesoros
 * Guardados (carpetas). Sin «Novedades de Portales» ni tarjeta de estado
 * del nido (fuera de la v1, anotado en DIFFS.md). #211: «Continuar» y
 * recientes salen siempre, cada una con su propio estado vacío.
 */

const colors = activeColors;

export interface HomeScreenProps {
  /** Datos de la pantalla; por defecto, el estado vacío. */
  data?: HomeData;
  /** Callback al pulsar «Continuar». */
  onContinue?: (item: HomeProgress) => void;
  /** Callback al pulsar una tarjeta reciente. */
  onRecentPress?: (item: HomeProgress) => void;
  /** Callback al pulsar una carpeta. */
  onFolderPress?: (folderId: string) => void;
  /** Callback de la acción «Ver todas» de recientes. */
  onSeeAllRecent?: () => void;
  /** Callback de la acción «Ver todas» de carpetas. */
  onSeeAllFolders?: () => void;
  /** Acción de las secciones vacías: a Aventuras si hay módulos; si no, a Portales. */
  onEmptyAction?: (hasModules: boolean) => void;
}

export default function HomeScreen({
  data = EMPTY_HOME_DATA,
  onContinue,
  onRecentPress,
  onFolderPress,
  onSeeAllRecent,
  onSeeAllFolders,
  onEmptyAction,
}: HomeScreenProps) {
  const { width } = useWindowDimensions();
  const layout = layoutForWidth(width);
  // #212: cuántas carpetas caben enteras según el ancho útil (tope del contenido menos márgenes).
  const folderAvailable = Math.min(width, gridMaxWidth) - 2 * layout.margin;
  const folderColumns = cardCapacity({
    available: folderAvailable,
    gap: layout.gap,
    minCardWidth: FOLDER_CARD_MIN_WIDTH,
  });
  const folderWidth = cardWidth(folderAvailable, layout.gap, folderColumns);
  // #212: en «Recientes» la siguiente tarjeta asoma a medias si hay más de las que caben.
  const recentWidth = carouselCardWidth({
    available: folderAvailable,
    gap: layout.gap,
    minCardWidth: RECENT_CARD_WIDTH,
    itemCount: data.recent.length,
  });

  // #211: las dos secciones de lectura salen siempre; una sola acción en toda la pantalla.
  const emptyAction = {
    actionLabel: t(data.hasModules ? "actions.goToDiscover" : "actions.addRepository"),
    onAction: () => onEmptyAction?.(data.hasModules),
  };
  const emptySection = (action: Partial<typeof emptyAction>) => (
    <EmptyState title={t("home.empty.title")} scale="sm" illustration={<DragonTreasure />} {...action} />
  );

  return (
    <ScrollView
      testID="screen-home"
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        contentColumnStyle(gridMaxWidth), // F43 W17: tope centrado en escritorio
        { paddingHorizontal: layout.margin, gap: layout.gap * 2 },
      ]}
    >
      <View style={styles.section}>
        <SectionHeader
          title={t("home.section.continue")}
          icon={Flame}
          {...(data.continueReading
            ? {
                actionLabel: t("home.action.resume"),
                onAction: () => onContinue?.(data.continueReading!),
              }
            : {})}
        />
        {data.continueReading ? (
          <ContinueCard
            kind={data.continueReading.kind ?? undefined}
            title={data.continueReading.title}
            {...(data.continueReading.cover === undefined
              ? {}
              : { cover: data.continueReading.cover })}
            meta={data.continueReading.meta}
            chapter={data.continueReading.chapterLabel}
            pageIndex={data.continueReading.pageIndex}
            pageTotal={data.continueReading.pageTotal}
            actionLabel={
              data.continueReading.chapterNumber > 0
                ? t("home.action.continueChapter", { number: data.continueReading.chapterNumber })
                : t("home.action.resume")
            }
            blurCover={data.continueReading.blurCover === true}
            onPress={() => onContinue?.(data.continueReading!)}
          />
        ) : (
          emptySection(emptyAction)
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader
          title={t("home.section.recent")}
          icon={History}
          {...(data.recent.length > 0
            ? { actionLabel: t("home.action.seeAll"), onAction: onSeeAllRecent }
            : {})}
        />
        {data.recent.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: layout.gap }}
          >
            {data.recent.map((item) => (
              <RecentCard
                key={item.seriesId}
                kind={item.kind ?? undefined}
                title={item.title}
                {...(item.cover === undefined ? {} : { cover: item.cover })}
                chapter={item.chapterLabel}
                progress={item.pageTotal > 0 ? item.pageIndex / item.pageTotal : 0}
                blurCover={item.blurCover === true}
                width={recentWidth}
                onPress={() => onRecentPress?.(item)}
              />
            ))}
          </ScrollView>
        ) : (
          emptySection(data.continueReading ? emptyAction : {})
        )}
      </View>

      {data.folders.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            title={t("home.section.folders")}
            icon={Gem}
            actionLabel={t("home.action.seeAll")}
            onAction={onSeeAllFolders}
          />
          <View style={[styles.folderGrid, { gap: layout.gap }]}>
            {data.folders.map((folder) => (
              <View key={folder.id} style={{ width: folderWidth }}>
                <FolderCard
                  name={folder.name}
                  {...(folder.description === undefined ? {} : { description: folder.description })}
                  count={folder.count}
                  onPress={() => onFolderPress?.(folder.id)}
                />
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = themedStyles(() => ({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingVertical: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  folderGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
}));
