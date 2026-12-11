import { useId, useMemo, useState, type ReactNode } from "react";
import { filtraEsercizi } from "../lib/calcoli";

// risultati mostrati al massimo nell'elenco
const MAX_RISULTATI = 8;

export interface OpzioneEsercizio {
  nome: string;
  /** testo secondario a destra, es. "3 sessioni" */
  dettaglio?: string;
}

/**
 * Campo di ricerca con elenco di esercizi filtrato mentre si scrive.
 * Sostituisce <datalist>, che su Safari per iPhone è scomodo e disordinato.
 */
export function RicercaEsercizio({
  etichetta,
  segnaposto,
  autoFocus,
  testo,
  onTesto,
  opzioni,
  selezionato,
  onScegli,
  vuoto = () => "Nessun esercizio trovato",
  inLinea,
  invioSceglieIlPrimo = true,
  nota,
}: {
  etichetta: string;
  segnaposto?: string;
  autoFocus?: boolean;
  testo: string;
  onTesto: (testo: string) => void;
  opzioni: OpzioneEsercizio[];
  selezionato?: string;
  onScegli: (nome: string) => void;
  /** contenuto mostrato quando nessun esercizio corrisponde al testo */
  vuoto?: (testo: string) => ReactNode;
  /** nei modali l'elenco resta nel flusso invece di sovrapporsi al contenuto */
  inLinea?: boolean;
  /** false nei form a testo libero: Invio conferma il testo scritto invece del primo risultato */
  invioSceglieIlPrimo?: boolean;
  /** riga sotto il campo, mostrata quando l'elenco è chiuso */
  nota?: ReactNode;
}) {
  const idElenco = useId();
  const [aperto, setAperto] = useState(!!autoFocus);
  const risultati = useMemo(
    () => filtraEsercizi(opzioni, testo).slice(0, MAX_RISULTATI),
    [opzioni, testo],
  );

  const chiudi = () => {
    setAperto(false);
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const scegli = (nome: string) => {
    chiudi();
    onScegli(nome);
  };

  return (
    <div className="ricerca-esercizi">
      <label className="campo">
        {etichetta}
        <input
          type="search"
          value={testo}
          placeholder={segnaposto}
          autoFocus={autoFocus}
          aria-expanded={aperto}
          aria-controls={idElenco}
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
          onChange={(e) => {
            onTesto(e.target.value);
            setAperto(true);
          }}
          onFocus={() => setAperto(true)}
          // ritardo: lascia arrivare il tocco su un risultato prima di chiudere
          onBlur={() => setTimeout(() => setAperto(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Escape") return chiudi();
            // Invio sceglie il primo risultato; altrimenti il form viene inviato normalmente
            if (
              e.key === "Enter" &&
              invioSceglieIlPrimo &&
              aperto &&
              risultati[0]
            ) {
              e.preventDefault();
              scegli(risultati[0].nome);
            }
          }}
        />
      </label>
      {aperto && (
        <ul
          id={idElenco}
          className={`risultati-esercizi card${inLinea ? " in-linea" : ""}`}
        >
          {risultati.length ? (
            risultati.map((e) => (
              <li key={e.nome}>
                <button
                  type="button"
                  className={e.nome === selezionato ? "attivo" : ""}
                  // evita che il campo perda il focus prima del tocco sul risultato
                  onMouseDown={(ev) => ev.preventDefault()}
                  onClick={() => scegli(e.nome)}
                >
                  <span className="spazio">{e.nome}</span>
                  {e.dettaglio && (
                    <span className="muted piccolo">{e.dettaglio}</span>
                  )}
                </button>
              </li>
            ))
          ) : (
            <li className="muted nessun-risultato">{vuoto(testo)}</li>
          )}
        </ul>
      )}
      {!aperto && nota}
    </div>
  );
}
