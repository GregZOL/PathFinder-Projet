// src/components/parcours/TrainingCard.jsx
export default function TrainingCard({ training, stats }) {
  if (!training) return null;

  const {
    title,
    school,
    type,
    duration,
    cost,
    location,
    admission,
    description,
  } = training;

  // Stats optionnelles (ex : croissance de l'emploi ou % d'insertion)
  const statLabel = stats?.label || "Croissance";
  const statSubtitle =
    stats?.subtitle || "Opportunités après cette formation";
  const statPercent = typeof stats?.percent === "number" ? stats.percent : 28; // fallback 28%

  return (
    <div className="p-5 rounded-2xl border bg-white">
      {/* Titre & école */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="text-lg font-semibold">{title}</div>
          {school && (
            <div className="text-sm text-gray-600">{school}</div>
          )}
        </div>
      </div>

      {/* Type / tag */}
      {type && (
        <div className="mt-2 inline-flex items-center gap-2">
          <span className="rounded-full px-2 py-0.5 text-xs bg-gray-100 text-gray-800">
            {type}
          </span>
        </div>
      )}

      {/* Description courte */}
      {description && (
        <p className="mt-3 text-gray-700">{description}</p>
      )}

      {/* Infos clés : durée, coût, localisation, admission */}
      <div className="grid md:grid-cols-2 gap-6 mt-6 text-sm">
        <div>
          <div className="text-sm text-gray-500">Durée</div>
          <div className="font-medium">
            {duration || "Durée non précisée"}
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500">Coût</div>
          <div className="font-medium">
            {cost || "Tarif à préciser"}
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500">Localisation</div>
          <div className="font-medium">
            {location || "Lieu à préciser"}
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500">Admission</div>
          <div className="font-medium">
            {admission || "Modalités à préciser"}
          </div>
        </div>
      </div>

      {/* Bloc stats marché (optionnel) */}
      {stats && (
        <div className="mt-6 rounded-xl bg-indigo-50 p-4">
          <div className="flex items-center justify-between">
            <div className="font-medium text-indigo-900">
              Statistiques du marché
            </div>
            <span className="rounded-full bg-white/60 px-2 py-0.5 text-xs">
              {statLabel}
            </span>
          </div>

          <div className="mt-2 text-sm text-indigo-900/90">
            {statSubtitle}
          </div>

          <div className="mt-2 h-2 w-full rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-2 bg-blue-600"
              style={{ width: `${Math.max(0, Math.min(100, statPercent))}%` }}
            />
          </div>

          <div className="text-right text-xs text-indigo-900/70 mt-1">
            {statPercent}%
          </div>
        </div>
      )}
    </div>
  );
}
