import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import AsciiRobot from "../components/AsciiRobot";
import { ProjectCards, RoleCards } from "../components/Cards";
import Crescent from "../components/Crescent";
import Photos from "../components/Photos";
import Shove from "../components/Shove";
import Window, { OpenLink } from "../components/Window";
import { site, social } from "../config";
import { experience, projects } from "../data/work";

const role = experience[0];
const work = (slug) => role.work.find((p) => p.slug === slug);

/** Menu links scroll to their section. Opening, switching or closing a window never moves the page. */
function useSectionScroll() {
  const { key, pathname, search } = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    // Back and forward: the browser restores the position itself
    if (search || (type === "POP" && window.scrollY > 0)) return;
    const section = document.getElementById(pathname.slice(1));
    const frame = requestAnimationFrame(() => (section ? section.scrollIntoView() : window.scrollTo(0, 0)));
    return () => cancelAnimationFrame(frame);
  }, [key, pathname, search, type]);
}

export default function Home() {
  useSectionScroll();

  return (
    <>
      <div className="home">
        <div className="home-text">
          <h1>I teach robots to see and move.</h1>
          <p>
            I&rsquo;m the <OpenLink item={role}>Humanoid Co-director at WATonomous</OpenLink>, where 50+ of us are building
            Pioneer, on the way to Canada&rsquo;s first undergraduate humanoid.
          </p>
          <p>
            I work on perception and robot learning. So far that means{" "}
            <OpenLink item={work("pioneer-slam")}>visual tracking for its SLAM</OpenLink>,{" "}
            <OpenLink item={work("pioneernet")}>a vision encoder for its policies</OpenLink>, and{" "}
            <OpenLink item={work("whole-body-reaching")}>a reinforcement learning policy</OpenLink> that reaches with its
            whole body in simulation.
          </p>
          <p>I study applied math at the University of Waterloo, specializing in controls and communications.</p>
        </div>

        <div className="home-robot">
          <Crescent className="crescent" />
          <AsciiRobot />
          <p className="robot-note">
            This is Pioneer. Move over it, or click to cut it.{" "}
            <a href={site.docsUrl} target="_blank" rel="noopener noreferrer">
              Learn more about the humanoid
            </a>
          </p>
        </div>

        <div className="home-more">
          <Shove policy={work("whole-body-reaching")} />
        </div>
      </div>

      <section className="band" id="experience">
        <h2>Experience</h2>
        <RoleCards jobs={experience} />
      </section>

      <section className="band" id="projects">
        <h2>Projects</h2>
        <ProjectCards items={projects} />
      </section>

      <Photos />

      <section className="hello">
        <h2>Say hello</h2>
        <p>
          Come talk to me about robots, or your favourite Bleach arc. I&rsquo;m on{" "}
          {social.map((s, i) => (
            <span key={s.href}>
              {i > 0 && (i === social.length - 1 ? " and " : ", ")}
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </span>
          ))}
          .
        </p>
      </section>

      <Window items={[...experience, ...projects]} />
    </>
  );
}
