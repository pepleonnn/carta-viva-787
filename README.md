# 7vuit7 · Web (Matadepera + Terrassa)

Web estàtica de marca amb dos locals i la carta viva integrada. Català a l'arrel, castellà a `/es/`.

## Estructura publicada

```
/                 portada de marca (dos locals, la casa, carta viva, reserves)
/matadepera/      fitxa del local: horari en directe, com arribar, contacte, espais (amb dades estructurades per a Google)
/terrassa/        pre-obertura: compte enrere i llista d'avís
/legal/           avís legal, privacitat i cookies (plantilla: falta omplir dades del titular)
/carta/           la carta viva (QR de les taules). Accepta ?lang=ca|es|en
/es/...           el mateix en castellà
sitemap.xml, robots.txt
```

## Editar i generar

- Textos: `src/pages/*.html`, amb `[[català||castellano]]`.
- Capçalera i peu: `src/partials/`.
- Estils i scripts: `static/assets/`.
- Carta: `static/carta/data/menu.js`.
- Domini definitiu: variable `DOMAIN` a `build.py`.

```
python3 build.py     # genera dist/, que és el que es publica
```

## Pendent abans de publicar

1. Domini definitiu (i redireccions des de les URL antigues de Wix).
2. Sistema de reserves: posar l'enllaç o widget als botons "Reservar".
3. Formulari de Terrassa: posar l'URL del servei de correu a `data-endpoint`.
4. Dades del titular a `/legal/`.
5. Adreça, telèfon i horari de Terrassa quan estiguin confirmats.
6. Fotos i vídeos propis (els vídeos de la carta són ara d'exemple, de tercers).
