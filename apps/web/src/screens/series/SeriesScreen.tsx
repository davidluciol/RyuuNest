import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { t } from "@ryuunest/i18n";
import type { Chapter } from "@ryuunest/core";

import Button from "../../components/Button";
import Chip from "../../components/Chip";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import ReadToggle from "../../components/ReadToggle";
import TextField from "../../components/TextField";
import { Heart, HeartOff } from "../../icons";
import { readerPath } from "../../routes";
import { useServices } from "../../services/ServicesContext";
import { blursSeriesCover } from "@ryuunest/mobile-src/screens/series/seriesLogic";
import { iconSize } from "@ryuunest/ui-tokens";
import "./series.css";
import {
  chapterStateOf,
  loadSeries,
  setChapterRead,
  setPreferredRelease,
  toggleFavorite,
  type WebSeriesData,
} from "./seriesData";

/**
 * F25 — ficha de serie web (`/series/:moduleId/:seriesId`): datos reales del
 * módulo (worker) + progreso/leídos/favorito persistidos en la base web.
 * Abrir un capítulo navega al lector. Estados: carga, error con volver, datos.
 */
export default function SeriesScreen() {
  const { moduleId = "", seriesId = "" } = useParams();
  const services = useServices();
  const navigate = useNavigate();
  const [view, setView] = useState<
    { status: "loading" } | { status: "error" } | { status: "ready"; data: WebSeriesData }
  >({ status: "loading" });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setView({ status: "loading" });
    loadSeries(services, moduleId, seriesId)
      .then((data) => {
        if (!cancelled) setView({ status: "ready", data });
      })
      .catch(() => {
        if (!cancelled) setView({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [services, moduleId, seriesId, nonce]);

  const retry = () => {
    setView({ status: "loading" });
    setNonce((value) => value + 1);
  };

  return (
    <div className="screen series-screen" data-testid="screen-series">
      {view.status === "loading" && <LoadingState label={t("state.loading.title")} testID="series-loading" />}
      {view.status === "error" && (
        <ErrorState
          title={t("state.error.module.title")}
          message={t("state.error.module.message")}
          actionLabel={t("actions.back")}
          onAction={() => navigate(-1)}
          testID="series-error"
        />
      )}
      {view.status === "ready" && (
        <SeriesReady
          data={view.data}
          onOpenChapter={(chapterId, releaseId) => navigate(readerPath(moduleId, seriesId, chapterId, releaseId))}
          onToggleFavorite={async () => {
            await toggleFavorite(services, moduleId, seriesId, view.data.details);
            retry();
          }}
          onToggleRead={(chapterId, read) => {
            const before = view.data;
            const readChapterIds = new Set(before.readChapterIds);
            if (read) readChapterIds.add(chapterId);
            else readChapterIds.delete(chapterId);
            const dropsProgress = !read && before.progress?.chapterId === chapterId;
            // Sin `retry()`: la lista cambia al momento, sin volver a montar el módulo.
            setView({
              status: "ready",
              data: { ...before, readChapterIds, progress: dropsProgress ? null : before.progress },
            });
            setChapterRead(services, moduleId, seriesId, chapterId, read).catch((error: unknown) => {
              console.warn("No se pudo cambiar el estado de lectura:", error);
              setView({ status: "ready", data: before });
            });
          }}
          onSelectRelease={async (releaseId) => {
            await setPreferredRelease(services, moduleId, seriesId, releaseId);
            retry();
          }}
        />
      )}
    </div>
  );
}

function SeriesReady({
  data,
  onOpenChapter,
  onToggleFavorite,
  onSelectRelease,
  onToggleRead,
}: {
  data: WebSeriesData;
  onOpenChapter: (chapterId: string, releaseId: string | undefined) => void;
  onToggleFavorite: () => void;
  onSelectRelease: (releaseId: string) => void;
  onToggleRead: (chapterId: string, read: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [ascending, setAscending] = useState(true);
  const details = data.details;
  // Las ediciones (releases) cuelgan de cada capítulo; el selector usa las del primero.
  const releases = useMemo(() => details.chapters[0]?.releases ?? [], [details]);
  const preferred = releases.find((release) => release.id === data.preferredReleaseId) ?? releases[0];

  const chapters = useMemo(() => {
    const list = [...(details.chapters ?? [])];
    const filtered = query.trim() === "" ? list : list.filter((c) => `${c.title} ${c.number}`.toLowerCase().includes(query.trim().toLowerCase()));
    return ascending ? filtered : filtered.reverse();
  }, [details.chapters, query, ascending]);

  return (
    <div className="series-content">
      <header className="series-header">
        {details.cover !== undefined && (
          <div className={blursSeriesCover(details, data.nsfwVisible) ? "series-cover series-cover-blur" : "series-cover"}>
            <img src={details.cover.url} alt="" />
          </div>
        )}
        <div className="series-header-main">
          <h1 className="t-headline-md">{details.title}</h1>
          <p className="t-body-sm series-meta">
            {data.moduleName} · {t(`series.status.${details.status}`)}
          </p>
          {details.genres.length > 0 && <p className="t-body-sm series-meta">{details.genres.join(" · ")}</p>}
          <Button
            variant="secondary"
            label={t(data.favorite ? "series.favorited" : "series.favorite")}
            icon={data.favorite ? <Heart size={iconSize.md} aria-hidden /> : <HeartOff size={iconSize.md} aria-hidden />}
            onClick={onToggleFavorite}
            testID="series-favorite"
          />
        </div>
      </header>

      {details.description !== undefined && details.description !== "" && (
        <p className="t-body-md series-description">{details.description}</p>
      )}

      {releases.length > 1 && (
        <div className="series-releases">
          {releases.map((release) => (
            <Chip
              key={release.id}
              label={release.group ?? release.id}
              active={preferred?.id === release.id}
              onClick={() => onSelectRelease(release.id)}
              testID={`series-release-${release.id}`}
            />
          ))}
        </div>
      )}

      <section className="series-chapters">
        <div className="series-chapters-toolbar">
          <h2 className="t-title-lg">{t("series.chapters")}</h2>
          <TextField label={t("series.search")} value={query} onChange={setQuery} testID="series-search" />
          <Button
            variant="secondary"
            label={t("series.sort")}
            onClick={() => setAscending((value) => !value)}
            testID="series-sort"
          />
        </div>
        <ul className="series-chapter-list">
          {chapters.map((chapter: Chapter) => {
            const state = chapterStateOf(chapter.id, data);
            return (
              <li key={chapter.id} className="chapter-item">
                <button
                  type="button"
                  className="series-chapter-row"
                  onClick={() => onOpenChapter(chapter.id, preferred?.id)}
                  data-testid={`series-chapter-${chapter.id}`}
                >
                  <span className="t-body-md">{t("series.chapter", { number: chapter.number ?? 0 })}</span>
                  <span className={`t-label-sm series-state series-state-${state}`}>
                    {t(`series.state.${state === "in-progress" ? "inProgress" : state}`)}
                  </span>
                </button>
                <ReadToggle
                  read={state === "completed"}
                  chapter={t("series.chapter", { number: chapter.number ?? 0 })}
                  onToggle={(read) => onToggleRead(chapter.id, read)}
                  testID={`series-read-${chapter.id}`}
                />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
