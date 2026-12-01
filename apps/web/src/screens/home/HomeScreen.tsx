import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { t } from "@ryuunest/i18n";

import CoverCard from "../../components/CoverCard";
import DragonTreasure from "../../components/DragonTreasure";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import Button from "../../components/Button";
import { readerPath, seriesPath } from "../../routes";
import { useServices } from "../../services/ServicesContext";
import "../library/library.css";
import "./home.css";
import { loadHomeWeb, type HomeWebData } from "../library/libraryData";

function folderCount(count: number): string {
  return count === 1 ? t("library.folder.count.one") : t("library.folder.count.other", { count });
}

/**
 * F25 — Inicio web: «Continuar la Aventura» (series con progreso, reanuda en el
 * capítulo y página guardados), y «Lecturas
 * Recientes» sobre el historial real y «Tesoros Guardados» (carpetas con obras).
 * #211: las dos de lectura salen siempre, con su propio estado vacío.
 */
export default function HomeScreen() {
  const services = useServices();
  const navigate = useNavigate();
  const [view, setView] = useState<
    { status: "loading" } | { status: "error" } | { status: "ready"; data: HomeWebData }
  >({ status: "loading" });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setView({ status: "loading" });
    loadHomeWeb(services.driver)
      .then((data) => {
        if (!cancelled) setView({ status: "ready", data });
      })
      .catch(() => {
        if (!cancelled) setView({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [services, nonce]);

  return (
    <div className="screen home-screen" data-testid="screen-home">
      <header className="screen-header">
        <h1 className="t-headline-md">{t("nav.home")}</h1>
      </header>
      {view.status === "loading" && <LoadingState label={t("state.loading.title")} testID="home-loading" />}
      {view.status === "error" && (
        <ErrorState
          title={t("state.error.library.title")}
          message={t("state.error.library.message")}
          actionLabel={t("actions.retry")}
          onAction={() => setNonce((v) => v + 1)}
          testID="home-error"
        />
      )}
      {view.status === "ready" && (
        <div className="home-content">
          <section className="home-section">
            <h2 className="t-title-lg">{t("home.section.continue")}</h2>
            {view.data.continueReading.length > 0 ? (
              <ul className="home-row" data-testid="home-continue">
                {view.data.continueReading.map((entry) => (
                  <li key={`${entry.moduleId}:${entry.seriesId}`}>
                    <CoverCard
                      entry={entry}
                      blur={entry.nsfw && !view.data.nsfwVisible}
                      onClick={() =>
                        navigate(readerPath(entry.moduleId, entry.seriesId, entry.chapterId))
                      }
                      testID={`home-continue-${entry.seriesId}`}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title={t("home.empty.title")}
                illustration={<DragonTreasure />}
                actionLabel={t(view.data.hasModules ? "actions.goToDiscover" : "actions.addRepository")}
                onAction={() => navigate(view.data.hasModules ? "/discover" : "/sources")}
                testID="home-continue-empty"
              />
            )}
          </section>
          <section className="home-section">
            <h2 className="t-title-lg">{t("home.section.recent")}</h2>
            {view.data.recent.length > 0 ? (
              <ul className="home-row" data-testid="home-recent">
                {view.data.recent.map((entry) => (
                  <li key={`${entry.moduleId}:${entry.seriesId}`}>
                    <CoverCard
                      entry={entry}
                      blur={entry.nsfw && !view.data.nsfwVisible}
                      onClick={() => navigate(seriesPath(entry.moduleId, entry.seriesId))}
                      testID={`home-recent-${entry.seriesId}`}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              // Las dos salen del mismo historial: la acción ya está en «Continuar».
              <EmptyState
                title={t("home.empty.title")}
                illustration={<DragonTreasure />}
                testID="home-recent-empty"
              />
            )}
          </section>
          {view.data.folders.length > 0 && (
            <section className="home-section" data-testid="home-folders">
              <div className="home-section-head">
                <h2 className="t-title-lg">{t("home.section.folders")}</h2>
                <Button
                  variant="secondary"
                  label={t("home.action.seeAll")}
                  onClick={() => navigate("/library")}
                  testID="home-folders-all"
                />
              </div>
              <ul className="home-folders">
                {view.data.folders.map((folder) => (
                  <li key={folder.id}>
                    <button
                      type="button"
                      className="home-folder"
                      aria-label={`${folder.name}, ${folderCount(folder.count)}`}
                      onClick={() => navigate("/library")}
                      data-testid={`home-folder-${folder.id}`}
                    >
                      <span className="t-body-md home-folder-name">{folder.name}</span>
                      <span className="t-body-sm home-folder-count">{folderCount(folder.count)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
