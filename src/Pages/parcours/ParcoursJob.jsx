// Page parcours métier dynamique alimentée par le backend (journeys/by-job + company-types).
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { fetchCompanyTypes, fetchJourneyByJob } from "../../api/pathfinderApi";
import { defaultSteps } from "./parcoursDefaults";

// Timeline de fallback inspirée du HTML fourni quand le backend n'envoie pas de formations.
const fallbackTimeline = [
  {
    id: "formation-init",
    title: "Formation initiale",
    subtitle: "Acquérir les bases techniques et théoriques du métier",
    duration: "2-5 ans",
    color: "orange",
  },
  {
    id: "m2-ds",
    title: "M2 Data Science (Université)",
    subtitle: "Master · France (Sorbonne, PSL, Paris-Saclay…)",
    duration: "2 ans",
    color: "green",
  },
  {
    id: "premier-stage",
    title: "Premier stage / Alternance",
    subtitle: "Première expérience professionnelle en entreprise",
    duration: "6-12 mois",
    color: "blue",
  },
  {
    id: "freelance",
    title: "Stage en Freelance / Indépendant",
    subtitle: "Autonomie complète et choix des projets",
    duration: "3-6 mois",
    color: "orange",
  },
  {
    id: "junior",
    title: "Premier emploi (Junior)",
    subtitle: "Développer ses compétences sur des projets réels",
    duration: "1-2 ans",
    color: "blue",
  },
  {
    id: "montee",
    title: "Montée en compétences",
    subtitle: "Devenir autonome et expert dans son domaine",
    duration: "2-3 ans",
    color: "orange",
  },
  {
    id: "senior",
    title: "Data Analyst Senior",
    subtitle: "Leadership technique et mentorat",
    duration: "3-5 ans",
    color: "blue",
  },
];

function useSessionId(location) {
  const fromState =
    location.state?.sessionId ||
    location.state?.result?.sessionId ||
    null;

  const params = new URLSearchParams(location.search);
  const fromQuery = params.get("sessionId");

  const fromStorage = (() => {
    try {
      const stored = JSON.parse(localStorage.getItem("pf.results.mbti") || "null");
      return stored?.sessionId || stored?.sessionExtId || null;
    } catch {
      return null;
    }
  })();

  return fromState || fromQuery || fromStorage;
}

export default function ParcoursJob() {
  const { jobSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const sessionId = useSessionId(location);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [journey, setJourney] = useState(null);
  const [companyTypes, setCompanyTypes] = useState([]);
  const [companyError, setCompanyError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!jobSlug || !sessionId) {
        setError(
          "Session ou métier manquant. Relance le test ou sélectionne un métier depuis tes résultats."
        );
        setLoading(false);
        return;
      }

      try {
        setError("");
        setLoading(true);
        const res = await fetchJourneyByJob({
          sessionId,
          jobId: jobSlug,
        });
        if (cancelled) return;
        setJourney(res);
      } catch (e) {
        if (cancelled) return;
        console.error(e);
        setError(
          e?.message ||
            "Impossible de récupérer le parcours. Merci de réessayer."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [jobSlug, sessionId]);

  useEffect(() => {
    if (!sessionId || !jobSlug) return;
    let cancelled = false;
    async function loadCompanyTypes() {
      try {
        setCompanyError("");
        const res = await fetchCompanyTypes({ sessionId, jobId: jobSlug });
        if (cancelled) return;
        if (Array.isArray(res?.companyTypes)) setCompanyTypes(res.companyTypes);
      } catch (e) {
        if (cancelled) return;
        console.error(e);
        setCompanyError("Types d'entreprises non disponibles pour le moment.");
      }
    }
    loadCompanyTypes();
    return () => {
      cancelled = true;
    };
  }, [sessionId, jobSlug]);

  const job = journey?.job || {};
  const stats = journey?.stats || {};

  const formations = Array.isArray(job.formations) ? job.formations : [];

  const steps = useMemo(() => {
    if (formations.length > 0) {
      return formations.map((f, idx) => {
        const infoLine = [f.kind || f.type, f.location, f.admission].filter(Boolean).join(" · ");
        const subtitle = f.desc || infoLine || "Formation recommandée";
        const duration = f.duration || f.length || "";
        const tag = f.kind || f.type || null;
        const market = f.marketStat || null;
        // alternance des couleurs pour rester proche de l'UI fournie
        const colors = ["orange", "green", "blue"];
        const color = colors[idx % colors.length];
        return {
          id: f.id || `formation-${idx}`,
          title: f.name || f.title || "Formation",
          subtitle,
          duration,
          color,
          tag,
          market,
        };
      });
    }
    // fallback sur timeline fournie ; si absente, on retombe sur defaultSteps
    return fallbackTimeline.length ? fallbackTimeline : defaultSteps;
  }, [formations]);

  const hasStats =
    stats.nbOffersOnline ||
    stats.hiringGrowthPercentYearOverYear ||
    stats.salaryRange;

  return (
    <div className="min-h-screen bg-white">
      <header className="h-14 border-b border-gray-100 flex items-center justify-between px-4">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-600 hover:text-gray-800"
        >
          ← Retour
        </button>
        <div className="text-sm font-medium">
          {job.title || "Parcours métier"}
        </div>
        <Link
          to="/"
          className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          Accueil
        </Link>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="rounded-2xl border bg-white p-6 text-center text-sm text-gray-600">
            Chargement du parcours...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <>
            {/* Intro */}
            <div className="rounded-2xl bg-gradient-to-r from-orange-50 to-blue-50 border p-6">
              <div className="text-2xl font-semibold text-gray-900">
                {job.title || "Parcours vers ce métier"}
              </div>
              <p className="mt-2 text-gray-700">
                {job.badge ||
                  "Parcours personnalisé basé sur ton profil et le métier sélectionné."}
              </p>
              {job.industry && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-sm text-gray-800 border">
                  <span className="text-xs font-semibold text-orange-600">
                    Secteur
                  </span>
                  {job.industry}
                </div>
              )}
            </div>

            {/* Stats métier */}
            {hasStats && (
              <section className="mt-8 grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border bg-white p-4">
                  <div className="text-xs uppercase tracking-wide text-gray-500">
                    Offres trouvées en ligne
                  </div>
                  <div className="text-xl font-semibold mt-1">
                    {stats.nbOffersOnline ?? "À préciser"}
                  </div>
                </div>
                <div className="rounded-xl border bg-white p-4">
                  <div className="text-xs uppercase tracking-wide text-gray-500">
                    Évolution embauche (1 an)
                  </div>
                  <div className="text-xl font-semibold mt-1">
                    {stats.hiringGrowthPercentYearOverYear != null
                      ? `${stats.hiringGrowthPercentYearOverYear}%`
                      : "À préciser"}
                  </div>
                </div>
                <div className="rounded-xl border bg-white p-4">
                  <div className="text-xs uppercase tracking-wide text-gray-500">
                    Salaire moyen
                  </div>
                  <div className="text-xl font-semibold mt-1">
                    {stats.salaryRange || "À préciser"}
                  </div>
                </div>
              </section>
            )}

            {/* Timeline dynamique */}
            <section className="mt-10">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Parcours classique vers ce métier
              </h2>

              <ul className="relative pl-28 space-y-12">
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-9 top-0 bottom-0 w-[3px] bg-gradient-to-b from-orange-400 via-blue-400 to-orange-400"
                />

                {steps.map((step, idx) => {
                  const dotColorClass =
                    step.color === "green"
                      ? "border-green-500 bg-green-500"
                      : step.color === "orange"
                      ? "border-orange-500"
                      : "border-blue-300";

                  return (
                    <li
                      key={step.id || idx}
                      className="relative pl-16 md:pl-20"
                    >
                      <span
                        aria-hidden
                        className={[
                          "absolute left-6 top-[2px] h-6 w-6 rounded-full bg-white border-[5px]",
                          dotColorClass,
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      />

                      <div className="flex items-start justify-between gap-8 ml-0">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <div className="font-semibold text-lg">
                              {step.title}
                            </div>
                            {step.tag && (
                              <span className="rounded-full bg-gray-100 text-gray-700 px-2 py-0.5 text-xs">
                                {step.tag}
                              </span>
                            )}
                          </div>

                          <div className="text-gray-600 text-sm">
                            {step.subtitle}
                          </div>

                          {step.market && (
                            <div className="mt-2 text-xs text-gray-600">
                              {step.market.label} • {step.market.pct}% (
                              {step.market.trend})
                            </div>
                          )}
                        </div>

                        {step.duration && (
                          <span className="shrink-0 rounded-full bg-gray-100 text-gray-700 text-xs px-3 py-1">
                            {step.duration}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Formations disponibles */}
            {formations.length > 0 ? (
              <section className="mt-8">
                <div className="text-gray-900 font-semibold">
                  Formations disponibles
                </div>
                <p className="text-sm text-gray-600">
                  Sélectionne la formation qui correspond le mieux à ton projet
                </p>

                <div className="mt-4 space-y-6">
                  {formations.map((f) => (
                    <div
                      key={f.id || f.name}
                      className="rounded-2xl border-2 border-orange-300 bg-orange-50/40 p-0 overflow-hidden"
                    >
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <div className="text-lg font-semibold">
                              {f.name || f.title}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 inline-flex items-center gap-2">
                          <span className="rounded-full px-2 py-0.5 text-xs bg-gray-100 text-gray-800">
                            {f.kind || f.type || "Formation"}
                          </span>
                        </div>

                        <p className="mt-3 text-gray-700">
                          {f.desc ||
                            `Programme ${f.kind || f.type || ""} proposé par ${
                              f.school || f.institution || "un établissement"
                            }. Lieu : ${f.location || "À préciser"}. Admission : ${
                              f.admission || "À préciser"
                            }.`}
                        </p>

                        <div className="grid md:grid-cols-2 gap-6 mt-6">
                          <div>
                            <div className="text-sm text-gray-500">Durée</div>
                            <div className="font-medium">
                              {f.duration || "À préciser"}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-500">Coût</div>
                            <div className="font-medium">
                              {f.cost || "À préciser"}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-500">
                              Localisation
                            </div>
                            <div className="font-medium">
                              {f.location || "À préciser"}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-500">
                              Admission
                            </div>
                            <div className="font-medium">
                              {f.admission || "À préciser"}
                            </div>
                          </div>
                        </div>

                        {f.marketStat && (
                          <div className="mt-6 rounded-xl bg-indigo-50 p-4">
                            <div className="flex items-center justify-between">
                              <div className="font-medium text-indigo-900">
                                Statistiques du marché
                              </div>
                              <span className="rounded-full bg-white/60 px-2 py-0.5 text-xs">
                                {f.marketStat.trend || "—"}
                              </span>
                            </div>
                            <div className="mt-2 text-sm text-indigo-900/90">
                              {f.marketStat.label}
                            </div>
                            <div className="mt-2 h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                              <div
                                className="h-2 bg-blue-600"
                                style={{ width: `${f.marketStat.pct || 0}%` }}
                              />
                            </div>
                            <div className="text-right text-xs text-indigo-900/70 mt-1">
                              {f.marketStat.pct ?? 0}%
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="px-5 pb-5">
                        <button className="w-full rounded-xl border border-blue-500 text-blue-600 py-3 font-medium bg-white hover:bg-blue-50">
                          Sélectionner
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <section className="mt-8">
                <div className="text-gray-900 font-semibold">
                  Formations disponibles
                </div>
                <p className="text-sm text-gray-600">
                  Aucune formation disponible pour le moment.
                </p>
              </section>
            )}

            {/* Types d'entreprises */}
            {(companyTypes.length > 0 || companyError) && (
              <section className="mt-10">
                <div className="text-gray-900 font-semibold">
                  Types d&apos;entreprises
                </div>
                <p className="text-sm text-gray-600">
                  Choisis le type d&apos;entreprise qui correspond à tes aspirations.
                  Tu peux ajouter chaque type à différentes étapes de ton parcours :
                  <b> Stage</b> (courte durée), <b>Alternance</b> (formation longue),{" "}
                  <b>Junior</b> ou <b>Intermédiaire</b>.
                </p>

                <div className="mt-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-orange-50 to-pink-50 p-5 border border-orange-100">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xl">🎓</span>
                    <div className="font-semibold text-gray-900">
                      Les étapes de ton parcours professionnel
                    </div>
                  </div>
                  <div className="grid md:grid-cols-4 gap-4 text-sm text-gray-800">
                    <div>
                      <div className="flex items-center gap-2 font-semibold mb-1">
                        <span className="h-2 w-2 rounded-full bg-blue-500" />
                        Stage
                      </div>
                      <ul className="list-disc ml-5 space-y-1">
                        <li>Durée : 3 à 6 mois</li>
                        <li>Découverte du métier</li>
                        <li>Mission ponctuelle</li>
                        <li>Gratification minimum</li>
                        <li>Pendant les études</li>
                      </ul>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-semibold mb-1">
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                        Alternance
                      </div>
                      <ul className="list-disc ml-5 space-y-1">
                        <li>Durée : 1 à 2 ans</li>
                        <li>Formation diplômante</li>
                        <li>Contrat pro / apprentissage</li>
                        <li>Rémunération complète</li>
                        <li>Frais de formation pris en charge</li>
                      </ul>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-semibold mb-1">
                        <span className="h-2 w-2 rounded-full bg-green-500" />
                        Junior
                      </div>
                      <ul className="list-disc ml-5 space-y-1">
                        <li>Durée : 1 à 2 ans</li>
                        <li>Premier emploi (CDI/CDD)</li>
                        <li>Accompagnement &amp; formation</li>
                        <li>Salaire : 28k–40k€/an</li>
                        <li>Développer autonomie</li>
                      </ul>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-semibold mb-1">
                        <span className="h-2 w-2 rounded-full bg-purple-500" />
                        Intermédiaire
                      </div>
                      <ul className="list-disc ml-5 space-y-1">
                        <li>Durée : 2 à 3 ans</li>
                        <li>Poste confirmé</li>
                        <li>Autonomie complète</li>
                        <li>Salaire : 40k–55k€/an</li>
                        <li>Mentorat &amp; leadership</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm text-gray-600">
                  Ajoute-les à une étape : <b>Stage</b>, <b>Alternance</b>,{" "}
                  <b>Junior</b> ou <b>Intermédiaire</b>. Tu peux ensuite gérer les étapes
                  directement dans le parcours ci-dessus.
                </p>

                <div className="mt-5 space-y-8">
                  {companyTypes.length === 0 && companyError && (
                    <div className="text-sm text-gray-600">{companyError}</div>
                  )}
                  {companyTypes.map((t) => (
                    <div key={t.id} className="rounded-2xl border bg-white">
                      <div className="p-5">
                        <div className="inline-flex items-center gap-2">
                          <span className="text-xl">{t.icon || "🏢"}</span>
                          <div>
                            <div className="font-semibold">{t.title}</div>
                            <div className="text-gray-600">{t.subtitle}</div>
                            {t.examples && (
                              <div className="text-xs text-gray-500">
                                Exemples : {t.examples}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mt-4">
                          {Array.isArray(t.pros) && t.pros.length > 0 && (
                            <div className="rounded-xl bg-green-50 p-4">
                              <div className="font-medium text-green-900">
                                Avantages
                              </div>
                              <ul className="mt-2 text-sm text-green-800 list-disc ml-5">
                                {t.pros.map((p, i) => (
                                  <li key={i}>{p}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {Array.isArray(t.cons) && t.cons.length > 0 && (
                            <div className="rounded-xl bg-amber-50 p-4">
                              <div className="font-medium text-amber-900">
                                Points d&apos;attention
                              </div>
                              <ul className="mt-2 text-sm text-amber-800 list-disc ml-5">
                                {t.cons.map((c, i) => (
                                  <li key={i}>{c}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {Array.isArray(t.companies) && t.companies.length > 0 && (
                          <div className="mt-5">
                            <div className="text-sm font-medium text-gray-900">
                              Entreprises dans ce domaine :
                            </div>
                            <div className="mt-2 grid md:grid-cols-2 gap-3">
                              {t.companies.map((c) => (
                                <div
                                  key={c}
                                  className="rounded-xl bg-gray-50 px-4 py-3"
                                >
                                  {c}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {t.market && (
                          <div className="mt-6 rounded-xl bg-orange-50 p-4">
                            <div className="text-sm font-medium text-gray-900">
                              Statistiques du marché
                            </div>
                            <div className="mt-3 text-sm text-gray-800">
                              Ont fait un stage dans ce type d&apos;entreprise
                            </div>
                            <div className="mt-2 h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                              <div
                                className="h-2 bg-blue-600"
                                style={{ width: `${t.market.stagePct || 0}%` }}
                              />
                            </div>
                            <div className="text-right text-xs text-gray-500 mt-1">
                              {t.market.stagePct ?? 0}%
                            </div>

                            <div className="mt-3 text-sm text-gray-800">
                              Travaillent actuellement dans ce type
                            </div>
                            <div className="mt-2 h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                              <div
                                className="h-2 bg-orange-500"
                                style={{ width: `${t.market.workPct || 0}%` }}
                              />
                            </div>
                            <div className="text-right text-xs text-gray-500 mt-1">
                              {t.market.workPct ?? 0}%
                            </div>
                          </div>
                        )}

                        <div className="mt-5">
                          <div className="text-sm font-medium text-gray-900 mb-2">
                            Ajouter ce type d&apos;entreprise à quelle étape ?
                          </div>
                          <div className="grid md:grid-cols-2 gap-3">
                            {["Stage", "Alternance", "Junior", "Intermédiaire"].map(
                              (label) => (
                                <button
                                  key={label}
                                  className="rounded-xl border bg-white px-4 py-3 text-left hover:bg-gray-50"
                                >
                                  <div className="font-medium">{label}</div>
                                  <div className="text-xs text-gray-500">
                                    {label === "Stage"
                                      ? "3–6 mois"
                                      : label === "Alternance"
                                      ? "1–2 ans"
                                      : label === "Junior"
                                      ? "1–2 ans"
                                      : "2–3 ans"}
                                  </div>
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Bloc rappel adaptation */}
            <section className="mt-10 rounded-2xl border border-dashed bg-gray-50 p-6">
              <div className="font-semibold text-gray-900">
                Données issues du backend
              </div>
              <p className="mt-2 text-sm text-gray-700">
                Ce parcours est généré à partir de ton test (session{" "}
                <code className="px-1 py-0.5 rounded bg-gray-200 text-xs mx-1">
                  {sessionId || "?"}
                </code>
                ) et des données métier renvoyées par l’API. Les étapes,
                durées et descriptions peuvent être mises à jour par métier ou
                par l’endpoint de parcours détaillé.
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
