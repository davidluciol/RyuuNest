import { useMemo, useState } from "react";
// expo-image: el Image de react-native no envía `source.headers` en Android (F35).
import { Image } from "expo-image";
import { ScrollView, Text, TextInput, View } from "react-native";
import { activeColors, iconSize, nsfwCoverBlurRadius, radii, spacing, touchTarget, typography } from "@ryuunest/ui-tokens";

import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Chip from "../../components/Chip";
import ChapterRow from "../../components/ChapterRow";
import {
  CONTINUE_CARD_COVER_WIDTH,
  continueCardCoverHeight,
} from "../../components/continueCardStyles";
import { continueChapter } from "../../reader/readingOrder";
import { ChevronDown, ChevronLeft, Folder, Heart, Play, Search } from "../../icons";
import { kindLabel } from "../../components/kindLabel";
import { t } from "../../i18n";
import { textStyle } from "../../components/textStyle";
import {
  chapterProgress,
  chapterState,
  preferredRelease,
  type SeriesViewData,
} from "./seriesFixtures";
import { blursSeriesCover, canChooseRelease, releaseLabel } from "./seriesLogic";
import FocusPressable from "../../components/FocusPressable";
import { themedStyles } from "../../components/themedStyles";
import { chapterRowTitle } from "../reader/readerChapterLabel";

const colors = activeColors;

function statusLabel(status: SeriesViewData["details"]["status"]): string {
  switch (status) {
    case "ongoing":
      return t("series.status.ongoing");
    case "completed":
      return t("series.status.completed");
    case "hiatus":
      return t("series.status.hiatus");
    case "cancelled":
      return t("series.status.cancelled");
    case "unknown":
      return t("series.status.unknown");
  }
}

function stateLabel(state: "unread" | "in-progress" | "completed"): string {
  switch (state) {
    case "unread":
      return t("series.state.unread");
    case "in-progress":
      return t("series.state.inProgress");
    case "completed":
      return t("series.state.completed");
  }
}

export interface SeriesScreenProps {
  data: SeriesViewData;
  favorite?: boolean;
  /** Ajuste global NSFW (RF-36): apagado difumina la portada de una serie NSFW. */
  nsfwVisible?: boolean;
  onBack?: () => void;
  onContinue?: () => void;
  onFavoriteToggle?: () => void;
  onSave?: () => void;
  /** F17: solo se llama si el capítulo tiene dos o más releases (abre la hoja). */
  onReleasePress?: (chapterId: string) => void;
  onChapterPress?: (chapterId: string, releaseId: string) => void;
  /** #208: marcar o desmarcar un capítulo a mano. */
  onToggleRead?: (chapterId: string, read: boolean) => void;
}

export default function SeriesScreen({
  data,
  favorite = false,
  nsfwVisible = false,
  onBack,
  onContinue,
  onFavoriteToggle,
  onSave,
  onReleasePress,
  onChapterPress,
  onToggleRead,
}: SeriesScreenProps) {
  const [expanded, setExpanded] = useState(false);
  const [descending, setDescending] = useState(true);
  const [query, setQuery] = useState("");
  const { details, progress, readChapterIds } = data;
  const chapters = useMemo(() => {
    const filtered = details.chapters.filter((chapter) =>
      `${chapter.number} ${chapter.title}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    );
    return descending ? filtered : [...filtered].reverse();
  }, [details.chapters, descending, query]);
  const nextUp = continueChapter(details.chapters, progress, readChapterIds);
  const nextUpPercent = nextUp && chapterProgress(nextUp, progress);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="screen-series">
      <View style={styles.header}>
        <FocusPressable
          onPress={onBack}
          hitSlop={touchTarget.min / 4}
          accessibilityRole="button"
          accessibilityLabel={t("actions.back")}
        >
          <ChevronLeft size={spacing.lg} color={colors.textPrimary} />
        </FocusPressable>
        <Text accessibilityRole="header" style={styles.headerTitle}>
          {t("series.title")}
        </Text>
      </View>

      <View style={styles.hero}>
        {details.cover ? (
          <Image
            source={data.coverSource ?? { uri: details.cover.url, headers: details.cover.headers }}
            style={styles.cover}
            blurRadius={blursSeriesCover(details, nsfwVisible) ? nsfwCoverBlurRadius : 0}
          />
        ) : null}
        <View style={styles.heroText}>
          <View style={styles.badges}>
            {details.kind ? <Badge label={kindLabel(details.kind)} /> : null}
            <Badge label={statusLabel(details.status)} />
          </View>
          <Text style={styles.title}>{details.title}</Text>
          <Text style={styles.meta}>{details.altTitles.join(" · ")}</Text>
          <Text style={styles.source}>{data.moduleName}</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.genreRow}
      >
        {details.genres.map((genre) => (
          <Chip key={genre} label={genre} />
        ))}
      </ScrollView>

      {details.description ? (
        <View style={styles.descriptionCard}>
          <Text style={styles.description} numberOfLines={expanded ? undefined : 3}>
            {details.description}
          </Text>
          <FocusPressable
            onPress={() => setExpanded((value) => !value)}
            hitSlop={touchTarget.min / 4}
            accessibilityRole="button"
          >
            <Text style={styles.link}>
              {expanded ? t("series.description.less") : t("series.description.more")}
            </Text>
          </FocusPressable>
        </View>
      ) : null}

      <Button
        label={
          nextUp ? t("series.continue", { number: nextUp.number ?? "" }) : t("series.start")
        }
        onPress={onContinue}
        icon={<Play size={spacing.md} color={colors.bg} />}
        trailingIcon={
          nextUpPercent === undefined ? undefined : (
            <Text style={styles.ctaPercent}>{nextUpPercent}%</Text>
          )
        }
      />

      <View style={styles.actions}>
        <FocusPressable
          style={styles.actionButton}
          onPress={onFavoriteToggle}
          hitSlop={touchTarget.min / 4}
          accessibilityRole="button"
          accessibilityLabel={favorite ? t("series.favorited") : t("series.favorite")}
        >
          <Heart
            size={iconSize.lg}
            color={favorite ? colors.progress : colors.textPrimary}
            fill={favorite ? colors.progress : "transparent"}
          />
          <Text style={styles.actionLabel}>
            {favorite ? t("series.favorited") : t("series.favorite")}
          </Text>
        </FocusPressable>
        <FocusPressable
          style={styles.actionButton}
          onPress={onSave}
          hitSlop={touchTarget.min / 4}
          accessibilityRole="button"
          accessibilityLabel={t("series.save")}
        >
          <Folder size={iconSize.lg} color={colors.accent} />
          <Text style={styles.actionLabel}>{t("series.save")}</Text>
        </FocusPressable>
      </View>

      <View style={styles.chapterHeader}>
        <Text style={styles.sectionTitle}>{t("series.chapters")}</Text>
        <Text style={styles.count}>{details.chapters.length}</Text>
      </View>
      <View style={styles.searchRow}>
        <Search size={iconSize.lg} color={colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("series.search")}
          placeholderTextColor={colors.textSecondary}
          style={styles.searchInput}
          accessibilityLabel={t("series.search")}
        />
        <FocusPressable
          onPress={() => setDescending((value) => !value)}
          hitSlop={touchTarget.min / 4}
          accessibilityRole="button"
          accessibilityLabel={t("series.sort")}
        >
          <ChevronDown
            size={iconSize.lg}
            color={colors.textSecondary}
            style={{ transform: [{ rotate: descending ? "0deg" : "180deg" }] }}
          />
        </FocusPressable>
      </View>

      <View style={styles.list}>
        {chapters.map((chapter) => {
          const state = chapterState(chapter.id, progress, readChapterIds);
          const release = preferredRelease(chapter.releases, data.preferredReleaseId);
          const percent = chapterProgress(chapter, progress);
          return (
            <View key={chapter.id} style={styles.chapterCard}>
              <ChapterRow
                title={chapterRowTitle(chapter)}
                state={state}
                percent={percent}
                // V8: leído ya lleva atenuado y ✓; el texto «Leído» sobraba (#208).
                {...(state === "completed" ? {} : { hint: stateLabel(state) })}
                onToggleRead={onToggleRead && ((read) => onToggleRead(chapter.id, read))}
                onPress={() => release && onChapterPress?.(chapter.id, release.id)}
              />
              {release && canChooseRelease(chapter) ? (
                <FocusPressable
                  onPress={() => onReleasePress?.(chapter.id)}
                  style={styles.release}
                  hitSlop={touchTarget.min / 4}
                  accessibilityRole="button"
                  accessibilityLabel={t("series.release.sheet.title")}
                >
                  <Text style={styles.releaseText}>{releaseLabel(release)}</Text>
                  <ChevronDown size={iconSize.sm} color={colors.accent} />
                </FocusPressable>
              ) : release?.group ? (
                <View style={styles.release}>
                  <Text style={styles.releaseText}>{releaseLabel(release)}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = themedStyles(() => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xl },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: touchTarget.min,
  },
  headerTitle: { ...textStyle(typography.headlineSm), color: colors.textPrimary },
  hero: { flexDirection: "row", gap: spacing.md },
  cover: {
    width: CONTINUE_CARD_COVER_WIDTH,
    height: continueCardCoverHeight(),
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  heroText: { flex: 1, gap: spacing.xs },
  badges: { flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" },
  title: { ...textStyle(typography.headlineMd), color: colors.textPrimary },
  meta: { ...textStyle(typography.bodySm), color: colors.textSecondary },
  source: { ...textStyle(typography.labelMd), color: colors.accent },
  genreRow: { gap: spacing.xs },
  descriptionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.md,
    gap: spacing.xs,
  },
  description: { ...textStyle(typography.bodyMd), color: colors.textPrimary },
  link: { ...textStyle(typography.labelMd), color: colors.accent },
  ctaPercent: { ...textStyle(typography.labelMd), color: colors.bg },
  actions: { flexDirection: "row", gap: spacing.xs },
  actionButton: {
    flex: 1,
    minHeight: touchTarget.min,
    borderRadius: radii.card,
    backgroundColor: colors.elevated,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.xs,
  },
  actionLabel: { ...textStyle(typography.labelMd), color: colors.textPrimary },
  chapterHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  sectionTitle: { ...textStyle(typography.headlineSm), color: colors.textPrimary },
  count: {
    ...textStyle(typography.labelMd),
    color: colors.textSecondary,
    backgroundColor: colors.elevated,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
  },
  searchRow: {
    minHeight: touchTarget.min,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    paddingHorizontal: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  searchInput: { flex: 1, ...textStyle(typography.bodyMd), color: colors.textPrimary },
  list: { gap: spacing.xs },
  chapterCard: { backgroundColor: colors.surface, borderRadius: radii.card, padding: spacing.xs },
  release: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xxs,
    marginLeft: spacing.md,
    paddingBottom: spacing.xs,
  },
  releaseText: { ...textStyle(typography.labelSm), color: colors.accent },
}));
