import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { StyleSheet, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";

import { appBrowserFetch } from "../../data/appChallenge";
import {
  BROWSER_FETCH_BASE_PATH,
  CHALLENGE_TITLE,
  TITLE_SCRIPT,
  fetchScript,
  parseTitle,
  type BrowserJob,
} from "../../data/browserFetch";
import { allowsNavigation } from "./challengeBrowserRules";

/**
 * F100 parte 2 (spike) — WebViews ocultos, uno por origen con peticiones, que repiten
 * con `fetch()` los GET que el cliente nativo no pudo por el reto de Cloudflare.
 * Seguridad: solo scripts propios (valores como literales JSON), mensajes aceptados
 * solo desde el origen del WebView y por id de petición pendiente, sin ventanas
 * nuevas y el marco principal sin salir del host.
 */
export default function BrowserFetchHost() {
  const state = useSyncExternalStore(appBrowserFetch.subscribe, appBrowserFetch.getState);
  if (state.origins.length === 0) return null;
  return (
    <View
      pointerEvents="none"
      style={styles.hidden}
      importantForAccessibility="no-hide-descendants"
    >
      {state.origins.map((origin) => (
        <OriginView
          key={origin}
          origin={origin}
          jobs={state.jobs.filter((job) => job.origin === origin)}
        />
      ))}
    </View>
  );
}

function OriginView({ origin, jobs }: { origin: string; jobs: readonly BrowserJob[] }) {
  const ref = useRef<WebView>(null);
  const sent = useRef(new Set<string>());
  const [ready, setReady] = useState(false);
  const host = new URL(origin).hostname;

  useEffect(() => {
    if (!ready) return;
    for (const job of jobs) {
      if (sent.current.has(job.id)) continue;
      sent.current.add(job.id);
      ref.current?.injectJavaScript(fetchScript(job));
    }
  }, [ready, jobs]);

  const onMessage = (event: WebViewMessageEvent) => {
    const { data, url } = event.nativeEvent;
    let from: string;
    try {
      from = new URL(url).origin;
    } catch {
      return;
    }
    if (from !== origin) return;
    const title = parseTitle(data);
    if (title !== null) {
      setReady(!CHALLENGE_TITLE.test(title));
      return;
    }
    appBrowserFetch.receive(origin, data);
  };

  return (
    <WebView
      ref={ref}
      source={{ uri: `${origin}${BROWSER_FETCH_BASE_PATH}` }}
      originWhitelist={["https://*"]}
      onShouldStartLoadWithRequest={(request) =>
        !request.isTopFrame || allowsNavigation(request.url, [host])
      }
      onLoadStart={() => setReady(false)}
      onLoadEnd={() => ref.current?.injectJavaScript(TITLE_SCRIPT)}
      onMessage={onMessage}
      setSupportMultipleWindows={false}
      javaScriptCanOpenWindowsAutomatically={false}
      mediaPlaybackRequiresUserAction
      style={styles.web}
    />
  );
}

const styles = StyleSheet.create({
  hidden: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 1,
    height: 1,
    opacity: 0,
    overflow: "hidden",
  },
  web: { width: 1, height: 1 },
});
