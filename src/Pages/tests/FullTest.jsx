// src/Pages/tests/FullTest.jsx
// Rôle : écran du test MBTI complet (questions, navigation, popup email, envoi vers analyse).
// Dépendances clés :
// - fullTestQuestions : structure des questions + options + scoreKey.
// - startMbtiTest (API n8n) : initialise une session de test côté backend.
// - React Router : navigation vers la page d’analyse avec les réponses normalisées.
// Contraintes :
// - Le composant doit rester robuste même si le nombre de questions change.
// - Les réponses sont persistées dans localStorage pour permettre la reprise.
// - Mode debug : permet d’auto-sélectionner des réponses aléatoires pour accélérer les tests.

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import { fullTestQuestions } from "../../data/fullTestQuestions.js";
import { startMbtiTest } from "../../api/pathfinderApi";

// ============================================================================
// Sous-composants UI
// ============================================================================

/**
 * Progress
 *
 * Affiche une barre de progression pour le test.
 *
 * Props :
 * - current : numéro de la question courante (1-based).
 * - total   : nombre total de questions.
 */
const Progress = ({ current, total }) => (
  <div className="w-full">
    <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
      <span>
        Question {current} sur {total}
      </span>
      <span>{Math.round((current / total) * 100)}%</span>
    </div>
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
      <div
        className="h-2 bg-orange-500 transition-all"
        style={{ width: `${(current / total) * 100}%` }}
      />
    </div>
  </div>
);

/**
 * DotPager
 *
 * Représente la progression sous forme de petits points.
 *
 * Props :
 * - current : index courant (1-based).
 * - total   : nombre total de questions.
 */
const DotPager = ({ current, total }) => (
  <div className="mt-6 flex flex-wrap justify-center gap-2">
    {Array.from({ length: total }).map((_, i) => (
      <span
        key={i}
        className={`h-2.5 w-2.5 rounded-full ${
          i < current ? "bg-orange-500" : "bg-gray-200"
        }`}
      />
    ))}
  </div>
);

// ============================================================================
// Constantes métier : axes MBTI & mapping
// ============================================================================

// NOTE : ces mappings sont utilisés uniquement pour le score local (facultatif)
// et pour garder une cohérence avec les anciennes versions du front.
const AXES = {
  E: "EI",
  I: "EI",
  S: "SN",
  N: "SN",
  T: "TF",
  F: "TF",
  J: "JP",
  P: "JP",
  G: "MO",
  M: "MO",
  PRACT: "LP",
  CONC: "LP",
};

const TITLES = {
  EI: ["Extraverti·e", "Introverti·e"],
  SN: ["Concret·ète", "Intuitif·ve / Vision"],
  TF: ["Logique", "Valeurs / Empathie"],
  JP: ["Structuré·e", "Flexible"],
  MO: ["Objectifs & Résultats", "Sens & Impact"],
  LP: ["Pratique", "Conceptuel"],
};

const LEFT = { EI: "E", SN: "S", TF: "T", JP: "J", MO: "G", LP: "PRACT" };
const RIGHT = { EI: "I", SN: "N", TF: "F", JP: "P", MO: "M", LP: "CONC" };

// ============================================================================
// Composant principal : FullTest
// ============================================================================

/**
 * FullTest
 *
 * Gère le déroulé du test complet :
 * - initialisation de la session backend (n8n),
 * - navigation entre questions,
 * - mode debug (auto-réponses aléatoires),
 * - persistence des réponses (localStorage),
 * - ouverture du pop-up email à la fin,
 * - redirection vers la page d’analyse avec les données normalisées.
 */
export default function FullTest() {
  console.log("FULLTEST RENDER - index initial");

  const navigate = useNavigate();
  const total = fullTestQuestions.length;

  // Si aucune question n’est configurée, on évite d’aller plus loin.
  if (total === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm text-gray-600">
          Aucune question configurée pour le moment.
        </p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // États principaux
  // --------------------------------------------------------------------------

  // Mode debug : quand actif, le bouton "Suivant" peut avancer même sans réponse,
  // en sélectionnant une option aléatoire pour la question courante.
  const [autoMode, setAutoMode] = useState(false);

  // Index de la question en cours (0-based).
  const [index, setIndex] = useState(0);

  // Réponses (index d’option pour chaque question) avec reprise depuis localStorage.
  const [answers, setAnswers] = useState(() => {
    // NOTE : on protège la lecture du localStorage pour éviter les incohérences
    // si le nombre de questions a changé entre deux versions.
    try {
      const raw = localStorage.getItem("fullTest.answers");
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      if (parsed.length !== fullTestQuestions.length) {
        // Le questionnaire a changé → on ignore l’ancien cache.
        return [];
      }

      return parsed;
    } catch {
      return [];
    }
  });

  // Pop-up email
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [email, setEmail] = useState("pathfinder@ifoundit.lost");
  const [emailError, setEmailError] = useState("");

  // Gestion de la session backend (n8n)
  const [sessionId, setSessionId] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------------------------------------------------
  // Effets : cohérence de l’index et persistence des réponses
  // --------------------------------------------------------------------------

  useEffect(() => {
    // Si le nombre de questions change (mise à jour du questionnaire),
    // on s’assure que l’index reste dans les bornes valides.
    if (total > 0 && index > total - 1) {
      setIndex(total - 1);
    }
  }, [total, index]);

  useEffect(() => {
    // Sauvegarde des réponses pour permettre la reprise du test.
    localStorage.setItem("fullTest.answers", JSON.stringify(answers));
  }, [answers]);

  // --------------------------------------------------------------------------
  // Initialisation de la session backend
  // --------------------------------------------------------------------------

  useEffect(() => {
    /**
     * Initialise une session côté n8n.
     * Permet de lier les réponses de l’utilisateur à un sessionId.
     */
    async function initSession() {
      try {
        setError("");
        const res = await startMbtiTest();
        setSessionId(res.sessionId);
      } catch (e) {
        console.error(e);
        setError(
          "Impossible de démarrer le test. Merci de réessayer plus tard."
        );
      } finally {
        setLoadingSession(false);
      }
    }

    initSession();
  }, []);

  // --------------------------------------------------------------------------
  // Données dérivées pour la question courante
  // --------------------------------------------------------------------------

  const q = fullTestQuestions[index];
  const selected = answers[index] ?? null;
  const hasAnswer = selected !== null && selected !== undefined;

  // En mode normal : bouton "Suivant" actif seulement si une réponse est cochée.
  // En mode debug  : bouton "Suivant" toujours actif (une réponse sera auto-choisie).
  const canNext = hasAnswer || autoMode;

  // --------------------------------------------------------------------------
  // Helpers : normalisation des réponses pour le backend
  // --------------------------------------------------------------------------

  /**
   * Construit un tableau de valeurs [0..1] pour chaque question,
   * en fonction de l’index de l’option choisie.
   *
   * Utilisé pour l’appel n8n dans la page d’analyse.
   */
  function buildNumericAnswers() {
    return fullTestQuestions.map((question, i) => {
      const optIdx = answers[i];
      if (typeof optIdx !== "number") return 0.5; // valeur neutre si pas de réponse
      const maxIndex = question.options.length - 1;
      if (maxIndex <= 0) return 0.5;
      return optIdx / maxIndex;
    });
  }

  // --------------------------------------------------------------------------
  // Navigation / interactions principales
  // --------------------------------------------------------------------------

  /**
   * Sélectionne une option pour la question actuelle.
   *
   * @param {number} optIdx - index de l’option choisie.
   */
  function onSelect(optIdx) {
    const next = [...answers];
    next[index] = optIdx;
    setAnswers(next);
  }

  /** Reculer d’une question (si possible). */
  function prev() {
    if (index > 0) {
      setIndex((i) => i - 1);
    }
  }

  /**
   * Action du bouton "Suivant".
   *
   * - En mode normal : refuse d’avancer sans réponse.
   * - En mode debug : si pas de réponse, choisit une option aléatoire.
   * - Si on est à la dernière question : ouvre le pop-up email.
   * - Sinon : avance à la question suivante.
   */
  function next() {
    // 1) Si aucune réponse n’est sélectionnée
    if (!hasAnswer) {
      if (!autoMode) {
        // Mode normal : on ne bouge pas tant qu’il n’y a pas de réponse.
        return;
      }

      // Mode debug : on remplit avec une réponse aléatoire pour cette question.
      const nbOptions = q.options?.length || 0;
      if (nbOptions > 0) {
        const randomIdx = Math.floor(Math.random() * nbOptions);
        const nextAnswers = [...answers];
        nextAnswers[index] = randomIdx;
        setAnswers(nextAnswers);
      }
    }

    // 2) Dernière question → ouverture du pop-up email
    if (index >= total - 1) {
      setShowEmailModal(true);
    } else {
      // 3) Sinon : on avance à la question suivante (en restant dans les bornes)
      setIndex((i) => Math.min(i + 1, total - 1));
    }
  }

  /**
   * Validation et envoi de l’email avant redirection vers la page d’analyse.
   */
  function handleConfirmEmail() {
    setEmailError("");

    // 1) Vérification minimaliste de l’email
    if (!email || !email.includes("@")) {
      setEmailError("Merci d’entrer un email valide.");
      return;
    }

    // 2) Vérifier que la session backend est bien initialisée
    if (!sessionId) {
      setEmailError(
        "La session du test n’a pas pu être initialisée. Merci de recharger la page."
      );
      return;
    }

    // 3) Normaliser les réponses pour le backend et naviguer vers la page d’analyse
    const normalizedAnswers = buildNumericAnswers();

    setShowEmailModal(false);
    navigate("/tests/complet/analyse", {
      state: {
        sessionId,
        answers: normalizedAnswers,
        rawAnswers: answers,
        email,
      },
    });
  }

  // --------------------------------------------------------------------------
  // Score local (facultatif, utile pour debug ou affichages internes)
  // --------------------------------------------------------------------------

  const score = useMemo(() => {
    const s = { EI: 0, SN: 0, TF: 0, JP: 0, MO: 0, LP: 0 };

    // NOTE : on conserve ce calcul local pour d’éventuels usages front
    // (résumé rapide, comparaisons, debug…), même si le scoring officiel
    // est désormais fait côté IA dans le backend.
    answers.forEach((optIdx, i) => {
      const qq = fullTestQuestions[i];
      const opt = typeof optIdx === "number" ? qq.options[optIdx] : null;
      if (!opt) return;

      const key = opt.scoreKey;
      const axis = AXES[key];
      if (!axis) return;

      if (key === LEFT[axis]) s[axis] += 1;
      else s[axis] -= 1;
    });

    return s;
  }, [answers]);

  // Nombre de questions effectivement répondues (pour le petit compteur).
  const completion = answers.filter(
    (x) => x !== undefined && x !== null
  ).length;

  // --------------------------------------------------------------------------
  // États de chargement / erreur
  // --------------------------------------------------------------------------

  if (loadingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm text-gray-600">
          Initialisation du test MBTI en cours...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="max-w-md rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // Rendu principal
  // --------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-white">
      {/* ======= TOPBAR ======= */}
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white/70 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4">
          {/* Zone titre + sous-titre */}
          <div className="text-sm">
            <div className="font-semibold">Test complet</div>
            <div className="text-xs text-gray-500">
              Réponds honnêtement… ou active le mode debug 👀
            </div>
          </div>

          {/* Zone contrôles (mode debug, reset, badge) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAutoMode((v) => !v)}
              className={`rounded-full border px-3 py-1.5 text-xs transition
                ${
                  autoMode
                    ? "border-green-300 bg-green-100 text-green-700"
                    : "border-gray-200 bg-gray-100 text-gray-500"
                }`}
            >
              {autoMode ? "Mode debug ON" : "Mode debug OFF"}
            </button>

            <button
              type="button"
              onClick={() => {
                // NOTE : reset complet du test côté front uniquement
                setAnswers([]);
                localStorage.removeItem("fullTest.answers");
                setIndex(0);
              }}
              className="rounded-full border bg-white px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50"
            >
              Reset réponses
            </button>

            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs text-orange-700">
              Test de Découverte
            </span>
          </div>
        </div>
      </header>

      {/* ======= CORPS ======= */}
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Progress current={index + 1} total={total} />

        <Card className="mt-6 rounded-2xl border border-gray-200 p-6">
          {/* En-tête de la question */}
          <div className="text-xs uppercase tracking-wide text-gray-500">
            {q.domain} • {q.skill}
          </div>

          <h1 className="mt-1 text-lg font-semibold md:text-xl">{q.text}</h1>

          {/* Liste des options */}
          <div className="mt-4 space-y-3">
            {q.options.map((opt, i) => {
              const active = selected === i;

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSelect(i)}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition
                    ${
                      active
                        ? "border-orange-400 bg-orange-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-4 w-4 rounded-full border
                        ${
                          active
                            ? "border-orange-500 bg-orange-500"
                            : "border-gray-300"
                        }`}
                    />
                    <span className="text-sm">{opt.label}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Actions : navigation + compteur */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              className="rounded-xl border px-4 py-2.5"
              onClick={prev}
              disabled={index === 0}
            >
              ← Précédent
            </Button>

            <div className="text-xs text-gray-500">
              {completion}/{total} répondues
            </div>

            <Button
              onClick={next}
              disabled={!canNext}
              className={`rounded-xl px-4 py-2.5 ${
                canNext
                  ? "bg-orange-500 text-white hover:bg-orange-600"
                  : "cursor-not-allowed bg-gray-200 text-gray-500"
              }`}
            >
              {index === total - 1
                ? "Analyser ma personnalité"
                : "Suivant →"}
            </Button>
          </div>
        </Card>

        <DotPager current={index + 1} total={total} />
      </main>

      {/* ====== POP-UP EMAIL ====== */}
      {showEmailModal && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">
              Avant de voir tes résultats ✨
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Entre simplement ton email pour sauvegarder ton test et retrouver
              tes résultats plus tard.
            </p>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Ton email
              </label>
              <input
                type="email"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                defaultValue="pathfinder@ifoundit.lost"
                placeholder="ton.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {emailError && (
                <p className="mt-1 text-xs text-red-500">{emailError}</p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <Button
                variant="outline"
                className="rounded-xl border px-4 py-2.5"
                onClick={() => setShowEmailModal(false)}
              >
                Annuler
              </Button>
              <Button
                className="rounded-xl bg-orange-500 px-4 py-2.5 text-white hover:bg-orange-600"
                onClick={handleConfirmEmail}
              >
                Voir mes résultats
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Composant de résultat local (facultatif)
// ============================================================================

/**
 * Results
 *
 * Affiche un résumé graphique du score local par axe.
 * Actuellement non utilisé sur cette page mais conservé pour réutilisation
 * éventuelle (ex : aperçu rapide, composant partagé, debug).
 */
function Results({ score }) {
  const rows = [
    { axis: "EI" },
    { axis: "SN" },
    { axis: "TF" },
    { axis: "JP" },
    { axis: "MO" },
    { axis: "LP" },
  ];

  // Transforme un score sur [-6, +6] en pourcentage 0-100 pour la barre.
  function pct(v) {
    const span = 6;
    const p = Math.round(((v + span) / (2 * span)) * 100);
    return Math.min(100, Math.max(0, p));
  }

  const summary = rows.map(({ axis }) =>
    score[axis] >= 0 ? TITLES[axis][0] : TITLES[axis][1]
  );

  return (
    <Card className="rounded-2xl border border-gray-200 p-6">
      <h2 className="text-lg md:text-xl font-semibold">Votre profil</h2>

      <p className="mt-1 text-sm text-gray-600">
        Résumé :{" "}
        <span className="font-medium text-gray-800">
          {summary.join(" • ")}
        </span>
      </p>

      <div className="mt-6 space-y-5">
        {rows.map(({ axis }, i) => (
          <div key={i}>
            <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
              <span>{TITLES[axis][0]}</span>
              <span>{TITLES[axis][1]}</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-2 bg-orange-500"
                style={{ width: `${pct(score[axis])}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link to="/presentation">
          <Button className="rounded-xl bg-orange-500 px-4 py-2.5 text-white hover:bg-orange-600">
            Comprendre mes résultats
          </Button>
        </Link>
        <Link to="/assistant">
          <Button
            variant="outline"
            className="rounded-xl border px-4 py-2.5 hover:bg-white"
          >
            Demander conseil à l’IA
          </Button>
        </Link>
      </div>
    </Card>
  );
}
