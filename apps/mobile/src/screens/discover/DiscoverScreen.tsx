import { useEffect, useMemo, useState } from "react";
import { FlashList } from "@shopify/flash-list";
import {
  ActivityIndicator,
  FlatList,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import {
  activeColors,
  layoutForWidth,
  radii,
  spacing,
  touchTarget,
  typography,
  iconSize,
} from "@ryuunest/ui-tokens";

import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { reportCoverError } from "../../components/coverError";
import { resolveErrorReporter } from "../../data/errorLog";
import LibraryCard from "../../components/LibraryCard";
import LoadingState from "../../components/LoadingState";
import FocusPressable from "../../components/FocusPressable";
import ModulePicker from "../../components/ModulePicker";
import SectionHeader from "../../components/SectionHeader";
import TagFilterSheet from "../../components/TagFilterSheet";
import TextField from "../../components/TextField";
import { carouselCardWidth } from "../../components/cardCapacity";
import { recentCardStyle } from "../../components/recentCardStyles";
import { kindLabel } from "../../components/kindLabel";
import { Search, SlidersHorizontal } from "../../icons";
import { t } from "../../i18n";
import {
  countActiveFilters,
  discoverCardMarks,
  showDiscoverRows,
  moduleErrorCopy,
  blursDiscoverCover,
  visibleDiscoverFilters,
  visibleDiscoverModules,
  type DiscoverEntry,
  type DiscoverFilterValues,
  type DiscoverView,
} from "./discoverFixtures";
import type { DiscoverMoreStatus, DiscoverRow } from "./useDiscoverData";
import type { SeriesSummary } from "@ryuunest/core";
import { createCardCompleter } from "./cardCompleter";
import PendingCard, { CompletionContext, usePendingCompletion } from "./PendingCard";
import { toEntry } from "./discoverData";
import { textStyle } from "../../components/textStyle";
import { themedStyles } from "../../components/themedStyles";

/**
 * F15 — pantalla Descubrir (RF-9 a RF-11, RF-35, SPEC §11.5): selector de
 * módulo que recuerda el último, filas `latest` y `popular` **solo si el
 * módulo las ofrece**, búsqueda con paginación y error de módulo con causa,
 * código, reintentar y detalle. Sin género: orden/filtro por género no entra
 * en la v1 (`tasks/todo.md` F15). Presentacional: los datos y el montaje del
 * módulo llegan desde `useDiscoverData`; la pantalla no toca el núcleo.
 */

const colors = activeColors;

/** Ancho mínimo del carrusel de portadas: el mismo que la fila de Inicio (F13). */
const ROW_CARD_WIDTH = recentCardStyle().width;

/** Filas del catálogo: 3 por línea, como la cuadrícula de Biblioteca (F14a). */
const CATALOG_COLUMNS = 3;

function chunk<T>(items: readonly T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

/** Segunda línea de la tarjeta: «tipo · pista» con lo que haya. */
function entryMeta(entry: DiscoverEntry): string | undefined {
  const parts = [
    entry.kind === null ? null : kindLabel(entry.kind),
    entry.hint === null ? null : entry.hint,
  ].filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

export interface DiscoverScreenProps {
  view: DiscoverView;
  /** Filtro NSFW global (RF-34/RF-35): apagado por defecto. */
  nsfwVisible?: boolean;
  onModuleSelect?: (id: string) => void;
  onSearch?: (query: string) => void;
  /** F84: estado de «cargar más» y la petición de la página siguiente (scroll infinito). */
  more?: DiscoverMoreStatus;
  onLoadMore?: () => void;
  /** F85: estado y petición de «Cargar más» de las filas Reciente/Popular. */
  rowMore?: Record<DiscoverRow, DiscoverMoreStatus>;
  onLoadMoreRow?: (row: DiscoverRow) => void;
  /** F59: «Ver más» de una sección de `home()` y vuelta a la portada. */
  onOpenSection?: (id: string, title: string) => void;
  onCloseSection?: () => void;
  /** F50: aplica las etiquetas elegidas en la hoja de filtros. */
  onApplyFilters?: (filters: DiscoverFilterValues) => void;
  onRetry?: () => void;
  onSeriesPress?: (entry: DiscoverEntry) => void;
  /** T45: completa tarjetas `pending` del módulo. */
  onComplete?: (moduleId: string, ids: string[]) => Promise<SeriesSummary[]>;
  /** Acción del vacío: ir a añadir un repositorio. */
  onEmptyAction?: () => void;
  /** Abre Ajustes (aviso de módulos ocultos por el filtro NSFW). */
  onOpenSettings?: () => void;
}

export default function DiscoverScreen({
  view,
  nsfwVisible = false,
  onModuleSelect,
  onSearch,
  more = "idle",
  onLoadMore,
  rowMore = { latest: "idle", popular: "idle" },
  onLoadMoreRow,
  onOpenSection,
  onCloseSection,
  onApplyFilters,
  onRetry,
  onSeriesPress,
  onComplete,
  onEmptyAction,
  onOpenSettings,
}: DiscoverScreenProps) {
  const { width } = useWindowDimensions();
  const layout = layoutForWidth(width);

  if (view.status === "empty") {
    if ((view.hiddenByNsfw ?? 0) > 0) {
      return (
        <View style={styles.stateWrap} testID="screen-discover">
          <EmptyState
            title={t("state.empty.discover.hiddenTitle")}
            message={t("state.empty.discover.hiddenMessage")}
            actionLabel={t("actions.openSettings")}
            onAction={onOpenSettings}
          />
        </View>
      );
    }
    return (
      <View style={styles.stateWrap} testID="screen-discover">
        <EmptyState
          title={t("state.empty.discover.title")}
          message={t("state.empty.discover.message")}
          actionLabel={t("actions.addRepository")}
          onAction={onEmptyAction}
        />
      </View>
    );
  }

  if (view.status === "loading") {
    return (
      <View style={styles.stateWrap} testID="screen-discover">
        <LoadingState title={t("state.loading.title")} />
      </View>
    );
  }

  if (view.status === "error") {
    const pickable = visibleDiscoverModules(view.modules ?? [], nsfwVisible);
    return (
      <View style={styles.errorScreen} testID="screen-discover">
        {pickable.length > 0 ? (
          <View style={[styles.errorPicker, { paddingHorizontal: layout.margin }]}>
            <ModulePicker
              modules={pickable.map((module) => ({ id: module.id, name: module.name }))}
              selectedId={view.selectedModuleId ?? pickable[0]?.id ?? ""}
              onSelect={(id) => onModuleSelect?.(id)}
            />
          </View>
        ) : null}
        <View style={styles.stateWrap}>
          <ErrorState
            {...moduleErrorCopy(view.error)}
            {...(view.canClearFilters
              ? {
                  secondaryLabel: t("discover.error.clearFilters"),
                  onSecondary: () => onApplyFilters?.({}),
                }
              : {})}
            detail={{
              ...(view.error.moduleName === "" ? {} : { module: view.error.moduleName }),
              url: view.error.url,
              code: view.error.code,
              selector: view.error.selector,
            }}
            retryLabel={t("actions.retry")}
            onRetry={onRetry}
            detailLabel={t("actions.showDetail")}
          />
        </View>
      </View>
    );
  }

  return (
    <DiscoverReady
      ready={view.ready}
      nsfwVisible={nsfwVisible}
      sidePadding={layout.margin}
      gap={layout.gap}
      onSearch={onSearch}
      more={more}
      onLoadMore={onLoadMore}
      rowMore={rowMore}
      onLoadMoreRow={onLoadMoreRow}
      onOpenSection={onOpenSection}
      onCloseSection={onCloseSection}
      onApplyFilters={onApplyFilters}
      onSeriesPress={onSeriesPress}
      onComplete={onComplete}
    />
  );
}

interface DiscoverReadyProps {
  ready: Extract<DiscoverView, { status: "ready" }>["ready"];
  nsfwVisible: boolean;
  sidePadding: number;
  gap: number;
  onSearch?: (query: string) => void;
  more: DiscoverMoreStatus;
  onLoadMore?: () => void;
  rowMore: Record<DiscoverRow, DiscoverMoreStatus>;
  onLoadMoreRow?: (row: DiscoverRow) => void;
  onOpenSection?: (id: string, title: string) => void;
  onCloseSection?: () => void;
  onApplyFilters?: (filters: DiscoverFilterValues) => void;
  onSeriesPress?: (entry: DiscoverEntry) => void;
  /** T45: completa tarjetas `pending` del módulo. */
  onComplete?: (moduleId: string, ids: string[]) => Promise<SeriesSummary[]>;
}

function DiscoverReady({
  ready,
  nsfwVisible,
  sidePadding,
  gap,
  onSearch,
  more,
  onLoadMore,
  rowMore,
  onLoadMoreRow,
  onOpenSection,
  onCloseSection,
  onApplyFilters,
  onSeriesPress,
  onComplete,
}: DiscoverReadyProps) {
  const [completionVersion, setCompletionVersion] = useState(0);
  const completer = useMemo(
    () =>
      onComplete === undefined
        ? null
        : createCardCompleter({
            moduleId: ready.selectedModuleId,
            complete: (ids) => onComplete(ready.selectedModuleId, ids),
            onChange: () => setCompletionVersion((value) => value + 1),
          }),
    [onComplete, ready.selectedModuleId],
  );
  const completion = useMemo(
    () => ({ completer, version: completionVersion }),
    [completer, completionVersion],
  );
  // Borrador del campo: se entrega con Entrar (RF-10); al cambiar de módulo o
  // limpiarse desde fuera, el campo sigue a la consulta activa.
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [draft, setDraft] = useState(ready.query);
  useEffect(() => setDraft(ready.query), [ready.query]);

  const modules = visibleDiscoverModules(ready.modules, nsfwVisible);
  const selected = modules.find((module) => module.id === ready.selectedModuleId) ?? modules[0];
  const { latest, popular, catalog } = ready;
  const selectedModule = ready.modules.find((module) => module.id === selected?.id);
  const rows = showDiscoverRows(ready.query, ready.activeFilters);
  const activeCount = countActiveFilters(ready.activeFilters);
  const filterGroups = visibleDiscoverFilters(ready.filters, nsfwVisible);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // F59: con `home()` las secciones del módulo sustituyen a latest/popular.
  const sections = rows ? ready.sections.filter((section) => section.entries.length > 0) : [];
  const hasHome = sections.length > 0;
  // #212: la siguiente portada asoma a medias si la fila tiene más de las que caben.
  const rowCardWidth = (itemCount: number) =>
    carouselCardWidth({
      available: windowWidth - 2 * sidePadding,
      gap: spacing.sm,
      minCardWidth: ROW_CARD_WIDTH,
      itemCount,
    });
  const showLatest = rows && !hasHome && (selectedModule?.hasLatest ?? false) && latest.length > 0;
  const showPopular =
    rows && !hasHome && (selectedModule?.hasPopular ?? false) && popular.length > 0;

  if (!selected || modules.length === 0) {
    return (
      <View style={styles.stateWrap} testID="screen-discover">
        <EmptyState
          title={t("state.empty.discover.title")}
          message={t("state.empty.discover.message")}
          actionLabel={t("actions.addRepository")}
        />
      </View>
    );
  }

  return (
    <CompletionContext.Provider value={completion}>
      <View style={styles.screen} testID="screen-discover">
        {/* #182: lista virtualizada; las filas del catálogo fuera de pantalla se reciclan. */}
        <FlashList
          data={chunk(catalog.entries, CATALOG_COLUMNS)}
          keyExtractor={(row) => row[0]?.seriesId ?? ""}
          renderItem={({ item }) => (
            <CatalogRow row={item} nsfwVisible={nsfwVisible} onSeriesPress={onSeriesPress} />
          )}
          ItemSeparatorComponent={() => <View style={{ height: gap }} />}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: sidePadding, paddingBottom: spacing.xl }}
          onContentSizeChange={(_width, contentHeight) => {
            // Si la lista no llena la pantalla no habrá scroll: se sigue pidiendo hasta llenarla o agotarla.
            if (contentHeight < windowHeight && catalog.hasNext && more === "idle") onLoadMore?.();
          }}
          // F84: al acercarse al final (una pantalla) se pide la página siguiente; con el fallo, solo con «Reintentar».
          onEndReachedThreshold={1}
          onEndReached={() => {
            if (more === "idle") onLoadMore?.();
          }}
          ListFooterComponent={
            catalog.entries.length > 0 ? (
              <View style={styles.listFooter}>
                <CatalogFooter hasNext={catalog.hasNext} more={more} onRetry={onLoadMore} />
              </View>
            ) : null
          }
          ListHeaderComponent={
            <View style={styles.listHeader}>
              {/* F86 (variante B) + F88: barra y lupa de 48×48; el selector de módulo está en la cabecera. */}
              <View style={styles.topRow}>
                <View style={styles.searchWrap}>
                  <TextField
                    placeholder={selectedModule?.searchHint ?? t("discover.search.placeholder")}
                    value={draft}
                    onChangeText={setDraft}
                    onSubmitEditing={() => onSearch?.(draft.trim())}
                    returnKeyType="search"
                    accessibilityLabel={t("discover.search.placeholder")}
                  />
                </View>
                {filterGroups.length > 0 ? (
                  <FocusPressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      activeCount > 0
                        ? t("discover.filter.buttonCount", { count: activeCount })
                        : t("discover.filter.button")
                    }
                    onPress={() => setFiltersOpen(true)}
                    style={[styles.searchButton, activeCount > 0 && styles.searchButtonActive]}
                    testID="discover-filters-button"
                  >
                    <SlidersHorizontal
                      size={iconSize.lg}
                      color={activeCount > 0 ? colors.accent : colors.textSecondary}
                    />
                    {/* F87: contador de activos visible junto al icono. */}
                    {activeCount > 0 ? (
                      <Text style={styles.filterCount} testID="discover-filters-count">
                        {activeCount}
                      </Text>
                    ) : null}
                  </FocusPressable>
                ) : null}
                <FocusPressable
                  accessibilityRole="button"
                  accessibilityLabel={t("discover.search.submit")}
                  onPress={() => onSearch?.(draft.trim())}
                  style={styles.searchButton}
                >
                  <Search size={iconSize.lg} color={colors.textPrimary} />
                </FocusPressable>
              </View>
              <TagFilterSheet
                visible={filtersOpen}
                groups={filterGroups}
                selected={ready.activeFilters}
                onChange={(next) => onApplyFilters?.(next)}
                onClose={() => setFiltersOpen(false)}
              />

              {sections.map((section) => (
                <View key={section.id} style={styles.section}>
                  <SectionHeader
                    title={section.title}
                    {...(section.hasMore
                      ? {
                          actionLabel: t("discover.section.seeMore"),
                          onAction: () => onOpenSection?.(section.id, section.title),
                        }
                      : {})}
                  />
                  {/* T45: virtualizada; las tarjetas `pending` se completan al montarse. */}
                  <FlatList
                    horizontal
                    data={section.entries}
                    keyExtractor={(entry) => entry.seriesId}
                    initialNumToRender={4}
                    windowSize={3}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.rowScroller}
                    renderItem={({ item }) => (
                      <View style={{ width: rowCardWidth(section.entries.length) }}>
                        <DiscoverCard
                          entry={item}
                          nsfwVisible={nsfwVisible}
                          onPress={onSeriesPress}
                        />
                      </View>
                    )}
                  />
                </View>
              ))}

              {showLatest ? (
                <View style={styles.section}>
                  <SectionHeader title={t("discover.section.latest")} />
                  <CoverGrid
                    entries={latest}
                    gap={gap}
                    nsfwVisible={nsfwVisible}
                    onSeriesPress={onSeriesPress}
                  />
                  <MoreRowFooter
                    hasNext={ready.latestMore?.hasNext ?? false}
                    status={rowMore.latest}
                    onLoadMore={() => onLoadMoreRow?.("latest")}
                  />
                </View>
              ) : null}

              {showPopular ? (
                <View style={styles.section}>
                  <SectionHeader title={t("discover.section.popular")} />
                  <CoverGrid
                    entries={popular}
                    gap={gap}
                    nsfwVisible={nsfwVisible}
                    onSeriesPress={onSeriesPress}
                  />
                  <MoreRowFooter
                    hasNext={ready.popularMore?.hasNext ?? false}
                    status={rowMore.popular}
                    onLoadMore={() => onLoadMoreRow?.("popular")}
                  />
                </View>
              ) : null}

              {/* Catálogo paginado (RF-10): con consulta o exploración libre. */}
              <View style={styles.section}>
                <SectionHeader
                  title={ready.section?.title ?? t("discover.section.catalog")}
                  {...(ready.section === undefined
                    ? {}
                    : { actionLabel: t("actions.back"), onAction: onCloseSection })}
                />
                {catalog.entries.length === 0 ? (
                  <EmptyState
                    title={t("state.empty.search.title")}
                    message={t("state.empty.search.message", { query: ready.query || "…" })}
                    actionLabel={t("actions.exploreAgain")}
                    onAction={() => onSearch?.("")}
                    scale="sm"
                  />
                ) : null}
              </View>
            </View>
          }
        />
      </View>
    </CompletionContext.Provider>
  );
}

/** F85: rejilla de portadas (3 columnas, T7: 3 líneas) compartida por filas y catálogo. */
function CoverGrid({
  entries,
  gap,
  nsfwVisible,
  onSeriesPress,
}: {
  entries: readonly DiscoverEntry[];
  gap: number;
  nsfwVisible: boolean;
  onSeriesPress?: ((entry: DiscoverEntry) => void) | undefined;
}) {
  return (
    <View style={{ gap }}>
      {chunk(entries, CATALOG_COLUMNS).map((row, rowIndex) => (
        <CatalogRow
          key={rowIndex}
          row={row}
          nsfwVisible={nsfwVisible}
          onSeriesPress={onSeriesPress}
        />
      ))}
    </View>
  );
}

/** Una fila de la rejilla; la última se rellena para no deformar las tarjetas. */
function CatalogRow({
  row,
  nsfwVisible,
  onSeriesPress,
}: {
  row: readonly DiscoverEntry[];
  nsfwVisible: boolean;
  onSeriesPress?: ((entry: DiscoverEntry) => void) | undefined;
}) {
  return (
    <View style={styles.catalogRow}>
      {row.map((entry) => (
        <View key={entry.seriesId} style={styles.catalogItem}>
          <DiscoverCard entry={entry} nsfwVisible={nsfwVisible} onPress={onSeriesPress} />
        </View>
      ))}
      {Array.from({ length: CATALOG_COLUMNS - row.length }).map((_, i) => (
        <View key={`spacer-${i}`} style={styles.catalogItem} />
      ))}
    </View>
  );
}

/** F85: «Cargar más» de una fila Reciente/Popular (el scroll infinito es del catálogo). */
function MoreRowFooter({
  hasNext,
  status,
  onLoadMore,
}: {
  hasNext: boolean;
  status: DiscoverMoreStatus;
  onLoadMore: () => void;
}) {
  if (status === "loading") {
    return (
      <View style={styles.footerRow}>
        <ActivityIndicator color={colors.textSecondary} />
        <Text style={styles.footerText}>{t("discover.more.loading")}</Text>
      </View>
    );
  }
  if (status === "error") {
    return (
      <View style={styles.footerRow}>
        <Text style={styles.footerText}>{t("discover.more.error")}</Text>
        <Button variant="secondary" label={t("discover.more.retry")} onPress={onLoadMore} />
      </View>
    );
  }
  if (!hasNext) return null;
  return <Button variant="secondary" label={t("discover.more.load")} onPress={onLoadMore} />;
}

/** F84: pie del catálogo con scroll infinito: cargando más, error con reintento o fin de lista. */
function CatalogFooter({
  hasNext,
  more,
  onRetry,
}: {
  hasNext: boolean;
  more: DiscoverMoreStatus;
  onRetry?: (() => void) | undefined;
}) {
  if (more === "error") {
    return (
      <View style={styles.footerRow} testID="discover-more-error">
        <Text style={styles.footerText}>{t("discover.more.error")}</Text>
        <Button variant="secondary" label={t("discover.more.retry")} onPress={onRetry} />
      </View>
    );
  }
  if (more === "loading") {
    return (
      <View style={styles.footerRow} testID="discover-more-loading">
        <ActivityIndicator color={colors.textSecondary} />
        <Text style={styles.footerText}>{t("discover.more.loading")}</Text>
      </View>
    );
  }
  if (!hasNext) {
    return (
      <View style={styles.footerRow} testID="discover-more-end">
        <Text style={styles.footerText}>{t("discover.more.end")}</Text>
      </View>
    );
  }
  return <View style={styles.footerRow} testID="discover-more-idle" />;
}

function DiscoverCard({
  entry,
  nsfwVisible,
  onPress,
}: {
  entry: DiscoverEntry;
  nsfwVisible: boolean;
  onPress?: (entry: DiscoverEntry) => void;
}) {
  const { done, failed, retry } = usePendingCompletion(entry);
  if (entry.pending === true && done === undefined) {
    return <PendingCard failed={failed} onPress={failed ? retry : () => onPress?.(entry)} />;
  }
  const shown = done === undefined ? entry : toEntry(entry.moduleId, done);
  return (
    <LibraryCard
      cover={shown.cover}
      kind={shown.kind === null ? undefined : kindLabel(shown.kind)}
      title={shown.title}
      meta={entryMeta(shown)}
      {...discoverCardMarks(shown)}
      blurCover={blursDiscoverCover(shown, nsfwVisible)}
      onCoverError={(message) => {
        const cover = shown.cover;
        if (cover === undefined) return;
        void resolveErrorReporter().then((reporter) => reportCoverError(reporter, cover, message));
      }}
      accessibilityLabel={shown.title}
      onPress={() => onPress?.(shown)}
    />
  );
}

const styles = themedStyles(() => ({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  stateWrap: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.bg,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  errorScreen: { flex: 1, backgroundColor: colors.bg },
  errorPicker: { alignSelf: "stretch", alignItems: "flex-end", paddingTop: spacing.md },
  searchButtonActive: { borderColor: colors.accent, flexDirection: "row", gap: spacing.xxs },
  filterCount: { ...textStyle(typography.labelSm), color: colors.accent },
  searchButton: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.control,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchWrap: {
    flex: 1,
    minWidth: 0,
  },
  section: {
    gap: spacing.xs,
  },
  listHeader: {
    gap: spacing.lg,
    paddingBottom: spacing.xs,
  },
  listFooter: {
    paddingTop: spacing.xs,
  },
  rowScroller: {
    gap: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  catalogRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  catalogItem: {
    flex: 1 / CATALOG_COLUMNS,
    minWidth: 0,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: touchTarget.min,
    gap: spacing.sm,
  },
  footerText: {
    ...textStyle(typography.labelMd),
    color: colors.textSecondary,
  },
}));
