// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { loginDemo } from "./api/pathfinderApi";


import Topbar from "./layout/Topbar.jsx";
import AssistantWidget from "./layout/AssistantWidget.jsx";

import Home from "./Pages/Home.jsx";
import OnboardingStep1 from "./Pages/OnboardingStep1.jsx";
import QuickTest from "./Pages/tests/QuickTest.jsx";
import FullTest from "./Pages/tests/FullTest.jsx";
import AnalyzePersonality from "./Pages/tests/AnalyzePersonality.jsx";
import Completion from "./Pages/tests/Completion.jsx";
import ResultsPage from "./Pages/tests/Results.jsx";
import RecommendedJobs from "./Pages/tests/RecommendedJobs.jsx";
import Formations from "./Pages/tests/Formations.jsx";
import GuidedTour from "./Pages/GuidedTour";
import Login from "./Pages/Auth/Login.jsx";
import PremiumSignup from "./Pages/Auth/PremiumSignup.jsx";
import Checkout from "./Pages/payments/Checkout.jsx";
import CareerPath from "./Pages/tests/CareerPath.jsx";
import Presentation from "./Pages/Presentation.jsx";
import ProfilePage from "./Pages/Profile.jsx";
import Signup from "./Pages/Auth/Signup";
import AssistantPage from "./Pages/PageAssistant.jsx";
import ParcoursJob from "./Pages/parcours/ParcoursJob.jsx";



export default function App() {
  useEffect(() => {
    loginDemo().catch((err) => {
      // on log juste pour debug, l'app reste utilisable en mode démo
      console.error("loginDemo failed:", err);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/onboarding/step-1" element={<OnboardingStep1 />} />
          <Route path="/tests/rapide/:step" element={<QuickTest />} />
          <Route path="/tests/complet" element={<FullTest />} />
          <Route path="/tests/complet/analyse" element={<AnalyzePersonality />} />
          <Route path="/tests/complet/resultats" element={<ResultsPage />} />
          <Route path="/metiers" element={<RecommendedJobs />} />
          <Route path="/formations" element={<Formations />} />
          <Route path="/presentation" element={<Presentation />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/premium/inscription" element={<PremiumSignup />} />
          <Route path="/auth/register" element={<Signup />} />
          <Route path="/paiement" element={<Checkout />} />
          <Route path="/visite/parcours" element={<GuidedTour />} />
          {/* ✅ PAGE PARCOURS MÉTIER */}
          <Route path="/parcours/:jobId" element={<CareerPath />} />

          {/* ✅ PROFIL */}
          <Route path="/profil" element={<ProfilePage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <AssistantWidget />
    </div>
  );
}
