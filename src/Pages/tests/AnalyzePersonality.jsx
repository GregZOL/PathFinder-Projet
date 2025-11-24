// src/Pages/tests/AnalyzePersonality.jsx
import { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { submitMbtiTest } from "../../api/pathfinderApi";

export default function AnalyzePersonality() {
  const navigate = useNavigate();
  const location = useLocation();
  const sessionId = location.state?.sessionId || null;
  const answers = location.state?.answers || null;
  const [pct, setPct] = useState(0);
  const [status, setStatus] = useState(
    sessionId && Array.isArray(answers) ? "loading" : "missing"
  );
  const [error, setError] = useState(null);

  console.log("ANALYZE PAGE - sessionId:", sessionId);
  console.log("ANALYZE PAGE - answers length:", Array.isArray(answers) ? answers.length : "pas un tableau");

  useEffect(() => {
    if (status !== "loading") return;

    const start = Date.now();
    const duration = 2500; // ms
    const tick = setInterval(() => {
      const p = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setPct(p);
    }, 40);
    return () => clearInterval(tick);
  }, [status]);

  useEffect(() => {
    if (!sessionId || !Array.isArray(answers)) {
      setStatus("missing");
      return;
    }

    let cancelled = false;

    async function runAnalysis() {
      try {
        setStatus("loading");
        setError(null);

        console.log("ANALYZE PAGE - appel API submitMbtiTest...", { sessionId, answers });

        const result = await submitMbtiTest({ sessionId, answers });

        console.log("ANALYZE PAGE - résultat API:", result);

        if (cancelled) return;

        try {
          localStorage.setItem("pf.results.mbti", JSON.stringify(result));
        } catch {
          // ignore storage issues
        }

        navigate("/tests/complet/resultats", { state: { result } });
      } catch (err) {
        if (cancelled) return;

        console.error("Erreur analyse MBTI:", err);
        
        setError(
          err?.message ||
            "Une erreur est survenue lors de l’analyse de ton profil."
        );
        setStatus("error");
      }
    }

    runAnalysis();
    return () => {
      cancelled = true;
    };
  }, [sessionId, answers, navigate]);

  if (status === "missing") {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-gray-900">
            Impossible d’analyser ton profil
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Nous n’avons pas retrouvé tes réponses au test. Relance simplement un test
            pour obtenir un nouveau résultat.
          </p>
          <button
            onClick={() => navigate("/tests/complet")}
            className="mt-4 w-full rounded-xl bg-indigo-600 text-white py-2.5 text-sm font-medium hover:bg-indigo-700"
          >
            Refaire un test
          </button>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-gray-900">
            Oups, quelque chose s’est mal passé
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            {error || "Une erreur est survenue pendant l’analyse de ton profil."}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              onClick={() => navigate("/tests/complet", { replace: true })}
              className="w-full rounded-xl bg-indigo-600 text-white py-2.5 text-sm font-medium hover:bg-indigo-700"
            >
              Refaire le test complet
            </button>
            <button
              onClick={() => navigate("/", { replace: true })}
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              Retour à l’accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="h-14 border-b border-gray-100 flex items-center justify-between px-4">
        <Link to="/tests/complet" className="text-sm text-gray-600 hover:text-gray-800">
          ← Retour au test
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-green-50 grid place-items-center text-green-600 text-3xl">
          ✓
        </div>

        <h1 className="mt-6 text-2xl font-semibold">Test terminé&nbsp;!</h1>
        <p className="mt-2 text-gray-600">
          Nous analysons votre personnalité 
        </p>

        <div className="mt-8 inline-flex items-center gap-2 text-orange-700 bg-orange-50 rounded-full px-4 py-1.5 text-sm">
          <span role="img" aria-label="brain">🧠</span>
          Calcul de votre profil personnalité
        </div>

        <div className="mx-auto mt-6 h-2 w-full max-w-2xl rounded-full bg-orange-100 overflow-hidden">
          <div
            className="h-2 bg-orange-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </main>
    </div>
  );
}
