// src/api/pathfinderApi.js
import { apiPost } from "./client";

// Utilitaire: récupérer l'id utilisateur (démos)
function getUserExtId() {
  return localStorage.getItem("pf_user_extId") || "u_demo_001";
}

/**
 * 1) Login démo
 * n8n: /api/demo/login (pas de vérif de token)
 */
export async function loginDemo() {
  const data = await apiPost("/api/demo/login", {}, { withAuth: false });

  // On stocke côté navigateur
  if (data?.token) {
    localStorage.setItem("pf_token", data.token);
  }
  if (data?.user?.extId) {
    localStorage.setItem("pf_user_extId", data.user.extId);
  }

  return data; // { user: { extId, email }, token }
}

/**
 * 2) Démarrer un test MBTI
 * n8n attend body.user_id (pas userId !)
 */
export async function startMbtiTest() {
  const userExtId = getUserExtId();
  const body = { user_id: userExtId };

  const data = await apiPost("/api/tests/mbti/start", body);
  // Réponse n8n: { sessionId, test: "mbti", status: "started" }
  return data;
}

/**
 * 3) Soumettre un test MBTI + analyse IA
 * n8n attend: body.sessionId, body.answers[], body.user_id
 */
export async function submitMbtiTest({ sessionId, answers }) {
  const userExtId = getUserExtId();

  const body = {
    sessionId,
    answers,
    user_id: userExtId,
  };

  const data = await apiPost("/api/tests/mbti/submit", body);

  // Réponse (d’après ton workflow) :
  // {
  //   sessionId,
  //   mbtiCode,
  //   facets,
  //   freeSummary,
  //   careers
  // }
  return data;
}

/**
 * 4) Créer une commande (checkout)
 * n8n attend body.user_id
 */
export async function checkoutJourney() {
  const userExtId = getUserExtId();
  const body = { user_id: userExtId };

  const data = await apiPost("/api/journeys/checkout", body);
  // { orderId, status: "draft", mode: "mock" }
  return data;
}

/**
 * 5) Marquer la commande payée (mock)
 * n8n attend body.orderId
 */
export async function markOrderPaid({ orderId }) {
  const body = { orderId };
  const data = await apiPost("/api/demo/mark-paid", body);
  // { status: "paid" }
  return data;
}

/**
 * 6) Générer un parcours après paiement
 * n8n attend body.user_id
 */
export async function generateJourney() {
  const userExtId = getUserExtId();
  const body = { user_id: userExtId };

  const data = await apiPost("/api/journeys/generate", body);
  // { journeyId, mbtiCode, paidSummary, journeys? }
  return data;
}

/**
 * 7) Affiner un parcours avec des contraintes
 * n8n attend body: { journeyId, maxBudgetPerYear, preferredLocations, maxTotalDurationMonths }
 */
export async function refineJourney({ journeyId, maxBudgetPerYear, preferredLocations, maxTotalDurationMonths }) {
  const body = {
    journeyId,
    maxBudgetPerYear,
    preferredLocations,
    maxTotalDurationMonths,
  };

  const data = await apiPost("/api/journeys/refine", body);
  // { journeyId, journeys, constraints }
  return data;
}
