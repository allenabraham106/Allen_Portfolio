import { useEffect, useRef, useState } from "react";
import { still } from "../data/shoveStill";
import { drawGlyph, makeGlyphs } from "../lib/glyphs";
import { publicUrl } from "../lib/publicUrl";
import { CELL_RATIO, PUSH_RIGHT, ROWS, along, place, readPoints, render } from "../lib/shoveView";
import { OpenLink } from "./Window";

const STEP_MS = 20;
const STILL_COLS = 80;
const PX_PER_MS = 160; // drag this far for a 1 m/s shove
const HARDEST = 1.5; // m/s
const HELD_AFTER = 2500; // ms on its feet after a shove before it counts as held

async function load() {
  const file = async (name, as) => {
    const response = await fetch(publicUrl(`shove/${name}`));
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    return response[as]();
  };
  const [{ default: loadMujoco }, { default: wasm }, { createSim }, meta, weights, body, xml] = await Promise.all([
    import("@mujoco/mujoco"),
    import("@mujoco/mujoco/mujoco.wasm?url"),
    import("../lib/shoveSim"),
    file("pioneer.json", "json"),
    file("policy.bin", "arrayBuffer"),
    file("body.bin", "arrayBuffer"),
    file("pioneer.xml", "text"),
  ]);
  const mujoco = await loadMujoco({ locateFile: () => wasm });
  return { sim: createSim(mujoco, { meta, weights, xml }), points: readPoints(body) };
}

/** Pioneer's real balance policy, running live. Drag across it to shove it. */
export default function Shove({ policy }) {
  const canvasRef = useRef(null);
  const game = useRef(null);
  const [phase, setPhase] = useState("still"); // still, loading, failed, standing, fallen
  const [line, setLine] = useState("");
  const [best, setBest] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const blade = getComputedStyle(document.documentElement).getPropertyValue("--blade").trim();
    let glyphs;
    let buffer;
    let cell = 0;
    let row = 0;
    let cols = 0;
    let world = null;
    let centre = 0;
    let frame = 0;
    let clock = 0;
    let visible = false;
    let gone = false;
    let drag = null;
    let hit = null; // where the last shove landed, for the purple flash
    let pending = null; // the shove being judged
    let fallenAt = 0;

    function tones() {
      if (world) return render(world.points, world.sim, cols, centre);
      const grid = new Uint8Array(cols * ROWS).fill(255);
      const shift = Math.floor(cols / 2) - STILL_COLS / 2;
      still.forEach((text, r) => {
        for (let c = 0; c < text.length; c += 1) {
          const at = c + shift;
          if (text[c] !== " " && at >= 0 && at < cols) grid[r * cols + at] = Number(text[c]);
        }
      });
      return grid;
    }

    function drawFloor(grid, dpr) {
      ctx.fillStyle = "#6b6b6b";
      const size = Math.max(1, Math.round(dpr));
      const from = Math.round(centre * 2) / 2;
      for (let u = from - 5; u <= from + 5; u += 0.25) {
        for (let v = -0.75; v <= 1; v += 0.25) {
          // u runs along the picture, v towards the viewer
          const [c, r] = place(PUSH_RIGHT[0] * u + PUSH_RIGHT[1] * v, PUSH_RIGHT[1] * u - PUSH_RIGHT[0] * v, 0, cols, centre);
          const at = Math.floor(r) * cols + Math.floor(c);
          if (c < 0 || c >= cols || r >= ROWS || grid[at] !== 255) continue;
          ctx.fillRect(Math.round(c * cell * dpr), Math.round(r * row * dpr), size, size);
        }
      }
    }

    function drawDrag(dpr) {
      const length = drag.x - drag.from;
      const size = Math.max(16, row * 1.7);
      const gap = size * CELL_RATIO;
      const count = Math.floor(Math.abs(length) / gap);
      ctx.fillStyle = blade;
      ctx.font = `700 ${size * dpr}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i <= count; i += 1) {
        ctx.fillText(length < 0 ? "<" : ">", (drag.from + Math.sign(length) * i * gap) * dpr, drag.y * dpr);
      }
    }

    function draw(now) {
      if (!cols) return;
      const { width, height } = canvas;
      const dpr = width / canvas.clientWidth;
      const grid = tones();
      const heat = hit ? 1 - (now - hit.at) / 600 : 0;
      buffer.pixels.fill(0);
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const tone = grid[r * cols + c];
          if (tone === 255) continue;
          const hot = heat > 0 && Math.abs(r - hit.row) < 13 * heat;
          drawGlyph(glyphs, buffer.pixels, width, height, tone, hot, Math.round(c * cell * dpr), Math.round(r * row * dpr));
        }
      }
      ctx.putImageData(buffer.image, 0, 0);
      drawFloor(grid, dpr);
      if (drag) drawDrag(dpr);
    }

    function judge(now) {
      if (fallenAt) return;
      if (world.sim.fallen) {
        fallenAt = now;
        setPhase("fallen");
        setLine(pending ? `Down it goes, at ${pending.speed.toFixed(1)} m/s.` : "It lost its balance.");
        pending = null;
      } else if (pending && now - pending.at > HELD_AFTER) {
        const { speed } = pending;
        setLine(`It held ${speed.toFixed(1)} m/s.`);
        setBest((b) => Math.max(b, speed));
        pending = null;
      }
    }

    function tick(now) {
      // Runs in real time. After a stall it carries on from where it was, without rushing to catch up.
      let steps = Math.floor((now - clock) / STEP_MS);
      clock = steps > 5 ? now : clock + steps * STEP_MS;
      const lying = fallenAt && now - fallenAt > 2500;
      for (steps = Math.min(steps, 5); steps > 0 && !lying; steps -= 1) world.sim.step(Boolean(fallenAt));
      judge(now);
      const pelvis = world.sim.bodies[0] * 3;
      centre += (along(world.sim.xpos[pelvis], world.sim.xpos[pelvis + 1]) - centre) * 0.04;
      draw(now);
      frame = lying ? 0 : requestAnimationFrame(tick);
    }

    function wake() {
      if (!world || frame || !visible) return;
      clock = performance.now();
      frame = requestAnimationFrame(tick);
    }

    /** `speed` in m/s, positive to the right of the picture */
    function shove(speed, y) {
      if (!world || fallenAt) return;
      const now = performance.now();
      world.sim.shove(PUSH_RIGHT[0] * speed, PUSH_RIGHT[1] * speed);
      hit = { at: now, row: y / row };
      pending = { at: now, speed: Math.abs(speed) };
      setLine(`${Math.abs(speed).toFixed(1)} m/s…`);
    }

    function stand() {
      world.sim.reset();
      centre = 0;
      fallenAt = 0;
      pending = null;
      hit = null;
      setPhase("standing");
      setLine("");
      wake();
    }

    game.current = {
      shove: (speed) => shove(speed, canvas.clientHeight * 0.36),
      stand,
      async start() {
        setPhase("loading");
        try {
          const loaded = await load();
          if (gone) {
            loaded.sim.dispose();
            return;
          }
          world = loaded;
          stand();
        } catch (error) {
          console.error(error);
          if (!gone) setPhase("failed");
        }
      },
    };

    const speedOf = () => Math.max(-HARDEST, Math.min(HARDEST, (drag.x - drag.from) / PX_PER_MS));

    function onDown(e) {
      if (!world || fallenAt || e.button !== 0) return;
      const box = canvas.getBoundingClientRect();
      drag = { id: e.pointerId, from: e.clientX - box.left, x: e.clientX - box.left, y: e.clientY - box.top };
      canvas.setPointerCapture(e.pointerId);
    }

    function onMove(e) {
      if (drag?.id !== e.pointerId) return;
      const x = e.clientX - canvas.getBoundingClientRect().left;
      const reach = HARDEST * PX_PER_MS;
      drag.x = Math.max(drag.from - reach, Math.min(drag.from + reach, x));
      if (Math.abs(speedOf()) >= 0.1) setLine(`Let go to shove at ${Math.abs(speedOf()).toFixed(1)} m/s.`);
    }

    function onUp(e) {
      if (drag?.id !== e.pointerId) return;
      const speed = speedOf();
      const { y } = drag;
      drag = null;
      if (Math.abs(speed) >= 0.1) shove(speed, y);
    }

    function onCancel() {
      if (drag) setLine("");
      drag = null;
    }

    function resize() {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      row = clientHeight / ROWS;
      cell = row * CELL_RATIO;
      cols = Math.floor(clientWidth / cell);
      canvas.width = Math.round(clientWidth * dpr);
      canvas.height = Math.round(clientHeight * dpr);
      const image = ctx.createImageData(canvas.width, canvas.height);
      buffer = { image, pixels: new Uint32Array(image.data.buffer) };
      glyphs = makeGlyphs(cell, row, dpr);
      draw(performance.now());
    }

    const resizer = new ResizeObserver(resize);
    resizer.observe(canvas);
    // Off screen, the simulation stops and costs nothing.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    watcher.observe(canvas);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      world?.sim.dispose();
      world = null;
    };
  }, []);

  const running = phase === "standing" || phase === "fallen";

  return (
    <section aria-labelledby="shove">
      <h2 id="shove">Shove the robot</h2>
      <p>
        This is <OpenLink item={policy}>the balance policy I trained</OpenLink>, simulated live in your browser. It hasn&rsquo;t
        run on the real robot, so go ahead and knock it over.
      </p>
      <canvas
        ref={canvasRef}
        className={running ? "shove-canvas live" : "shove-canvas"}
        role="img"
        aria-label="The Pioneer humanoid standing in simulation, drawn in text characters"
      />
      <div className="shove-controls">
        {!running && (
          <button type="button" className="text-button" onClick={() => game.current.start()} disabled={phase === "loading"}>
            {phase === "loading" ? "Waking it up…" : phase === "failed" ? "Try again" : "Start the simulation"}
          </button>
        )}
        {phase === "standing" && (
          <>
            <button type="button" className="text-button" onClick={() => game.current.shove(-0.5)}>
              Shove left
            </button>
            <button type="button" className="text-button" onClick={() => game.current.shove(0.5)}>
              Shove right
            </button>
          </>
        )}
        {phase === "fallen" && (
          <button type="button" className="text-button" onClick={() => game.current.stand()}>
            Stand it back up
          </button>
        )}
        <p role="status">
          {phase === "still" && "About a 2 MB download."}
          {phase === "failed" && "The simulation didn’t load. Check your connection, then try again."}
          {phase === "standing" && (line || "Drag sideways across it. The longer the drag, the harder the shove.")}
          {phase === "fallen" && line}
          {running && best > 0 && ` Hardest it has held: ${best.toFixed(1)} m/s.`}
        </p>
      </div>
    </section>
  );
}
