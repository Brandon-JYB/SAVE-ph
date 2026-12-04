import { Navigate, Routes, Route } from "react-router-dom";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import { PageTransitionProvider } from "./components/motion/PageTransition";
import SmoothScroll from "./components/motion/SmoothScroll";

/*  ---------- PAGES ----------  */
import LandingPage from "./pages/LandingPage";
import ContactPage from "./pages/ContactPage";
import PredictionsPage from "./pages/PredictionsPage";
import FarmerRegisterPage from "./pages/FarmerRegisterPage";
import PrivacyPage from "./pages/PrivacyPage";

function App() {
    return (
        <PageTransitionProvider>
            <SmoothScroll>
                <div className="app-container">
                    <Navbar />

                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<LandingPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/predictions" element={<PredictionsPage />} />
                            <Route path="/farmer-signup" element={<FarmerRegisterPage />} />
                            <Route path="/register-farm" element={<Navigate to="/farmer-signup" replace />} />
                            <Route path="/privacy" element={<PrivacyPage />} />
                        </Routes>
                    </main>

                    <Footer />
                </div>
            </SmoothScroll>
        </PageTransitionProvider>
    );
}

export default App;