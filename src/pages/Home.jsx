import { useState, useEffect, useCallback, useRef, Suspense, lazy } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { site, quirks, currentFocus, techStackCategories } from "../config";
import { TechStackPill } from "../components/TechStackPill";
import { AnimatedWords } from "../components/AnimatedWords";

// Three.js chunk is heavy — load it after the main bundle.
const HumanoidRobot3D = lazy(() => import("../components/HumanoidRobot3D"));

/** Public folder URL (GitHub Pages base-aware). */
function publicUrl(path) {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}

function resumeHref() {
  if (!site.resumeUrl) return null;
  return site.resumeUrl.startsWith("http")
    ? site.resumeUrl
    : publicUrl(site.resumeUrl.replace(/^\//, ""));
}

/** Terminal-style boot line — types itself out, then idles with a block cursor. */
function BootLine({ text, delay = 700 }) {
  const reduceMotion = useReducedMotion();
  const [chars, setChars] = useState(0);

  useEffect(() => {
    if (reduceMotion) return undefined;
    let i = 0;
    let interval;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setChars(i);
        if (i >= text.length) clearInterval(interval);
      }, 26);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [text, delay, reduceMotion]);

  const shown = reduceMotion ? text : text.slice(0, chars);
  return (
    <p className="hero-boot" aria-label={text}>
      <span aria-hidden>&gt; {shown}</span>
      <span className="hero-boot-cursor" aria-hidden>
        ▌
      </span>
    </p>
  );
}

const container = {
  hidden: { opacity: 0 },
  visible: (i = 1) => ({
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.04 * i },
  }),
};

const projectsContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.15 },
  },
};

const projectItem = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
  },
};

// GitHub-style language colors (approximate)
const LANGUAGE_COLORS = {
  python: "#3572A5",
  javascript: "#f1e05a",
  typescript: "#3178c6",
  html: "#e34c26",
  css: "#563d7c",
  "c++": "#f34b7d",
  cpp: "#f34b7d",
  c: "#555555",
  java: "#b07219",
  "c#": "#178600",
  csharp: "#178600",
  go: "#00ADD8",
  rust: "#dea584",
  ruby: "#701516",
  php: "#4F5D95",
  swift: "#F05138",
  kotlin: "#A97BFF",
  dart: "#00B4AB",
  shell: "#89e051",
  dockerfile: "#384d54",
  jupyter: "#DA5B0B",
  vue: "#41b883",
  react: "#61dafb",
  cmake: "#064F8C",
};

function languageColor(name) {
  const key = name.trim().toLowerCase();
  return LANGUAGE_COLORS[key] || "#8b949e";
}

/** @param {{ name: string, pct?: number }[]} langs */
function normalizeLanguagePcts(langs) {
  if (!langs?.length) return [];
  const allHavePct = langs.every((l) => typeof l.pct === "number");
  if (allHavePct) {
    const total = langs.reduce((s, l) => s + (l.pct ?? 0), 0);
    if (total <= 0) {
      const n = langs.length;
      return langs.map((l) => ({ name: l.name, pct: 100 / n }));
    }
    return langs.map((l) => ({
      name: l.name,
      pct: ((l.pct ?? 0) / total) * 100,
    }));
  }
  const n = langs.length;
  return langs.map((l) => ({ name: l.name, pct: 100 / n }));
}

/** Featured project carousel — horizontal “roulette” with autoplay + controls. */
function ProjectRoulette({ projects }) {
  const n = projects.length;
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const go = useCallback(
    (delta) => {
      if (n <= 0) return;
      setIndex((i) => (i + delta + n) % n);
    },
    [n],
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || n <= 1) return;
    const onKey = (e) => {
      if (!el.contains(document.activeElement) && document.activeElement !== el) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, n]);

  if (n === 0) return null;

  const slidePct = 100 / n;
  const transition = reduceMotion
    ? { duration: 0.2 }
    : { type: "spring", stiffness: 260, damping: 32 };

  return (
    <div
      ref={sectionRef}
      className="project-roulette"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
    >
      <div className="project-roulette-viewport">
        {n > 1 && (
          <div className="project-roulette-chrome">
            <div className="project-roulette-progress" role="tablist" aria-label="Choose project">
              {projects.map((project, i) => (
                <button
                  key={project.id || i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  className={`project-roulette-progress-seg ${i === index ? "is-active" : ""}`}
                  onClick={() => setIndex(i)}
                  aria-label={`Show project: ${project.title}`}
                />
              ))}
            </div>
          </div>
        )}

        {n > 1 && (
          <>
            <button
              type="button"
              className="project-roulette-arrow project-roulette-arrow--prev"
              onClick={() => go(-1)}
              aria-label="Previous project"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              className="project-roulette-arrow project-roulette-arrow--next"
              onClick={() => go(1)}
              aria-label="Next project"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}

        <motion.div
          className="project-roulette-track"
          style={{ width: `${n * 100}%` }}
          animate={{ x: `${-(index * 100) / n}%` }}
          transition={transition}
        >
          {projects.map((project, i) => (
            <article
              key={project.id || i}
              className="project-roulette-slide"
              style={{ width: `${slidePct}%` }}
              aria-hidden={i !== index}
              aria-current={i === index ? "true" : undefined}
            >
              <div className="project-roulette-card">
                <div className="project-roulette-hero">
                  {project.video ? (
                    <video
                      className={[
                        "project-roulette-hero-img",
                        project.imagePosition === "center" ? "project-roulette-hero-img--center" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      src={publicUrl(project.video)}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload={i === 0 ? "auto" : "metadata"}
                    />
                  ) : project.image ? (
                    <img
                      className={[
                        "project-roulette-hero-img",
                        project.imagePosition === "center" ? "project-roulette-hero-img--center" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      src={publicUrl(project.image)}
                      alt=""
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  ) : (
                    <div className="project-roulette-hero-placeholder" aria-hidden />
                  )}
                  <div className="project-roulette-scrim" aria-hidden />
                  <div className="project-roulette-overlay">
                    <span className="project-index" aria-hidden>
                      P-{String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="project-roulette-overlay-title">{project.title}</h3>
                    <p className="project-roulette-overlay-desc">{project.description}</p>
                  </div>
                </div>
                <div className="project-roulette-footer">
                  {project.languages?.length > 0 && (
                    <ProjectLanguages languages={project.languages} />
                  )}
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-roulette-footer-link"
                    >
                      View project →
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function ProjectLanguages({ languages }) {
  const items = normalizeLanguagePcts(languages);
  if (!items.length) return null;
  return (
    <div className="project-languages">
      <div className="project-lang-bar" role="img" aria-label={`Languages: ${items.map((l) => l.name).join(", ")}`}>
        {items.map((l) => (
          <span
            key={l.name}
            className="project-lang-segment"
            style={{
              width: `${l.pct}%`,
              backgroundColor: languageColor(l.name),
            }}
            title={`${l.name} ${Math.round(l.pct)}%`}
          />
        ))}
      </div>
      <ul className="project-lang-legend">
        {items.map((l) => (
          <li key={l.name}>
            <span className="project-lang-dot" style={{ backgroundColor: languageColor(l.name) }} />
            <span className="project-lang-name">{l.name}</span>
            <span className="project-lang-pct">{Math.round(l.pct)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Experience entries — collapsed by default, expand on click
const experiences = [
  {
    id: "watonomous",
    role: "Humanoid Perception Lead",
    org: "WATonomous",
    meta: "May 2026 – Present · Waterloo, ON",
    status: "active",
    image: "/images/watonomous-humanoid.jpg",
    imageAlt: "WATonomous humanoid robot",
    bullets: [
      <>
        Led a <strong>team of 5+</strong> across SLAM and badminton gameplay perception tasks.
      </>,
      <>
        Developed a bimanual <strong>VR-teleoperation</strong> pipeline using Quest 2 headsets with differential
        inverse kinematics, closing the loop to 6-DOF arms at a <strong>100Hz solve rate</strong> against 30Hz
        hand-tracking input.
      </>,
      <>
        Integrated <strong>RTMPose</strong> pose-estimation and an Intel RealSense D455 (30 FPS, depth-colour
        aligned) as shared perception input for teleop and object detection.
      </>,
      <>
        Built a <strong>sensor-fusion 3D localizer node</strong> using ROS2, fusing camera detections with depth
        data to compute real-time 3D object positions on the humanoid.
      </>,
    ],
  },
  {
    id: "uw-robotics-team",
    role: "Robotics Software Engineer Intern",
    org: "University of Waterloo Robotics Team",
    meta: "May 2026 – August 2026 · Waterloo, ON",
    status: "completed",
    image: "/images/uw-robotics-team.jpg",
    imageAlt: "University of Waterloo Robotics Team with the Mars Rover at competition, lit in UV",
    bullets: [
      <>
        Built and maintained a <strong>ROS2 teleoperation and E-stop safety stack</strong> for a 6-DOF Mars Rover
        arm using ros2_control, running a <strong>50Hz closed-loop control cycle</strong> through live topic-rate
        measurement.
      </>,
      <>
        Brought up an <strong>NVIDIA Jetson Orin Nano</strong> on JetPack 6, custom CAN kernel modules, Docker, and
        ROS2 Humble.
      </>,
      <>
        Built <strong>OMPL-based motion planning</strong> using MoveIt2 and integrated a LeRobot SO-101 leader-arm
        teleoperation bridge for <strong>5-DOF control</strong>.
      </>,
    ],
  },
  {
    id: "formula-electric",
    role: "Firmware Engineer",
    org: "University of Waterloo Formula Electric",
    meta: "September 2025 – May 2026 · Waterloo, ON",
    status: "completed",
    image: "/images/formula-electric.png",
    imageAlt: "University of Waterloo Formula Electric car",
    bullets: [
      <>
        Designed and deployed <strong>STM32-based firmware</strong> in C for real-time cooling control over{" "}
        <strong>CAN</strong>, integrating sensor inputs and driver feedback, increasing vehicle reliability by 15%.
      </>,
      <>
        Implemented low-level peripheral configuration including <strong>ADC, DAC, GPIO, and timers</strong> on STM32
        microcontrollers to interface with temperature and analog sensors.
      </>,
      <>
        Developed <strong>HIL testing infrastructure</strong> for the PDU, writing automated test scripts in{" "}
        <strong>Python</strong> to validate firmware behavior across multiple input conditions, improving car efficiency
        by 10%.
      </>,
    ],
  },
  {
    id: "forge",
    role: "Design Team Lead",
    org: "FORGE Robotics (FRC 4421)",
    meta: "May 2023 – June 2025 · Calgary, AB",
    status: "completed",
    image: "/images/forge-robotics.png",
    imageAlt: "FORGE Robotics team with competition robot (FRC 4421)",
    bullets: [
      <>
        <strong>3D printed</strong> and iterated robot parts using <strong>OnShape, Fusion, and SolidWorks</strong>,
        winning engineering awards such as the <strong>Quality Award</strong> and{" "}
        <strong>Innovation and Control Award</strong> at international events.
      </>,
      <>
        Drove cross-functional collaboration between mechanical, electrical, and software sub-teams, achieving a{" "}
        <strong>top-20 national ranking</strong> and qualification for the <strong>FIRST Robotics World Championship</strong>.
      </>,
      <>
        Executed strategic decision-making and playoff strategy at international competitions, consistently finishing
        within <strong>top 4 teams</strong> at the event, demonstrating leadership during high-pressure situations and
        constraints.
      </>,
      <>
        Responsible for the development of <strong>switch adapted toys for children with disabilities</strong> in
        Renfrew Education Service with a total value exceeding $10,000.
      </>,
      <>
        Hosted CAD workshops for <strong>20+ younger students</strong> to boost CAD involvement within the team and
        introduce new skills, increasing student involvement in team decisions.
      </>,
    ],
  },
];

// Projects (from Devpost, GitHub, etc. — add more here)
const projects = [
  {
    id: "crowd-navigation",
    title: "Real-time Crowd Navigation (SORT + MPC)",
    image: null,
    video: "projects/sort-mpc-nav.mp4",
    imagePosition: "center",
    description:
      "SORT tracking feeding an MPC trajectory planner for crowd-aware navigation, deployed on a Jetson AGX Xavier.",
    link: "https://github.com/allenabraham106/sort-mpc-nav",
    languages: [
      { name: "C++", pct: 60 },
      { name: "Python", pct: 40 },
    ],
  },
  {
    id: "ag-drone",
    title: "Drone Agricultural Path Planner",
    image: "projects/ag-drone.png",
    imagePosition: "center",
    description:
      "UNet field segmentation feeding a yield-weighted A* planner — 36 FPS inference, 11-25% more crop yield per cell.",
    link: "https://github.com/allenabraham106/Drone-Agriculture",
    languages: [{ name: "Python", pct: 100 }],
  },
  {
    id: "behaviourly",
    title: "Behaviourly",
    image: "projects/behaviourly.png",
    description: "AI mock interviews and feedback so you can practice before the real thing.",
    link: "https://devpost.com/software/behaviourly",
    languages: [
      { name: "Python", pct: 52 },
      { name: "TypeScript", pct: 28 },
      { name: "HTML", pct: 12 },
      { name: "CSS", pct: 8 },
    ],
  },
  {
    id: "carevoice",
    title: "CareVoice",
    image: "projects/carevoice.jpg",
    /** Center-weighted crop — hero UI is middle-heavy */
    imagePosition: "center",
    description:
      "Workplace language coach for Rohingya women building confidence in Canadian job contexts.",
    link: "https://github.com/allenabraham106/AIForGood",
    languages: [
      { name: "Python", pct: 58 },
      { name: "TypeScript", pct: 32 },
      { name: "Shell", pct: 10 },
    ],
  },
  {
    id: "license-plate-recognition",
    title: "License Plate Recognition",
    image: "projects/license-plate-recognition.png",
    imagePosition: "center",
    description: "Detect and read plates from images with a Python CV pipeline.",
    link: "https://github.com/allenabraham106/license_plate_recognition",
    languages: [{ name: "Python", pct: 100 }],
  },
  {
    id: "super-mega-robot",
    title: "Autonomous Coloured Line-Tracking Robot",
    image: "projects/super-mega-robot.png",
    imagePosition: "center",
    description:
      "UTRA line-follower with vision, recovery, and re-localization — C++ on embedded hardware.",
    link: "https://devpost.com/software/goon-machine",
    languages: [
      { name: "C++", pct: 78 },
      { name: "Python", pct: 15 },
      { name: "CMake", pct: 7 },
    ],
  },
];

export default function Home() {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <div className="page">
      <div className="container">
        <motion.section
          className="hero"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          <div className="hero-inner">
            <div className="hero-text">
              <motion.p
                className="hero-label"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                ~/allen<span className="hero-cursor" aria-hidden>_</span>
              </motion.p>
              <BootLine text="SYSTEM ONLINE · MODE: BUILD · STATUS: ACTIVE" />
              <h1 className="hero-title">
                <AnimatedWords
                  text={site.name}
                  stagger={0.1}
                  delay={0.25}
                />
              </h1>
              <p className="hero-subtitle">
                <AnimatedWords
                  text={`${site.tagline} I build the perception and control systems that let robots sense their environment, estimate state, and act reliably in the real world. Currently focused on humanoid perception and the gap between control theory and real hardware.`}
                  stagger={0.03}
                  delay={0.55}
                />
              </p>
              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.1 }}
              >
                {currentFocus.length > 0 ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => document.getElementById("working-on")?.scrollIntoView({ behavior: "smooth" })}
                    >
                      Right now
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" })}
                    >
                      Experience
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" })}
                  >
                    Experience
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
                >
                  Projects
                </button>
                {site.resumeUrl && (
                  <a
                    href={resumeHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    Resume
                  </a>
                )}
              </motion.div>
              {(quirks?.identityBracket || quirks?.terminalHint) && (
                <div className="hero-quirks">
                  {quirks.identityBracket ? (
                    <p className="hero-quirk-bracket">{quirks.identityBracket}</p>
                  ) : null}
                  {quirks.terminalHint && resumeHref() ? (
                    <p className="hero-quirk-terminal">
                      <span className="hero-quirk-terminal-label">{quirks.terminalHint.lead}</span>
                      <a className="hero-quirk-code" href={resumeHref()} target="_blank" rel="noopener noreferrer">
                        $ {quirks.terminalHint.command}
                      </a>
                    </p>
                  ) : null}
                </div>
              )}
            </div>
            <div className="hero-visual">
              <motion.div
                className="hero-robot"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="hero-robot-stage" aria-hidden>
                  <Suspense fallback={null}>
                    <HumanoidRobot3D />
                  </Suspense>
                </div>
                <p className="hero-robot-caption">
                  <span className="hero-robot-caption-dot" aria-hidden />
                  UNIT-01 · OPERATIONAL · CLICK TO INTERACT
                </p>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {currentFocus.length > 0 && (
          <section id="working-on" className="working-on-section" aria-labelledby="working-on-heading">
            <motion.span
              className="section-label"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3 }}
            >
              // now
            </motion.span>
            <motion.h2
              id="working-on-heading"
              className="section-title"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4 }}
            >
              Right now
            </motion.h2>
            <motion.p
              className="section-intro"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: 0.05, duration: 0.4 }}
            >
              Active builds across humanoid navigation, adversarial simulation, and spatial manipulation.
            </motion.p>
            <motion.div
              className="working-on-grid"
              variants={projectsContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
            >
              {currentFocus.map((item, i) => {
                const isUpNext = item.status === "up-next";
                return (
                <motion.article
                  key={`${item.title}-${i}`}
                  className={`working-on-card${isUpNext ? " working-on-card--up-next" : ""}`}
                  variants={projectItem}
                >
                  <div className="working-on-card-head">
                    <span
                      className={`working-on-pulse${isUpNext ? " working-on-pulse--up-next" : ""}`}
                      aria-hidden
                    />
                    <span className="working-on-label">{isUpNext ? "Up next" : "Active"}</span>
                  </div>
                  <h3 className="working-on-title">{item.title}</h3>
                  {item.summary && (
                    <p className="working-on-summary">{item.summary}</p>
                  )}
                  {item.context && (
                    <p className="working-on-context">{item.context}</p>
                  )}
                  <p className="working-on-desc">{item.description}</p>
                  {item.tags?.length > 0 && (
                    <ul className="working-on-tags">
                      {item.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  )}
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="working-on-link"
                    >
                      Learn more →
                    </a>
                  )}
                </motion.article>
              );
              })}
            </motion.div>
          </section>
        )}

        <section id="experience" className="experience-section">
          <motion.span
            className="section-label"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3 }}
          >
            // experience
          </motion.span>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4 }}
          >
            Experience
          </motion.h2>
          <motion.p
            className="section-intro"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.05, duration: 0.4 }}
          >
            Teams and roles I'm part of.
          </motion.p>
          <motion.div
            className="experience-list"
            variants={projectsContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            {experiences.map((exp, expIndex) => {
              const isExpanded = expandedId === exp.id;
              const hasImage = !!exp.image;
              return (
                <motion.article
                  key={exp.id}
                  className={`experience-card ${hasImage ? "experience-card--with-image" : ""} ${isExpanded ? "is-expanded" : ""}`}
                  variants={projectItem}
                >
                  <button
                    type="button"
                    className="experience-card-trigger"
                    onClick={() => setExpandedId(isExpanded ? null : exp.id)}
                    aria-expanded={isExpanded}
                  >
                    <div className="experience-trigger-text">
                      <div className="experience-role-row">
                        <span className="experience-index" aria-hidden>
                          E-{String(expIndex + 1).padStart(2, "0")}
                        </span>
                        <h3 className="experience-role">{exp.role}</h3>
                        {exp.status && (
                          <span className={`experience-status experience-status--${exp.status}`}>
                            <span className="experience-status-dot" aria-hidden />
                            {exp.status === "active" ? "Active" : "Completed"}
                          </span>
                        )}
                      </div>
                      <span className="experience-org">{exp.org}</span>
                      <span className="experience-meta">{exp.meta}</span>
                    </div>
                    <span className="experience-chevron" aria-hidden>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </span>
                  </button>
                  <div
                    className="experience-card-details"
                    aria-hidden={!isExpanded}
                  >
                    {hasImage && (
                      <div className="experience-image experience-image--banner">
                        <img
                          src={`${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}${exp.image}`}
                          alt={exp.imageAlt}
                        />
                      </div>
                    )}
                    <div className="experience-content">
                      <ul className="experience-bullets">
                        {exp.bullets.map((bullet, i) => (
                          <li key={i}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </section>

        <section id="tech-stack" className="tech-stack-section">
          <motion.span
            className="section-label"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3 }}
          >
            // stack
          </motion.span>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4 }}
          >
            Tech stack
          </motion.h2>
          <motion.p
            className="section-intro"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.05, duration: 0.4 }}
          >
            Languages and tools I use regularly.
          </motion.p>
          <div className="tech-stack-panel">
            <div className="tech-stack-grid">
              {techStackCategories.map((cat, i) => (
                  <motion.div
                    key={cat.title}
                    className="tech-stack-group"
                    data-tone={String((i % 3) + 1)}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.35, delay: i * 0.04 }}
                  >
                    <h3 className="tech-stack-group-title">
                      <span className="tech-stack-group-dot" aria-hidden />
                      {cat.title}
                    </h3>
                    <ul className="tech-stack-pills">
                      {cat.skills.map((skill) => (
                        <TechStackPill key={skill} skill={skill} />
                      ))}
                    </ul>
                  </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="projects-section">
          <motion.span
            className="section-label"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3 }}
          >
            // projects
          </motion.span>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4 }}
          >
            Projects
          </motion.h2>
          <motion.p
            className="section-intro"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.05, duration: 0.4 }}
          >
            Spin through a few builds — use the arrows or dots (keyboard ← → when focused).
          </motion.p>

          <motion.div
            variants={projectsContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            {projects.length === 0 ? (
              <motion.div className="projects-empty" variants={projectItem}>
                <div className="projects-empty-icon">◇</div>
                <h3>No projects yet</h3>
                <p>
                  Add your projects in the <code>projects</code> array at the
                  top of <code>src/pages/Home.jsx</code>. Each item:{" "}
                  <code>title</code>, <code>description</code>, optional{" "}
                  <code>link</code> and <code>languages</code>.
                </p>
              </motion.div>
            ) : (
              <motion.div variants={projectItem}>
                <ProjectRoulette projects={projects} />
              </motion.div>
            )}
          </motion.div>
        </section>

      </div>
    </div>
  );
}
