import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import type { LogEntry } from "@ryuunest/core";
import {
  activeColors,
  layoutForWidth,
  radii,
  spacing,
  touchTarget,
  typography,
} from "@ryuunest/ui-tokens";

import Button from "../../../components/Button";
import { contentColumnStyle } from "../../../components/cardStyles";
import NoticeToast from "../../../components/NoticeToast";
import Chip from "../../../components/Chip";
import EmptyState from "../../../components/EmptyState";
import ErrorState from "../../../components/ErrorState";
import LoadingState from "../../../components/LoadingState";
import LogEventRow from "../../../components/LogEventRow";
import ImageCapPanel from "../../../ImageCapPanel";
import ConfirmSheet from "../../../components/ConfirmSheet";
import { textStyle } from "../../../components/textStyle";
import { ChevronLeft, Copy, Send, Trash2, Upload } from "../../../icons";
import { t } from "../../../i18n";
import type { DiagnosticsController } from "./diagnosticsController";
import type { DiagnosticsFlow, DiagnosticsNotice } from "./diagnosticsFlow";
import {
  confirmClearMessage,
  eventDetailLines,
  eventLevel,
  eventWhen,
  groupEvents,
  groupWhen,
} from "./diagnosticsView";
import FocusPressable from "../../../components/FocusPressable";
import { themedStyles } from "../../../components/themedStyles";

/**
 * F30 — pantalla Ajustes → Diagnóstico (FB2, P-72; diseño en
 * `design/stitch/ajustes_diagnostico_dragon_night/`). Presentacional: recibe
 * la vista, el estado del flujo y el controlador; no toca el núcleo.
 *
 * Un solo botón primario («Exportar informe»); «Copiar» es secundario y
 * «Borrar» destructivo, con confirmación explícita (hoja). El registro vacío
 * se resuelve con `EmptyState` y una única acción (volver a Ajustes).
 */

const colors = activeColors;

/** Estado de la pantalla, como lo ve la ruta. */
export type DiagnosticsView =
  { status: "loading" } | { status: "error" } | { status: "ready"; events: LogEntry[] };

export interface DiagnosticsScreenProps {
  view: DiagnosticsView;
  flow: DiagnosticsFlow;
  controller: DiagnosticsController | null;
  notice?: DiagnosticsNotice | null;
  /** Ahora, para «Hoy/Ayer» (inyectable en pruebas). */
  now?: number;
  onBack?: () => void;
  onRetry?: () => void;
  /** F103: abre «Mandar reporte» con el registro adjunto (P-198). */
  onReport?: () => void;
}

export default function DiagnosticsScreen({
  view,
  flow,
  controller,
  notice = null,
  onReport,
  now = Date.now(),
  onBack,
  onRetry,
}: DiagnosticsScreenProps) {
  const { width } = useWindowDimensions();
  const layout = layoutForWidth(width);

  // G3/T05: medición del tope de imágenes. `__DEV__` lo define Metro (mismo patrón que `timedHttp`).
  const isDev = (globalThis as { __DEV__?: boolean }).__DEV__ === true;
  const devPanel = isDev ? <ImageCapPanel /> : null;

  const header = (
    <View style={styles.header}>
      <FocusPressable
        onPress={onBack}
        hitSlop={touchTarget.min / 4}
        accessibilityRole="button"
        accessibilityLabel={t("actions.back")}
        style={styles.back}
        testID="diagnostics-back"
      >
        <ChevronLeft size={spacing.lg} color={colors.textPrimary} />
      </FocusPressable>
      <Text accessibilityRole="header" style={styles.headerTitle}>
        {t("diagnostics.title")}
      </Text>
    </View>
  );

  if (view.status === "loading") {
    return (
      <View style={styles.screen} testID="screen-diagnostics">
        {header}
        <View style={styles.stateWrap}>
          <LoadingState title={t("state.loading.title")} />
        </View>
      </View>
    );
  }

  if (view.status === "error") {
    return (
      <View style={styles.screen} testID="screen-diagnostics">
        {header}
        <View style={styles.stateWrap}>
          <ErrorState
            title={t("state.error.diagnostics.title")}
            message={t("state.error.diagnostics.message")}
            retryLabel={t("actions.retry")}
            onRetry={onRetry}
          />
        </View>
      </View>
    );
  }

  const { events } = view;

  if (events.length === 0) {
    return (
      <View style={styles.screen} testID="screen-diagnostics">
        {header}
        <View style={styles.stateWrap} testID="diagnostics-empty">
          <EmptyState
            title={t("diagnostics.empty.title")}
            message={t("diagnostics.empty.message")}
            actionLabel={t("diagnostics.empty.action")}
            onAction={onBack}
          />
        </View>
        {devPanel !== null ? <ScrollView style={styles.devWrap}>{devPanel}</ScrollView> : null}
        <NoticeToast
          notice={notice}
          onClose={controller?.dismissNotice}
          testID="diagnostics-toast"
        />
      </View>
    );
  }

  const disabled = flow.busy || controller === null;

  return (
    <View style={styles.screen} testID="screen-diagnostics">
      {header}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.margin,
          paddingTop: spacing.md,
          paddingBottom: spacing.xl,
          gap: spacing.md,
          ...contentColumnStyle(),
        }}
      >
        <Text style={styles.intro}>{t("diagnostics.intro")}</Text>

        <View style={styles.group}>
          <Text style={styles.label}>{t("diagnostics.format.label")}</Text>
          <View style={styles.chips}>
            <Chip
              label={t("diagnostics.format.text")}
              selected={flow.format === "text"}
              onPress={() => controller?.setFormat("text")}
            />
            <Chip
              label={t("diagnostics.format.json")}
              selected={flow.format === "json"}
              onPress={() => controller?.setFormat("json")}
            />
          </View>
          <Button
            label={t("diagnostics.export")}
            icon={<Upload size={spacing.md} color={colors.bg} />}
            disabled={disabled}
            onPress={() => void controller?.exportReport()}
            testID="diagnostics-export"
          />
          <View style={styles.pair}>
            <Button
              variant="secondary"
              label={t("diagnostics.copy")}
              icon={<Copy size={spacing.md} color={colors.textPrimary} />}
              disabled={disabled}
              onPress={() => void controller?.copyReport()}
              style={styles.half}
              testID="diagnostics-copy"
            />
            <Button
              variant="destructive"
              label={t("diagnostics.clear")}
              icon={<Trash2 size={spacing.md} color={colors.error} />}
              disabled={disabled}
              onPress={() => controller?.askClear()}
              style={styles.half}
              testID="diagnostics-clear"
            />
          </View>
          {onReport !== undefined ? (
            <Button
              variant="secondary"
              label={t("diagnostics.report")}
              icon={<Send size={spacing.md} color={colors.textPrimary} />}
              onPress={onReport}
              testID="diagnostics-report"
            />
          ) : null}
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>{t("diagnostics.events", { count: events.length })}</Text>
          <View style={styles.list} testID="diagnostics-list">
            {groupEvents(events).map(({ entry: event, count }, index) => {
              const level = eventLevel(event.level);
              return (
                <View key={event.id} style={index === 0 ? undefined : styles.divider}>
                  <LogEventRow
                    levelLabel={level.label}
                    tone={level.tone}
                    code={event.code}
                    message={event.message}
                    when={groupWhen(count, eventWhen(event.at, now))}
                    detailLines={eventDetailLines(event)}
                    expanded={flow.expanded.includes(event.id)}
                    onToggleDetail={() => controller?.toggleDetail(event.id)}
                    showDetailLabel={t("diagnostics.detail.show")}
                    hideDetailLabel={t("diagnostics.detail.hide")}
                    testID={`diagnostics-event-${event.id}`}
                  />
                </View>
              );
            })}
          </View>
        </View>

        {devPanel}
      </ScrollView>

      <ConfirmSheet
        visible={flow.confirmClear}
        title={t("diagnostics.confirm.title")}
        message={confirmClearMessage(events.length)}
        confirmLabel={t("diagnostics.confirm.submit")}
        cancelLabel={t("diagnostics.confirm.cancel")}
        onConfirm={() => void controller?.confirmClear()}
        onCancel={() => controller?.cancelClear()}
        testID="diagnostics-confirm"
        confirmTestID="diagnostics-confirm-submit"
        cancelTestID="diagnostics-confirm-cancel"
      />

      <NoticeToast notice={notice} onClose={controller?.dismissNotice} testID="diagnostics-toast" />
    </View>
  );
}

const styles = themedStyles(() => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  devWrap: { flex: 1 },
  stateWrap: { flex: 1, justifyContent: "center", paddingHorizontal: spacing.lg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: touchTarget.min + spacing.xs,
    paddingRight: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  back: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { ...textStyle(typography.headlineSm), color: colors.textPrimary },
  intro: { ...textStyle(typography.bodyMd), color: colors.textSecondary },
  group: { gap: spacing.xs },
  label: {
    ...textStyle(typography.labelMd),
    color: colors.textSecondary,
    textTransform: "uppercase",
  },
  chips: { flexDirection: "row", gap: spacing.xs },
  pair: { flexDirection: "row", gap: spacing.xs },
  half: { flex: 1 },
  list: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.card,
    overflow: "hidden",
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
}));
