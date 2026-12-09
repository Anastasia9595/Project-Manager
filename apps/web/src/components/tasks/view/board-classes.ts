/** Weiches Ein-/Ausblenden einer Ansicht. */
export const FADE =
  "transition-opacity duration-200 motion-reduce:transition-none"

/** Ausgeblendete Ansicht liegt über der sichtbaren und trägt nicht zur Höhe bei. */
export const HIDDEN =
  "pointer-events-none absolute inset-0 overflow-hidden opacity-0"
