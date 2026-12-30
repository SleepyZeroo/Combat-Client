#!/bin/bash
cd "$(dirname "$0")" || exit 1
# Neue Version: Token und Einstellungen aus dem Ordner davor übernehmen (der zuletzt benutzte)
if [ ! -s token.txt ]; then
  LAST="$(ls -td ../gravity-discord-bot*/token.txt 2>/dev/null | head -1)"
  if [ -n "$LAST" ]; then
    OLD="$(dirname "$LAST")"; ( umask 077; cp "$OLD/token.txt" token.txt )
    [ -f "$OLD/settings.json" ] && [ ! -f settings.json ] && cp "$OLD/settings.json" settings.json
    echo "Token und Einstellungen vom alten Ordner übernommen."
  fi
fi
if ! command -v node >/dev/null; then echo "Es fehlt noch Node.js. Bitte von https://nodejs.org die LTS-Version installieren und dann nochmal starten."; exit 1; fi
if [ ! -d node_modules/discord.js ]; then echo "Erster Start, das dauert kurz ..."; npm install --omit=dev --no-audit --no-fund || exit 1; fi
if [ ! -s token.txt ]; then
  echo; echo "Füge deinen Bot-Token ein und drücke Enter. Man sieht dabei nichts, das ist normal."
  read -rs T; echo
  T="$(printf %s "$T" | tr -d '[:space:]')"; [ -z "$T" ] && { echo "Es kam kein Token an."; exit 1; }
  ( umask 077; printf %s "$T" > token.txt )
fi
AWAKE=""; command -v caffeinate >/dev/null && AWAKE="caffeinate -i"
while true; do $AWAKE node run.js; [ $? = 75 ] || break; done
