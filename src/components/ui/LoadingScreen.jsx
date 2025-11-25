// src/components/ui/LoadingScreen.jsx
import loadingGif from "../../assets/pathfinder-loading.gif";

export default function LoadingScreen({
  title = "Analyse en cours…",
  subtitle = "On prépare des résultats adaptés à ton profil.",
  pill = "Analyse IA en cours",
}) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      {/* GIF */}
      <img
        src={loadingGif}
        alt="Chargement Pathfinder"
        className="w-40 h-40 object-contain mb-6"
      />

      {/* Titre */}
      <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>

      {/* Sous-titre */}
      <p className="mt-2 text-sm text-gray-600 max-w-md">
        {subtitle}
      </p>

      {/* Pill */}
      {pill && (
        <div className="mt-6 inline-flex items-center gap-2 text-orange-700 bg-orange-50 rounded-full px-4 py-1.5 text-xs font-medium">
          <span role="img" aria-label="brain">
            🧠
          </span>
          {pill}
        </div>
      )}
    </div>
  );
}