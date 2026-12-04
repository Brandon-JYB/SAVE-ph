/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../../components/layout/Section";

/*  ---------- IMAGES ----------  */
import aboutImg2 from "../../images/about-img-2.jpg";
import aboutImg3 from "../../images/about-img-3.jpg";

const ABOUT_METRICS = [
    { value: "2-Way", label: "Student & Farm Portal" },
    { value: "5-Pt", label: "Safety-Vetted Farms" },
    { value: "AI", label: "Crop & Rainfall Insights" },
];

const ECOSYSTEM_TRACKS = [
    {
        audience: "FOR STUDENTS",
        title: "Hands-On Field Immersion",
        desc: "Browse safety-reviewed farms by crop and province, view live daily capacity slots, and join supervised planting or harvest shifts.",
        points: [
            "Filter farms by crop focus & live slot counts",
            "On-site orientation & zero heavy machinery",
            "Verified volunteer match & reference code",
        ],
        ctaLabel: "Join as a Volunteer",
        to: "/contact",
    },
    {
        audience: "FOR FARMERS",
        title: "Extra Hands & Crop Analytics",
        desc: "Onboard your farm with custom daily student limits and emergency contacts, then unlock regional quarterly yield and rainfall outlooks.",
        points: [
            "Set your own max students per day",
            "5-standard SavePH safety review before hosting",
            "Quarterly AI crop & weather predictions",
        ],
        ctaLabel: "Register Your Farm",
        to: "/farmer-signup",
    },
];

const CORE_PILLARS = [
    {
        num: "01",
        title: "Volunteer Mobilization",
        desc: "Connecting college students across schools with local agricultural communities.",
    },
    {
        num: "02",
        title: "Safety-First Vetting",
        desc: "Coordinator-verified hydration, shade, first aid, and tool briefings on every site.",
    },
    {
        num: "03",
        title: "AI Predictive Analytics",
        desc: "Data-backed regional yield and rainfall forecasts to guide planting decisions.",
    },
    {
        num: "04",
        title: "Crop Optimization",
        desc: "Pairing youth labor during peak seasons with smarter long-term farm planning.",
    },
];

export default function About() {
    return (
        <Section id="About" tone="mint" watermark="ABOUT">
            <div className="program-header">
                <span className="subtitle">youth action meets smart farming</span>
                <h2>OUR PROGRAM</h2>
                <p>sustaining Philippine agriculture from the ground up</p>
            </div>

            <div className="about-layout">
                <div className="about-hero">
                    <article className="about-hero__card">
                        <div className="about-hero__top">
                            <span className="bento__label">THE MISSION</span>
                            <h3 className="about-hero__heading">
                                BRIDGING COLLEGE YOUTH WITH VETTED LOCAL FARMS.
                            </h3>
                            <p className="about-hero__text">
                                SavePH connects college students with safety-reviewed Philippine farms for hands-on planting and harvest days—giving youth real field immersion while equipping local farmers with scheduled volunteer support and AI-driven regional crop outlooks.
                            </p>
                        </div>

                        <dl className="about-hero__metrics">
                            {ABOUT_METRICS.map((metric) => (
                                <div className="about-hero__metric" key={metric.label}>
                                    <dd>{metric.value}</dd>
                                    <dt>{metric.label}</dt>
                                </div>
                            ))}
                        </dl>
                    </article>

                    <div className="about-collage">
                        <figure className="about-collage__main">
                            <img
                                src={aboutImg3}
                                alt="A smiling farmer holding freshly harvested rice"
                            />
                            <figcaption className="bento__chip">VETTED FARMS</figcaption>
                        </figure>

                        <figure className="about-collage__inset">
                            <img
                                src={aboutImg2}
                                alt="A volunteer planting a seedling in sunlit soil"
                            />
                            <figcaption className="bento__chip">HANDS-ON</figcaption>
                        </figure>
                    </div>
                </div>

                <div className="about-tracks">
                    {ECOSYSTEM_TRACKS.map((track) => (
                        <article className="about-track" key={track.audience}>
                            <div className="about-track__head">
                                <span className="about-track__badge">{track.audience}</span>
                                <h3 className="about-track__title">{track.title}</h3>
                                <p className="about-track__desc">{track.desc}</p>
                            </div>

                            <ul className="about-track__list">
                                {track.points.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>

                <div className="about-pillars">
                    {CORE_PILLARS.map((pillar) => (
                        <div className="about-pillar" key={pillar.num}>
                            <span className="about-pillar__num">{pillar.num}</span>
                            <h4 className="about-pillar__title">{pillar.title}</h4>
                            <p className="about-pillar__desc">{pillar.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </Section>
    );
}