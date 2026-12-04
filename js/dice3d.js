/* The 3D twenty-sided die (used by the roll for first player and by the Dice pop-up).
 *
 * The model, its pictures (one per player color) and the face numbers live in js/d20-data.js. That file is about 600 KB, so it is only
 * loaded the first time a die is shown. Everything is drawn with plain WebGL: no library, and it works when index.html is opened
 * straight from a folder.
 *
 * Use:
 *   const die = CTDice3D.create(containerElement, { color: 'red' });   // color = a player color id (gold, blue, green, red, ...)
 *   die.ready.then(ok => ...)      // false when 3D is not possible here; the caller then keeps its flat die
 *   die.roll(17, 2500)             // tumbles for 2.5 seconds and lands with 17 facing the player; returns a promise for the landing
 *   die.show(17)                   // no movement: just the die resting on 17
 *   die.destroy()
 */
(function (root) {
  'use strict';

  // The data file sits next to this script, wherever the page is (a folder on disk, the web site or a test page).
  const HERE = document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^/]*$/, '').split('?')[0] : 'js/';
  const DATA_FILE = HERE + 'd20-data.js';
  let dataPromise = null;
  let supportCache = null;

  // ----- Loading the model data (once) -----
  function loadData() {
    if (root.CTD20Data) return Promise.resolve(root.CTD20Data);
    if (!dataPromise) {
      dataPromise = new Promise(resolve => {
        const script = document.createElement('script');
        const version = root.APP_VERSION_FOR_ASSETS || (document.querySelector('meta[name="app-version"]') || {}).content || '';
        script.src = DATA_FILE + (version ? '?v=' + encodeURIComponent(version) : '');
        script.onload = () => resolve(root.CTD20Data || null);
        script.onerror = () => { dataPromise = null; resolve(null); };
        document.head.appendChild(script);
      });
    }
    return dataPromise;
  }

  function supported() {
    if (supportCache === null) {
      try {
        const probe = document.createElement('canvas');
        supportCache = !!(root.WebGLRenderingContext && (probe.getContext('webgl') || probe.getContext('experimental-webgl')));
      } catch (e) { supportCache = false; }
    }
    return supportCache;
  }

  // ----- A little matrix maths (4x4 matrices stored column by column, as WebGL wants them) -----
  const mul = (a, b) => {
    const out = new Float32Array(16);
    for (let col = 0; col < 4; col++) for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[col * 4 + k];
      out[col * 4 + row] = sum;
    }
    return out;
  };
  const identity = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const translate = (x, y, z) => { const m = identity(); m[12] = x; m[13] = y; m[14] = z; return m; };
  // Turn by `angle` around the (unit length) axis.
  function turn(axis, angle) {
    const [x, y, z] = axis, c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
    return new Float32Array([
      t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0,
      t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0,
      t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0,
      0, 0, 0, 1]);
  }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const randomAxis = () => {
    const a = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], len = Math.hypot(...a) || 1;
    return a.map(v => v / len);
  };
  function perspective(aspect) {
    const f = 1 / Math.tan(0.42), near = 0.1, far = 20;
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
  }
  // The turn that brings a face to the front with its number upright: the face's "right", "up" and "out" become the screen's x, y and z.
  function faceToFront(face) {
    const up = face.up, out = face.normal, right = cross(up, out);
    return new Float32Array([right[0], up[0], out[0], 0, right[1], up[1], out[1], 0, right[2], up[2], out[2], 0, 0, 0, 0, 1]);
  }
  // While tumbling the die leans a little so it looks solid; as it slows down the lean fades to nothing, so it lands square on, number upright.
  const leanFor = amount => mul(turn([1, 0, 0], -0.3 * amount), turn([0, 1, 0], 0.24 * amount));

  const VERTEX = `attribute vec3 pos; attribute vec3 nor; attribute vec2 uv; uniform mat4 model; uniform mat4 proj; varying vec3 vn; varying vec2 vuv;
    void main() { vn = mat3(model) * nor; vuv = uv; gl_Position = proj * model * vec4(pos, 1.0); }`;
  const FRAGMENT = `precision mediump float; varying vec3 vn; varying vec2 vuv; uniform sampler2D tex;
    void main() {
      vec3 light = normalize(vec3(-0.4, 0.7, 0.8)); float d = max(dot(normalize(vn), light), 0.0);
      vec4 c = texture2D(tex, vuv);
      gl_FragColor = vec4(c.rgb * (0.5 + 0.62 * d) + pow(d, 24.0) * 0.16, 1.0);
    }`;

  function decode(base64) {
    const text = atob(base64), bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
    return new Float32Array(bytes.buffer);
  }

  // ----- One die on one canvas -----
  function create(container, options = {}) {
    const canvas = document.createElement('canvas');
    canvas.className = 'd20-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);
    let gl = null, data = null, program = null, textures = {}, colorId = options.color || 'gold';
    let orientation = leanFor(1), destroyed = false, frame = 0, spinning = null, landTimer = 0;
    const uniforms = {};

    function fail() { destroyed = true; canvas.remove(); return false; }

    function setup(loaded) {
      if (destroyed) return false;
      if (!loaded) return fail();
      data = loaded;
      try { gl = canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
      if (!gl) return fail();
      const compile = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
      program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
      gl.useProgram(program);
      ['model', 'proj', 'tex'].forEach(name => { uniforms[name] = gl.getUniformLocation(program, name); });
      [['pos', data.positions, 3], ['nor', data.normals, 3], ['uv', data.uvs, 2]].forEach(([name, encoded, size]) => {
        const buffer = gl.createBuffer(), location = gl.getAttribLocation(program, name);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, decode(encoded), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
      });
      gl.enable(gl.DEPTH_TEST);
      return loadTexture(colorId).then(() => { draw(); return !destroyed; });
    }

    // Each color's picture is loaded when first needed.
    function loadTexture(id) {
      if (textures[id]) return Promise.resolve();
      const url = data.textures[id] || data.textures.gold;
      return new Promise(resolve => {
        const image = new Image();
        image.onload = () => {
          if (destroyed) return resolve();
          const texture = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          textures[id] = texture;
          resolve();
        };
        image.onerror = () => resolve();
        image.src = url;
      });
    }

    function draw() {
      if (destroyed || !gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, textures[colorId] || textures.gold || null);
      gl.uniform1i(uniforms.tex, 0);
      gl.uniformMatrix4fv(uniforms.model, false, mul(translate(0, 0, -2.9), orientation));
      gl.uniformMatrix4fv(uniforms.proj, false, perspective(w / h));
      gl.drawArrays(gl.TRIANGLES, 0, 60); // 20 triangles, 3 corners each, in order
    }

    function faceFor(value) { return data.faces.find(f => f.n === value) || data.faces[0]; }
    function stopSpin() { cancelAnimationFrame(frame); clearTimeout(landTimer); spinning = null; }

    const ready = loadData().then(setup);

    return {
      ready,
      setColor(id) {
        colorId = id;
        ready.then(ok => { if (ok) loadTexture(id).then(draw); });
      },
      // The die resting with `value` facing the player.
      show(value) {
        ready.then(ok => { if (!ok) return; stopSpin(); orientation = faceToFront(faceFor(value)); draw(); });
      },
      // Tumbles for `ms`, slowing down smoothly, and comes to rest with `value` facing the player. Resolves once it has landed.
      roll(value, ms) {
        return ready.then(ok => new Promise(resolve => {
          if (!ok) return resolve(false);
          stopSpin();
          const rest = faceToFront(faceFor(value));
          const axisA = randomAxis(), axisB = randomAxis(), turnsA = 3 + Math.random() * 2, turnsB = 1 + Math.random() * 1.5;
          const started = performance.now();
          const land = () => { stopSpin(); orientation = rest; draw(); resolve(true); };
          spinning = true;
          const step = now => {
            if (destroyed || !spinning) return;
            const p = Math.min(1, (now - started) / ms), left = 1 - p;
            // The leftover turn shrinks to nothing at the end, and its speed does too, so the die eases to a stop on the right face.
            orientation = mul(leanFor(left), mul(turn(axisA, turnsA * 2 * Math.PI * left * left), mul(turn(axisB, turnsB * 2 * Math.PI * left * left * left), faceToFront(faceFor(value)))));
            draw();
            if (p >= 1) land(); else frame = requestAnimationFrame(step);
          };
          frame = requestAnimationFrame(step);
          landTimer = setTimeout(land, ms + 400); // a hidden tab does not run animation frames: still land
        }));
      },
      destroy() {
        destroyed = true; stopSpin(); canvas.remove();
        try { const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (e) { /* the browser frees it anyway */ } // browsers allow only about 16 drawing areas at once
      }
    };
  }

  root.CTDice3D = { create, supported, loadData };
})(typeof window === 'undefined' ? globalThis : window);
