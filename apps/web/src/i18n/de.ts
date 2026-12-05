const de = {
  sidebar: {
    overview: "Übersicht",
    planning: "Planung",
    dashboard: "Dashboard",
    projects: "Projekte",
    tasks: "Aufgaben",
    companyProfile: "Kundenprofile",
    settings: "Einstellungen",
    timeTracking: "Zeiterfassung",
    calendar: "Kalender",
  },
  user: {
    account: "Konto",
    logout: "Abmelden",
  },
  loginForm: {
    title: "Anmeldung",
    emailLabel: "E-Mail",
    passwordLabel: "Passwort",
    submitButton: "Anmelden",
    invalidCredentials: "E-Mail oder Passwort ist falsch.",
    genericError:
      "Anmeldung derzeit nicht möglich. Bitte versuche es später erneut.",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
    rememberAccount: "Konto merken",
    subtitle: "Schön, dich wiederzusehen! Melde dich an, um fortzufahren.",
  },

  projectsPage: {
    title: "Projekte",
    subtitle: "Hier findest du alle Projekte wieder",
    searchPlaceholder: "Projekte oder Kunden suchen",
    newProject: "Neues Projekt",
    pagination: {
      of: "von",
      previous: "Vorherige Seite",
      next: "Nächste Seite",
    },
    statusFilterLabel: "Nach Status filtern",
    filters: {
      all: "Alle",
      active: "Aktiv",
      created: "Erstellt",
      completed: "Abgeschlossen",
    },
    form: {
      title: "Neues Projekt",
      description:
        "Lege ein Projekt für einen bestehenden Kunden an. Die Projektnummer wird automatisch vergeben.",
      requiredNote: "Felder mit * sind Pflichtfelder.",
      projectSection: "Projekt",
      scheduleSection: "Termine",
      textsSection: "Texte",
      name: "Projektname",
      tenant: "Kunde",
      tenantUser: "Kontaktperson",
      mediaType: "Medientyp",
      variant: "Variante",
      printingCompany: "Druckerei",
      circulation: "Auflage",
      palDate: "PAL-Datum",
      bufferDays: "Puffer bis Datenübergabe (Tage)",
      deliveryType: "Lieferart",
      deliveryDate: "Lieferdatum",
      distributionDate: "Verteildatum",
      validUntil: "Gültig bis",
      calendarLocale: "de",
      clearDate: "Datum entfernen",
      projectDescription: "Beschreibung",
      internalNotes: "Interne Notizen",
      deliveryTypes: {
        pal: "PAL",
        delivery: "Lieferung",
      },
      placeholders: {
        name: "Zum Beispiel: Herbstprospekt 2027",
        tenant: "Kunde auswählen",
        tenantUser: "Kontaktperson auswählen",
        tenantUserNeedsTenant: "Zuerst Kunden auswählen",
        tenantUserNone: "Keine Kontaktpersonen für diesen Kunden",
        tenantUserEmpty: "Ohne Kontaktperson",
        mediaType: "Medientyp auswählen",
        variant: "Variante auswählen",
        variantNeedsMediaType: "Zuerst Medientyp auswählen",
        variantNone: "Keine Varianten für diesen Medientyp",
        printingCompany: "Druckerei auswählen",
        circulation: "z. B. 50000",
        bufferDays: "z. B. 2",
        date: "Datum auswählen",
        deliveryType: "Lieferart auswählen",
        deliveryTypeEmpty: "Ohne Lieferart",
        description: "Worum geht es in diesem Projekt?",
        internalNotes: "Nur für das Team sichtbar",
      },
      validation: {
        required: {
          name: "Bitte gib einen Projektnamen ein.",
          tenantId: "Bitte wähle einen Kunden aus.",
          mediaTypeId: "Bitte wähle einen Medientyp aus.",
          variantId: "Bitte wähle eine Variante aus.",
          printingCompanyId: "Bitte wähle eine Druckerei aus.",
          circulation: "Bitte gib eine Auflage ein.",
          palDate: "Bitte wähle ein PAL-Datum aus.",
        },
        invalid: "Bitte wähle einen Eintrag aus der Liste aus.",
        invalidCirculation:
          "Bitte gib eine ganze Zahl zwischen 1 und 10.000.000 ein.",
        invalidBufferDays:
          "Bitte gib eine ganze Zahl zwischen 0 und 365 Tagen ein.",
        invalidDate: "Bitte wähle ein gültiges Datum aus.",
        pastDate:
          "Das PAL-Datum darf nicht in der Vergangenheit liegen. Wähle heute oder einen späteren Tag.",
        tooLong: "Der Text ist zu lang. Bitte kürze ihn.",
      },
      errors: {
        sessionExpired:
          "Deine Sitzung ist abgelaufen. Melde dich erneut an und lege das Projekt dann noch einmal an.",
        forbidden:
          "Dir fehlt die Berechtigung, Projekte anzulegen. Wende dich an deine Administration.",
        invalidVariant:
          "Die gewählte Variante gehört nicht zu diesem Medientyp. Wähle eine andere Variante.",
        invalidContact:
          "Die gewählte Kontaktperson gehört nicht zu diesem Kunden. Wähle eine andere Kontaktperson.",
        saveError:
          "Das Projekt konnte nicht angelegt werden. Prüfe deine Verbindung und versuche es erneut.",
        timeout:
          "Das Speichern dauert ungewöhnlich lange. Prüfe die Projektliste, bevor du es noch einmal versuchst.",
      },
      loading: "Kunden, Medientypen und Druckereien werden geladen …",
      optionsError:
        "Die Auswahllisten konnten nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.",
      retry: "Erneut versuchen",
      save: "Projekt anlegen",
      saving: "Wird angelegt …",
      cancel: "Abbrechen",
      close: "Schließen",
      created: "Projekt „{name}“ wurde angelegt.",
    },
  },

  tasksPage: {
    title: "Meine Aufgaben",
    openTasks: "offene Aufgaben",
    searchPlaceholder: "Aufgaben suchen",
    newTask: "Neue Aufgabe",
    noResults: "Keine Aufgaben gefunden.",
    hoursUnit: "Std.",
    viewSwitch: "Ansicht",
    views: { list: "Liste", kanban: "Kanban" },
    emptyColumn: "Keine Aufgaben",
    filter: {
      reset: "Zurücksetzen",
      search: "Suchen",
      empty: "Keine Treffer",
      count: "Aufgaben",
      remove: "Filter entfernen: {name}",
    },
    summary: {
      today: "Heute erfasst",
      week: "Diese Woche erfasst",
    },
    timer: {
      running: "Läuft:",
      stop: "Stoppen",
      start: "Zeiterfassung starten",
      stopTask: "Zeiterfassung stoppen",
      locked: "Es läuft bereits eine Zeiterfassung",
      bookError: "Die Zeit konnte nicht gebucht werden.",
    },
    groups: {
      overdue: "Überfällig",
      today: "Heute fällig",
      thisWeek: "Diese Woche",
      later: "Später",
    },
    columns: {
      task: "Aufgabe",
      project: "Projekt",
      customer: "Kunde",
      priority: "Priorität",
      dueDate: "Fällig am",
      time: "Zeit",
      action: "Aktion",
    },
    priority: {
      high: "Hoch",
      medium: "Mittel",
      low: "Niedrig",
    },
    form: {
      title: "Neue Aufgabe",
      description:
        "Lege eine Aufgabe zu einem offenen Projekt an. Eine Vorlage füllt Titel, Beschreibung und Fälligkeit vor.",
      requiredNote: "Felder mit * sind Pflichtfelder.",
      template: "Vorlage",
      name: "Titel",
      project: "Projekt",
      dueDate: "Fällig am",
      calendarLocale: "de",
      priority: "Priorität",
      taskDescription: "Beschreibung",
      priorities: {
        high: "Hoch",
        medium: "Mittel",
        low: "Niedrig",
      },
      placeholders: {
        template: "Vorlage auswählen",
        templateEmpty: "Ohne Vorlage",
        name: "Zum Beispiel: Druckdaten prüfen",
        project: "Projekt auswählen",
        projectNone: "Keine offenen Projekte vorhanden",
        dueDate: "Datum auswählen",
        description: "Was ist zu tun?",
      },
      validation: {
        required: {
          name: "Bitte gib einen Titel ein.",
          projectId: "Bitte wähle ein Projekt aus.",
          dueDate: "Bitte wähle ein Fälligkeitsdatum aus.",
        },
        invalid: "Bitte wähle einen Eintrag aus der Liste aus.",
        invalidDate: "Bitte wähle ein gültiges Datum aus.",
        tooLong: "Der Text ist zu lang. Bitte kürze ihn.",
      },
      errors: {
        sessionExpired:
          "Deine Sitzung ist abgelaufen. Melde dich erneut an und lege die Aufgabe dann noch einmal an.",
        forbidden:
          "Dir fehlt die Berechtigung, Aufgaben anzulegen. Wende dich an deine Administration.",
        invalidProject:
          "Das gewählte Projekt ist nicht mehr verfügbar. Wähle ein anderes Projekt.",
        saveError:
          "Die Aufgabe konnte nicht angelegt werden. Prüfe deine Verbindung und versuche es erneut.",
        timeout:
          "Das Speichern dauert ungewöhnlich lange. Prüfe die Aufgabenliste, bevor du es noch einmal versuchst.",
      },
      loading: "Projekte und Vorlagen werden geladen …",
      optionsError:
        "Die Auswahllisten konnten nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.",
      retry: "Erneut versuchen",
      save: "Aufgabe anlegen",
      saving: "Wird angelegt …",
      cancel: "Abbrechen",
      close: "Schließen",
      created: "Aufgabe „{name}“ wurde angelegt.",
    },
  },

  customerContactsPage: {
    title: "Kundenkontakte",
    subtitle: "Hier findest du alle Kundenkontakte",
    searchPlaceholder: "Kunde oder Ansprechpartner suchen",
    newCustomerContact: "Neuer Kundenkontakt",
    form: {
      title: "Neuer Kundenkontakt",
      description: "Lege eine Kontaktperson für einen bestehenden Kunden an.",
      requiredNote: "Felder mit * sind Pflichtfelder.",
      personSection: "Person",
      contactSection: "Kontaktdaten",
      firstName: "Vorname",
      lastName: "Nachname",
      tenant: "Kunde",
      location: "Standort",
      position: "Position",
      isActive: "Aktiver Kontakt",
      isActiveHint:
        "Deaktiviere den Kontakt, wenn die Person nicht mehr erreichbar ist.",
      email: "E-Mail-Adresse",
      phone: "Telefon",
      mobile: "Mobiltelefon",
      preferredContact: "Bevorzugter Kontaktweg",
      preferredContactHint:
        "Optional. Wähle den Weg, auf dem die Person am liebsten erreicht wird.",
      preferredContactClear: "Auswahl zurücksetzen",
      notes: "Notizen",
      placeholders: {
        firstName: "Anna",
        lastName: "Muster",
        tenant: "Kunde auswählen",
        location: "Standort auswählen",
        locationNeedsTenant: "Zuerst Kunden auswählen",
        locationNone: "Keine Standorte für diesen Kunden",
        locationEmpty: "Ohne Standort",
        position: "Position auswählen",
        positionEmpty: "Ohne Position",
        email: "name@firma.de",
        phone: "0561 123456",
        mobile: "0170 1234567",
        notes: "Zum Beispiel: am besten vormittags erreichbar",
      },
      positions: {
        management: "Geschäftsleitung",
        assistenz_von_fr_seifert: "Assistenz von Fr. Seifert",
        assistenz_empfang: "Assistenz/Empfang",
        buchhaltung: "Buchhaltung",
        werbeabteilung: "Werbeabteilung",
      },
      contactMethods: {
        email: "E-Mail",
        phone: "Telefon",
        mobile: "Mobil",
      },
      validation: {
        required: {
          firstName: "Bitte gib einen Vornamen ein.",
          lastName: "Bitte gib einen Nachnamen ein.",
          tenantId: "Bitte wähle einen Kunden aus.",
        },
        invalidEmail:
          "Bitte gib eine gültige E-Mail-Adresse ein, z. B. name@firma.de.",
        invalidPhone:
          "Bitte gib eine gültige Telefonnummer ein, z. B. 0561 123456.",
        tooLong: "Der Text ist zu lang. Bitte kürze ihn.",
      },
      loading: "Kunden und Standorte werden geladen …",
      optionsError:
        "Kunden und Standorte konnten nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.",
      forbidden:
        "Dir fehlt die Berechtigung, Kontaktpersonen anzulegen. Wende dich an deine Administration.",
      sessionExpired:
        "Deine Sitzung ist abgelaufen. Melde dich erneut an und lege den Kontakt dann noch einmal an.",
      invalidLocation:
        "Der gewählte Standort gehört nicht zu diesem Kunden. Wähle einen anderen Standort.",
      retry: "Erneut laden",
      save: "Kontaktperson anlegen",
      saving: "Wird angelegt …",
      cancel: "Abbrechen",
      close: "Schließen",
      saveError:
        "Die Kontaktperson konnte nicht angelegt werden. Prüfe deine Verbindung und versuche es erneut.",
      created: "{name} wurde als Kontaktperson angelegt.",
    },
    pagination: {
      of: "von",
      previous: "Vorherige Seite",
      next: "Nächste Seite",
    },
    detail: {
      back: "Zurück zur Übersicht",
      breadcrumbLabel: "Brotkrümelnavigation",
      editProfile: "Profil bearbeiten",
      branches: "Filialen",
      branchesSubtitle:
        "Übersicht der Standorte mit Adresse und Kontaktinformationen.",
      contactPersons: "Ansprechpartner",
      note: "Bemerkung",
      noContactPersons: "Keine Ansprechpartner vorhanden.",
      noNote: "Keine Bemerkung vorhanden.",
      columns: {
        name: "Ansprechpartner",
        position: "Position",
        phone: "Telefonnummer",
        email: "E-Mail",
      },
    },
  },

  settingsPage: {
    title: "Profil Einstellungen",
    avatarHint: "Profilbild-Größe: 400px x 400px",
    uploadNew: "Neu hochladen",
    basic: {
      title: "Grundlegende Informationen",
      description:
        "Diese Angaben sind für andere Teammitglieder in deinem Profil sichtbar.",
      firstName: "Vorname",
      lastName: "Nachname",
      email: "E-Mail-Adresse",
      about: "Über mich",
      aboutPlaceholder: "Erzähle etwas über dich...",
    },
    more: {
      title: "Weitere Informationen",
      description:
        "Ergänze deine Kontaktdaten und deine Position im Unternehmen.",
      phone: "Telefonnummer",
      position: "Position",
      address: "Adresse",
    },
    save: "Änderung speichern",
    saveError: "Speichern nicht möglich. Bitte versuche es später erneut.",
    validation: {
      required: "Dieses Feld ist erforderlich.",
      invalidEmail: "Bitte gib eine gültige E-Mail-Adresse ein.",
      aboutTooLong: "Der Text darf höchstens 300 Zeichen lang sein.",
      invalidPhone: "Bitte gib eine gültige Telefonnummer ein.",
      passwordTooShort: "Das Passwort muss mindestens 8 Zeichen haben.",
      passwordMismatch: "Die neuen Passwörter stimmen nicht überein.",
    },
    successDialog: {
      title: "Erfolgreich gespeichert!",
      profileDescription: "Folgende Änderungen wurden gespeichert:",
      passwordDescription: "Dein Passwort wurde erfolgreich geändert.",
      close: "Schließen",
    },
    notifications: {
      title: "Benachrichtigungseinstellung",
      description:
        "Lege fest, worüber du per E-Mail informiert werden möchtest.",
      newProjects: "Neue Projekte",
      newProjectsDescription:
        "Erhalte eine E-Mail, wenn ein neues Projekt angelegt wird.",
      newTasks: "Neue Aufgaben",
      newTasksDescription:
        "Erhalte eine E-Mail, wenn dir eine neue Aufgabe zugewiesen wird.",
      updates: "Updates und Ankündigungen",
      updatesDescription:
        "Erhalte E-Mails zu Neuerungen und wichtigen Ankündigungen.",
    },
    password: {
      title: "Passwort & Sicherheit",
      description:
        "Ändere dein Passwort regelmäßig, um dein Konto zu schützen. Es muss mindestens 8 Zeichen lang sein.",
      current: "Aktuelles Passwort",
      new: "Neues Passwort",
      confirm: "Neues Passwort bestätigen",
      submit: "Passwort ändern",
      invalidCurrent: "Das aktuelle Passwort ist falsch.",
      rejected: "Das neue Passwort erfüllt die Anforderungen nicht.",
    },
  },
  calendarPage: {
    title: "Kalender",
    subtitle: "Fristen und Termine im Überblick",
    saveError: "Die Aufgabe konnte nicht gespeichert werden.",
    views: {
      month: "Monat",
      week: "Woche",
      day: "Tag",
    },
    viewSwitch: "Ansicht wählen",
    navigation: {
      month: { previous: "Vorheriger Monat", next: "Nächster Monat" },
      week: { previous: "Vorherige Woche", next: "Nächste Woche" },
      day: { previous: "Vorheriger Tag", next: "Nächster Tag" },
    },
    weekTitle: "KW {week} · {range}",
    openDay: "Tagesansicht für {date} öffnen",
    noEntries: "Keine Aufgaben oder Projekte an diesem Tag.",
    today: "Heute",
    legend: "Legende:",
    legendType: "Typ",
    project: "Projekt",
    task: "Aufgabe",
    weekdays: [
      "Montag",
      "Dienstag",
      "Mittwoch",
      "Donnerstag",
      "Freitag",
      "Samstag",
      "Sonntag",
    ],
    status: {
      overdue: "Überfällig",
      inProgress: "In Bearbeitung",
      open: "Offen",
      done: "Abgeschlossen",
    },
    progress: "{done} von {total} Aufgaben erledigt",
    more: "+{count} weitere",
    moreTitle: "Alle Einträge am {date}",
    reopenDialog: {
      title: "Aufgabe wieder öffnen?",
      description:
        "„{title}“ ist abgeschlossen. Möchtest du die Aufgabe wirklich wieder auf offen stellen?",
      confirm: "Wieder öffnen",
      cancel: "Abbrechen",
    },
    footer: {
      overdue: "Fällig am {date} · seit {days} Tagen",
      overdueYesterday: "Fällig am {date} · seit gestern",
      today: "Heute fällig",
      soon: "Fällig am {date} · in {days} Tagen",
      tomorrow: "Fällig am {date} · morgen",
      later: "Fällig am {date}",
      done: "Abgeschlossen am {date}",
      doneWithoutDate: "Abgeschlossen",
    },
  },
  timeTrackingPage: {
    title: "Zeiterfassung",
    subtitle: "Deine Arbeitszeit pro Tag und Aufgabe erfassen",
    weekNavigation: {
      previous: "Vorherige Woche",
      next: "Nächste Woche",
      today: "Heute",
      label: "KW {week} · {range}",
      openPicker: "Woche auswählen, angezeigt: {label}",
      weekNumberHeader: "KW",
      navigationLabel: "Wochennavigation",
      weekNumberLabel: "Kalenderwoche",
    },
    status: {
      title: "Wochenstatus KW {week}",
      ofTarget: "von {target} Soll",
      progress: "Wochensoll erreicht",
      today: "Heute erfasst",
      entryCount: { one: "1 Eintrag", other: "{count} Einträge" },
    },
    form: {
      createTitle: "Zeit buchen",
      editTitle: "Eintrag bearbeiten",
      required: "Pflichtfeld",
      project: "Projekt",
      projectPlaceholder: "Projekt suchen",
      projectEmpty: "Kein Projekt gefunden.",
      task: "Aufgabe",
      selectProjectFirst: "Wähle zuerst ein Projekt aus.",
      noTasks: "Für dieses Projekt gibt es noch keine Aufgaben.",
      taskDone: "Aufgabe ist abgeschlossen – trotzdem buchen?",
      date: "Datum",
      duration: "Dauer",
      hours: "Stunden",
      minutes: "Minuten",
      total: "Gesamt: {duration}",
      description: "Beschreibung (optional)",
      descriptionPlaceholder: "Was hast du gemacht?",
      submit: "{duration} buchen",
      reset: "Zurücksetzen",
      save: "Änderungen speichern",
      delete: "Eintrag löschen",
      cancel: "Abbrechen",
      futureWeek: "Für zukünftige Wochen kannst du noch keine Zeit buchen.",
      validation: {
        project: "Wähle ein Projekt aus, um Zeit zu buchen.",
        task: "Wähle eine Aufgabe aus.",
        duration: "Gib eine Dauer von mindestens 1 Minute ein.",
        durationInvalid: "Gib ganze Stunden und 0 bis 59 Minuten ein.",
        description: "Die Beschreibung darf höchstens {max} Zeichen lang sein.",
        dailyLimit:
          "Mehr als {hours} Stunden an einem Tag – bitte prüfe deine Eingabe.",
      },
    },
    overview: {
      title: "Wochenübersicht",
      export: "Woche exportieren",
      projectTask: "Projekt / Aufgabe",
      total: "Summe",
      expand: "{project} aufklappen",
      collapse: "{project} zuklappen",
      dayTotal: "Gesamt pro Tag",
      target: "Soll",
      difference: "Differenz",
      today: "heute",
      empty:
        "Diese Woche noch keine Zeiten gebucht. Wähle oben ein Projekt und buche deine erste Zeit.",
      showEntries: "{task}, {date}, {duration} – Einträge anzeigen",
      addEntry: "{task}, {date} – Zeit buchen",
    },
    popover: {
      title: "{task} · {date}",
      close: "Schließen",
      edit: "Bearbeiten",
      delete: "Löschen",
      noDescription: "Keine Beschreibung",
      confirmDelete: "{duration}-Eintrag löschen?",
      confirm: "Löschen",
      keep: "Behalten",
      total: "Gesamt: {duration}",
      add: "Eintrag hinzufügen",
    },
    toast: {
      created: "{duration} gebucht",
      updated: "Änderungen gespeichert",
      deleted: "Eintrag gelöscht",
      undo: "Rückgängig",
      undone: "Rückgängig gemacht",
      error: "Das hat nicht geklappt. Bitte versuche es erneut.",
    },
    csv: {
      date: "Datum",
      project: "Projekt",
      projectId: "Projekt-ID",
      task: "Aufgabe",
      duration: "Dauer (h:mm)",
      minutes: "Dauer (Minuten)",
      description: "Beschreibung",
    },
  },
  dashboard: {
    viewAll: "Alle anzeigen",
    projectStats: {
      title: "Projektstatistiken",
      totalProjects: "Gesamtprojekte",
      completedProjects: "Abgeschlossene Projekte",
      ongoingProjects: "Laufende Projekte",
      overdueProjects: "Überfällige Projekte",
    },
    myProjects: {
      title: "Meine Projekte",
    },
    myTasks: {
      title: "Meine Aufgaben",
      noTasks: "Keine Aufgaben zu erledigen.",
      saveError: "Die Aufgabe konnte nicht gespeichert werden.",
    },
    weeklyWorkTime: {
      title: "Wöchentliche Arbeitszeit",
      totalHours: "Gesamtstunden",
      averageHoursPerDay: "Durchschnittliche Stunden pro Tag",
    },
    customerContacts: {
      title: "Kundenkontakte",
      noContacts: "Keine Kundenkontakte verfügbar.",
    },
  },
  projectDetail: {
    back: "Projekte", breadcrumbLabel: "Brotkrumen-Navigation", toCustomer: "Zum Kunden",
    schedule: "Termine", production: "Produktion", contacts: "Kontakte", texts: "Texte",
    description: "Beschreibung", internalNotes: "Interne Notizen",
    tasks: "Aufgaben", myTasks: "Meine Aufgaben", noTasks: "Keine Aufgaben.", done: "Erledigt",
    fields: {
      palDate: "PAL-Termin", dataHandover: "Datenübergabe", delivery: "Lieferung",
      distribution: "Verteilung", validUntil: "Gültig bis", mediaType: "Medientyp",
      variant: "Variante", category: "Kategorie", printingCompany: "Druckerei",
      circulation: "Auflage", deliveryType: "Lieferart",
      assignedContact: "Verantwortlich", customerContact: "Ansprechperson Kunde",
    },
    documents: {
      title: "Dokumente", upload: "Dateien hochladen", uploading: "Lädt hoch …", empty: "Noch keine Dokumente.",
      hint: "PDF, Bilder, Office, ZIP – bis 50 MB je Datei", delete: "Löschen", cancel: "Abbrechen", download: "Herunterladen",
      confirmTitle: "Dokument löschen?", confirmText: "„{name}“ wird dauerhaft gelöscht.",
      errorType: "{name}: Dateityp nicht erlaubt.", errorSize: "{name}: leer oder größer als 50 MB.",
      errorUpload: "{name}: Hochladen fehlgeschlagen.", errorDelete: "Löschen fehlgeschlagen.",
    },
  },

  taskDetail: {
    back: "Aufgaben", breadcrumbLabel: "Brotkrumen-Navigation", details: "Details", texts: "Texte", description: "Beschreibung", notes: "Notizen",
    project: "Projekt", priority: "Priorität", dueDate: "Fällig", assignee: "Zuständig", tracked: "Meine erfasste Zeit",
    hours: "Std.", done: "Erledigt", saveError: "Der Status konnte nicht gespeichert werden.",
    bookError: "Die Zeit konnte nicht gebucht werden.", reopenTitle: "Aufgabe wieder öffnen?",
    reopenText: "Die Aufgabe gilt danach wieder als offen.", reopen: "Wieder öffnen", cancel: "Abbrechen",
    priorities: { high: "Hoch", medium: "Mittel", low: "Niedrig" },
  },
}

export type Dictionary = {
  sidebar: Record<keyof typeof de.sidebar, string>
  user: Record<keyof typeof de.user, string>
  loginForm: Record<keyof typeof de.loginForm, string>
  projectsPage: typeof de.projectsPage
  tasksPage: typeof de.tasksPage
  customerContactsPage: typeof de.customerContactsPage
  settingsPage: typeof de.settingsPage
  calendarPage: typeof de.calendarPage
  timeTrackingPage: typeof de.timeTrackingPage
  dashboard: typeof de.dashboard
  projectDetail: typeof de.projectDetail
  taskDetail: typeof de.taskDetail
}

export default de satisfies Dictionary
