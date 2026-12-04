# F102 · Instalar RyuuNest en iPhone sin App Store

Investigación del 2026-11-28. Condición (P-199): sí a iOS **solo** si se instala fuera de la App Store, como un APK o como extensión. Los requisitos de Apple cambian: confirmar antes de implementar.

## Hechos

| Vía | Requisitos y límites | Fuente |
|---|---|---|
| Firma gratuita (Apple ID, «personal team») | El perfil caduca a los 7 días; hasta 3 dispositivos y 3 apps por dispositivo; la página solo la describe para probar en un dispositivo propio | [Compare memberships](https://developer.apple.com/support/compare-memberships/) |
| AltStore Classic | Cada usuario firma con su Apple ID; caduca a los 7 días; 3 apps a la vez; se refresca con AltServer | [FAQ de AltStore](https://faq.altstore.io/altstore-classic/your-altstore) |
| SideStore | Como el anterior pero sin AltServer (usa una VPN local); refresca en segundo plano el periodo de 7 días | [SideStore](https://github.com/SideStore/SideStore) |
| Ad hoc | Programa de pago (99 USD/año); dispositivos registrados uno a uno, hasta 100 por familia y año | [Qué incluye](https://developer.apple.com/programs/whats-included/), [dispositivos](https://developer.apple.com/help/account/devices/devices-overview/) |
| Distribución web (desde el propio sitio) | Solo usuarios de la UE, iOS 17.5+; notarización de Apple; requisitos de solvencia o volumen (p. ej. puntuación D&B, aval de 1 M USD, auditoría o 1 M de instalaciones anuales, o exención) y comisión del 5 % sobre transacciones | [Web Distribution UE](https://developer.apple.com/support/web-distribution-eu/), [DMA](https://developer.apple.com/support/dma-and-apps-in-the-eu/) |
| Tienda alternativa | UE, Japón (iOS 26.2+) y Brasil (iOS 26.5+) | [Apple 118110](https://support.apple.com/en-us/118110), [Japón](https://developer.apple.com/news/?id=074b3wzz), [Brasil](https://developer.apple.com/support/alternative-app-marketplace-br/) |
| Extensión de Safari en iOS | Va dentro de una app contenedora firmada. La documentación solo ofrece App Store, TestFlight o copia ad hoc; la vía «fuera de la App Store» que describe es la de macOS | [Distribuir extensiones](https://developer.apple.com/documentation/safariservices/distributing-your-safari-web-extension) |

No comprobado: si México admite alguna vía alternativa más allá de las listadas (la página de Apple solo cita UE, Japón y Brasil); el proceso y coste de publicar en una tienda alternativa de terceros; licencia GPL-3.0 frente a los términos de cada vía.

## Opciones

1. **`.ipa` sin firmar en GitHub Releases para AltStore/SideStore (recomendada si hay iOS).** Cada usuario firma con su Apple ID. A favor: lo más parecido al APK, sin registrar dispositivos. En contra: caduca cada 7 días, límite de 3 apps y configuración incómoda. Falta comprobar cómo generar el `.ipa` sin cuenta de pago: EAS para dispositivo real pide credenciales de Apple, así que haría falta un Mac o un runner macOS.
2. **Ad hoc con cuenta de pago.** Solo para un círculo cerrado: 99 USD/año y registrar cada dispositivo. No sirve como descarga pública.
3. **No hacer iOS por ahora.** La distribución web exige UE y requisitos difíciles para un proyecto personal, y la extensión de Safari no tiene vía pública fuera de la App Store.

**Decisión (humano, 2026-12-03): opción 3, no hacer iOS por ahora.** No se tocó `app.json`.
