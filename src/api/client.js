// src/api/client.js

// On lit la base URL depuis les variables d'environnement Vite
const ENV_BASE =
  import.meta.env?.VITE_API_BASE_URL || import.meta.env?.VITE_N8N_BASE_URL;

// Si la variable n'est pas définie, on retombe sur une URL relative.
// ✅ Ça évite de casser tout le front si .env est mal configuré.
const N8N_BASE_URL = ENV_BASE || "";

// Petit helper pour construire l'URL finale
function buildUrl(path) {
  // Si path est déjà absolu (http...), on le laisse tel quel
  if (/^https?:\/\//i.test(path)) return path;

  // Si on a une base URL définie, on concatène proprement
  if (N8N_BASE_URL) {
    // On enlève un éventuel slash de fin sur la base
    const base = N8N_BASE_URL.replace(/\/+$/, "");
    // On enlève un éventuel slash de début sur le path
    const p = path.replace(/^\/+/, "");
    return `${base}/${p}`;
  }

  // Sinon, on utilise simplement le path tel quel (ex: /api/...)
  return path;
}

// Option pour les headers
function buildHeaders({ withAuth = true } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (!withAuth) {
    return headers;
  }

  const storedToken = localStorage.getItem("pf_token");
  const envToken = import.meta.env?.VITE_PATHFINDER_API_TOKEN;

  // 🔑 Fallback DEV : si rien n’est trouvé, on utilise le token démo
  const token = storedToken || envToken || "demo-user-123";

  headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

export async function apiPost(path, body = {}, options = {}) {
  const url = buildUrl(path);
  const headers = buildHeaders(options);

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  // Si n8n renvoie une erreur HTTP, on la remonte proprement
  if (!res.ok) {
    let errorPayload;
    try {
      errorPayload = await res.json();
    } catch {
      errorPayload = { message: "Erreur réseau inconnue" };
    }

    const err = new Error(
      `Erreur API ${res.status} sur ${url}: ${errorPayload?.message || ""}`
    );
    err.status = res.status;
    err.payload = errorPayload;
    throw err;
  }

  // Réponse JSON attendue
  return res.json();
}
