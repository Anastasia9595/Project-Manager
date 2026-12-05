# Projekt-Detailseite und Aufgaben-Detailseite – Design

## Ziel
Ein Klick auf den Projektnamen öffnet `/projects/[id]` mit allen wichtigen Daten der Druckstrecke, ihren Aufgaben
und Dokumenten. Von dort geht es zum Kunden (`/company-profile/[id]`) und zu jeder Aufgabe (`/tasks/[id]`).

## Entscheidungen
- **Nur Admin und Agentur** (`canViewInternalWork`) für beide neuen Seiten und die Dokument-Routen. Kunden werden
  auf `/` umgeleitet (API: `403`); für sie ist der Projektname kein Link.
- **Projektdaten nur lesen**, außer den internen Notizen (`PUT /api/projects/[id]/notes`, höchstens 2000 Zeichen).
  Wer sie ändern darf, regelt die bestehende `update`-Regel in Directus (eigene, selbst angelegte oder nicht
  zugewiesene Projekte).
- **Aufgaben: nur die, die Directus der Person zeigt** (Mitarbeiter: zugewiesene oder selbst angelegte; Admin: alle).
  Die Rechte an `tasks` bleiben. Überschrift der Karte: „Meine Aufgaben“ für Mitarbeiter, „Aufgaben“ für Admin.
- **Kennzahlen im Kopf:** Aufgaben (erledigt/gesamt, nur die sichtbaren), PAL-Termin, Auflage, Medientyp. Kein
  Fortschrittsbalken.
- **Dokumente:** hochladen (mehrere), herunterladen, löschen mit `ConfirmDialog`. Keine Kategorien.
- **Dateitypen:** PDF, JPG, PNG, WEBP, TIFF, DOC(X), XLS(X), PPT(X), ZIP; je Datei höchstens 50 MB.
  AI/PSD/INDD sind nicht erlaubt.

## Projektseite `/projects/[id]`
Aufbau wie die Kunden-Detailseite (Karten, `shared/Card`, `InfoRow`).

| Bereich | Felder aus `printing_lines` |
|---|---|
| Kopf | `name`, `project_number`, `status`, Zurück-Link, Button zum Kunden (`tenant.tenant_name`) |
| Termine | `pal_date`, Datenübergabe (`pal_date − buffer_days`), `delivery_date`, `distribution_date`, `valid_until` |
| Produktion | `media_type.name`, `variant.name`, `category.name`, `printing_company`, `circulation`, `delivery_type` |
| Kontakte | `assigned_contact` (Name), `tenant_user` (Ansprechperson des Kunden) |
| Texte | `project_description`, `internal_notes` (als reiner Text) |
| Aufgaben | Liste: Titel (Link), Fälligkeit, Priorität, erledigt |
| Dokumente | Name, Größe, Datum, hochgeladen von; Upload, Download, Löschen |

Leere Werte erscheinen als „–“. Unbekannte, nicht erlaubte oder stornierte Projekte liefern `404`.
Ein Projekt ohne `pal_date` wird trotzdem angezeigt.

## Aufgabenseite `/tasks/[id]`
Titel, `description`, `notes`, Priorität, Fälligkeit, Zuständige Person, eigene erfasste Zeit, Link zum Projekt,
Erledigt-Schalter (bestehendes `PATCH /api/tasks/[id]`, Rückfrage beim Wieder-Öffnen wie bisher).
Nicht sichtbare oder unbekannte Aufgaben liefern `404`. Läuft ein Timer auf der Aufgabe, wird er beim Abhaken
wie bisher gestoppt und gebucht.

## Links dorthin
Projektname in `ProjectsTable` (Dashboard und `/projects`), nur für Admin und Agentur.

## API
| Route | Zweck |
|---|---|
| `POST /api/projects/[id]/documents` | `multipart/form-data`, eine Datei je Anfrage; Typ und Größe serverseitig prüfen, nach Directus laden, verknüpfen |
| `GET /api/projects/[id]/documents/[fileId]` | Download als `attachment` |
| `DELETE /api/projects/[id]/documents/[fileId]` | Datei löschen |

- Download und Löschen prüfen zuerst, dass die Datei an genau diesem Projekt hängt, sonst `404`.
- Schlägt das Verknüpfen fehl, wird die hochgeladene Datei wieder gelöscht (Fehler dabei wird geloggt).
- Mehrere Dateien lädt der Browser nacheinander; Fehler werden je Datei gemeldet.

## Directus-Änderungen
Claude legt sie per API an, aber erst nach ausdrücklicher Freigabe.

1. Junction-Collection `printing_lines_files`: `id`, `printing_lines_id` → `printing_lines`,
   `directus_files_id` → `directus_files`; beide Fremdschlüssel `ON DELETE CASCADE`.
   Alias-Felder `printing_lines.documents` und `directus_files.printing_lines`.
2. Policy „Orange Mitarbeiter“:
   - `printing_lines_files`: `read`, `create`, `delete`
   - `directus_files`: `delete`, nur wenn die Datei an einem Projekt hängt **oder** selbst hochgeladen wurde
   - `directus_users`: `read` auf `id`, `first_name`, `last_name` für alle Benutzer
   - `directus_users`: `read` auf `id`, `email`, `avatar`, nur für Benutzer mit Rolle „Administrator“ oder „Agentur Mitarbeiter“
     (Kontaktkarte: „Schreiben“ und Profilbild; Kundenkontakte zeigen Initialen)
   - `read` auf `media_types`, `media_variants`, `media_categories`, `printing_companies`, `tenant_users`
     prüfen und nur Fehlendes ergänzen

## Struktur
```
src/services/projects/project-detail.{types,mapper,repository}.ts      (+ Mapper-Test)
src/services/projects/documents.{validation,handlers,repository,client}.ts (+ Tests für Validierung, Handler)
src/services/tasks/task-detail.{mapper,repository}.ts                  (+ Mapper-Test)
src/pages/projects/[id].astro, src/pages/tasks/[id].astro
src/pages/api/projects/[id]/documents/{index,[fileId]}.ts
src/components/projects/detail/, src/components/tasks/detail/
src/i18n/de.ts, en.ts
```

## Tests
Vitest für Mapper, Datei-Validierung und Handler (`400`/`403`/`404`, Aufräumen). `npm test`, `npx astro check`,
`npx eslint src`. Live mit Agentur-Login: Upload, Download, Löschen, Links, `404`-Fälle; Kunden-Login wird umgeleitet.

## Bekannte Grenzen
- Wer Verknüpfungen anlegen darf, kann technisch auch eine fremde Datei (z. B. ein Logo) an ein Projekt hängen und
  sie dann löschen. Die App bietet das nicht an; nur direkt über die Directus-API möglich.
- Das Upload-Limit von Directus und vom Hosting ist noch nicht geprüft; 50 MB beim Live-Test bestätigen.

## Nicht enthalten
Projekt oder Aufgabe bearbeiten, Timer auf der Aufgabenseite, Dokumente für Kunden, Dokument-Kategorien.
