import { useMemo, useState, type FormEvent } from "react";
import { Modale } from "../../components/Modale";
import { RicercaEsercizio } from "../../components/RicercaEsercizio";
import { useDati } from "../../db/dati";
import type { Esercizio } from "../../db/tipi";
import { nomiEsercizi } from "../../lib/modello";

/**
 * Scelta di un esercizio durante la registrazione dell'allenamento:
 * nome libero (con i suggerimenti dei nomi già usati) oppure un esercizio della scheda.
 */
export function FormEsercizioSeduta({
  titolo,
  iniziale,
  dallaScheda,
  onNome,
  onEsercizio,
  onChiudi,
}: {
  titolo: string;
  iniziale?: string;
  /** esercizi della scheda proposti come scelta rapida */
  dallaScheda: Esercizio[];
  onNome: (nome: string) => void;
  onEsercizio: (e: Esercizio) => void;
  onChiudi: () => void;
}) {
  const [nome, setNome] = useState(iniziale ?? "");

  // tutti i nomi già usati: stesso nome = stesso grafico nei Progressi
  const { schede, sessioni } = useDati()!;
  const opzioni = useMemo(
    () => nomiEsercizi(schede, sessioni).map((nome) => ({ nome })),
    [schede, sessioni],
  );

  const invia = (e: FormEvent) => {
    e.preventDefault();
    const pulito = nome.trim().replace(/\s+/g, " ");
    if (pulito) onNome(pulito);
  };

  return (
    <Modale titolo={titolo} onChiudi={onChiudi}>
      <form className="colonna" style={{ gap: 12 }} onSubmit={invia}>
        {/* stesso nome = stesso grafico nei Progressi: un tocco su un nome già usato conferma subito */}
        <RicercaEsercizio
          etichetta="Nome esercizio"
          segnaposto="Cerca o scrivi un nuovo esercizio"
          autoFocus
          inLinea
          invioSceglieIlPrimo={false}
          testo={nome}
          onTesto={setNome}
          opzioni={opzioni}
          selezionato={iniziale}
          onScegli={onNome}
          vuoto={(t) =>
            t.trim() ? `Nuovo esercizio: «${t.trim()}»` : "Nessun esercizio"
          }
        />
        <div className="griglia-2">
          <button type="button" className="btn" onClick={onChiudi}>
            Annulla
          </button>
          <button
            type="submit"
            className="btn btn-primario"
            disabled={!nome.trim()}
          >
            Conferma
          </button>
        </div>
      </form>

      {dallaScheda.length > 0 && (
        <>
          <div className="sezione-titolo" style={{ margin: "4px 0 0" }}>
            Dalla scheda
          </div>
          <div className="colonna">
            {dallaScheda.map((e) => (
              <button
                key={e.id}
                className="btn"
                style={{ justifyContent: "space-between" }}
                onClick={() => onEsercizio(e)}
              >
                <span>{e.nome}</span>
                <span className="muted piccolo">
                  {e.serieTarget} × {e.ripTarget}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </Modale>
  );
}
