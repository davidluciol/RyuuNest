// single-use: lista del modo vertical continuo; solo existe dentro del lector (F18).
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import type { PageWindow } from "@ryuunest/core";

import type { PageQueue } from "../../reader/pageQueue";
import {
  anchorDelta,
  createScrollAnchor,
  nearViewport,
  visiblePage,
  pageHeightFor,
  pageHeights,
  pageOffset,
  shouldMountImage,
} from "../../reader/verticalLayout";
import { isAtScrollEnd } from "../../reader/readerLayout";
import FocusPressable from "../../components/FocusPressable";
import ReaderPageImage, { type PageReport } from "./ReaderPageImage";
import type { ReaderImage } from "./readingSource";

/**
 * F18 — modo vertical continuo (RF-18, SPEC §9). Cada página ocupa su altura (conocida al cargar,
 * estimada antes) y solo se decodifican las imágenes dentro de `window`, la ventana que declara el
 * núcleo; las demás muestran su número y estado (R2) con el mismo alto, así que la memoria no
 * crece con el capítulo. Las filas están memoizadas: cargar una página o pasar de página no vuelve
 * a pintar las demás.
 */

export interface ReaderVerticalHandle {
  scrollToPage: (index: number) => void;
  /** F23 — ↑/↓ del control remoto: desplaza `dy` (negativo, hacia arriba), sin animar. */
  scrollBy: (dy: number) => void;
  scrollToEnd: () => void;
}

export interface ReaderVerticalProps {
  images: readonly ReaderImage[];
  /** R1 — cola de carga; cada página lee de ella su estado. */
  queue: PageQueue | null;
  width: number;
  window: PageWindow | null;
  /** Página con la que se abre (la guardada, RF-20). */
  initialPage: number;
  onPageChange: (index: number) => void;
  /** Tarjeta de fin de capítulo al final de la lista (RF-21). */
  footer: React.ReactNode;
  /** Espacio bajo el pie para que no lo tape la barra inferior cuando está visible. */
  footerClearance: number;
  /** F51 — avisa cuando el final de la lista (la tarjeta de fin) entra o sale de la vista. */
  onEndChange: (atEnd: boolean) => void;
  /**
   * F51 — tocar y mantener. Se atienden aquí, dentro del ScrollView: un Pressable que lo envuelve
   * le roba el arrastre en Android en cuanto JS le concede el respondedor (P-193).
   */
  onPress: (pageX: number) => void;
  onLongPress: () => void;
  /**
   * F23 — en TV, con las barras visibles el ScrollView deja de ser enfocable (en Android va con
   * `scrollEnabled`): si no, retiene el foco nativo y el D-pad no llega a las barras.
   */
  keyFocusable?: boolean;
  /** Con zoom, el arrastre lo lleva `ZoomableView`, que desplaza la lista con `scrollBy`. */
  zoomed?: boolean;
  /** F103: «Mandar reporte» desde el error de una página. */
  onReportPage?: (failure: PageReport) => void;
}

const MAINTAIN_POSITION = { minIndexForVisible: 0 } as const;

const ReaderVertical = forwardRef<ReaderVerticalHandle, ReaderVerticalProps>(
  function ReaderVertical(
    {
      images,
      queue,
      width,
      window,
      initialPage,
      onPageChange,
      footer,
      footerClearance,
      onEndChange,
      onPress,
      onLongPress,
      onReportPage,
      keyFocusable = true,
      zoomed = false,
    },
    ref,
  ) {
    const atEnd = useRef(false);
    const scrollRef = useRef<ScrollView>(null);
    const offsetY = useRef(0);
    const currentPage = useRef(initialPage);
    const placed = useRef(false);
    const [aspects, setAspects] = useState<Record<number, number>>({});
    const aspectsRef = useRef(aspects);
    const anchor = useRef(createScrollAnchor());
    const heights = useMemo(
      () => pageHeights(width, images.length, aspects),
      [width, images.length, aspects],
    );
    const heightsRef = useRef(heights);
    heightsRef.current = heights;
    const viewport = useWindowDimensions().height;
    const [near, setNear] = useState(() =>
      nearViewport(heights, pageOffset(heights, initialPage), viewport),
    );
    const updateNear = useCallback(
      (y: number) => {
        const next = nearViewport(heightsRef.current, y, viewport);
        setNear((prev) => (prev?.from === next?.from && prev?.to === next?.to ? prev : next));
      },
      [viewport],
    );

    useImperativeHandle(
      ref,
      () => ({
        scrollToPage: (index) => {
          const clamped = Math.max(0, Math.min(index, images.length - 1));
          offsetY.current = pageOffset(heightsRef.current, clamped);
          scrollRef.current?.scrollTo({ y: offsetY.current, animated: false });
        },
        scrollBy: (dy) => {
          offsetY.current = Math.max(0, offsetY.current + dy);
          scrollRef.current?.scrollTo({ y: offsetY.current, animated: false });
        },
        scrollToEnd: () => scrollRef.current?.scrollToEnd({ animated: false }),
      }),
      [images.length],
    );

    // Se coloca una vez en la página guardada, cuando ya hay contenido con su altura.
    const placeInitialPage = useCallback(() => {
      if (placed.current || width <= 0) return;
      placed.current = true;
      offsetY.current = pageOffset(heightsRef.current, initialPage);
      scrollRef.current?.scrollTo({ y: offsetY.current, animated: false });
    }, [width, initialPage]);

    useEffect(() => {
      placeInitialPage();
    }, [placeInitialPage]);

    // Al medir páginas cambian las alturas aunque no haya scroll.
    useEffect(() => updateNear(offsetY.current), [heights, updateNear]);

    const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
      const y = contentOffset.y;
      offsetY.current = y;
      updateNear(y);
      const end = isAtScrollEnd(y, layoutMeasurement.height, contentSize.height);
      if (end !== atEnd.current) {
        atEnd.current = end;
        onEndChange(end);
      }
      const page = visiblePage(heightsRef.current, y, end);
      if (page !== null && page !== currentPage.current) {
        currentPage.current = page;
        onPageChange(page);
      }
    };

    // Estable entre renders para que las filas memoizadas no se vuelvan a pintar.
    const onAspect = useCallback(
      (index: number, aspect: number) => {
        if (aspectsRef.current[index] === aspect) return;
        const delta = anchorDelta({
          changedIndex: index,
          currentPage: currentPage.current,
          previousHeight: heightsRef.current[index] ?? 0,
          nextHeight: pageHeightFor(width, aspect),
        });
        aspectsRef.current = { ...aspectsRef.current, [index]: aspect };
        setAspects(aspectsRef.current);
        // En nativo compensa maintainVisibleContentPosition sin cortar la inercia; un scrollTo
        // desde JS durante el fling lo detiene en Android (ZonaTMO, lector que se traba).
        if (delta === 0 || Platform.OS !== "web") return;
        anchor.current.add(delta);
        requestAnimationFrame(() => {
          const pending = anchor.current.take();
          if (pending === 0) return;
          offsetY.current += pending;
          scrollRef.current?.scrollTo({ y: offsetY.current, animated: false });
        });
      },
      [width],
    );

    return (
      <ScrollView
        ref={scrollRef}
        testID="reader-vertical"
        onScroll={onScroll}
        onContentSizeChange={placeInitialPage}
        scrollEventThrottle={16}
        scrollEnabled={keyFocusable && !zoomed}
        // El ancla es la primera hija por debajo del borde superior; el separador de 1 px hace que
        // al abrir en la página 0 el ancla sea ella y no la 1 (si no, la 0 crecería hacia arriba).
        maintainVisibleContentPosition={Platform.OS === "web" ? undefined : MAINTAIN_POSITION}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ alignItems: "center", paddingBottom: footerClearance }}
      >
        {Platform.OS === "web" ? null : <View style={{ height: StyleSheet.hairlineWidth }} />}
        {images.map((image, index) => (
          <FocusPressable
            key={`${index}:${image.url}`}
            focusable={false}
            accessible={false}
            style={{ width, height: heights[index] }}
            onPress={(event) => onPress(event.nativeEvent.pageX)}
            onLongPress={onLongPress}
          >
            <ReaderPageImage
              image={image}
              index={index}
              queue={queue}
              decode={shouldMountImage(index, window) && shouldMountImage(index, near)}
              width={width}
              height={heights[index] ?? 0}
              fit="fill"
              testID={`reader-page-${index}`}
              onAspect={onAspect}
              {...(onReportPage === undefined ? {} : { onReport: onReportPage })}
            />
          </FocusPressable>
        ))}
        {footer}
      </ScrollView>
    );
  },
);

export default ReaderVertical;
