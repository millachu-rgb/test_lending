const INQUIRY_EMAIL = 'inquiry@hotset.ai';

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = qs('[data-header]');
const menuButton = qs('.menu-toggle');

window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 32), { passive: true });
menuButton?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuButton.setAttribute('aria-expanded', String(open));
});
qsa('.site-header nav a').forEach(link => link.addEventListener('click', () => {
  document.body.classList.remove('menu-open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px' });
qsa('.reveal').forEach(el => revealObserver.observe(el));

const consoleData = {
  rheology: {
    id: 'R-07', left: 'WATER / 1.5 cP', right: 'SERUM / 48 cP', variable: 'dynamic_viscosity',
    description: 'Same glass geometry, impact energy, lens, motion path, and light. Only fluid resistance changes.',
    locks: ['Lens / 100 mm macro', 'Motion / 0.18 mm delta', 'Light / 5600 K'],
    json: `{\n  <i>"pair_id"</i>: <b>"HS-RHEO-007"</b>,\n  <i>"trajectory_delta_mm"</i>: <em>0.18</em>,\n  <i>"take_a_cp"</i>: <em>1.5</em>,\n  <i>"take_b_cp"</i>: <em>48.0</em>,\n  <i>"provenance"</i>: <b>"c2pa_verified"</b>\n}`
  },
  lighting: {
    id: 'L-12', left: 'SOFT / OVERHEAD', right: 'HARD / 45° RIM', variable: 'incident_light_field',
    description: 'Same liquid, geometry, motion, exposure, and focus. Only the incident light field changes.',
    locks: ['Material / serum 48 cP', 'Camera / global shutter', 'Exposure / T2.8'],
    json: `{\n  <i>"pair_id"</i>: <b>"HS-LIGHT-012"</b>,\n  <i>"motion_delta_mm"</i>: <em>0.14</em>,\n  <i>"take_a_modifier"</i>: <b>"overhead_soft"</b>,\n  <i>"take_b_angle_deg"</i>: <em>45</em>,\n  <i>"hdri_companion"</i>: <b>true</b>\n}`
  },
  optics: {
    id: 'O-03', left: 'FOCUS / 1.28 m', right: 'FOCUS / 1.34 m', variable: 'focus_plane_distance',
    description: 'Same event replayed on a hardware-timed path. Focus plane is the sole changed optical condition.',
    locks: ['Lens / 100 mm macro', 'Aperture / T2.8', 'Trajectory / repeat 03'],
    json: `{\n  <i>"pair_id"</i>: <b>"HS-OPTIC-003"</b>,\n  <i>"focus_a_m"</i>: <em>1.28</em>,\n  <i>"focus_b_m"</i>: <em>1.34</em>,\n  <i>"lens_grid"</i>: <b>"companion_exr"</b>,\n  <i>"sensor_fps"</i>: <em>1000</em>\n}`
  }
};

const comparison = qs('[data-comparison]');
const range = qs('.comparison-range');
function setDivider(value) {
  qs('[data-overlay]').style.width = `${value}%`;
  qs('[data-divider]').style.left = `${value}%`;
}
function syncComparisonWidth() {
  if (comparison) comparison.style.setProperty('--console-width', `${comparison.clientWidth}px`);
}
range?.addEventListener('input', event => setDivider(event.target.value));
window.addEventListener('resize', syncComparisonWidth, { passive: true });
syncComparisonWidth();

qsa('.console-tabs [data-mode]').forEach(button => button.addEventListener('click', () => {
  const mode = button.dataset.mode;
  const data = consoleData[mode];
  qsa('.console-tabs [data-mode]').forEach(item => item.setAttribute('aria-selected', String(item === button)));
  comparison.dataset.mode = mode;
  qs('[data-pair-id]').textContent = data.id;
  qs('[data-left-label]').textContent = data.left;
  qs('[data-right-label]').textContent = data.right;
  qs('[data-variable]').textContent = data.variable;
  qs('[data-description]').textContent = data.description;
  qs('[data-json]').innerHTML = data.json;
  qs('[data-locks]').innerHTML = data.locks.map(item => `<li>${item}</li>`).join('');
}));

const layerData = {
  dop: { n:'01', kicker:'LAYER 01 / OPTICAL INTENT', title:'How the camera shapes the shot.', body:'The camera team describes framing, focus, and intended motion. Lens, exposure, shutter angle, and native frame rate provide capture context.', chips:['100 mm macro','T2.8','180° shutter'], json:`{\n  <i>"focal_length_mm"</i>: <em>100</em>,\n  <i>"aperture"</i>: <b>"T2.8"</b>,\n  <i>"focus_distance_m"</i>: <em>1.34</em>,\n  <i>"sensor_fps"</i>: <em>1000</em>\n}` },
  motion: { n:'02', kicker:'LAYER 02 / KINEMATICS', title:'A repeatable path through physical space.', body:'Robot pose, velocity, acceleration, timing marks, trigger events, and measured trajectory delta from take to take.', chips:['6DoF','Bolt Cinebot','0.18 mm delta'], json:`{\n  <i>"position_xyz_mm"</i>: <b>"[420, -18, 1330]"</b>,\n  <i>"velocity_mm_s"</i>: <em>860</em>,\n  <i>"trigger_offset_ms"</i>: <em>0.04</em>,\n  <i>"fbx_companion"</i>: <b>true</b>\n}` },
  gaffer: { n:'03', kicker:'LAYER 03 / LIGHT FIELD', title:'Light described as a cause, not a mood.', body:'Fixture placement, modifiers, intensity, color temperature, ratios, and HDRI environment maps define every illumination decision.', chips:['5600 K','8:1 ratio','360° HDRI'], json:`{\n  <i>"key_kelvin"</i>: <em>5600</em>,\n  <i>"key_angle_deg"</i>: <em>45</em>,\n  <i>"key_fill_ratio"</i>: <b>"8:1"</b>,\n  <i>"hdri_format"</i>: <b>"EXR"</b>\n}` },
  styling: { n:'04', kicker:'LAYER 04 / MATERIAL STATE', title:'How the ingredients were prepared.', body:'The food or product stylist writes down the intended surface finish and the actual preparation, including ingredient state, temperature, and any styling treatments.', chips:['serum','21.4 °C','unmodified'], json:`{\n  <i>"material_class"</i>: <b>"cosmetic_serum"</b>,\n  <i>"temperature_c"</i>: <em>21.4</em>,\n  <i>"surface_state"</i>: <b>"unmodified"</b>,\n  <i>"mode"</i>: <b>"natural_physics"</b>\n}` },
  sfx: { n:'05', kicker:'LAYER 05 / PHYSICAL EVENT', title:'How the effect was produced on set.', body:'The SFX team records how the action was triggered and describes the sequence from first contact to breakup. Timing, fluid properties, and rig settings add context where measured.', chips:['48 cP','pneumatic','0.2 ms'], json:`{\n  <i>"dynamic_viscosity_cp"</i>: <em>48.0</em>,\n  <i>"release_method"</i>: <b>"pneumatic"</b>,\n  <i>"trigger_latency_ms"</i>: <em>0.2</em>,\n  <i>"repeatability"</i>: <b>"verified"</b>\n}` },
  color: { n:'06', kicker:'LAYER 06 / COLOR PIPELINE', title:'Pixels retain a traceable color history.', body:'Camera gamut, transfer function, white balance, chart reference, lossless conform, and delivery transform stay connected.', chips:['ACEScg','Macbeth','24.00 fps'], json:`{\n  <i>"working_space"</i>: <b>"ACEScg"</b>,\n  <i>"white_balance_k"</i>: <em>5600</em>,\n  <i>"chart_reference"</i>: <b>"Macbeth"</b>,\n  <i>"conform_fps"</i>: <em>24.00</em>\n}` },
  vfx: { n:'07', kicker:'LAYER 07 / ML READINESS', title:'How the event reads across frames.', body:'The VFX supervisor describes occlusion, refraction, and motion cues across the shot. These notes help align the physical description and metadata with the visible event.', chips:['C2PA','JSON schema','validated'], json:`{\n  <i>"schema_version"</i>: <b>"HS.1.4"</b>,\n  <i>"mask_confidence"</i>: <em>0.997</em>,\n  <i>"c2pa_status"</i>: <b>"verified"</b>,\n  <i>"qa_state"</i>: <b>"passed"</b>\n}` }
};

qsa('[data-layer]').forEach(button => button.addEventListener('click', () => {
  const data = layerData[button.dataset.layer];
  qsa('[data-layer]').forEach(item => item.classList.toggle('active', item === button));
  qs('[data-layer-kicker]').textContent = data.kicker;
  qs('[data-layer-title]').textContent = data.title;
  qs('[data-layer-body]').textContent = data.body;
  qs('[data-layer-chips]').innerHTML = data.chips.map(item => `<span>${item}</span>`).join('');
  qs('[data-layer-json]').innerHTML = data.json;
  qs('.layer-orbit i').textContent = data.n;
}));

if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  qsa('.magnetic').forEach(element => {
    element.addEventListener('pointermove', event => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * .12;
      const y = (event.clientY - rect.top - rect.height / 2) * .18;
      element.style.transform = `translate(${x}px, ${y}px)`;
    });
    element.addEventListener('pointerleave', () => { element.style.transform = ''; });
  });
}

const form = qs('[data-inquiry-form]');
form?.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const track = data.get('track');
  const body = `HotSet Ai — Private sample request\n\nOrganization: ${data.get('company')}\nWork email: ${data.get('email')}\nResearch track: ${track}\n\nTarget motion or physical event:\n${data.get('brief')}\n\nRequested next step: tailored three-clip sample pack / technical discovery.`;
  try { await navigator.clipboard.writeText(body); } catch (_) { /* Mail client remains the primary handoff. */ }
  qs('.form-success').hidden = false;
  const subject = encodeURIComponent(`Private sample request — ${data.get('company')} / ${track}`);
  window.setTimeout(() => { window.location.href = `mailto:${INQUIRY_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`; }, 450);
});

qs('[data-year]').textContent = new Date().getFullYear();
