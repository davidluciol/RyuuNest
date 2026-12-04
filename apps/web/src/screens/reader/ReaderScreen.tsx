import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";

import { t } from "@ryuunest/i18n";
import type { ReaderMode } from "@ryuunest/core";

import { previousUnread } from "@ryuunest/mobile-src/reader/readingOrder";
import { iconSize } from "@ryuunest/ui-tokens";

import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import Dialog from "../../components/Dialog";
import LoadingState from "../../components/LoadingState";
import { ArrowLeft, BookOpen, Check, ChevronDown, GalleryVertical } from "../../icons";
import ReadToggle from "../../components/ReadToggle";
import { setChapterRead } from "../series/seriesData";
import { readerPath } from "../../routes";
import { useServices } from "../../services/ServicesContext";
import "./reader.css";
import { nearestPage, type ReaderPageImage } from "./readerData";
import { fetchImageBlob, imageErrorKey } from "./readerImage";
import { useReader, type ReaderReadyView } from "./useReader";

/**
 * F25 — lector web a pantalla completa (`/reader/:moduleId/:seriesId/:chapterId?release=`):
 * vertical continuo (ventana del núcleo) y paginado; barras al tocar; progreso
 * con retraso (RF-20) y reabrir en la página exacta; fallo de capítulo → banner
 * inline estático con reintentar y volver (F31); imagen fallida → reintento
 * individual y registro en `log` (RF-23). Sin animaciones (Regla 4).
 */
export default function ReaderScreen() {
  const { moduleId = "", seriesId = "", chapterId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const services = useServices();
  const navigate = useNavigate();
  const { view, actions } = useReader(
    { moduleId, seriesId, chapterId, releaseId: searchParams.get("release") ?? undefined },
    services,
  );

  return (
    <div className="reader-screen" data-testid="screen-reader">
      {view.status === "loading" && (
        <LoadingState label={t("reader.loading.title")} testID="reader-loading" />
      )}

      {view.status === "error" && (
        <ReaderErrorBanner
          code={view.code}
          message={view.message}
          onRetry={actions.retry}
          onBack={() => navigate(-1)}
        />
      )}

      {view.status === "ready" && (
        <ReaderReady
          ready={view.ready}
          onSetChapterRead={(id, read) => setChapterRead(services, moduleId, seriesId, id, read)}
          actions={actions}
          onOpenChapter={(nextChapterId, releaseId) =>
            navigate(readerPath(moduleId, seriesId, nextChapterId, releaseId ?? undefined), {
              replace: true,
            })
          }
          onClose={() => navigate(-1)}
        />
      )}
    </div>
  );
}

/** F31 + F43 W14: fallo al abrir el capítulo, con su código y el mensaje original en «Ver detalle». */
function ReaderErrorBanner({
  code,
  message,
  onRetry,
  onBack,
}: {
  code: string;
  message: string;
  onRetry: () => void;
  onBack: () => void;
}) {
  const [detail, setDetail] = useState(false);
  return (
    <div className="reader-error-banner" data-testid="reader-error-banner" role="alert">
      <p className="t-headline-sm">{t("reader.error.title")}</p>
      <p className="t-label-sm reader-error-code" data-testid="reader-error-code">
        {code}
      </p>
      {detail && (
        <p className="t-body-sm reader-error-detail" data-testid="reader-error-detail">
          {message}
        </p>
      )}
      <div className="reader-error-actions">
        <Button label={t("actions.retry")} onClick={onRetry} testID="reader-retry" />
        <Button
          variant="secondary"
          label={t("actions.back")}
          onClick={onBack}
          testID="reader-back"
        />
        <Button
          variant="secondary"
          label={detail ? t("diagnostics.detail.hide") : t("diagnostics.detail.show")}
          onClick={() => setDetail((value) => !value)}
          testID="reader-error-detail-toggle"
        />
      </div>
    </div>
  );
}

function ReaderReady({
  ready,
  actions,
  onOpenChapter,
  onClose,
  onSetChapterRead,
}: {
  onSetChapterRead: (chapterId: string, read: boolean) => Promise<void>;
  ready: ReaderReadyView;
  actions: ReturnType<typeof useReader>["actions"];
  onOpenChapter: (chapterId: string, releaseId: string | null) => void;
  onClose: () => void;
}) {
  const { snapshot, images, seriesTitle } = ready;
  // #208: cambios hechos desde la lista, encima de los capítulos cargados.
  const [marks, setMarks] = useState<ReadonlyMap<string, "completed" | "unread">>(new Map());
  const chapters = useMemo(
    () => ready.chapters.map((item) => ({ ...item, state: marks.get(item.id) ?? item.state })),
    [ready.chapters, marks],
  );
  const toggleRead = (id: string, read: boolean) => {
    const before = marks;
    setMarks(new Map(marks).set(id, read ? "completed" : "unread"));
    onSetChapterRead(id, read).catch((error: unknown) => {
      console.warn("No se pudo cambiar el estado de lectura:", error);
      setMarks(before);
    });
  };
  const [showBars, setShowBars] = useState(true);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const currentChapterId = snapshot.chapter?.chapterId;
  const currentNumber = chapters.find((c) => c.id === currentChapterId)?.number ?? 0;
  const mode: ReaderMode = snapshot.mode ?? "vertical";
  const pageTotal = snapshot.pageTotal ?? images.length;
  const current = Math.min(snapshot.pageIndex + 1, Math.max(pageTotal, 1));
  const pendingPrevious = useMemo(
    () => (currentChapterId === undefined ? [] : previousUnread(chapters, currentChapterId)),
    [chapters, currentChapterId],
  );
  // #181: al terminar, se pregunta una vez por capítulo si marcar los anteriores sin leer.
  const [askedPrevious, setAskedPrevious] = useState<string | null>(null);
  const askPrevious =
    snapshot.finished && pendingPrevious.length > 0 && askedPrevious !== currentChapterId;

  return (
    <div className="reader-canvas" onClick={() => setShowBars((value) => !value)}>
      {showBars && (
        <header
          className="reader-topbar"
          data-testid="reader-topbar"
          onClick={(event) => event.stopPropagation()}
        >
          <Button
            variant="secondary"
            label={t("reader.close")}
            icon={<ArrowLeft size={iconSize.lg} aria-hidden />}
            onClick={onClose}
            testID="reader-close"
          />
          <div className="reader-titles">
            <span className="t-body-md">{seriesTitle}</span>
            <span className="t-body-sm reader-chapter-title">
              {t("reader.chapter.short", {
                number:
                  ready.chapters.find((c) => c.id === snapshot.chapter?.chapterId)?.number ?? 0,
              })}
            </span>
          </div>
          {/* F43 W15: selector de capítulo en la barra (RF-22), como en móvil. */}
          <Button
            variant="secondary"
            label={t("reader.chapter.short", { number: currentNumber })}
            icon={<ChevronDown size={iconSize.lg} aria-hidden />}
            ariaLabel={t("reader.chapters.select")}
            onClick={() => setChaptersOpen(true)}
            testID="reader-chapters"
          />
          <span className="t-body-sm reader-indicator" data-testid="reader-indicator">
            {t("reader.page.indicator", { current, total: pageTotal })}
          </span>
          <Button
            variant="secondary"
            label={t("reader.mode.open")}
            icon={
              mode === "vertical" ? (
                <GalleryVertical size={iconSize.lg} aria-hidden />
              ) : (
                <BookOpen size={iconSize.lg} aria-hidden />
              )
            }
            onClick={() => actions.setMode(mode === "vertical" ? "paged-rtl" : "vertical")}
            testID="reader-mode"
          />
        </header>
      )}

      {chaptersOpen && (
        // El diálogo no es portal: que su fondo no alterne las barras del lienzo.
        <div onClick={(event) => event.stopPropagation()}>
          <Dialog
            title={t("reader.chapters.title")}
            testID="reader-chapters-dialog"
            onClose={() => setChaptersOpen(false)}
          >
            <ul className="reader-chapter-list">
              {chapters.map((chapter) => (
                <li key={chapter.id} className="chapter-item">
                  <button
                    type="button"
                    className="reader-chapter-row"
                    aria-current={chapter.id === currentChapterId ? "true" : undefined}
                    onClick={() => {
                      setChaptersOpen(false);
                      if (chapter.id !== currentChapterId)
                        onOpenChapter(chapter.id, chapter.releaseId);
                    }}
                    data-testid={`reader-chapter-${chapter.id}`}
                  >
                    <span className="t-body-md">
                      {`${t("series.chapter", { number: chapter.number ?? "" })}: ${chapter.title}`}
                    </span>
                    {chapter.id === currentChapterId ? (
                      <span className="t-label-sm reader-chapter-current">
                        {t("reader.chapters.current")}
                      </span>
                    ) : (
                      chapter.state === "completed" && (
                        <Check size={iconSize.lg} role="img" aria-label={t("series.state.completed")} />
                      )
                    )}
                  </button>
                  {/* El abierto no lleva ojo: el lector volvería a guardar su progreso. */}
                  {chapter.id !== currentChapterId && (
                    <ReadToggle
                      read={chapter.state === "completed"}
                      chapter={t("series.chapter", { number: chapter.number ?? "" })}
                      onToggle={(read) => toggleRead(chapter.id, read)}
                      testID={`reader-read-${chapter.id}`}
                    />
                  )}
                </li>
              ))}
            </ul>
          </Dialog>
        </div>
      )}

      {mode === "vertical" ? (
        <VerticalCanvas images={images} snapshot={snapshot} onVisiblePage={actions.goToPage} />
      ) : (
        <PagedCanvas
          images={images}
          snapshot={snapshot}
          onNext={actions.next}
          onPrevious={actions.previous}
          onToggleBars={() => setShowBars((value) => !value)}
        />
      )}

      {snapshot.finished && (
        <div className="reader-endcard" data-testid="reader-endcard">
          <p className="t-headline-sm">
            {t("reader.end.title", {
              number: ready.chapters.find((c) => c.id === snapshot.chapter?.chapterId)?.number ?? 0,
            })}
          </p>
          {snapshot.nextChapter !== null ? (
            <Button
              label={t("reader.end.next", {
                number: chapters.find((c) => c.id === snapshot.nextChapter?.chapterId)?.number ?? 0,
              })}
              onClick={() =>
                onOpenChapter(
                  snapshot.nextChapter?.chapterId ?? "",
                  snapshot.nextChapter?.releaseId ?? null,
                )
              }
              testID="reader-next-chapter"
            />
          ) : (
            <p className="t-body-md reader-end-last">{t("reader.end.last")}</p>
          )}
        </div>
      )}

      {askPrevious && (
        <div onClick={(event) => event.stopPropagation()}>
          <ConfirmDialog
            title={t("reader.markPrevious.title")}
            message={
              pendingPrevious.length === 1
                ? t("reader.markPrevious.message.one")
                : t("reader.markPrevious.message.other", { count: pendingPrevious.length })
            }
            confirmLabel={t("reader.markPrevious.confirm")}
            confirmIcon={null}
            cancelLabel={t("reader.markPrevious.cancel")}
            onConfirm={() => {
              setAskedPrevious(currentChapterId ?? null);
              actions.markRead(pendingPrevious);
            }}
            onCancel={() => setAskedPrevious(currentChapterId ?? null)}
            testID="reader-mark-previous"
            confirmTestID="reader-mark-previous-confirm"
            cancelTestID="reader-mark-previous-cancel"
          />
        </div>
      )}
    </div>
  );
}

function VerticalCanvas({
  images,
  snapshot,
  onVisiblePage,
}: {
  images: ReaderPageImage[];
  snapshot: ReaderReadyView["snapshot"];
  onVisiblePage: (index: number) => void;
}) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const window_ = snapshot.window;
  const from = window_?.from ?? 0;
  // `PageWindow.to` es inclusivo (ReaderState): la ventana es [from, to].
  const to = Math.min((window_?.to ?? images.length - 1) + 1, images.length);

  useEffect(() => {
    observerRef.current?.disconnect();
    // Páginas dentro de la banda; el aviso solo trae las que cambian, así que se acumulan aquí.
    const visible = new Set<HTMLElement>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visible.add(el);
          else visible.delete(el);
        }
        const pages = [...visible].flatMap((el) => {
          const index = Number(el.dataset.pageIndex);
          if (Number.isNaN(index) || !el.isConnected) return [];
          const rect = el.getBoundingClientRect();
          return [{ index, top: rect.top, bottom: rect.bottom }];
        });
        const best = nearestPage(pages, window.innerHeight / 2);
        if (best !== null) onVisiblePage(best);
      },
      { rootMargin: "45% 0px 45% 0px" },
    );
    observerRef.current = observer;
    for (const el of document.querySelectorAll<HTMLElement>(".reader-page")) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [from, to, onVisiblePage, images.length]);

  return (
    <div className="reader-vertical" data-testid="reader-vertical">
      {images.slice(from, to).map((image, offset) => (
        <ReaderImageView key={`${from + offset}`} image={image} index={from + offset} />
      ))}
    </div>
  );
}

function PagedCanvas({
  images,
  snapshot,
  onNext,
  onPrevious,
  onToggleBars,
}: {
  images: ReaderPageImage[];
  snapshot: ReaderReadyView["snapshot"];
  onNext: () => void;
  onPrevious: () => void;
  onToggleBars: () => void;
}) {
  const image = images[snapshot.pageIndex];
  return (
    <div className="reader-paged" data-testid="reader-paged">
      <button
        type="button"
        className="reader-zone reader-zone-left"
        aria-label={t("reader.page.previous")}
        onClick={(e) => {
          e.stopPropagation();
          onPrevious();
        }}
      />
      <div
        className="reader-page-wrap"
        onClick={(e) => {
          e.stopPropagation();
          // Tocar el centro muestra/oculta barras, salvo si el toque cayó en un control.
          if ((e.target as HTMLElement).closest("button, a, input")) return;
          onToggleBars();
        }}
      >
        {image !== undefined && <ReaderImageView image={image} index={snapshot.pageIndex} />}
      </div>
      <button
        type="button"
        className="reader-zone reader-zone-right"
        aria-label={t("reader.page.next")}
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
      />
    </div>
  );
}

/** Imagen del lector: con cabeceras va por el puerto Http (la extensión, F27) → blob; si no, <img> directo. */
function ReaderImageView({ image, index }: { image: ReaderPageImage; index: number }) {
  const services = useServices();
  const [src, setSrc] = useState<string | null>(image.headers === undefined ? image.url : null);
  // Clave del mensaje del fallo (F77); `null` = la imagen no ha fallado.
  const [failed, setFailed] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const reported = useRef(false);

  useEffect(() => {
    const headers = image.headers;
    if (headers === undefined) {
      setSrc(image.url);
      return;
    }
    let objectUrl: string | null = null;
    let cancelled = false;
    void (async () => {
      try {
        const blob = await fetchImageBlob(services.http, image);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      } catch (error) {
        if (!cancelled) setFailed(imageErrorKey(error));
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl !== null) URL.revokeObjectURL(objectUrl);
    };
  }, [image.url, image.headers, nonce, services.http]);

  if (failed !== null) {
    if (!reported.current) {
      reported.current = true;
      // RF-23 + F31: cada imagen fallida queda registrada (saneada) en `log`.
      services.reporter?.report("error", "reader.image.LOAD", "imagen fallida", {
        url: image.url,
        page: index + 1,
      });
    }
    return (
      <div
        className="reader-page reader-page-error"
        data-page-index={index}
        data-testid={`reader-image-error-${index}`}
      >
        <p className="t-body-md">{t("reader.image.error", { number: index + 1 })}</p>
        <p className="t-body-sm" data-testid={`reader-image-error-message-${index}`}>
          {t(failed)}
        </p>
        <Button
          label={t("actions.retry")}
          onClick={() => {
            setFailed(null);
            setNonce((v) => v + 1);
          }}
          testID={`reader-image-retry-${index}`}
        />
      </div>
    );
  }

  return (
    <div className="reader-page" data-page-index={index}>
      {src !== null && (
        <img
          src={src}
          alt={t("reader.page.label", { number: index + 1 })}
          onError={() => setFailed(imageErrorKey(undefined))}
          data-testid={`reader-image-${index}`}
        />
      )}
    </div>
  );
}
