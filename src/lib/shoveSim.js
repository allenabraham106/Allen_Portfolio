// Pioneer's whole-body reaching policy in MuJoCo. Trained in Isaac Lab; this mirrors its observations and control rate.
const SUBSTEPS = 4; // 5 ms physics, 20 ms control
const MJOBJ_BODY = 1;
const MJOBJ_JOINT = 3;
const TARGETS = [
  [0.38, 0.25, 1.0],
  [0.38, -0.25, 1.0],
];

function halfToFloat(h) {
  const sign = h & 0x8000 ? -1 : 1;
  const exponent = (h >> 10) & 31;
  const fraction = h & 1023;
  if (exponent === 0) return sign * 2 ** -14 * (fraction / 1024);
  return sign * 2 ** (exponent - 15) * (1 + fraction / 1024);
}

function makePolicy({ sizes, mean, std }, buffer) {
  const values = Float32Array.from(new Uint16Array(buffer), halfToFloat);
  const layers = [];
  let at = 0;
  for (let i = 0; i + 1 < sizes.length; i += 1) {
    const [n, m] = [sizes[i], sizes[i + 1]];
    layers.push({ n, m, weights: values.subarray(at, at + n * m), bias: values.subarray(at + n * m, at + n * m + m) });
    at += n * m + m;
  }
  return (obs) => {
    let x = Float32Array.from(obs, (v, i) => (v - mean[i]) / std[i]);
    layers.forEach(({ n, m, weights, bias }, l) => {
      const y = new Float32Array(m);
      for (let r = 0; r < m; r += 1) {
        let sum = bias[r];
        for (let c = 0; c < n; c += 1) sum += weights[r * n + c] * x[c];
        y[r] = l < layers.length - 1 && sum < 0 ? Math.expm1(sum) : sum;
      }
      x = y;
    });
    return x.map((v) => Math.max(-10, Math.min(10, v)));
  };
}

/** `meta` is pioneer.json, `weights` policy.bin, `xml` pioneer.xml. */
export function createSim(mujoco, { meta, weights, xml }) {
  const model = mujoco.MjModel.from_xml_string(xml);
  const data = new mujoco.MjData(model);
  const policy = makePolicy(meta, weights);
  const id = (type, name) => mujoco.mj_name2id(model, type, name);
  const base = id(MJOBJ_BODY, "base");
  const pelvis = id(MJOBJ_BODY, "base_link");
  const hands = meta.hands.map((name) => id(MJOBJ_BODY, name));
  const bodies = meta.bodies.map((name) => id(MJOBJ_BODY, name));
  const joints = meta.joints.map((name) => id(MJOBJ_JOINT, name));
  const qpos = joints.map((j) => model.jnt_qposadr[j]);
  const qvel = joints.map((j) => model.jnt_dofadr[j]);
  // Actuators are listed in the policy's joint order.
  let action = new Float32Array(joints.length);

  /** World vector into the robot's frame */
  function local(R, x, y, z) {
    return [R[0] * x + R[3] * y + R[6] * z, R[1] * x + R[4] * y + R[7] * z, R[2] * x + R[5] * y + R[8] * z];
  }

  function observe() {
    const { xpos, xmat, xipos } = data;
    const q = data.qpos;
    const v = data.qvel;
    const R = xmat.slice(base * 9, base * 9 + 9);
    const p = xpos.slice(base * 3, base * 3 + 3);
    const turn = [v[3], v[4], v[5]];
    const w = [0, 1, 2].map((i) => R[i * 3] * turn[0] + R[i * 3 + 1] * turn[1] + R[i * 3 + 2] * turn[2]);
    const o = [0, 1, 2].map((i) => xipos[pelvis * 3 + i] - p[i]);
    const obs = [
      ...local(R, v[0] + w[1] * o[2] - w[2] * o[1], v[1] + w[2] * o[0] - w[0] * o[2], v[2] + w[0] * o[1] - w[1] * o[0]),
      ...turn,
      ...local(R, 0, 0, -1),
    ];
    for (const t of TARGETS) obs.push(...local(R, t[0] - p[0], t[1] - p[1], t[2] - p[2]));
    hands.forEach((h, i) => {
      const [gx, gy, gz] = meta.grasp;
      const at = [0, 1, 2].map(
        (k) => xpos[h * 3 + k] + xmat[h * 9 + k * 3] * gx + xmat[h * 9 + k * 3 + 1] * gy + xmat[h * 9 + k * 3 + 2] * gz,
      );
      obs.push(...local(R, TARGETS[i][0] - at[0], TARGETS[i][1] - at[1], TARGETS[i][2] - at[2]));
    });
    qpos.forEach((a, i) => obs.push(q[a] - meta.q0[i]));
    qvel.forEach((a) => obs.push(v[a]));
    obs.push(...action);
    return obs;
  }

  const sim = {
    bodies,
    targets: TARGETS,
    // Memory can move when the engine grows, so views are read fresh every time.
    get xpos() {
      return data.xpos;
    },
    get xmat() {
      return data.xmat;
    },
    get fallen() {
      const R = data.xmat;
      return data.xpos[base * 3 + 2] < 0.5 || Math.hypot(R[base * 9 + 6], R[base * 9 + 7]) > 0.7;
    },
    reset() {
      mujoco.mj_resetData(model, data);
      data.qpos.set([0, 0, 0.84, 1, 0, 0, 0]);
      qpos.forEach((a, i) => {
        data.qpos[a] = meta.q0[i];
      });
      action = new Float32Array(joints.length);
      mujoco.mj_forward(model, data);
    },
    /** One 20 ms control step. `limp` leaves the last command in place, for after a fall. */
    step(limp = false) {
      if (!limp) {
        action = policy(observe());
        for (let i = 0; i < action.length; i += 1) data.ctrl[i] = meta.q0[i] + meta.scale[i] * action[i];
      }
      for (let i = 0; i < SUBSTEPS; i += 1) mujoco.mj_step(model, data);
    },
    /** Sudden change of the whole robot's velocity, in m/s: how it was shoved in training */
    shove(x, y) {
      data.qvel[0] += x;
      data.qvel[1] += y;
    },
    dispose() {
      data.delete();
      model.delete();
    },
  };
  sim.reset();
  return sim;
}
