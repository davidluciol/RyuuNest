import { createContext, useContext, useEffect } from "react";
import { Text, View } from "react-native";
import { activeColors as colors } from "@ryuunest/ui-tokens";

import FocusPressable from "../../components/FocusPressable";
import { libraryCardStyle, libraryCardTitleStyle } from "../../components/libraryCardStyles";
import { textStyle } from "../../components/textStyle";
import { themedStyles } from "../../components/themedStyles";
import { t } from "../../i18n";
import type { CardCompleter } from "./cardCompleter";
import type { DiscoverEntry } from "./discoverFixtures";

/**
 * T45 — contexto que reparte el completador de tarjetas `pending`. `version` cambia al
 * llegar un lote: así se vuelven a pintar las tarjetas aunque la lista no cambie.
 */
export const CompletionContext = createContext<{
  completer: CardCompleter | null;
  version: number;
}>({
  completer: null,
  version: 0,
});

/** Pide completar la tarjeta mientras está montada (visible o a un margen de serlo). */
export function usePendingCompletion(entry: DiscoverEntry): {
  done: ReturnType<CardCompleter["get"]>;
  failed: boolean;
  retry: () => void;
} {
  const { completer } = useContext(CompletionContext); // también suscribe a `version`
  const pending = entry.pending === true;
  const done = pending ? completer?.get(entry.seriesId) : undefined;
  useEffect(() => {
    if (!pending || done !== undefined || completer === null) return undefined;
    completer.request(entry.seriesId);
    return () => completer.cancel(entry.seriesId);
  }, [pending, done, completer, entry.seriesId]);
  return {
    done,
    failed: pending && completer?.failed(entry.seriesId) === true,
    retry: () => completer?.retry(entry.seriesId),
  };
}

/** Esqueleto de altura fija (portada 2:3 + dos líneas de título); un fallo se reintenta al tocar. */
export default function PendingCard({ failed, onPress }: { failed: boolean; onPress: () => void }) {
  const card = libraryCardStyle(false);
  const line = textStyle(libraryCardTitleStyle()).lineHeight ?? 0;
  return (
    <FocusPressable
      accessibilityRole="button"
      accessibilityLabel={failed ? t("actions.retry") : t("state.loading.title")}
      onPress={onPress}
    >
      <View
        style={[styles.cover, { aspectRatio: card.aspectRatio, borderRadius: card.borderRadius }]}
      />
      <View style={{ height: line * 2 }} />
      {failed ? <Text style={styles.retry}>{t("actions.retry")}</Text> : null}
    </FocusPressable>
  );
}

const styles = themedStyles(() => ({
  cover: { width: "100%", backgroundColor: colors.surface },
  retry: { color: colors.textSecondary },
}));
