# 7vuit7 · Web (Matadepera + Terrassa)

Web estàtica de marca amb dos locals i la carta viva integrada. Català a l'arrel, castellà a `/es/`.

## Estructura publicada

```
/                          portada: què és, tria de restaurant, cuina, espai, carta viva, grups, reserva
/matadepera/               pàgina del restaurant (la que s'enllaça a la fitxa de Google): foto, dades, carta, local, horari, adreça i mapa, FAQ
/matadepera/carta/         carta per capítols (HTML indexable, fitxa de cada plat, al·lèrgens, CA/ES/EN)
/matadepera/carta-viva/    carta en vídeo a pantalla completa  ->  URL del QR dinàmic de Matadepera (#id-del-plat obre un plat concret)
/terrassa/ ...             el mateix per a Terrassa (pre-obertura): llista d'avís, carta, local, lloc per a l'horari, l'adreça i el mapa
/terrassa/carta-viva/      URL del QR dinàmic de Terrassa
/reservar/                 sol·licitud de reserva (WhatsApp, email o telèfon) fins que hi hagi app de reserves
/grups/  (/es/grupos/)     menús de grup i formulari de sol·licitud
/legal/                    avís legal, privacitat i cookies (plantilla, falta la raó social)
/404.html                  pàgina d'error
/carta/ i /la-carta-i-menús/   redirigeixen a /matadepera/carta/ (la segona és l'URL antiga de Wix)
/es/...                    tot en castellà
```

Formularis: reserva (/reservar/), grups (/grups/) i avís d'obertura (/terrassa/#avisa). Els dos primers preparen el
missatge i l'envien per WhatsApp o email; el tercer necessita un servei de correu (data-endpoint).
Mapes: bloc `.map` a cada pàgina de restaurant; Google Maps només es carrega quan la persona prem "Veure el mapa".
Fotos: `{ph:nom|sizes|alt}` a les plantilles; originals a photos-src/ (del web actual, 2538 px).

## Editar i generar

- Textos: `src/pages/*.html`, amb `[[català||castellano]]`.
- Capçalera i peu: `src/partials/`.
- Estils i scripts: `static/assets/`.
- Carta (tots dos locals): `static/assets/data/menu.js` i `menu-en.js`.
- Domini definitiu: variable `DOMAIN` a `build.py`.

```
python3 build.py     # genera dist/, que és el que es publica
```

## Rendiment

CSS en línia, HTML/CSS/JS minificats, fotos en WebP amb mides responsives i JPEG de reserva, logotips en WebP,
fonts pròpies amb preload. Lighthouse (mòbil, local): rendiment 95-99, SEO 100, bones pràctiques 100.

## Fotos

photos-src/ té les quatre fotos del web actual (Wix) a 2538 px. Falten: façana i sala de Terrassa, la brasa,
la taula parada i quatre o cinc plats de la casa.

## Pendent abans de publicar

1. Domini definitiu (i redireccions des de les URL antigues de Wix).
2. Sistema de reserves: posar l'enllaç o widget als botons "Reservar".
3. Formulari de Terrassa: posar l'URL del servei de correu a `data-endpoint`.
4. Dades del titular a `/legal/`.
5. Adreça, telèfon i horari de Terrassa quan estiguin confirmats.
6. Fotos i vídeos propis (els vídeos de la carta són ara d'exemple, de tercers).

## Demo a GitHub Pages

```
DOMAIN=https://pepleonnn.github.io/carta-viva-787 BASE=/carta-viva-787/ DEMO=1 python3 build.py
```

El contingut de `dist/` es publica a la branca `main` del repositori `carta-viva-787`; el codi font, a la branca `source`.
`DEMO=1` posa `noindex` a totes les pàgines perquè la demo no competeixi a Google amb el domini real.

## Capa v5 (desembre 2026)

Disseny nou inspirat en webs de grans espais gastronòmics: foto a tota pantalla, titulars en majúscules, targetes altes, línia del dia i peu fosc. Estils a `static/assets/v5.css`.
Les fotos `ref-*` de `static/assets/photos/` són **imatges de referència** d'Unsplash (llicència lliure) i surten marcades al web com a «Imatge de referència»: s'han de substituir per fotos pròpies abans de publicar al domini real.
