import { useWindowDimensions, ScrollView, Text, View } from "react-native";
import { FIXTURE_SERIES } from "@ryuunest/test-site";
import {
  breakpoints,
  coverAspectRatio,
  densityLayout,
  dragonNight,
  activeColors,
  layoutForWidth,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from "@ryuunest/ui-tokens";

import Badge from "../components/Badge";
import BottomNav from "../components/BottomNav";
import Button from "../components/Button";
import ChapterRow from "../components/ChapterRow";
import Checkbox from "../components/Checkbox";
import Chip from "../components/Chip";
import ThemeRow from "../components/ThemeRow";
import ChipScroller from "../components/ChipScroller";
import ContinueCard from "../components/ContinueCard";
import CoverCard from "../components/CoverCard";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import FolderCard from "../components/FolderCard";
import UpdateCheckCard from "../components/UpdateCheckCard";
import Header from "../components/Header";
import LoadingState from "../components/LoadingState";
import ReaderPagePlaceholder from "../screens/reader/ReaderPagePlaceholder";
import RecentCard from "../components/RecentCard";
import { carouselCardWidth } from "../components/cardCapacity";
import { RECENT_CARD_WIDTH } from "../components/recentCardStyles";
import ListScreen from "../screens/list/ListScreen";
import SectionHeader from "../components/SectionHeader";
import SettingsRow from "../components/SettingsRow";
import Sheet from "../components/Sheet";
import Switch from "../components/Switch";
import TextField from "../components/TextField";
import type { BottomNavDestination } from "../components/shellStyles";
import { destinationLabel } from "../navigation/routes";
import AppShell from "../shell/AppShell";
import DestinationFrame from "../shell/DestinationFrame";
import HomeScreen from "../screens/home/HomeScreen";
import { SAMPLE_HOME_DATA } from "../screens/home/homeFixtures";
import LibraryCard from "../components/LibraryCard";
import LibraryScreen from "../screens/library/LibraryScreen";
import { SAMPLE_LIBRARY_DATA, type LibraryFilters } from "../screens/library/libraryFixtures";
import ModulePicker from "../components/ModulePicker";
import DiscoverScreen from "../screens/discover/DiscoverScreen";
import PendingCard from "../screens/discover/PendingCard";
import {
  SAMPLE_DISCOVER_MODULES,
  SAMPLE_DISCOVER_VIEW,
  SAMPLE_TAG_FILTERS,
  type DiscoverFilterValues,
} from "../screens/discover/discoverFixtures";
import HoldToConfirm from "../components/HoldToConfirm";
import ModuleRow from "../components/ModuleRow";
import RepoCard from "../components/RepoCard";
import { kindLabel } from "../components/kindLabel";
import SourcesScreen from "../screens/sources/SourcesScreen";
import { INITIAL_SOURCES_FLOW } from "../screens/sources/sourcesFlow";
import {
  EMPTY_SOURCES_DATA,
  SAMPLE_RECOMMENDED,
  SAMPLE_SOURCES_DATA,
} from "../screens/sources/sourcesFixtures";
import SettingsScreen from "../screens/settings/SettingsScreen";
import {
  NO_LOCK_SETTINGS_DATA,
  OFFICIAL_DISMISSED_SETTINGS_DATA,
  SAMPLE_SETTINGS_DATA,
} from "../screens/settings/settingsFixtures";
import OnboardingSample from "../screens/onboarding/OnboardingSample";
import Toast from "../components/Toast";
import ErrorBanner from "../components/ErrorBanner";
import ReportSheet from "../components/ReportSheet";
import UpdatesBanner from "../components/UpdatesBanner";
import CodeChip from "../components/CodeChip";
import ConfirmSheet from "../components/ConfirmSheet";
import DragonTreasure from "../components/DragonTreasure";
import FloatingActionButton from "../components/FloatingActionButton";
import { buildErrorReport, type MediaKind } from "@ryuunest/core";
import SortSheet from "../components/SortSheet";
import ReleaseSheet from "../components/ReleaseSheet";
import { sampleSeriesView } from "../screens/series/seriesFixtures";
import FilterSheet from "../components/FilterSheet";
import TagFilterSheet from "../components/TagFilterSheet";
import SearchBarVariants from "./SearchBarVariants";
import ManageFoldersSheet from "../components/ManageFoldersSheet";
import NewFolderSheet from "../components/NewFolderSheet";
import SaveFolderSheet from "../components/SaveFolderSheet";
import SeriesMenuSheet from "../components/SeriesMenuSheet";
import ErrorDialog from "../components/ErrorDialog";
import LogEventRow from "../components/LogEventRow";
import ArtistCard from "../components/ArtistCard";
import type { Artist } from "../about/artists";
import DiagnosticsScreen from "../screens/settings/diagnostics/DiagnosticsScreen";
import { INITIAL_DIAGNOSTICS_FLOW } from "../screens/settings/diagnostics/diagnosticsFlow";
import { eventLevel } from "../screens/settings/diagnostics/diagnosticsView";
import DiagnosticsSample from "../screens/settings/diagnostics/DiagnosticsSample";
import AboutScreen from "../screens/settings/about/AboutScreen";
import {
  BADGE_LABEL_KEYS,
  INCOMPATIBLE_LABEL_KEY,
  PERMISSION_LABEL_KEYS,
  ROW_ACTION_KEYS,
  modulePermissions,
  moduleRowAction,
  moduleStatusBadges,
} from "../screens/sources/sourcesView";
import { Flame, History } from "../icons";

import { COMPONENT_STATES } from "./registry";
import { t } from "../i18n";

/**
 * F05 — galería de componentes (pantalla solo de desarrollo, Regla 3 y 5 de
 * `AGENTS.md`). Muestra los tokens aplicados y los datos de ejemplo únicos;
 * la sección de componentes nace vacía y la llenan F06/F07/F08.
 *
 * Sin literales: todo color, tamaño, espaciado y radio sale de `ui-tokens`.
 */

const colors = activeColors;

type ColorName = keyof ThemeColors;
const colorNames = Object.keys(colors) as ColorName[];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function ColorSwatch({ name }: { name: ColorName }) {
  return (
    <View style={styles.row}>
      <View style={[styles.swatch, { backgroundColor: colors[name] }]} />
      <Text style={styles.itemName}>{name}</Text>
      <Text style={styles.itemValue}>{colors[name]}</Text>
    </View>
  );
}

function TypeSample({ name }: { name: keyof typeof typography }) {
  const style = typography[name];
  return (
    <View style={styles.row}>
      <Text style={styles.itemName}>{name}</Text>
      <Text style={styles.itemValue}>
        {style.fontFamily} {style.fontSize}/{style.lineHeight}
      </Text>
    </View>
  );
}

/** F17: capítulo de ejemplo con dos releases (fixture «dragon-de-ceniza», cap. 1). */
const GALLERY_RELEASES = sampleSeriesView().details.chapters[0]?.releases ?? [];

export default function GalleryScreen() {
  const [previewDestination, setPreviewDestination] = useState<BottomNavDestination>("home");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportDetails, setReportDetails] = useState("");
  const [reportLog, setReportLog] = useState(false);
  const [reportFailed, setReportFailed] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  // F93: «Gestionar carpetas» con carpetas propias, sin ellas y la hoja de edición.
  const [manageOpen, setManageOpen] = useState<"list" | "empty" | "edit" | null>(null);
  const [seriesMenuOpen, setSeriesMenuOpen] = useState(false);
  const [saveSheet, setSaveSheet] = useState<"with" | "without" | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [tagFilterOpen, setTagFilterOpen] = useState(false);
  const [tagFilters, setTagFilters] = useState<DiscoverFilterValues>({ genre: ["horror"] });
  const [sortOpen, setSortOpen] = useState(false);
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [releaseId, setReleaseId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<LibraryFilters["order"]>("lastRead");
  const [filterKinds, setFilterKinds] = useState<MediaKind[]>(["manhwa"]);
  const [filterModules, setFilterModules] = useState<string[]>([]);
  const [filterNsfw, setFilterNsfw] = useState(false);
  const { width } = useWindowDimensions();
  const screen = layoutForWidth(width);
  const density = densityLayout("comfortable", width);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: screen.margin }]}
    >
      <Text style={styles.title}>{t("gallery.title")}</Text>
      <Text style={styles.subtitle}>
        {t("gallery.subtitle", {
          breakpoint: screen.breakpoint,
          margin: screen.margin,
          gap: screen.gap,
          fontScale: density.fontScale,
        })}
      </Text>

      <Section title={t("gallery.section.colors")}>
        {colorNames.map((name) => (
          <ColorSwatch key={name} name={name} />
        ))}
      </Section>

      <Section title={t("gallery.section.typography")}>
        {(Object.keys(typography) as (keyof typeof typography)[]).map((name) => (
          <TypeSample key={name} name={name} />
        ))}
      </Section>

      <Section title={t("gallery.section.spacing")}>
        {Object.entries(spacing).map(([name, value]) => (
          <View key={name} style={styles.row}>
            <Text style={styles.itemName}>{name}</Text>
            <Text style={styles.itemValue}>{value}</Text>
            <View style={[styles.spacingBar, { width: value }]} />
          </View>
        ))}
      </Section>

      <Section title={t("gallery.section.radii")}>
        {Object.entries(radii).map(([name, value]) => (
          <View key={name} style={styles.row}>
            <Text style={styles.itemName}>{name}</Text>
            <Text style={styles.itemValue}>{value}</Text>
          </View>
        ))}
      </Section>

      <Section title={t("gallery.section.layout")}>
        <Text style={styles.body}>
          {t("gallery.section.layoutSummary", {
            mobileMax: breakpoints.mobileMax,
            tabletMax: breakpoints.tabletMax,
            rail: breakpoints.desktopRail,
          })}
        </Text>
      </Section>

      <Section title={t("gallery.section.icons")}>
        <Text style={styles.body}>{t("gallery.section.iconsSource")}</Text>
      </Section>

      <Section title={t("gallery.section.covers")}>
        {FIXTURE_SERIES.map((series) => (
          <View key={series.id} style={styles.row}>
            <View style={styles.cover} />
            <View style={styles.coverText}>
              <Text style={styles.itemName}>{series.id}</Text>
              <Text style={styles.itemValue}>{series.title}</Text>
            </View>
          </View>
        ))}
      </Section>

      <Section title={t("gallery.section.components")}>
        <Text style={styles.muted}>
          {t("gallery.states", { list: COMPONENT_STATES.join(" · ") })}
        </Text>

        <Text style={styles.groupLabel}>{t("gallery.component.button")}</Text>
        <View style={styles.componentColumn}>
          <Button label={t("gallery.button.primary")} />
          <Button label={t("gallery.button.secondary")} variant="secondary" />
          <Button label={t("gallery.button.destructive")} variant="destructive" />
          <Button label={t("gallery.button.disabled")} disabled />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.textField")}</Text>
        <TextField placeholder={t("gallery.field.placeholder")} />

        <Text style={styles.groupLabel}>{t("gallery.component.checkbox")}</Text>
        <View style={styles.row}>
          <Checkbox checked={false} />
          <Checkbox checked />
          <Checkbox radio checked={false} />
          <Checkbox radio checked />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.chip")}</Text>
        <View style={styles.row}>
          <Chip label={t("gallery.chip.inactive")} />
          <Chip label={t("gallery.chip.selected")} selected />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.themeRow")}</Text>
        <View style={styles.column}>
          <ThemeRow theme={dragonNight} />
          <ThemeRow theme={dragonNight} selected />
          <ThemeRow theme={{ ...dragonNight, name: "Noche azul" }} imported />
          <ThemeRow theme={dragonNight} disabled />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.chipScroller")}</Text>
        <ChipScroller contentContainerStyle={styles.chipScrollerRow}>
          {[1, 2, 3].map((n) => (
            <Chip key={n} label={t("gallery.chipScroller.few", { n })} selected={n === 1} />
          ))}
        </ChipScroller>
        <ChipScroller contentContainerStyle={styles.chipScrollerRow}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <Chip key={n} label={t("gallery.chipScroller.item", { n })} selected={n === 1} />
          ))}
        </ChipScroller>

        <Text style={styles.groupLabel}>{t("gallery.component.badge")}</Text>
        <View style={styles.row}>
          <Badge label={t("gallery.badge.manhwa")} />
          <Badge label={t("gallery.badge.inProgress")} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.coverCard")}</Text>
        <View style={styles.row}>
          <View style={styles.coverWrap}>
            <CoverCard />
          </View>
          <View style={styles.coverWrap}>
            <CoverCard progress={0.42} />
          </View>
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.chapterRow")}</Text>
        <View style={styles.componentColumn}>
          <ChapterRow
            title={t("gallery.chapter.title", { number: 1 })}
            hint={t("gallery.chapter.hint")}
          />
          <ChapterRow
            title={t("gallery.chapter.title", { number: 2 })}
            state="in-progress"
            percent={42}
          />
          <ChapterRow title={t("gallery.chapter.title", { number: 3 })} state="completed" />
          {/* Con el ojo, en sus dos acciones. */}
          <ChapterRow
            title={t("gallery.chapter.title", { number: 4 })}
            onToggleRead={() => undefined}
          />
          <ChapterRow
            title={t("gallery.chapter.title", { number: 5 })}
            state="completed"
            onToggleRead={() => undefined}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.header")}</Text>
        <Header title={t("nav.library")} />
        <Header title={t("nav.library")} onSearch={() => undefined} />

        <Text style={styles.groupLabel}>{t("gallery.component.bottomNav")}</Text>
        <BottomNav active="library" />
        <Text style={styles.muted}>{t("gallery.button.disabled")}</Text>
        <BottomNav active="library" disabled />
        <BottomNav active="home" dots={["sources"]} />

        <Text style={styles.groupLabel}>{t("gallery.component.sideRail")}</Text>
        <View testID="gallery-side-rail">
          <BottomNav variant="rail" active="library" />
        </View>
        <Text style={styles.muted}>{t("gallery.button.disabled")}</Text>
        <BottomNav variant="rail" active="library" disabled />
        <BottomNav variant="rail" active="home" dots={["sources"]} />

        <Text style={styles.groupLabel}>{t("gallery.component.settingsRow")}</Text>
        <SettingsRow label={t("gallery.settings.label")} hint={t("gallery.settings.value")} />

        <Text style={styles.groupLabel}>{t("gallery.component.switch")}</Text>
        <View style={styles.row}>
          <Switch
            value={false}
            accessibilityLabel={t("gallery.switch.off")}
            onValueChange={() => {}}
          />
          <Switch value accessibilityLabel={t("gallery.switch.on")} onValueChange={() => {}} />
          <Switch
            value
            disabled
            accessibilityLabel={t("gallery.button.disabled")}
            onValueChange={() => {}}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.sheet")}</Text>
        <Sheet>
          <Text style={styles.body}>{t("gallery.sheet.body")}</Text>
        </Sheet>

        <Text style={styles.groupLabel}>{t("gallery.component.emptyState")}</Text>
        <EmptyState
          title={t("state.empty.library.title")}
          message={t("state.empty.library.message")}
          actionLabel={t("actions.addRepository")}
        />

        <Text style={styles.groupLabel}>{t("gallery.component.emptySearch")}</Text>
        <EmptyState
          title={t("state.empty.search.title")}
          message={t("state.empty.search.message", { query: FIXTURE_SERIES[0].title })}
          actionLabel={t("actions.exploreAgain")}
        />

        <Text style={styles.groupLabel}>{t("gallery.component.errorState")}</Text>
        <ErrorState
          title={t("state.error.module.title")}
          message={t("state.error.module.message")}
          detail={{
            module: "m-ejemplo",
            url: "https://sitio-falso.test/listado?page=2",
            code: "PARSE",
            selector: ".lista .item",
          }}
          retryLabel={t("actions.retry")}
          detailLabel={t("actions.showDetail")}
        />

        {/* Bloqueo del sitio con filtros puestos: reintentar o limpiarlos. */}
        <ErrorState
          title={t("state.error.blocked.title")}
          message={t("state.error.blocked.message")}
          detail={{ code: "BLOCKED" }}
          retryLabel={t("actions.retry")}
          secondaryLabel={t("discover.error.clearFilters")}
          detailLabel={t("actions.showDetail")}
        />

        <Text style={styles.groupLabel}>{t("gallery.component.loadingState")}</Text>
        <LoadingState
          title={t("state.loading.title")}
          message={t("state.loading.message", { page: 2, total: 5 })}
        />

        <Text style={styles.groupLabel}>{t("gallery.component.readerPagePlaceholder")}</Text>
        <View style={styles.placeholderRow}>
          {(["idle", "queued", "loading"] as const).map((status, index) => (
            <ReaderPagePlaceholder
              key={status}
              pageNumber={index + 1}
              status={status}
              width={spacing["2xl"] * 2}
              height={spacing["2xl"] * 3}
            />
          ))}
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.appShell")}</Text>
        <AppShell section={destinationLabel(previewDestination)} style={styles.shellPreview}>
          <DestinationFrame destination={previewDestination} />
          <BottomNav active={previewDestination} onSelect={setPreviewDestination} />
        </AppShell>
        <AppShell section={t("nav.home")} style={styles.shellPreview}>
          <LoadingState
            title={t("state.loading.title")}
            message={t("state.loading.message", { page: 2, total: 5 })}
          />
          <BottomNav active="home" disabled />
        </AppShell>
        <AppShell section={t("nav.discover")} style={styles.shellErrorPreview}>
          <ErrorState
            title={t("state.error.module.title")}
            message={t("state.error.module.message")}
            retryLabel={t("actions.retry")}
            detailLabel={t("actions.showDetail")}
            detail={{ code: "PARSE" }}
          />
          <BottomNav active="discover" />
        </AppShell>
        <Text style={styles.groupLabel}>{t("gallery.component.destinationFrame")}</Text>
        <DestinationFrame destination="sources" />

        <Text style={styles.groupLabel}>{t("gallery.component.sectionHeader")}</Text>
        <View style={styles.componentColumn}>
          <SectionHeader title={t("home.section.continue")} icon={Flame} />
          <SectionHeader
            title={t("home.section.recent")}
            icon={History}
            actionLabel={t("home.action.seeAll")}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.continueCard")}</Text>
        <ContinueCard
          kind={t("gallery.badge.manhwa")}
          title="El dragón de ceniza"
          meta="Crónicas de Alden · En emisión"
          chapter="Cap. 41"
          pageIndex={11}
          pageTotal={38}
          actionLabel={t("home.action.continueChapter", { number: 41 })}
        />

        <Text style={styles.groupLabel}>{t("gallery.component.recentCard")}</Text>
        <View style={styles.row}>
          <RecentCard
            kind={t("gallery.badge.manhwa")}
            title="Sombras de Arcano"
            chapter="Cap. 24"
            progress={0.78}
          />
          <RecentCard
            kind={t("kind.manga")}
            title="La forja perdida"
            chapter="Cap. 52"
            progress={0.1}
          />
          <RecentCard kind={t("kind.manga")} title="Guardián del nido sin progreso" />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.recentCarousel")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: screen.gap }}>
          {SAMPLE_HOME_DATA.recent.concat(SAMPLE_HOME_DATA.recent).map((item, index) => (
            <RecentCard
              key={`${item.seriesId}-${index}`}
              kind={item.kind ?? undefined}
              title={item.title}
              chapter={item.chapterLabel}
              width={carouselCardWidth({
                available: width - 2 * screen.margin,
                gap: screen.gap,
                minCardWidth: RECENT_CARD_WIDTH,
                itemCount: SAMPLE_HOME_DATA.recent.length * 2,
              })}
            />
          ))}
        </ScrollView>

        <Text style={styles.groupLabel}>{t("gallery.component.listScreen")}</Text>
        <View style={styles.shellPreview}>
          <ListScreen
            title={t("home.section.recent")}
            items={SAMPLE_HOME_DATA.recent}
            emptyTitle={t("list.empty.recent")}
            emptyActionLabel={t("actions.addRepository")}
          />
        </View>
        <Text style={styles.groupLabel}>{t("gallery.component.listScreenEmpty")}</Text>
        <View style={styles.shellPreview}>
          <ListScreen
            title={t("home.section.recent")}
            items={[]}
            emptyTitle={t("list.empty.recent")}
            emptyActionLabel={t("actions.addRepository")}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.folderCard")}</Text>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <FolderCard name="Favoritos Épicos" description="Fantasía y Aventuras" count={24} />
          </View>
          <View style={{ flex: 1 }}>
            <FolderCard
              name="Lectura Nocturna"
              description="Atmósfera y Misterio"
              count={14}
              dynamic
            />
          </View>
        </View>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <FolderCard name={t("library.folder.gems")} kind="gems" count={48} selected />
          </View>
          <View style={{ flex: 1 }}>
            <FolderCard name={t("library.folder.favorites")} kind="favorites" count={0} />
          </View>
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.homeScreen")}</Text>
        <View style={styles.shellPreview}>
          <HomeScreen data={SAMPLE_HOME_DATA} />
        </View>
        <Text style={styles.groupLabel}>{t("gallery.component.homeScreenEmpty")}</Text>
        <View style={styles.shellPreview}>
          <HomeScreen />
        </View>
        <Text style={styles.groupLabel}>{t("gallery.component.homeScreenFoldersOnly")}</Text>
        <View style={styles.shellPreview}>
          <HomeScreen data={{ ...SAMPLE_HOME_DATA, continueReading: null, recent: [] }} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.libraryCard")}</Text>
        <View style={styles.row}>
          <View style={styles.libraryCardWrap}>
            <LibraryCard kind={t("kind.manhwa")} title="El dragón de ceniza" progress={0.29} />
          </View>
          <View style={styles.libraryCardWrap}>
            <LibraryCard
              kind={t("kind.manga")}
              title="La forja perdida de las estrellas del norte"
            />
          </View>
          <View style={styles.libraryCardWrap}>
            <LibraryCard kind={t("kind.comic")} title="Noche de ámbar" />
          </View>
        </View>
        {/* Fila propia: la cuadrícula real es de 3 columnas (la 4.ª tarjeta apretaba las insignias). */}
        <View style={styles.row}>
          <View style={styles.libraryCardWrap}>
            <LibraryCard kind={t("kind.manga")} title="Sombras de medianoche" progress={0.5} nsfw />
          </View>
          <View style={styles.libraryCardWrap} />
          <View style={styles.libraryCardWrap} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.pendingCard")}</Text>
        <View style={styles.row}>
          <View style={styles.libraryCardWrap}>
            <PendingCard failed={false} onPress={() => {}} />
          </View>
          <View style={styles.libraryCardWrap}>
            <PendingCard failed onPress={() => {}} />
          </View>
          <View style={styles.libraryCardWrap} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.libraryScreen")}</Text>
        <View style={styles.shellPreview}>
          <LibraryScreen
            data={SAMPLE_LIBRARY_DATA}
            virtualize={false}
            onCreateFolder={async () => null}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.modulePicker")}</Text>
        <View style={styles.row}>
          <ModulePicker
            modules={SAMPLE_DISCOVER_MODULES.map(({ id, name }) => ({ id, name }))}
            selectedId="m-ejemplo-a"
            onSelect={() => {}}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.discoverScreen")}</Text>
        <View style={styles.shellPreview}>
          <DiscoverScreen view={SAMPLE_DISCOVER_VIEW} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.repoCard")}</Text>
        <View style={styles.componentColumn}>
          <RepoCard
            name={SAMPLE_SOURCES_DATA.repos[0]?.name ?? ""}
            url={SAMPLE_SOURCES_DATA.repos[0]?.url ?? ""}
            meta={t("sources.repo.modules", { count: 6 })}
            syncLabel={t("sources.repo.sync")}
            removeLabel={t("sources.removeRepo.submit")}
            removeAccessibilityLabel={t("sources.repo.remove")}
          />
          <RepoCard
            name={SAMPLE_SOURCES_DATA.repos[0]?.name ?? ""}
            url={SAMPLE_SOURCES_DATA.repos[0]?.url ?? ""}
            syncLabel={t("sources.repo.sync")}
            syncing
            removeLabel={t("sources.removeRepo.submit")}
            removeAccessibilityLabel={t("sources.repo.remove")}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.moduleRow")}</Text>
        <View style={styles.componentColumn}>
          {SAMPLE_SOURCES_DATA.modules.slice(0, 3).map((module) => (
            <ModuleRow
              key={module.id}
              name={module.name}
              nsfw={module.nsfw}
              meta={t("sources.module.meta", {
                kind: module.kinds.map(kindLabel).join(", "),
                lang: module.lang,
                version: module.version,
              })}
              badges={moduleStatusBadges(module).map((badge) => t(BADGE_LABEL_KEYS[badge]))}
              permissions={modulePermissions(module).map((permission) =>
                t(PERMISSION_LABEL_KEYS[permission]),
              )}
              {...(module.lastError === undefined ? {} : { error: module.lastError })}
              actionLabel={t(ROW_ACTION_KEYS[moduleRowAction(module)])}
            />
          ))}
          <ModuleRow
            testID="gallery-module-row-nsfw"
            name={t("gallery.moduleRow.nsfwName")}
            meta={t("gallery.moduleRow.nsfwMeta")}
            badges={[t(BADGE_LABEL_KEYS.nsfw)]}
            nsfw
          />
          {SAMPLE_SOURCES_DATA.incompatible?.slice(0, 1).map((item) => (
            <ModuleRow
              key={item.id}
              name={item.name}
              meta={t(INCOMPATIBLE_LABEL_KEY)}
              hint={item.reason}
            />
          ))}
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.holdToConfirm")}</Text>
        <View style={styles.componentColumn}>
          <HoldToConfirm
            label={t("gallery.holdToConfirm.label")}
            holdingLabel={t("sources.install.holding")}
            onConfirm={() => {}}
          />
          <HoldToConfirm
            label={t("gallery.holdToConfirm.label")}
            holdingLabel={t("sources.install.holding")}
            onConfirm={() => {}}
            disabled
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.sheetModal")}</Text>
        <Sheet>
          <Text style={styles.body}>{t("sources.uninstall.message")}</Text>
        </Sheet>

        <Text style={styles.groupLabel}>{t("gallery.component.sourcesScreen")}</Text>
        <View style={styles.shellPreview}>
          <SourcesScreen
            view={{ status: "ready", data: SAMPLE_SOURCES_DATA }}
            flow={INITIAL_SOURCES_FLOW}
            controller={null}
            recommended={{ status: "ready", repos: SAMPLE_RECOMMENDED }}
          />
        </View>
        <View style={styles.shellPreview}>
          <SourcesScreen
            view={{ status: "ready", data: SAMPLE_SOURCES_DATA }}
            flow={INITIAL_SOURCES_FLOW}
            controller={null}
            recommended={{ status: "ready", repos: SAMPLE_RECOMMENDED }}
            notice={t("sources.uninstall.done")}
            noticeKind="info"
          />
        </View>
        <View style={styles.shellPreview}>
          <SourcesScreen
            view={{
              status: "ready",
              data: { ...EMPTY_SOURCES_DATA, officialRepoDismissed: true },
            }}
            flow={INITIAL_SOURCES_FLOW}
            controller={null}
            recommended={{ status: "offline" }}
          />
        </View>
        <View style={styles.shellPreview}>
          <SourcesScreen
            view={{ status: "ready", data: EMPTY_SOURCES_DATA }}
            flow={INITIAL_SOURCES_FLOW}
            controller={null}
            recommended={{ status: "ready", repos: [] }}
          />
        </View>
        <View style={styles.shellPreview}>
          <SourcesScreen
            view={{ status: "ready", data: EMPTY_SOURCES_DATA }}
            flow={INITIAL_SOURCES_FLOW}
            controller={null}
            recommended={{ status: "loading" }}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.settingsScreen")}</Text>
        <View style={styles.settingsPreview}>
          <SettingsScreen
            view={{ status: "ready", data: SAMPLE_SETTINGS_DATA }}
            onToggleProtection={() => {}}
            onRestoreOfficialRepo={() => {}}
          />
        </View>
        <View style={styles.settingsPreview}>
          <SettingsScreen
            view={{ status: "ready", data: NO_LOCK_SETTINGS_DATA }}
            onToggleProtection={() => {}}
            onRestoreOfficialRepo={() => {}}
          />
        </View>
        <View style={styles.settingsPreview}>
          <SettingsScreen
            view={{ status: "ready", data: OFFICIAL_DISMISSED_SETTINGS_DATA }}
            onToggleProtection={() => {}}
            onRestoreOfficialRepo={() => {}}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.updateNotices")}</Text>
        <View style={styles.componentColumn}>
          <Toast
            severity="neutral"
            message={t("updates.toast.app", { version: "9.9.9" })}
            actionLabel={t("sources.updates.banner.view")}
            onClose={() => undefined}
          />
          <UpdateCheckCard version="1.0.0" enabled status={{ kind: "idle" }} />
          <UpdateCheckCard version="1.0.0" enabled={false} status={{ kind: "checking" }} />
          <UpdateCheckCard version="1.0.0" enabled status={{ kind: "current" }} />
          <UpdateCheckCard
            version="1.0.0"
            enabled
            status={{ kind: "available", version: "9.9.9" }}
          />
          <UpdateCheckCard version="1.0.0" enabled status={{ kind: "error" }} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.onboardingScreen")}</Text>
        <View style={styles.onboardingPreview}>
          <OnboardingSample />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.toast")}</Text>
        <View style={styles.componentColumn}>
          <Toast
            message={t("gallery.toast.message")}
            severity="info"
            actionLabel={t("gallery.toast.action")}
            onAction={() => {}}
            onClose={() => {}}
          />
          <Toast message={t("gallery.toast.message")} severity="error" onClose={() => {}} />
          <Toast
            testID="gallery-toast-long"
            message={t("gallery.toast.long")}
            severity="warning"
            actionLabel={t("gallery.toast.action")}
            onAction={() => {}}
            onClose={() => {}}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.codeChip")}</Text>
        <View style={styles.row}>
          <CodeChip code="TIMEOUT" severity="error" />
          <CodeChip code="BLOCKED" severity="warning" />
          <CodeChip code="OK" severity="info" />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.errorBanner")}</Text>
        <ErrorBanner
          title={t("gallery.banner.title")}
          message={t("gallery.banner.message")}
          code="NETWORK"
          detail={{
            module: "m-ejemplo",
            url: "https://sitio-falso.test/listado?page=2",
            code: "NETWORK",
          }}
          actionLabel={t("actions.retry")}
          detailLabel={t("actions.showDetail")}
          onReport={() => setReportOpen(true)}
          onAction={() => {}}
        />

        <Text style={styles.groupLabel}>{t("gallery.component.updatesBanner")}</Text>
        <View style={styles.componentColumn}>
          <UpdatesBanner count={1} onView={() => {}} />
          <UpdatesBanner count={3} onView={() => {}} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.errorDialog")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.dialog.show")}
            testID="gallery-show-error-dialog"
            onPress={() => setDialogOpen(true)}
          />
          <ErrorDialog
            testID="gallery-error-dialog"
            visible={dialogOpen}
            animated={false}
            title={t("gallery.dialog.title")}
            message={t("gallery.dialog.message")}
            code="INVALID"
            detail={{ code: "INVALID" }}
            detailLabel={t("actions.showTechnicalDetail")}
            retryLabel={t("actions.retry")}
            onRetry={() => {}}
            onClose={() => setDialogOpen(false)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.confirmSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.confirm.show")}
            testID="gallery-show-confirm"
            onPress={() => setConfirmOpen(true)}
          />
          <ConfirmSheet
            visible={confirmOpen}
            animated={false}
            title={t("settings.backup.replace.title")}
            message={t("settings.backup.replace.message")}
            subject={t("gallery.confirm.subject")}
            confirmLabel={t("settings.backup.replace.confirm")}
            onConfirm={() => setConfirmOpen(false)}
            onCancel={() => setConfirmOpen(false)}
            testID="gallery-confirm"
            confirmTestID="gallery-confirm-submit"
            cancelTestID="gallery-confirm-cancel"
          />
          <Button
            variant="secondary"
            label={t("gallery.confirm.showChallenge")}
            testID="gallery-show-challenge"
            onPress={() => setChallengeOpen(true)}
          />
          {/* F100: variante sin icono (abrir el navegador de verificación). */}
          <ConfirmSheet
            visible={challengeOpen}
            animated={false}
            title={t("challenge.confirm.title")}
            message={t("challenge.confirm.message", { host: "m440.in" })}
            subject="m440.in"
            confirmLabel={t("challenge.confirm.action")}
            confirmIcon={null}
            onConfirm={() => setChallengeOpen(false)}
            onCancel={() => setChallengeOpen(false)}
            testID="gallery-challenge"
          />
        </View>

        {/* F103: hoja «Mandar reporte»; «Enviar» aquí solo muestra el estado de fallo. */}
        <Text style={styles.groupLabel}>{t("gallery.component.report")}</Text>
        <Button
          variant="secondary"
          label={t("gallery.report.show")}
          testID="gallery-show-report"
          onPress={() => setReportOpen(true)}
        />
        <ReportSheet
          visible={reportOpen}
          preview={buildErrorReport({
            code: "TIMEOUT",
            message: "Sin respuesta tras 30123 ms en https://sitio-falso.test/capitulo/3",
            moduleId: "m-ejemplo",
            moduleVersion: "0.2.1",
            appVersion: "1.0.0",
            platform: "android 34",
            date: "2026-11-27T22:00:00.000Z",
            details: reportDetails,
            log: reportLog ? ["2026-11-27 21:59 [error] TIMEOUT: Sin respuesta"] : [],
          })}
          details={reportDetails}
          onDetailsChange={setReportDetails}
          includeLog={reportLog}
          onIncludeLogChange={setReportLog}
          sendFailed={reportFailed}
          onSend={() => setReportFailed(true)}
          onCopy={() => setReportCopied(true)}
          copied={reportCopied}
          onSearchExisting={() => undefined}
          onClose={() => {
            setReportOpen(false);
            setReportFailed(false);
            setReportCopied(false);
          }}
        />

        <Text style={styles.groupLabel}>{t("gallery.component.floatingButton")}</Text>
        <View style={styles.row}>
          <FloatingActionButton accessibilityLabel={t("library.folder.new.fab")} />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.newFolderSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.newFolder.show")}
            testID="gallery-show-new-folder"
            onPress={() => setNewFolderOpen(true)}
          />
          <NewFolderSheet
            visible={newFolderOpen}
            existingNames={SAMPLE_LIBRARY_DATA.folders.map((folder) => folder.name)}
            availableTags={SAMPLE_LIBRARY_DATA.tags}
            onSubmit={async () => null}
            onClose={() => setNewFolderOpen(false)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.manageFoldersSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.manageFolders.show")}
            testID="gallery-show-manage-folders"
            onPress={() => setManageOpen("list")}
          />
          <Button
            variant="secondary"
            label={t("gallery.manageFolders.showEmpty")}
            testID="gallery-show-manage-folders-empty"
            onPress={() => setManageOpen("empty")}
          />
          <Button
            variant="secondary"
            label={t("gallery.manageFolders.showEdit")}
            testID="gallery-show-edit-folder"
            onPress={() => setManageOpen("edit")}
          />
          <ManageFoldersSheet
            visible={manageOpen === "list" || manageOpen === "empty"}
            folders={SAMPLE_LIBRARY_DATA.folders.filter(
              (folder) =>
                folder.kind !== "gems" && (manageOpen === "list" || folder.kind !== undefined),
            )}
            onEdit={() => setManageOpen("edit")}
            onDelete={() => setManageOpen(null)}
            onClose={() => setManageOpen(null)}
          />
          {manageOpen === "edit" ? (
            <NewFolderSheet
              visible
              folder={{ name: SAMPLE_LIBRARY_DATA.folders[1]?.name ?? "", tags: ["Acción"] }}
              existingNames={[]}
              availableTags={SAMPLE_LIBRARY_DATA.tags}
              onSubmit={async () => null}
              onClose={() => setManageOpen(null)}
            />
          ) : null}
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.seriesMenu")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.seriesMenu.show")}
            testID="gallery-show-series-menu"
            onPress={() => setSeriesMenuOpen(true)}
          />
          <SeriesMenuSheet
            visible={seriesMenuOpen}
            title={SAMPLE_LIBRARY_DATA.series[0]?.title ?? ""}
            folders={SAMPLE_LIBRARY_DATA.folders.filter((folder) => folder.kind !== "gems")}
            currentFolderId={SAMPLE_LIBRARY_DATA.series[0]?.folderId ?? null}
            inFavorites={false}
            onMove={() => setSeriesMenuOpen(false)}
            onMoveAndCreate={() => setSeriesMenuOpen(false)}
            onAddToFavorites={() => setSeriesMenuOpen(false)}
            onRemove={() => setSeriesMenuOpen(false)}
            onClose={() => setSeriesMenuOpen(false)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.saveSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.saveSheet.withFolders")}
            testID="gallery-show-save-sheet"
            onPress={() => setSaveSheet("with")}
          />
          <Button
            variant="secondary"
            label={t("gallery.saveSheet.withoutFolders")}
            testID="gallery-show-save-sheet-empty"
            onPress={() => setSaveSheet("without")}
          />
          <SaveFolderSheet
            visible={saveSheet !== null}
            options={[
              { id: "gems", name: t("library.folder.gems") },
              { id: "1", name: t("library.folder.favorites") },
              ...(saveSheet === "with"
                ? SAMPLE_LIBRARY_DATA.folders
                    .filter((f) => f.kind === undefined)
                    .map((f) => ({ id: f.id, name: f.name }))
                : []),
            ]}
            currentId="gems"
            onSelect={() => setSaveSheet(null)}
            onCreate={() => setSaveSheet(null)}
            onClose={() => setSaveSheet(null)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.filterSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.filterSheet.show")}
            testID="gallery-show-filter-sheet"
            onPress={() => setFilterOpen(true)}
          />
          <FilterSheet
            visible={filterOpen}
            kinds={filterKinds}
            moduleIds={filterModules}
            onlyNsfw={filterNsfw}
            sources={SAMPLE_LIBRARY_DATA.sources}
            onChange={(patch) => {
              if (patch.kinds !== undefined) setFilterKinds(patch.kinds);
              if (patch.moduleIds !== undefined) setFilterModules(patch.moduleIds);
              if (patch.onlyNsfw !== undefined) setFilterNsfw(patch.onlyNsfw);
            }}
            onClose={() => setFilterOpen(false)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.tagFilterSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.tagFilterSheet.show")}
            testID="gallery-show-tag-filter-sheet"
            onPress={() => setTagFilterOpen(true)}
          />
          <TagFilterSheet
            visible={tagFilterOpen}
            groups={SAMPLE_TAG_FILTERS}
            selected={tagFilters}
            onChange={setTagFilters}
            onClose={() => setTagFilterOpen(false)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.searchVariants")}</Text>
        <SearchBarVariants />

        <Text style={styles.groupLabel}>{t("gallery.component.sortSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.sortSheet.show")}
            testID="gallery-show-sort-sheet"
            onPress={() => setSortOpen(true)}
          />
          <SortSheet
            visible={sortOpen}
            order={sortOrder}
            onSelect={(order) => {
              setSortOrder(order);
              setSortOpen(false);
            }}
            onClose={() => setSortOpen(false)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.releaseSheet")}</Text>
        <View style={styles.componentColumn}>
          <Button
            variant="secondary"
            label={t("gallery.releaseSheet.show")}
            testID="gallery-show-release-sheet"
            onPress={() => setReleaseOpen(true)}
          />
          <ReleaseSheet
            visible={releaseOpen}
            releases={GALLERY_RELEASES}
            currentId={releaseId ?? GALLERY_RELEASES[0]?.id ?? null}
            onSelect={(release) => {
              setReleaseId(release.id);
              setReleaseOpen(false);
            }}
            onClose={() => setReleaseOpen(false)}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.searchEmpty")}</Text>
        <View style={styles.componentColumn}>
          <EmptyState
            illustration={<DragonTreasure />}
            title={t("library.empty.search.title")}
            message={t("library.empty.search.message", { query: FIXTURE_SERIES[0].title })}
            actionLabel={t("library.empty.search.action")}
            scale="sm"
          />
          <EmptyState
            illustration={<DragonTreasure />}
            title={t("library.empty.filters.title")}
            message={t("library.empty.filters.message")}
            actionLabel={t("library.empty.filters.action")}
            scale="sm"
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.logEventRow")}</Text>
        <View style={styles.componentColumn}>
          {(["error", "warn", "info"] as const).map((level, index) => {
            const view = eventLevel(level);
            return (
              <LogEventRow
                key={level}
                levelLabel={view.label}
                tone={view.tone}
                code={`gallery.${level}`}
                message={t("gallery.banner.message")}
                when={t("diagnostics.when.today", { time: "14:32" })}
                detailLines={[{ label: "módulo", value: "m-ejemplo" }]}
                expanded={index === 0}
                showDetailLabel={t("diagnostics.detail.show")}
                hideDetailLabel={t("diagnostics.detail.hide")}
              />
            );
          })}
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.diagnosticsScreen")}</Text>
        <View style={styles.settingsPreview}>
          <DiagnosticsSample />
        </View>
        <View style={styles.settingsPreview}>
          <DiagnosticsScreen
            view={{ status: "ready", events: [] }}
            flow={INITIAL_DIAGNOSTICS_FLOW}
            controller={null}
          />
        </View>

        <Text style={styles.groupLabel}>{t("gallery.component.artistCard")}</Text>
        <View style={styles.componentColumn}>
          {SAMPLE_ARTISTS.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} testID={`gallery-artist-${artist.id}`} />
          ))}
        </View>
        <Text style={styles.groupLabel}>{t("gallery.component.aboutScreen")}</Text>
        <View style={styles.onboardingPreview}>
          <AboutScreen artists={SAMPLE_ARTISTS} onBack={() => {}} />
        </View>
      </Section>
    </ScrollView>
  );
}

/** Artistas de ejemplo (TEMPORAL): una red, varias redes con logo y genéricas, y un enlace no https que se descarta. */
const SAMPLE_ARTISTS: readonly Artist[] = [
  {
    id: "una-red",
    name: "Artista de ejemplo",
    bioKey: "about.artists.sample.bio",
    links: [{ network: "instagram", url: "https://instagram.com/ejemplo" }],
  },
  {
    id: "varias-redes",
    name: "Otra artista de ejemplo",
    bioKey: "about.artists.sample.bio",
    links: [
      { network: "telegram", url: "https://t.me/ejemplo" },
      { network: "x", url: "https://x.com/ejemplo" },
      { network: "youtube", url: "https://youtube.com/@ejemplo" },
      { network: "kofi", url: "https://ko-fi.com/ejemplo" },
      { network: "web", url: "https://ejemplo.org" },
      { network: "artstation", url: "http://artstation.com/ejemplo" },
    ],
  },
];

const styles = themedStyles(() => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingVertical: spacing.lg, gap: spacing.lg },
  title: {
    color: colors.textPrimary,
    ...textStyle(typography.headlineLg),
  },
  subtitle: {
    color: colors.textSecondary,
    ...textStyle(typography.bodyMd),
  },
  section: { gap: spacing.sm },
  componentColumn: { gap: spacing.sm, alignItems: "stretch" },
  placeholderRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  coverWrap: { width: spacing["2xl"] * 2 },
  libraryCardWrap: { flex: 1, minWidth: 0 },
  shellPreview: { flex: 0, minHeight: spacing["2xl"] * 8 },
  settingsPreview: { flex: 0, minHeight: spacing["2xl"] * 4 },
  onboardingPreview: { height: spacing["2xl"] * 12 },
  shellErrorPreview: { flex: 0, minHeight: spacing["2xl"] * 16 },
  groupLabel: {
    color: colors.textSecondary,
    ...textStyle(typography.labelSm),
    marginTop: spacing.sm,
  },
  sectionTitle: {
    color: colors.textPrimary,
    ...textStyle(typography.headlineSm),
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  column: { gap: spacing.xs },
  chipScrollerRow: { gap: spacing.xs },
  swatch: {
    width: spacing.xl,
    height: spacing.xl,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemName: {
    color: colors.textPrimary,
    ...textStyle(typography.bodyMd),
    flex: 1,
  },
  itemValue: {
    color: colors.textSecondary,
    ...textStyle(typography.bodySm),
  },
  spacingBar: { height: spacing.xs, backgroundColor: colors.accent, borderRadius: radii.control },
  cover: {
    width: spacing["2xl"] * coverAspectRatio.width,
    aspectRatio: coverAspectRatio.width / coverAspectRatio.height,
    backgroundColor: colors.surface,
    borderRadius: radii.cover,
    borderWidth: 1,
    borderColor: colors.border,
  },
  coverText: { flex: 1, gap: spacing.xxs },
  body: {
    color: colors.textPrimary,
    ...textStyle(typography.bodyMd),
  },
  muted: {
    color: colors.textSecondary,
    ...textStyle(typography.bodySm),
  },
}));
import { useState } from "react";
import { textStyle } from "../components/textStyle";
import { themedStyles } from "../components/themedStyles";
