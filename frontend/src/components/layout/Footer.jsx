import { PageLink } from "../motion/PageTransition";
import CtaButton from "../actions/CtaButton";

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer__branding">
                <h3 className="footer__brand-title">SAVE PHILIPPINES</h3>
                <p className="footer__slogan">
                    <span className="footer__slogan-text">The future grows with </span>
                    <span className="footer__slogan-highlight">you</span>
                    <span className="footer__slogan-text">th.</span>
                </p>

                <CtaButton
                    to="/contact?mode=register"
                    baseClass="footer__cta-button"
                    textClass="footer__cta-text"
                    iconClass="footer__cta-icon"
                >
                    Volunteer Now
                </CtaButton>
            </div>

            <div className="footer__links-section">
                <div className="footer__column">
                    <h4 className="footer__column-title">PAGE</h4>
                    <PageLink to="/#Home" className="footer__link">Home</PageLink>
                    <PageLink to="/#About" className="footer__link">About</PageLink>
                    <PageLink to="/#Process" className="footer__link">Process</PageLink>
                    <PageLink to="/#Questions" className="footer__link">FAQ</PageLink>
                    <PageLink to="/#Discover" className="footer__link">Discover</PageLink>
                </div>
                <div className="footer__column">
                    <h4 className="footer__column-title">CONNECT</h4>
                    <PageLink to="/contact?mode=inquiry" className="footer__link">Email</PageLink>
                    <PageLink to="/contact?mode=register" className="footer__link">Register</PageLink>
                    <PageLink to="/farmer-signup" className="footer__link">Enlist Farm</PageLink>
                    <PageLink to="/privacy" className="footer__link">Privacy</PageLink>
                </div>
            </div>

            <div className="footer__tagline-group">
                <p className="footer__mission-text">
                    SUPPORTING AGRICULTURE VOLUNTEER ENGAGEMENT
                </p>
            </div>

            <p className="footer__copyright">© 2026 • SAVEPH</p>
        </footer>
    );
}