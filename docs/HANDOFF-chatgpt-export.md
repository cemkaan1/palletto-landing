# Palletto Website – Übergabe an Claude (Vorschau, NICHT live)

Stand: 29.12.2026 · Design der zuletzt veröffentlichten privaten ChatGPT-Vorschau, als eigenständige Website für das bestehende Vercel-Setup exportiert.

## Wichtig: Grenzen des Auftrags

Cem hat verbindlich vorgegeben: ChatGPT bekommt keine Logins, Passwörter oder API-Schlüssel. Claude übernimmt ausschließlich die Integration der ZIP in das **Website-Repository**, erst auf einem Vorschau-Branch. Weder produktive Website, DNS, produktive Supabase-Datenbank noch Fahrer-/Hallen-/Büro-App ändern. Keine Live-Freigabe ohne Cem. Die ZIP enthält keine Datenbank, realen Demo-Anfragen, gespeicherten Zugangsdaten, `.git`-Historie oder private ChatGPT-Projekt-Credentials. Vorhandene Mail-Schlüssel nicht ändern oder wiederverwenden. Neue Zugangsdaten ausschließlich durch Cem/Claude und nur in den geschützten Einstellungen des jeweiligen Dienstes hinterlegen.

## Inhalt

- `public/`: 48 HTML-Seiten inkl. Demo-Formular und internem Postfach, alle CSS-/JS-Dateien, Original-Palletto-Logo, Fonts, Bilder, echte PDF-Vorlage. Original-Unterseiten und Blogartikel sind mit dabei.
- `api/demo.js`, `api/demo-inbox.js`, `server/demo-service.js`: neue frameworkfreie Vercel Node-Funktionen. Die ursprüngliche private Vorschau nutzte Cloudflare D1/ChatGPT-Identität; diese Funktionen sind der **Vercel-Adapter**, nicht einfach eine Kopie des D1-Backends. Kein Umbau der produktiven Palletto-App.
- `db/001_website_demo.sql`: neue, getrennte Tabellen/RPCs für Demo-Anfragen, idempotenter Insert, Datenbank-Sperre gegen doppelte Sendungen, HMAC-basierter Spam-Limiter, kein anonymer Tabellenzugriff. Vor Anwendung durch Claude im separaten Testprojekt prüfen.
- `vercel.json`: clean URLs, Weiterleitungen für die entfernte Preiseseite und alte Danke-Seite, noindex-Header, statischer Output `public/`. `sitemap.xml`, `robots.txt` und `llms.txt` sind vorbereitet, aber die Vorschau ist absichtlich nicht indexierbar.
- `.env.example`: nur Variablennamen ohne Werte.
- `npm test`: 20 Mock-/Unit-Szenarien; `npm run build`: statischer Check aller Seiten, Links, Canonicals, Asset-Referenzen und JSON-LD-Syntax. Keine externe Abhängigkeit/kein echter Versand bei diesen Tests.
- `scripts/prepare-live.js`: **nur nach ausdrücklich bestätigtem Livegang**. Entfernt die Vorschau-noindex-Regel ausschließlich für öffentliche Inhalte, passt robots.txt und Testdaten-Hinweis an. Es publiziert nichts.

## Schritt 1 – getrennte Vorschau

1. ZIP entpacken; diesen Stand in einen neuen Branch des Website-Repos einarbeiten. **Nicht ungeprüft die bisherige `main` überschreiben.** Aktuellen Stand sichern; bestehende Vercel-Einstellungen (Domain, Analytics, Header, alte API-Routen, Tracking mit Einwilligung) vergleichen und erforderliche Integrationen erhalten. Logo, Galerie, Mockups und Marketing-Funktionen aus dem Export optisch beibehalten.
2. Vercel-Projekt: Framework Other, Node 22, Output Directory `public`, Build `npm run build`, API-Funktionen im Root `/api`. Ursprung korrekt konfigurieren, Region `fra1` wie im Paket vorgeschlagen mit eurer tatsächlichen Datenregion vergleichen. Kein Standard-Deployment auf die Live-Domain. Vercel-Preview-Zugangsschutz aktiv lassen.
3. In **separater Website-Staging-Datenbank** die SQL-Migration testen und einspielen; nicht im operativen Palletto-System. Supabase REST API muss für die neuen Tabellen/RPCs verfügbar sein. Keine Zugriffsbeschränkung lockern; anon/authenticated dürfen weder Anfragen lesen/schreiben noch RPCs direkt ausführen. Dienstschlüssel nur serverseitig. Wenn ihr statt separatem Supabase euer vorhandenes freigegebenes Website-Backend nutzt, den Adapter bewusst daran anpassen und dieselben Tests wiederholen. Keine bestehenden Kunden- oder Testdaten übertragen.
4. In Vercel **Preview** als geschützte Server-Variablen setzen:

| Variable | Wert / Zweck |
|---|---|
| `PALLETTO_DEMO_DB_URL` | HTTPS-Projekt-URL der separaten Website-Datenbank |
| `PALLETTO_DEMO_DB_KEY` | serverseitiger Supabase-Secret-/Service-Role-Key ausschließlich für die getrennte Website-Datenbank; nicht in Browser/Chat/Git |
| `PALLETTO_RESEND_API_KEY` | eigener Resend-Key `Palletto Website`, ausschließlich Sending access, Domain `palletto.de` |
| `PALLETTO_SITE_ORIGIN` | exakte HTTPS-Vorschau-Origin, ohne Pfad; Link im Mailtext, keine ChatGPT-Vorschau-Adresse |
| `PALLETTO_DEMO_INBOX_TOKEN` | separat generierter starker zufälliger Zugangsschlüssel (mindestens 32 Zeichen); privat im Passwortmanager speichern |
| `PALLETTO_RATE_LIMIT_SECRET` | zweiter unabhängiger starker Zufallswert (mindestens 32 Zeichen) für kurzlebige HMAC-Fingerprints |

Das interne `/demo-eingang` verlangt einen separaten Zugang. Er wird nur im Speicher des Browser-Tabs gehalten; keine Anmeldung mit dem produktiven Palletto-Konto, keine öffentliche Account-Erstellung. Falls Claude eine bestehende SSO-/Admin-Authentifizierung für das Website-Postfach verwenden möchte, muss diese gleichwertig serverseitig geprüft werden. Der Token ist ein bewusst schlanker, separat konfigurierter Übergabeentwurf, keine Erweiterung des Rechtekonzepts der Palletto-App.

Der E-Mail-Versand nutzt fest `noreply@palletto.de` → `info@palletto.de`. Es werden ausschließlich Anfrage-ID und Link verschickt, **keine Kontaktdaten**. Die E-Mail muss nicht an den Interessenten gesendet werden; das war nicht beauftragt. Resend `accepted` ist Provider-Annahme, nicht der Nachweis tatsächlicher Zustellung.

## Schritt 2 – Abnahme in Vorschau (verbindlich)

- [ ] Homepage, alle Unterseiten, Desktop/Tablet/Handy, Navigation und CTA testen; Vergleich mit der privaten ChatGPT-Vorschau.
- [ ] Demo mit eindeutig fiktiven QA-Daten vollständig absenden. Datenbank-Eintrag, Formularbestätigung, Postfach und tatsächlichen E-Mail-Eingang in `info@palletto.de` abgleichen. Resend-Zustellstatus prüfen.
- [ ] Doppelabsenden, Offline-/Netzfehler, leere Pflichtfelder, ungültige E-Mail, Spam-Limit, falsche Herkunft, Mail-Fehler, Retry und CSV prüfen; RLS/RPC-Rechte mit echten anon/authenticated-Rollen verifizieren.
- [ ] Abgebrochener Mailversand kann Status `sending` hinterlassen: in Resend anhand der Anfrage-ID und Versandprotokolle prüfen, bevor man nach manueller Klärung eine DB-Statuskorrektur vornimmt. Kein blindes automatisches Wiederholen. Alle Anfragen bleiben erhalten. Postfach zeigt die jüngsten bis zu 1.000 Anfragen, der CSV-Export dieselbe Auswahl; vor größeren Volumina Pagination/Retention abstimmen.
- [ ] Keine Secrets im HTML oder JS-Bundle, keine echten Personendaten in Funktionslogs. Vercel Firewall/Rate Limit auf `/api/demo` zusätzlich prüfen. SQL löscht abgelaufene Rate-Fingerprints beim nächsten gültigen Insert; für Löschung ohne neue Anfragen und für die Lead-Aufbewahrung eine regelmäßige Löschroutine nach freigegebenem Datenschutzkonzept einrichten. HMAC-Fingerprints sind pseudonym, nicht automatisch anonym.
- [ ] **Bildfreigabe:** Screenshot-Galerie `produktansichten.html` und neun nicht verwendete App-Aufnahmen sind absichtlich nicht im Paket; einige tatsächlich verwendete Produktbilder stammen aus dem Testsystem. Eine automatische Texterkennung hat bei einzelnen Bildern Test-/identitätsbezogene Beschriftungen erkannt, konnte aber nicht alle Bilder auswerten. Vor Livegang jede sichtbare App-Aufnahme auf reale Namen, Firmen, Kennzeichen, Belegnummern, Kontakte und Zugangsdaten prüfen/anonymisieren bzw. mit freigegebenen Demo-Daten neu aufnehmen. Gründerfoto ist vom Nutzer bereitgestellt; Kennzeichen im Foto vor öffentlicher Verwendung mit ihm abstimmen. Generierte Logistikmotive sind illustrativ, keine echten Kunden/Mitarbeiter. Staging-Zugangsschutz wegen der Bildprüfung zwingend.
- [ ] Inhaltliche Produktclaims (einschließlich Staging-Funktionen, Nutzungszahlen, Sprachen, Hosting, Backup, Datenschutz, Sicherheit) durch Cem bestätigen. Keine ungeprüften Garantien veröffentlichen.
- [ ] Rechtstexte von Cem/Verantwortlichen freigeben. `datenschutz.html` enthält aktualisierte tatsächliche Formularfelder/Zweck, aber alte Dienstleister-, Aufbewahrungs- und Cal.com-Passagen müssen gegen die reale Infrastruktur geprüft werden. Die bisherige AGB-Passage verweist auf `preise.html` und eine optionale 30-Tage-Testphase; an das neue Vertriebsmodell anpassen lassen, ohne hier eigenmächtig Vertragsbedingungen zu ändern. AVV/TOM prüfen. Kein Rechtsgutachten in diesem Export.
- [ ] Die öffentliche Selbstregistrierung der App serverseitig abschalten und Login behalten – separat durch die App-Verantwortlichen; nicht Bestandteil dieses Website-Exports. Kein Livegang von ungeprüften App-Funktionen.

## Schritt 3 – SEO/GEO und Veröffentlichung erst nach Cem-OK

- Canonicals/Sitemap/llms.txt wurden einheitlich auf `https://palletto.de` und clean URLs vorbereitet (bisherige Sitemap im alten Repo nutzte den Apex-Host; tatsächliche primäre Domain/Weiterleitungen www↔apex vor Freigabe prüfen). Alle alten `.html`-URLs sollen über Vercel clean URLs erreichbar bleiben/weiterleiten, die Preiseseite auf die Demo. Externe Links, Search Console, Tracking/Consent, Social-Preview und alte Kampagnen-URLs ebenfalls prüfen. Für `/blog/` und Artikel-Slashes tatsächliches Redirectverhalten in Vercel prüfen.
- Nach vollständiger Abnahme und ausdrücklichem OK: `node scripts/prepare-live.js --owner-approved`; danach `npm test`, `npm run build`, kontrollieren, dass nur interne/API-Seiten noindex bleiben. Vor Production-Deployment die produktiven, vom Preview getrennten geschützten Variablen konfigurieren und die Absendermail tatsächlich testen.
- Erst dann bestehende Produktions-Domain im vorhandenen Website-Projekt auf den freigegebenen Commit schalten. Kein DNS-Wechsel nötig, sofern dasselbe Projekt verwendet wird; vorher tatsächlich prüfen. Rollback-Punkt erhalten. Nach Veröffentlichung Sitemap einreichen und Link-/Formular-Test wiederholen.

## Prüfstatus dieses Exports

Lokal: 20/20 Backend-Tests mit simulierten DB-/Resend-Antworten; 48 HTML-Seiten, 4.171 interne Verweise und 941 lokale Asset-Verweise (statischer Check; kein Browser-Klicktest dieses Adapters). Scripts auf JS-Syntax geprüft; Schema JSON-LD syntaktisch geparst. Keine echte Supabase-Migration ausgeführt, keine Vercel-Vorschau dieses ZIP deployt, keine echte E-Mail gesendet. Die bisherigen privaten ChatGPT-Site- und App-Stände bleiben unverändert.
