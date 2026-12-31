(() => {
  'use strict';
/* =====================================================================
         V39 UPGRADED GAME: CATUR (TRUE 3D WEBGL STAUNTON CHESS • 6 COLOR SETS)
         Authentic FIDE Staunton 3D Proportions • Full Rules • AI & 2P
         ===================================================================== */
      (function registerCatur3D() {
        const PVAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
        const MAT_VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
        const PIECE_H = { P: 1.02, R: 1.22, N: 1.32, B: 1.49, Q: 1.72, K: 1.94 };
        const PST = {
          P: [
             0,  0,  0,  0,  0,  0,  0,  0,
            50, 50, 50, 50, 50, 50, 50, 50,
            12, 12, 22, 32, 32, 22, 12, 12,
             6,  6, 12, 26, 26, 12,  6,  6,
             0,  0,  2, 22, 22,  2,  0,  0,
             5, -4,-10,  0,  0,-10, -4,  5,
             5, 10, 10,-20,-20, 10, 10,  5,
             0,  0,  0,  0,  0,  0,  0,  0
          ],
          N: [
           -50,-40,-30,-30,-30,-30,-40,-50,
           -40,-20,  0,  4,  4,  0,-20,-40,
           -30,  4, 12, 16, 16, 12,  4,-30,
           -30,  6, 16, 22, 22, 16,  6,-30,
           -30,  4, 16, 22, 22, 16,  4,-30,
           -30,  6, 12, 16, 16, 12,  6,-30,
           -40,-20,  0,  6,  6,  0,-20,-40,
           -50,-40,-30,-30,-30,-30,-40,-50
          ],
          B: [
           -20,-10,-10,-10,-10,-10,-10,-20,
           -10,  2,  0,  0,  0,  0,  2,-10,
           -10,  4,  8, 12, 12,  8,  4,-10,
           -10,  6,  8, 12, 12,  8,  6,-10,
           -10,  2, 10, 12, 12, 10,  2,-10,
           -10, 10, 10, 10, 10, 10, 10,-10,
           -10,  6,  0,  0,  0,  0,  6,-10,
           -20,-10,-10,-10,-10,-10,-10,-20
          ],
          R: [
             0,  0,  2,  6,  6,  2,  0,  0,
             6, 12, 12, 12, 12, 12, 12,  6,
            -5,  0,  0,  0,  0,  0,  0, -5,
            -5,  0,  0,  0,  0,  0,  0, -5,
            -5,  0,  0,  0,  0,  0,  0, -5,
            -5,  0,  0,  0,  0,  0,  0, -5,
            -5,  0,  0,  0,  0,  0,  0, -5,
             0,  0,  2,  8,  8,  2,  0,  0
          ],
          Q: [
           -20,-10,-10, -5, -5,-10,-10,-20,
           -10,  0,  2,  0,  0,  0,  0,-10,
           -10,  2,  6,  6,  6,  6,  0,-10,
            -5,  0,  6,  6,  6,  6,  0, -5,
             0,  0,  6,  6,  6,  6,  0, -5,
           -10,  4,  6,  6,  6,  6,  0,-10,
           -10,  0,  4,  0,  0,  0,  0,-10,
           -20,-10,-10, -5, -5,-10,-10,-20
          ],
          K: [
           -30,-40,-40,-50,-50,-40,-40,-30,
           -30,-40,-40,-50,-50,-40,-40,-30,
           -30,-40,-40,-50,-50,-40,-40,-30,
           -30,-40,-40,-50,-50,-40,-40,-30,
           -20,-30,-30,-40,-40,-30,-30,-20,
           -10,-20,-20,-20,-20,-20,-20,-10,
            18, 20,  0,  0,  0,  0, 20, 18,
            22, 32, 12,  0,  0, 12, 32, 22
          ],
          KE: [
           -40,-30,-20,-15,-15,-20,-30,-40,
           -25,-10,  0,  5,  5,  0,-10,-25,
           -20,  0, 16, 22, 22, 16,  0,-20,
           -15,  5, 22, 30, 30, 22,  5,-15,
           -15,  5, 22, 30, 30, 22,  5,-15,
           -20,  0, 16, 22, 22, 16,  0,-20,
           -25,-10,  0,  5,  5,  0,-10,-25,
           -40,-30,-20,-15,-15,-20,-30,-40
          ]
        };

        const THEMES = {
          s0: { nameId: 'Jati & Gading', nameEn: 'Teak & Ivory', light: '#ecd6b0', dark: '#945930', frameTop: '#5b3218', frameEdge: '#351b0b', inlay: '#d6a456', bgA: '#3b2416', bgB: '#190e07', wFill: '#f7ecd4', bFill: '#542914', grain: 1.0, spec: 0.42 },
          s1: { nameId: 'Hijau Turnamen', nameEn: 'Tournament Green', light: '#eeeed2', dark: '#5b8a4f', frameTop: '#3a291a', frameEdge: '#20150c', inlay: '#d4b472', bgA: '#233226', bgB: '#101812', wFill: '#f9f5e6', bFill: '#2f2c29', grain: 0.45, spec: 0.38 },
          s2: { nameId: 'Marmer Klasik', nameEn: 'Classic Marble', light: '#f0ece4', dark: '#6d7c8a', frameTop: '#333d4a', frameEdge: '#1b222b', inlay: '#cbd5e1', bgA: '#232c37', bgB: '#0f141c', wFill: '#fcfcfc', bFill: '#2a3342', grain: 2.0, spec: 0.62 },
          s3: { nameId: 'Mahoni & Emas', nameEn: 'Rosewood & Gold', light: '#f5e2ba', dark: '#8c2d25', frameTop: '#4c1614', frameEdge: '#280a09', inlay: '#eab308', bgA: '#381515', bgB: '#180707', wFill: '#fff1cc', bFill: '#4a1816', grain: 1.0, spec: 0.52 },
          s4: { nameId: 'Biru Klasik', nameEn: 'Classic Blue', light: '#e4edf7', dark: '#4c739e', frameTop: '#1f334d', frameEdge: '#101c2c', inlay: '#93c5fd', bgA: '#1a273a', bgB: '#0b121d', wFill: '#f7fafc', bFill: '#223047', grain: 0.35, spec: 0.46 },
          s5: { nameId: 'Walnut & Perunggu', nameEn: 'Walnut & Bronze', light: '#d9bc94', dark: '#5e3d24', frameTop: '#2e1c10', frameEdge: '#180d07', inlay: '#c28b42', bgA: '#2b1c12', bgB: '#110a06', wFill: '#e8c488', bFill: '#261e1b', grain: 1.15, spec: 0.58 },
          s6: { nameId: 'Hitam & Putih', nameEn: 'Black & White', light: '#f5f5f5', dark: '#1c1c20', frameTop: '#141417', frameEdge: '#08080a', inlay: '#e4e4e7', bgA: '#232329', bgB: '#0c0c0f', wFill: '#ffffff', bFill: '#18181b', grain: 0.18, spec: 0.56 },
          s7: { nameId: 'Manga Ink', nameEn: 'Manga Ink', light: '#ffffff', dark: '#c9cdd4', frameTop: '#101014', frameEdge: '#060608', inlay: '#ffffff', bgA: '#ffffff', bgB: '#e5e7eb', wFill: '#ffffff', bFill: '#16161b', grain: 0.0, spec: 0.30, mangaPalette: true }
        };
        const THEME_ORDER = ['s7', 's0', 's1', 's2', 's3', 's4', 's5', 's6'];

        const CT_SKINS = THEME_ORDER.map(id => {
          const th = THEMES[id];
          return {
            id, nameId: th.nameId, nameEn: th.nameEn, cost: 0, bonus: 1.0,
            col: th.dark, acc: th.light,
            light: th.light, dark: th.dark, frameTop: th.frameTop, inlay: th.inlay,
            wFill: th.wFill, bFill: th.bFill,
            dotBg: `linear-gradient(135deg, ${th.light} 50%, ${th.dark} 50%)`
          };
        });

        const FILES = ['a','b','c','d','e','f','g','h'];
        const SYM_W = { K:'', Q:'', R:'', B:'', N:'', P:'' };
        const SYM_B = { K:'', Q:'', R:'', B:'', N:'', P:'' };

        function hex3(h) {
          const s = (h || '#ffffff').replace('#', '');
          return [parseInt(s.slice(0,2),16)/255, parseInt(s.slice(2,4),16)/255, parseInt(s.slice(4,6),16)/255];
        }

        /* -------------------- REAL-TIME 3D WEBGL STAUNTON ENGINE -------------------- */
        function createCatur3DGL() {
          const glCanvas = document.createElement('canvas');
          const gl = glCanvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false, depth: true, preserveDrawingBuffer: false });
          if (!gl) return null;

          const mat4 = {
            ident() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); },
            mul(a, b) {
              const o = new Float32Array(16);
              for (let c = 0; c < 4; c++) {
                const b0 = b[c*4], b1 = b[c*4+1], b2 = b[c*4+2], b3 = b[c*4+3];
                o[c*4]   = a[0]*b0 + a[4]*b1 + a[8]*b2  + a[12]*b3;
                o[c*4+1] = a[1]*b0 + a[5]*b1 + a[9]*b2  + a[13]*b3;
                o[c*4+2] = a[2]*b0 + a[6]*b1 + a[10]*b2 + a[14]*b3;
                o[c*4+3] = a[3]*b0 + a[7]*b1 + a[11]*b2 + a[15]*b3;
              }
              return o;
            },
            persp(fovy, asp, near, far, ndcShiftY) {
              const f = 1 / Math.tan(fovy * 0.5), nf = 1 / (near - far);
              const o = new Float32Array(16);
              o[0] = f / asp; o[5] = f; o[9] = -(ndcShiftY || 0);
              o[10] = (far + near) * nf; o[11] = -1; o[14] = 2 * far * near * nf;
              return o;
            },
            lookAt(ex, ey, ez, tx, ty, tz) {
              let zx = ex - tx, zy = ey - ty, zz = ez - tz;
              let zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
              let xx = zz, xy = 0, xz = -zx;
              let xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
              const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
              const o = new Float32Array(16);
              o[0]=xx; o[1]=yx; o[2]=zx; o[3]=0;
              o[4]=xy; o[5]=yy; o[6]=zy; o[7]=0;
              o[8]=xz; o[9]=yz; o[10]=zz; o[11]=0;
              o[12]=-(xx*ex+xy*ey+xz*ez);
              o[13]=-(yx*ex+yy*ey+yz*ez);
              o[14]=-(zx*ex+zy*ey+zz*ez);
              o[15]=1;
              return o;
            },
            trs(x, y, z, ry, sx, sy, sz) {
              const c = Math.cos(ry), s = Math.sin(ry);
              return new Float32Array([
                c*sx, 0, -s*sx, 0,
                0, sy, 0, 0,
                s*sz, 0, c*sz, 0,
                x, y, z, 1
              ]);
            },
            projPt(vp, x, y, z) {
              const cx = vp[0]*x + vp[4]*y + vp[8]*z + vp[12];
              const cy = vp[1]*x + vp[5]*y + vp[9]*z + vp[13];
              const cz = vp[2]*x + vp[6]*y + vp[10]*z + vp[14];
              const cw = vp[3]*x + vp[7]*y + vp[11]*z + vp[15] || 1;
              return { nx: cx/cw, ny: cy/cw, nz: cz/cw, w: cw };
            },
            invert(m) {
              const inv = new Float32Array(16);
              inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
              inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
              inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
              inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
              inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
              inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
              inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
              inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
              inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
              inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
              inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
              inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
              inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
              inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
              inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
              inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
              let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
              if (!det) return null;
              det = 1 / det;
              for (let i = 0; i < 16; i++) inv[i] *= det;
              return inv;
            }
          };

          const VS = `
            attribute vec3 aPos;
            attribute vec3 aNorm;
            uniform mat4 uVP;
            uniform mat4 uModel;
            varying vec3 vWPos;
            varying vec3 vWNorm;
            varying vec3 vLPos;
            void main() {
              vec4 wp = uModel * vec4(aPos, 1.0);
              vWPos = wp.xyz;
              vLPos = aPos;
              vWNorm = normalize(mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNorm);
              gl_Position = uVP * wp;
            }
          `;
          const FS = `
            precision mediump float;
            varying vec3 vWPos;
            varying vec3 vWNorm;
            varying vec3 vLPos;
            uniform vec3 uColor;
            uniform vec3 uCamPos;
            uniform float uAlpha;
            uniform float uSpec;
            uniform float uGrain;
            uniform float uFlat;
            uniform float uMitre;
            uniform float uManga;
            uniform float uIsPiece;
            uniform float uRedDot;
            void main() {
              vec3 col = uColor;
              if (uFlat > 0.5) {
                gl_FragColor = vec4(col, uAlpha);
                return;
              }
              vec3 N = normalize(vWNorm);
              vec3 V = normalize(uCamPos - vWPos);
              vec3 L1 = normalize(vec3(5.2, 12.0, 6.8));
              vec3 L2 = normalize(vec3(-6.5, 5.5, -5.0));
              float d1 = max(dot(N, L1), 0.0);
              float d2 = max(dot(N, L2), 0.0);

              if (uManga > 0.5) {
                vec2 cell = mod(gl_FragCoord.xy, 5.0) - 2.5;
                float dotDist = length(cell);
                if (uIsPiece > 0.5) {
                  float ndv = max(dot(N, V), 0.0);
                  float lum = dot(col, vec3(0.299, 0.587, 0.114));
                  if (ndv < 0.34) {
                    gl_FragColor = vec4(0.05, 0.05, 0.07, uAlpha);
                    return;
                  }

                  float shade = d1 * 0.85 + d2 * 0.25;
                  vec3 lit;
                  if (lum > 0.5) {
                    lit = col * (shade > 0.52 ? 1.03 : 0.94);
                    if (shade < 0.48 && dotDist < 1.38) lit *= 0.32;
                    else if (shade < 0.62 && dotDist < 0.82) lit *= 0.58;
                  } else {
                    lit = col * (shade > 0.56 ? 1.55 : 0.72);
                    if (shade > 0.76) lit = mix(lit, vec3(0.96, 0.96, 0.98), 0.58);
                    else if (shade > 0.48 && dotDist < 1.05) lit = mix(lit, vec3(0.88, 0.88, 0.92), 0.38);
                    if (ndv < 0.44) lit = mix(lit, vec3(0.95, 0.95, 0.98), 0.42);
                  }
                  if (uMitre > 0.5 && vLPos.y > 0.96 && vLPos.y < 1.32) {
                    float dSlit = abs((vLPos.y - 1.15) - vLPos.x * 1.12);
                    if (dSlit < 0.036 && vLPos.x > -0.02) lit = vec3(0.06, 0.06, 0.08);
                  }
                  gl_FragColor = vec4(lit, uAlpha);
                  return;
                } else {
                  float lum = dot(col, vec3(0.299, 0.587, 0.114));
                  vec3 lit = col * (0.86 + 0.18 * d1);
                  if (lum > 0.22 && lum < 0.88) {
                    vec2 sqCell = mod(gl_FragCoord.xy, 4.5) - 2.25;
                    if (length(sqCell) < 1.18) lit *= 0.62;
                    else lit = mix(lit, vec3(0.96, 0.96, 0.98), 0.45);
                  }
                  gl_FragColor = vec4(lit, uAlpha);
                  return;
                }
              }

              if (uGrain > 0.05) {
                if (uGrain > 1.5) {
                  float m = sin(vWPos.x * 4.2 + sin(vWPos.z * 3.1 + vWPos.x * 1.6) * 2.2);
                  col *= 0.93 + 0.07 * m;
                } else {
                  float g = sin((vWPos.x * 16.0 + sin(vWPos.z * 2.4) * 1.4)) * 0.5 + 0.5;
                  float g2 = sin(vWPos.x * 42.0 + vWPos.z * 4.5) * 0.5 + 0.5;
                  col *= 1.0 - (0.045 * g + 0.025 * g2) * uGrain;
                }
              }
              if (uMitre > 0.5 && vLPos.y > 0.96 && vLPos.y < 1.32) {
                float dSlit = abs((vLPos.y - 1.15) - vLPos.x * 1.12);
                if (dSlit < 0.032 && vLPos.x > -0.02) col *= 0.36;
              }
              vec3 H1 = normalize(L1 + V);
              float sp = pow(max(dot(N, H1), 0.0), 34.0) * uSpec;
              float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4) * 0.48;
              float ao = smoothstep(-0.08, 0.32, vLPos.y) * 0.14 + 0.86;
              vec3 lit = col * (0.42 + 0.62 * d1 + 0.24 * d2) * ao
                       + vec3(1.0, 0.96, 0.88) * sp
                       + mix(col, vec3(1.0, 0.92, 0.76), 0.78) * rim;
              gl_FragColor = vec4(lit, uAlpha);
            }
          `;

          function compile(type, src) {
            const s = gl.createShader(type);
            gl.shaderSource(s, src); gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
            return s;
          }
          const vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS);
          if (!vs || !fs) return null;
          const prog = gl.createProgram();
          gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
          if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

          const loc = {
            aPos: gl.getAttribLocation(prog, 'aPos'),
            aNorm: gl.getAttribLocation(prog, 'aNorm'),
            uVP: gl.getUniformLocation(prog, 'uVP'),
            uModel: gl.getUniformLocation(prog, 'uModel'),
            uColor: gl.getUniformLocation(prog, 'uColor'),
            uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
            uAlpha: gl.getUniformLocation(prog, 'uAlpha'),
            uSpec: gl.getUniformLocation(prog, 'uSpec'),
            uGrain: gl.getUniformLocation(prog, 'uGrain'),
            uFlat: gl.getUniformLocation(prog, 'uFlat'),
            uMitre: gl.getUniformLocation(prog, 'uMitre'),
            uManga: gl.getUniformLocation(prog, 'uManga'),
            uIsPiece: gl.getUniformLocation(prog, 'uIsPiece'),
            uRedDot: gl.getUniformLocation(prog, 'uRedDot')
          };

          function createBuilder() { return { p: [], n: [] }; }
          function pushTri(B, a, b, c, na, nb, nc) {
            B.p.push(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2]);
            if (na) { B.n.push(na[0],na[1],na[2], nb[0],nb[1],nb[2], nc[0],nc[1],nc[2]); }
            else {
              const ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2];
              const vx=c[0]-a[0], vy=c[1]-a[1], vz=c[2]-a[2];
              let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
              const l = Math.hypot(nx, ny, nz) || 1; nx/=l; ny/=l; nz/=l;
              B.n.push(nx,ny,nz, nx,ny,nz, nx,ny,nz);
            }
          }
          function addLathe(B, prof, segs = 26) {
            const m = prof.length;
            const pNorm = [];
            for (let i = 0; i < m; i++) {
              const prev = prof[Math.max(0, i-1)], next = prof[Math.min(m-1, i+1)];
              const dr = next[0] - prev[0], dy = next[1] - prev[1];
              let nr = dy, ny = -dr;
              const l = Math.hypot(nr, ny) || 1;
              pNorm.push([nr/l, ny/l]);
            }
            for (let i = 0; i < m - 1; i++) {
              const [r0, y0] = prof[i], [r1, y1] = prof[i+1];
              const [nr0, ny0] = pNorm[i], [nr1, ny1] = pNorm[i+1];
              for (let s = 0; s < segs; s++) {
                const a0 = (s / segs) * Math.PI * 2, a1 = ((s + 1) / segs) * Math.PI * 2;
                const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
                const v00 = [r0*c0, y0, r0*s0], v10 = [r0*c1, y0, r0*s1];
                const v01 = [r1*c0, y1, r1*s0], v11 = [r1*c1, y1, r1*s1];
                const n00 = [nr0*c0, ny0, nr0*s0], n10 = [nr0*c1, ny0, nr0*s1];
                const n01 = [nr1*c0, ny1, nr1*s0], n11 = [nr1*c1, ny1, nr1*s1];
                if (r0 > 0.0005) pushTri(B, v00, v01, v10, n00, n01, n10);
                if (r1 > 0.0005) pushTri(B, v10, v01, v11, n10, n01, n11);
              }
            }
          }
          function addBox(B, cx, cy, cz, sx, sy, sz) {
            const x0=cx-sx/2, x1=cx+sx/2, y0=cy-sy/2, y1=cy+sy/2, z0=cz-sz/2, z1=cz+sz/2;
            const q = (a,b,c,d) => { pushTri(B,a,b,c); pushTri(B,a,c,d); };
            q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]);
            q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]);
            q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]);
            q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]);
            q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]);
            q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]);
          }
          function addSphere(B, cx, cy, cz, r, segs = 16, rings = 10) {
            for (let j = 0; j < rings; j++) {
              const t0 = -Math.PI/2 + (j/rings)*Math.PI, t1 = -Math.PI/2 + ((j+1)/rings)*Math.PI;
              const y0 = Math.sin(t0), rc0 = Math.cos(t0), y1 = Math.sin(t1), rc1 = Math.cos(t1);
              for (let i = 0; i < segs; i++) {
                const a0 = (i/segs)*Math.PI*2, a1 = ((i+1)/segs)*Math.PI*2;
                const c0=Math.cos(a0), s0=Math.sin(a0), c1=Math.cos(a1), s1=Math.sin(a1);
                const n00=[rc0*c0,y0,rc0*s0], n10=[rc0*c1,y0,rc0*s1], n01=[rc1*c0,y1,rc1*s0], n11=[rc1*c1,y1,rc1*s1];
                const v00=[cx+r*n00[0],cy+r*n00[1],cz+r*n00[2]], v10=[cx+r*n10[0],cy+r*n10[1],cz+r*n10[2]];
                const v01=[cx+r*n01[0],cy+r*n01[1],cz+r*n01[2]], v11=[cx+r*n11[0],cy+r*n11[1],cz+r*n11[2]];
                pushTri(B, v00, v01, v10, n00, n01, n10);
                pushTri(B, v10, v01, v11, n10, n01, n11);
              }
            }
          }
          function addDisc(B, rIn, rOut, y, segs = 28) {
            for (let i = 0; i < segs; i++) {
              const a0 = (i/segs)*Math.PI*2, a1 = ((i+1)/segs)*Math.PI*2;
              const c0=Math.cos(a0), s0=Math.sin(a0), c1=Math.cos(a1), s1=Math.sin(a1);
              if (rIn <= 0.001) {
                pushTri(B, [0,y,0], [rOut*c1,y,rOut*s1], [rOut*c0,y,rOut*s0], [0,1,0],[0,1,0],[0,1,0]);
              } else {
                pushTri(B, [rIn*c0,y,rIn*s0], [rOut*c1,y,rOut*s1], [rOut*c0,y,rOut*s0], [0,1,0],[0,1,0],[0,1,0]);
                pushTri(B, [rIn*c0,y,rIn*s0], [rIn*c1,y,rIn*s1], [rOut*c1,y,rOut*s1], [0,1,0],[0,1,0],[0,1,0]);
              }
            }
          }
          function addExtrudedPoly(B, pts, halfW) {
            const n = pts.length;
            let area2 = 0, cz = 0, cy = 0;
            for (let i = 0; i < n; i++) {
              const p0 = pts[i], p1 = pts[(i + 1) % n];
              area2 += p0[0] * p1[1] - p1[0] * p0[1];
              cz += p0[0]; cy += p0[1];
            }
            cz /= n; cy /= n;
            const ordered = area2 > 0 ? pts.slice().reverse() : pts;
            const inner = ordered.map(([z, y]) => [cz + (z - cz)*0.82, cy + (y - cy)*0.88]);
            const xOuter = halfW * 0.56, xFull = halfW;
            const pushOut = (a, b, c) => {
              const ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2];
              const vx=c[0]-a[0], vy=c[1]-a[1], vz=c[2]-a[2];
              let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
              const mx=(a[0]+b[0]+c[0])/3, my=(a[1]+b[1]+c[1])/3, mz=(a[2]+b[2]+c[2])/3;
              if (nx*mx + ny*(my - cy) + nz*(mz - cz) < 0) { nx=-nx; ny=-ny; nz=-nz; }
              const l = Math.hypot(nx, ny, nz) || 1;
              const nm = [nx/l, ny/l, nz/l];
              pushTri(B, a, b, c, nm, nm, nm);
            };
            for (let i = 0; i < n; i++) {
              const j = (i + 1) % n;
              const p0 = ordered[i], p1 = ordered[j], q0 = inner[i], q1 = inner[j];
              pushOut([xFull, cy, cz], [xFull, q0[1], q0[0]], [xFull, q1[1], q1[0]]);
              pushOut([-xFull, cy, cz], [-xFull, q1[1], q1[0]], [-xFull, q0[1], q0[0]]);
              pushOut([xFull, q0[1], q0[0]], [xOuter, p0[1], p0[0]], [xOuter, p1[1], p1[0]]);
              pushOut([xFull, q0[1], q0[0]], [xOuter, p1[1], p1[0]], [xFull, q1[1], q1[0]]);
              pushOut([-xFull, q1[1], q1[0]], [-xOuter, p1[1], p1[0]], [-xOuter, p0[1], p0[0]]);
              pushOut([-xFull, q1[1], q1[0]], [-xOuter, p0[1], p0[0]], [-xFull, q0[1], q0[0]]);
              pushOut([xOuter, p0[1], p0[0]], [-xOuter, p0[1], p0[0]], [-xOuter, p1[1], p1[0]]);
              pushOut([xOuter, p0[1], p0[0]], [-xOuter, p1[1], p1[0]], [xOuter, p1[1], p1[0]]);
            }
          }
          function upload(B) {
            const vb = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vb);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(B.p), gl.STATIC_DRAW);
            const nb = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, nb);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(B.n), gl.STATIC_DRAW);
            return { vb, nb, count: B.p.length / 3 };
          }

          // Authentic FIDE Staunton 3D Piece Meshes (square = 1.0)
          const meshes = {};

          // PAWN (base 0.58, height 1.02)
          {
            const B = createBuilder();
            addLathe(B, [
              [0.29,0],[0.29,0.06],[0.26,0.09],[0.27,0.13],[0.21,0.19],[0.15,0.28],
              [0.11,0.48],[0.10,0.60],[0.16,0.64],[0.17,0.68],[0.11,0.72],[0.14,0.76],
              [0.175,0.84],[0.17,0.92],[0.12,0.99],[0.001,1.02]
            ], 24);
            meshes.P = upload(B);
          }

          // ROOK (base 0.66, height 1.22, 6 real 3D battlements)
          {
            const B = createBuilder();
            addLathe(B, [
              [0.33,0],[0.33,0.07],[0.30,0.11],[0.31,0.16],[0.24,0.23],[0.20,0.34],
              [0.17,0.64],[0.165,0.84],[0.23,0.92],[0.25,0.98],[0.25,1.06],[0.16,1.06],[0.15,0.99],[0.001,0.99]
            ], 26);
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2;
              const rM = 0.21, w = 0.10, h = 0.15;
              const bx = Math.cos(a) * rM, bz = Math.sin(a) * rM;
              const tB = createBuilder();
              addBox(tB, 0, 1.06 + h*0.5, 0, 0.085, h, w);
              const cs = Math.cos(a), sn = Math.sin(a);
              for (let i = 0; i < tB.p.length; i += 3) {
                const px=tB.p[i], py=tB.p[i+1], pz=tB.p[i+2];
                const nx=tB.n[i], ny=tB.n[i+1], nz=tB.n[i+2];
                B.p.push(bx + px*cs - pz*sn, py, bz + px*sn + pz*cs);
                B.n.push(nx*cs - nz*sn, ny, nx*sn + nz*cs);
              }
            }
            meshes.R = upload(B);
          }

          // BISHOP (base 0.66, height 1.49, pointed mitre + ball finial + shader slit)
          {
            const B = createBuilder();
            addLathe(B, [
              [0.33,0],[0.33,0.07],[0.29,0.11],[0.30,0.16],[0.23,0.23],[0.17,0.34],
              [0.125,0.66],[0.115,0.82],[0.19,0.86],[0.20,0.91],[0.135,0.95],
              [0.18,1.04],[0.205,1.14],[0.185,1.24],[0.12,1.34],[0.045,1.39],
              [0.068,1.43],[0.055,1.47],[0.001,1.49]
            ], 26);
            meshes.B = upload(B);
          }

          // KNIGHT (Staunton turned pedestal + sculpted 3D horse head, ears & mane facing -Z)
          {
            const B = createBuilder();
            addLathe(B, [
              [0.33,0],[0.33,0.07],[0.29,0.11],[0.30,0.16],[0.23,0.23],[0.20,0.31],
              [0.22,0.35],[0.18,0.39],[0.001,0.39]
            ], 24);
            const horseProfile = [
              [-0.17, 0.36], [-0.15, 0.56], [-0.08, 0.72], [-0.25, 0.67], [-0.31, 0.74],
              [-0.31, 0.84], [-0.17, 0.96], [-0.12, 1.07], [-0.05, 1.24], [ 0.04, 1.18],
              [ 0.16, 1.08], [ 0.22, 0.92], [ 0.23, 0.70], [ 0.20, 0.48], [ 0.18, 0.36]
            ];
            addExtrudedPoly(B, horseProfile, 0.155);
            addBox(B, -0.075, 1.22, -0.01, 0.055, 0.14, 0.075);
            addBox(B,  0.075, 1.22, -0.01, 0.055, 0.14, 0.075);
            addBox(B, 0, 0.84, 0.18, 0.07, 0.44, 0.09);
            meshes.N = upload(B);
          }

          // QUEEN (base 0.72, height 1.72, 8-point coronet + finial orb)
          {
            const B = createBuilder();
            addLathe(B, [
              [0.36,0],[0.36,0.08],[0.32,0.12],[0.33,0.18],[0.25,0.26],[0.19,0.40],
              [0.14,0.82],[0.13,1.02],[0.23,1.07],[0.24,1.13],[0.16,1.18],
              [0.20,1.28],[0.255,1.44],[0.21,1.48],[0.15,1.54],[0.07,1.59],
              [0.09,1.64],[0.075,1.70],[0.001,1.72]
            ], 28);
            for (let k = 0; k < 8; k++) {
              const a = (k / 8) * Math.PI * 2;
              addSphere(B, Math.cos(a)*0.24, 1.50, Math.sin(a)*0.24, 0.045, 8, 6);
            }
            meshes.Q = upload(B);
          }

          // KING (base 0.76, height 1.94, imperial crown + 3D cross finial)
          {
            const B = createBuilder();
            addLathe(B, [
              [0.38,0],[0.38,0.08],[0.34,0.13],[0.35,0.19],[0.27,0.28],[0.20,0.44],
              [0.15,0.92],[0.14,1.14],[0.25,1.20],[0.26,1.27],[0.18,1.32],
              [0.21,1.44],[0.265,1.58],[0.24,1.64],[0.16,1.68],[0.08,1.70],[0.001,1.70]
            ], 28);
            addBox(B, 0, 1.82, 0, 0.075, 0.25, 0.075);
            addBox(B, 0, 1.84, 0, 0.21, 0.075, 0.075);
            meshes.K = upload(B);
          }

          { const B = createBuilder(); addBox(B, 0, -0.28, 0, 9.24, 0.56, 9.24); meshes.frame = upload(B); }
          { const B = createBuilder(); addBox(B, 0, -0.012, 0, 8.20, 0.04, 8.20); meshes.inlay = upload(B); }
          { const B = createBuilder(); addBox(B, 0, 0.008, 0, 1.0, 0.024, 1.0); meshes.sq = upload(B); }
          { const B = createBuilder(); addDisc(B, 0, 0.36, 0.009, 22); meshes.shadow = upload(B); }
          { const B = createBuilder(); addDisc(B, 0, 0.18, 0.015, 22); meshes.dot = upload(B); }
          { const B = createBuilder(); addDisc(B, 0.32, 0.43, 0.015, 26); meshes.ring = upload(B); }
          { const B = createBuilder(); addBox(B, 0, 0.010, 0, 0.96, 0.006, 0.96); meshes.hl = upload(B); }

          let curVP = mat4.ident();
          let curInvVP = mat4.ident();
          let curW = 1, curH = 1;

          function drawMesh(mesh, model, rgb, alpha, spec, grain, flat, mitre, isPiece, redDot) {
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
            gl.enableVertexAttribArray(loc.aPos);
            gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nb);
            gl.enableVertexAttribArray(loc.aNorm);
            gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);
            gl.uniformMatrix4fv(loc.uModel, false, model);
            gl.uniform3fv(loc.uColor, rgb);
            gl.uniform1f(loc.uAlpha, alpha);
            gl.uniform1f(loc.uSpec, spec);
            gl.uniform1f(loc.uGrain, grain);
            gl.uniform1f(loc.uFlat, flat ? 1.0 : 0.0);
            gl.uniform1f(loc.uMitre, mitre ? 1.0 : 0.0);
            gl.uniform1f(loc.uIsPiece, isPiece ? 1.0 : 0.0);
            gl.uniform1f(loc.uRedDot, redDot || 0.0);
            gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
          }

          function computeCamera(w, h, safeTop, safeBot, yaw, camMode, camAnim) {
            const asp = Math.max(0.35, w / Math.max(1, h));
            const pitch = camMode === 'high' ? 1.02 : 0.78;
            const fov = 34 * Math.PI / 180;
            const safeMidY = (safeTop + safeBot) * 0.5;
            const ndcShiftY = 1 - 2 * (safeMidY / h);
            const availW = Math.max(180, w - 16);
            const availH = Math.max(180, safeBot - safeTop);

            const corners = [
              [-4.72, -0.56, -4.72], [4.72, -0.56, -4.72], [-4.72, -0.56, 4.72], [4.72, -0.56, 4.72],
              [-4.65,  1.65, -4.65], [4.65,  1.65, -4.65], [-4.65,  0.55, 4.65], [4.65,  0.55, 4.65]
            ];
            let dist = 16.5;
            for (let pass = 0; pass < 2; pass++) {
              const ey = Math.sin(pitch) * dist;
              const er = Math.cos(pitch) * dist;
              const ex = Math.sin(yaw) * er;
              const ez = Math.cos(yaw) * er;
              const V = mat4.lookAt(ex, ey, ez, 0, -0.08, 0);
              const P = mat4.persp(fov, asp, 0.5, 80, ndcShiftY);
              const VP = mat4.mul(P, V);
              let minX = 9999, maxX = -9999, minY = 9999, maxY = -9999;
              for (const pt of corners) {
                const pr = mat4.projPt(VP, pt[0], pt[1], pt[2]);
                const sx = (pr.nx * 0.5 + 0.5) * w;
                const sy = (0.5 - pr.ny * 0.5) * h;
                if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
                if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
              }
              const pw = Math.max(10, maxX - minX), ph = Math.max(10, maxY - minY);
              const scaleNeed = Math.max(pw / (availW * 0.95), ph / (availH * 0.93));
              dist = Math.max(11.5, Math.min(34, dist * scaleNeed));
            }
            const ca = camAnim || null;
            const aZoom = ca ? (ca.zoom || 1) : 1;
            const aYaw = yaw + (ca ? (ca.yawOff || 0) : 0);
            const aPitch = Math.max(0.36, Math.min(1.42, pitch + (ca ? (ca.pitchOff || 0) : 0)));
            const aDist = dist * aZoom;
            const tx = ca ? (ca.fx || 0) : 0;
            const tz = ca ? (ca.fz || 0) : 0;
            const ty = -0.08 + (1 - aZoom) * 0.65;
            const ey = ty + Math.sin(aPitch) * aDist;
            const er = Math.cos(aPitch) * aDist;
            const ex = tx + Math.sin(aYaw) * er;
            const ez = tz + Math.cos(aYaw) * er;
            const V = mat4.lookAt(ex, ey, ez, tx, ty, tz);
            const P = mat4.persp(fov, asp, 0.5, 80, ndcShiftY);
            const VP = mat4.mul(P, V);
            return { VP, invVP: mat4.invert(VP), camPos: [ex, ey, ez] };
          }

          return {
            canvas: glCanvas,
            renderScene(w, h, dpr, safeTop, safeBot, st, th, kingInChk) {
              const pw = Math.max(2, Math.round(w * dpr)), ph = Math.max(2, Math.round(h * dpr));
              if (glCanvas.width !== pw || glCanvas.height !== ph) {
                glCanvas.width = pw; glCanvas.height = ph;
              }
              curW = w; curH = h;
              gl.viewport(0, 0, pw, ph);
              gl.clearColor(0.0, 0.0, 0.0, 0.0);
              gl.enable(gl.DEPTH_TEST);
              gl.depthFunc(gl.LEQUAL);
              gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

              const cam = computeCamera(w, h, safeTop, safeBot, st.camYaw || 0, settings.ctCamMode || '3d', st.camAnim);
              curVP = cam.VP;
              curInvVP = cam.invVP;

              gl.useProgram(prog);
              gl.uniformMatrix4fv(loc.uVP, false, cam.VP);
              gl.uniform3fv(loc.uCamPos, cam.camPos);
              const isMangaRender = !!th.mangaPalette;
              gl.uniform1f(loc.uManga, isMangaRender ? 1.0 : 0.0);

              const cFrame = hex3(th.frameTop), cInlay = hex3(th.inlay);
              const cLight = hex3(th.light), cDark = hex3(th.dark);
              const cW = hex3(th.wFill), cB = hex3(th.bFill);

              gl.disable(gl.BLEND);
              drawMesh(meshes.frame, mat4.ident(), cFrame, 1.0, 0.28, 1.1, false, false);
              drawMesh(meshes.inlay, mat4.ident(), cInlay, 1.0, 0.65, 0.0, false, false);
              for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                  const isLight = ((r + c) & 1) === 0;
                  const m = mat4.trs(c - 3.5, 0, r - 3.5, 0, 1, 1, 1);
                  drawMesh(meshes.sq, m, isLight ? cLight : cDark, 1.0, th.spec * 0.65, th.grain, false, false);
                }
              }

              gl.enable(gl.BLEND);
              gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
              gl.depthMask(false);

              if (st.lastMove) {
                const lm = st.lastMove;
                drawMesh(meshes.hl, mat4.trs(lm.fc - 3.5, 0.002, lm.fr - 3.5, 0, 1, 1, 1), [0.98, 0.80, 0.12], 0.36, 0, 0, true, false);
                drawMesh(meshes.hl, mat4.trs(lm.tc - 3.5, 0.002, lm.tr - 3.5, 0, 1, 1, 1), [0.98, 0.80, 0.12], 0.44, 0, 0, true, false);
              }
              if (st.selected) {
                drawMesh(meshes.hl, mat4.trs(st.selected.c - 3.5, 0.004, st.selected.r - 3.5, 0, 1, 1, 1), [1.0, 0.88, 0.28], 0.56, 0, 0, true, false);
              }
              if (kingInChk) {
                const pulse = 0.46 + 0.28 * Math.sin(st.time * 8.5);
                drawMesh(meshes.hl, mat4.trs(kingInChk.c - 3.5, 0.005, kingInChk.r - 3.5, 0, 1, 1, 1), [0.92, 0.14, 0.14], pulse, 0, 0, true, false);
              }
              if (st.legalForSel && st.legalForSel.length) {
                for (const mv of st.legalForSel) {
                  const isCap = !!st.board[mv.tr][mv.tc] || !!mv.ep;
                  const m = mat4.trs(mv.tc - 3.5, 0.006, mv.tr - 3.5, 0, 1, 1, 1);
                  if (isCap) drawMesh(meshes.ring, m, [0.94, 0.24, 0.24], 0.88, 0, 0, true, false);
                  else drawMesh(meshes.dot, m, [0.16, 0.82, 0.42], 0.85, 0, 0, true, false);
                }
              }

              const drawShadow = (wx, wz, lift, rScale) => {
                const sc = rScale * (1 + lift * 0.12);
                const a = Math.max(0.10, 0.36 - lift * 0.14);
                drawMesh(meshes.shadow, mat4.trs(wx - 0.06 - lift*0.09, 0.004, wz - 0.06 - lift*0.09, 0, sc*1.12, 1, sc*1.12), [0.05, 0.03, 0.02], a, 0, 0, true, false);
              };

              for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                  if (st.anim && st.anim.mv.fr === r && st.anim.mv.fc === c) continue;
                  const p = st.board[r][c];
                  if (!p) continue;
                  const isSel = st.selected && st.selected.r === r && st.selected.c === c;
                  const lift = isSel ? (0.16 + Math.sin(st.time * 7) * 0.04) : 0;
                  const rSc = p[1] === 'P' ? 0.85 : (p[1] === 'K' ? 1.08 : 0.98);
                  drawShadow(c - 3.5, r - 3.5, lift, rSc);
                }
              }
              if (st.anim) {
                const an = st.anim;
                const delay = an.delay || 0;
                const u = delay > 0
                  ? Math.max(0, Math.min(1, (an.t - delay) / Math.max(0.08, an.dur - delay)))
                  : Math.min(1, an.t / an.dur);
                const ease = u < 0.5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2) / 2;
                const ax = (an.mv.fc + (an.mv.tc - an.mv.fc) * ease) - 3.5;
                const az = (an.mv.fr + (an.mv.tr - an.mv.fr) * ease) - 3.5;
                const lift = Math.sin(u * Math.PI) * (an.isKnight ? 1.15 : 0.42);
                drawShadow(ax, az, lift, 0.98);
              }

              gl.depthMask(true);
              gl.disable(gl.BLEND);
              const drawPiece = (piece, wx, wy, wz) => {
                const isW = piece[0] === 'w', t = piece[1];
                const ry = isW ? 0 : Math.PI;
                const m = mat4.trs(wx, wy, wz, ry, 1, 1, 1);
                const redDotY = 0.0;
                drawMesh(meshes[t] || meshes.P, m, isW ? cW : cB, 1.0, isW ? th.spec : th.spec + 0.16, 0.25, false, t === 'B', true, redDotY);
              };

              for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                  if (st.anim && st.anim.mv.fr === r && st.anim.mv.fc === c) continue;
                  const p = st.board[r][c];
                  if (!p) continue;
                  const isSel = st.selected && st.selected.r === r && st.selected.c === c;
                  const lift = isSel ? (0.16 + Math.sin(st.time * 7) * 0.04) : 0;
                  drawPiece(p, c - 3.5, lift, r - 3.5);
                }
              }
              if (st.anim) {
                const an = st.anim;
                const delay = an.delay || 0;
                const u = delay > 0
                  ? Math.max(0, Math.min(1, (an.t - delay) / Math.max(0.08, an.dur - delay)))
                  : Math.min(1, an.t / an.dur);
                const ease = u < 0.5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2) / 2;
                const ax = (an.mv.fc + (an.mv.tc - an.mv.fc) * ease) - 3.5;
                const az = (an.mv.fr + (an.mv.tr - an.mv.fr) * ease) - 3.5;
                const lift = Math.sin(u * Math.PI) * (an.isKnight ? 1.15 : 0.42);
                drawPiece(an.piece, ax, lift, az);
              }
              // Dramatic 3D knockback of captured victim piece during close-up impact!
              if (st.knocked && st.knocked.t < st.knocked.dur) {
                const kn = st.knocked;
                const u = kn.t / kn.dur;
                const kx = kn.x + kn.vx * u;
                const kz = kn.z + kn.vz * u;
                const ky = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 1.65 + u * 0.45;
                const sc = Math.max(0.08, 1 - Math.max(0, u - 0.55) / 0.45);
                const isW = kn.piece[0] === 'w', t = kn.piece[1];
                const ry = (isW ? 0 : Math.PI) + u * kn.spin;
                const m = mat4.trs(kx, ky, kz, ry, sc, sc, sc);
                drawMesh(meshes[t] || meshes.P, m, isW ? cW : cB, Math.max(0, 1 - Math.max(0, u - 0.62) / 0.38), th.spec, 0.15, false, t === 'B', true, 0.0);
              }
            },
            renderMangaPanel(pw, ph, dpr, piece, mode, th) {
              const rw = Math.max(2, Math.round(pw * dpr));
              const rh = Math.max(2, Math.round(ph * dpr));
              if (glCanvas.width !== rw || glCanvas.height !== rh) {
                glCanvas.width = rw; glCanvas.height = rh;
              }
              gl.viewport(0, 0, rw, rh);
              gl.clearColor(0.0, 0.0, 0.0, 0.0);
              gl.enable(gl.DEPTH_TEST);
              gl.depthFunc(gl.LEQUAL);
              gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

              const asp = Math.max(0.4, pw / Math.max(1, ph));
              const isW = piece[0] === 'w', t = piece[1];
              const phH = PIECE_H[t] || 1.25;
              let ex, ey, ez, tx, ty, tz, fov;
              if (mode === 'attacker') {
                // Heroic low-angle looking UP at the towering attacker piece (Ref Image 4!)
                ex = 0.62; ey = phH * 0.42; ez = 2.55;
                tx = 0.0;  ty = phH * 0.62; tz = 0.0;
                fov = 38 * Math.PI / 180;
              } else if (mode === 'victim') {
                // Dramatic high-angle looking DOWN at victim standing on 3D checkered manga board (Ref Image 3!)
                ex = 1.25; ey = 3.10; ez = 2.35;
                tx = 0.0;  ty = phH * 0.36; tz = 0.0;
                fov = 42 * Math.PI / 180;
              } else {
                // Threatened King looming inside the CHECK!/SKAK! strip (Ref Image 6!)
                ex = 0.25; ey = 1.15; ez = 2.35;
                tx = 0.0;  ty = 1.15; tz = 0.0;
                fov = 36 * Math.PI / 180;
              }
              const V = mat4.lookAt(ex, ey, ez, tx, ty, tz);
              const P = mat4.persp(fov, asp, 0.2, 40, 0);
              const VP = mat4.mul(P, V);

              gl.useProgram(prog);
              gl.uniformMatrix4fv(loc.uVP, false, VP);
              gl.uniform3fv(loc.uCamPos, [ex, ey, ez]);
              gl.uniform1f(loc.uManga, 1.0);
              gl.disable(gl.BLEND);

              const cLight = hex3(th.light), cDark = hex3(th.dark);
              const cW = hex3(th.wFill), cB = hex3(th.bFill);

              if (mode === 'victim') {
                // Crisp 7x7 3D checkered manga chessboard under the victim piece!
                for (let r = -3; r <= 3; r++) {
                  for (let col = -3; col <= 3; col++) {
                    const isL = ((r + col) & 1) === 0;
                    const m = mat4.trs(col, 0, r, 0, 1, 1, 1);
                    drawMesh(meshes.sq, m, isL ? cLight : cDark, 1.0, 0.2, 0.0, false, false, false, 0.0);
                  }
                }
              }

              // Render the 3D chess piece itself in authentic manga cel-shading!
              const ry = (t === 'N') ? (mode === 'attacker' ? 1.18 : -1.05) : (isW ? 0.15 : Math.PI + 0.15);
              const mPiece = mat4.trs(0, 0, 0, ry, 1.08, 1.08, 1.08);
              drawMesh(meshes[t] || meshes.P, mPiece, isW ? cW : cB, 1.0, 0.3, 0.0, false, t === 'B', true, 0.0);
              return glCanvas;
            },
            project(wx, wy, wz) {
              const pr = mat4.projPt(curVP, wx, wy, wz);
              return { x: (pr.nx * 0.5 + 0.5) * curW, y: (0.5 - pr.ny * 0.5) * curH };
            },
            pickSquare(px, py, st) {
              if (!curInvVP) return null;
              const nx = (px / Math.max(1, curW)) * 2 - 1;
              const ny = 1 - (py / Math.max(1, curH)) * 2;
              const p0 = mat4.projPt(curInvVP, nx, ny, -1);
              const p1 = mat4.projPt(curInvVP, nx, ny, 1);
              const dx = p1.nx - p0.nx, dy = p1.ny - p0.ny, dz = p1.nz - p0.nz;
              if (Math.abs(dy) < 1e-5) return null;

              const tFloor = (0 - p0.ny) / dy;
              let sqFloor = null;
              if (tFloor > 0) {
                const wx = p0.nx + dx * tFloor, wz = p0.nz + dz * tFloor;
                const c = Math.floor(wx + 4.0), r = Math.floor(wz + 4.0);
                if (r >= 0 && r < 8 && c >= 0 && c < 8) sqFloor = { r, c };
              }

              let sqPiece = null, bestT = 1e9;
              const a = dx*dx + dz*dz;
              if (a > 1e-7 && st && st.board) {
                for (let r = 0; r < 8; r++) {
                  for (let c = 0; c < 8; c++) {
                    const p = st.board[r][c];
                    if (!p) continue;
                    const cx = c - 3.5, cz = r - 3.5;
                    const rad = 0.34, hMax = (PIECE_H[p[1]] || 1.2) * 0.88;
                    const ox = p0.nx - cx, oz = p0.nz - cz;
                    const b = 2 * (ox*dx + oz*dz);
                    const cc = ox*ox + oz*oz - rad*rad;
                    const disc = b*b - 4*a*cc;
                    if (disc < 0) continue;
                    const sd = Math.sqrt(disc);
                    const tHit = (-b - sd) / (2 * a);
                    if (tHit > 0 && tHit < bestT) {
                      const yh = p0.ny + dy * tHit;
                      if (yh >= 0 && yh <= hMax) { bestT = tHit; sqPiece = { r, c }; }
                    }
                  }
                }
              }

              const hasLegal = (sq) => !!(sq && st && st.selected && st.legalForSel && st.legalForSel.some(m => m.tr === sq.r && m.tc === sq.c));
              if (hasLegal(sqPiece)) return sqPiece;
              if (hasLegal(sqFloor)) return sqFloor;
              return sqPiece || sqFloor;
            }
          };
        }

        let gl3d = null;

        /* -------------------- FULL AUTHENTIC CHESS RULES & AI -------------------- */
        function cloneBoard(b) { return b.map(row => row.slice()); }
        function inB(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
        function opp(col) { return col === 'w' ? 'b' : 'w'; }

        function makeStandardBoard() {
          const b = Array.from({ length: 8 }, () => Array(8).fill(null));
          const back = ['R','N','B','Q','K','B','N','R'];
          for (let c = 0; c < 8; c++) {
            b[0][c] = 'b' + back[c];
            b[1][c] = 'bP';
            b[6][c] = 'wP';
            b[7][c] = 'w' + back[c];
          }
          return { b, castle: { wK: true, wQ: true, bK: true, bQ: true } };
        }

        function findKing(b, col) {
          const target = col + 'K';
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === target) return { r, c };
          return null;
        }

        function isSqAttacked(b, tr, tc, byCol) {
          const pr = byCol === 'w' ? tr + 1 : tr - 1;
          if (inB(pr, tc - 1) && b[pr][tc - 1] === byCol + 'P') return true;
          if (inB(pr, tc + 1) && b[pr][tc + 1] === byCol + 'P') return true;
          const kn = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
          for (let i = 0; i < 8; i++) {
            const nr = tr + kn[i][0], nc = tc + kn[i][1];
            if (inB(nr, nc) && b[nr][nc] === byCol + 'N') return true;
          }
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const nr = tr + dr, nc = tc + dc;
            if (inB(nr, nc) && b[nr][nc] === byCol + 'K') return true;
          }
          const orth = [[-1,0],[1,0],[0,-1],[0,1]];
          for (let i = 0; i < 4; i++) {
            let nr = tr + orth[i][0], nc = tc + orth[i][1];
            while (inB(nr, nc)) {
              const p = b[nr][nc];
              if (p) { if (p === byCol + 'R' || p === byCol + 'Q') return true; break; }
              nr += orth[i][0]; nc += orth[i][1];
            }
          }
          const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
          for (let i = 0; i < 4; i++) {
            let nr = tr + diag[i][0], nc = tc + diag[i][1];
            while (inB(nr, nc)) {
              const p = b[nr][nc];
              if (p) { if (p === byCol + 'B' || p === byCol + 'Q') return true; break; }
              nr += diag[i][0]; nc += diag[i][1];
            }
          }
          return false;
        }

        function isInCheck(b, col) {
          const k = findKing(b, col);
          return k ? isSqAttacked(b, k.r, k.c, opp(col)) : false;
        }

        function applyMoveRaw(b, castle, ep, mv) {
          const nb = cloneBoard(b);
          const nc = { wK: castle.wK, wQ: castle.wQ, bK: castle.bK, bQ: castle.bQ };
          let nep = null;
          const piece = nb[mv.fr][mv.fc];
          const col = piece[0], typ = piece[1];
          let captured = nb[mv.tr][mv.tc];

          nb[mv.fr][mv.fc] = null;
          if (mv.ep) {
            captured = nb[mv.fr][mv.tc];
            nb[mv.fr][mv.tc] = null;
          }
          nb[mv.tr][mv.tc] = mv.promo ? (col + mv.promo) : piece;

          if (mv.castle === 'K') { nb[mv.fr][5] = nb[mv.fr][7]; nb[mv.fr][7] = null; }
          else if (mv.castle === 'Q') { nb[mv.fr][3] = nb[mv.fr][0]; nb[mv.fr][0] = null; }

          if (typ === 'P' && Math.abs(mv.tr - mv.fr) === 2) nep = { r: (mv.fr + mv.tr) >> 1, c: mv.fc };
          if (piece === 'wK') { nc.wK = false; nc.wQ = false; }
          if (piece === 'bK') { nc.bK = false; nc.bQ = false; }
          if ((mv.fr === 7 && mv.fc === 0) || (mv.tr === 7 && mv.tc === 0)) nc.wQ = false;
          if ((mv.fr === 7 && mv.fc === 7) || (mv.tr === 7 && mv.tc === 7)) nc.wK = false;
          if ((mv.fr === 0 && mv.fc === 0) || (mv.tr === 0 && mv.tc === 0)) nc.bQ = false;
          if ((mv.fr === 0 && mv.fc === 7) || (mv.tr === 0 && mv.tc === 7)) nc.bK = false;

          return { b: nb, castle: nc, ep: nep, captured, piece };
        }

        function genLegalMoves(b, col, castle, ep) {
          const moves = [];
          const enemy = opp(col);
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (!p || p[0] !== col) continue;
              const t = p[1];
              const push = (tr, tc, extra) => {
                const mv = Object.assign({ fr: r, fc: c, tr, tc }, extra || {});
                const res = applyMoveRaw(b, castle, ep, mv);
                if (!isInCheck(res.b, col)) moves.push(mv);
              };

              if (t === 'P') {
                const dir = col === 'w' ? -1 : 1;
                const startR = col === 'w' ? 6 : 1;
                const promoR = col === 'w' ? 0 : 7;
                const nr = r + dir;
                if (inB(nr, c) && !b[nr][c]) {
                  if (nr === promoR) ['Q','R','B','N'].forEach(pr => push(nr, c, { promo: pr }));
                  else {
                    push(nr, c);
                    const nr2 = r + dir * 2;
                    if (r === startR && !b[nr2][c]) push(nr2, c);
                  }
                }
                for (const dc of [-1, 1]) {
                  const nc = c + dc;
                  if (!inB(nr, nc)) continue;
                  if (b[nr][nc] && b[nr][nc][0] === enemy) {
                    if (nr === promoR) ['Q','R','B','N'].forEach(pr => push(nr, nc, { promo: pr }));
                    else push(nr, nc);
                  } else if (ep && ep.r === nr && ep.c === nc) {
                    push(nr, nc, { ep: true });
                  }
                }
              } else if (t === 'N') {
                const kn = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
                for (let i = 0; i < 8; i++) {
                  const nr = r + kn[i][0], nc = c + kn[i][1];
                  if (inB(nr, nc) && (!b[nr][nc] || b[nr][nc][0] === enemy)) push(nr, nc);
                }
              } else if (t === 'B' || t === 'R' || t === 'Q') {
                const dirs = [];
                if (t !== 'B') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
                if (t !== 'R') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
                for (const [dr, dc] of dirs) {
                  let nr = r + dr, nc = c + dc;
                  while (inB(nr, nc)) {
                    if (!b[nr][nc]) push(nr, nc);
                    else { if (b[nr][nc][0] === enemy) push(nr, nc); break; }
                    nr += dr; nc += dc;
                  }
                }
              } else if (t === 'K') {
                for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                  if (!dr && !dc) continue;
                  const nr = r + dr, nc = c + dc;
                  if (inB(nr, nc) && (!b[nr][nc] || b[nr][nc][0] === enemy)) push(nr, nc);
                }
                const homeR = col === 'w' ? 7 : 0;
                if (r === homeR && c === 4 && !isSqAttacked(b, homeR, 4, enemy)) {
                  if (castle[col + 'K'] && !b[homeR][5] && !b[homeR][6] && b[homeR][7] === col + 'R') {
                    if (!isSqAttacked(b, homeR, 5, enemy) && !isSqAttacked(b, homeR, 6, enemy)) push(homeR, 6, { castle: 'K' });
                  }
                  if (castle[col + 'Q'] && !b[homeR][3] && !b[homeR][2] && !b[homeR][1] && b[homeR][0] === col + 'R') {
                    if (!isSqAttacked(b, homeR, 3, enemy) && !isSqAttacked(b, homeR, 2, enemy)) push(homeR, 2, { castle: 'Q' });
                  }
                }
              }
            }
          }
          return moves;
        }

        function isInsufficientMaterial(b) {
          const minors = [];
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p || p[1] === 'K') continue;
            if (p[1] === 'P' || p[1] === 'R' || p[1] === 'Q') return false;
            minors.push({ p, sqCol: (r + c) & 1 });
          }
          if (minors.length <= 1) return true;
          if (minors.length === 2 && minors[0].p[1] === 'B' && minors[1].p[1] === 'B' && minors[0].sqCol === minors[1].sqCol) return true;
          return false;
        }

        function posKey(b, turn, castle, ep) {
          let s = turn + (castle.wK?'K':'') + (castle.wQ?'Q':'') + (castle.bK?'k':'') + (castle.bQ?'q':'') + (ep ? `${ep.r}${ep.c}` : '-');
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) s += b[r][c] || '.';
          return s;
        }

        function evalBoard(b) {
          let score = 0, nonPawnMat = 0;
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p) continue;
            if (p[1] !== 'P' && p[1] !== 'K') nonPawnMat += PVAL[p[1]];
          }
          const endgame = nonPawnMat < 2400;
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (!p) continue;
              const col = p[0], t = p[1];
              const tbl = (t === 'K' && endgame) ? PST.KE : PST[t];
              const idx = col === 'w' ? (r * 8 + c) : ((7 - r) * 8 + c);
              const val = PVAL[t] + tbl[idx];
              score += (col === 'w' ? val : -val);
            }
          }
          return score;
        }

        function scoreMoveOrder(b, mv) {
          let s = 0;
          const cap = b[mv.tr][mv.tc];
          if (cap) s += 10 * PVAL[cap[1]] - PVAL[b[mv.fr][mv.fc][1]];
          if (mv.ep) s += 900;
          if (mv.promo) s += PVAL[mv.promo] * 8;
          if (mv.castle) s += 180;
          return s;
        }

        function quiesce(b, col, castle, ep, alpha, beta, qDepth) {
          const sign = col === 'w' ? 1 : -1;
          const standPat = sign * evalBoard(b);
          if (standPat >= beta) return beta;
          if (standPat > alpha) alpha = standPat;
          if (qDepth <= 0) return alpha;
          const all = genLegalMoves(b, col, castle, ep);
          const caps = all.filter(m => b[m.tr][m.tc] || m.promo || m.ep);
          caps.sort((a, z) => scoreMoveOrder(b, z) - scoreMoveOrder(b, a));
          for (let i = 0; i < caps.length; i++) {
            const mv = caps[i];
            if (mv.promo && mv.promo !== 'Q') continue;
            const nxt = applyMoveRaw(b, castle, ep, mv);
            const sc = -quiesce(nxt.b, opp(col), nxt.castle, nxt.ep, -beta, -alpha, qDepth - 1);
            if (sc >= beta) return beta;
            if (sc > alpha) alpha = sc;
          }
          return alpha;
        }

        function negamax(b, col, castle, ep, depth, alpha, beta, useQ) {
          const moves = genLegalMoves(b, col, castle, ep);
          if (moves.length === 0) return isInCheck(b, col) ? (-19000 - depth * 20) : 0;
          if (depth <= 0) return useQ ? quiesce(b, col, castle, ep, alpha, beta, 2) : ((col === 'w' ? 1 : -1) * evalBoard(b));
          moves.sort((a, z) => scoreMoveOrder(b, z) - scoreMoveOrder(b, a));
          let best = -999999;
          for (let i = 0; i < moves.length; i++) {
            const mv = moves[i];
            if (mv.promo && mv.promo !== 'Q' && mv.promo !== 'N') continue;
            const nxt = applyMoveRaw(b, castle, ep, mv);
            const sc = -negamax(nxt.b, opp(col), nxt.castle, nxt.ep, depth - 1, -beta, -alpha, useQ);
            if (sc > best) best = sc;
            if (sc > alpha) alpha = sc;
            if (alpha >= beta) break;
          }
          return best;
        }

        function pickBestMove(b, col, castle, ep, depth, noise, useQ) {
          const moves = genLegalMoves(b, col, castle, ep);
          if (!moves.length) return null;
          moves.sort((a, z) => scoreMoveOrder(b, z) - scoreMoveOrder(b, a));
          const scored = [];
          let alpha = -999999;
          for (let i = 0; i < moves.length; i++) {
            const mv = moves[i];
            if (mv.promo && mv.promo !== 'Q' && mv.promo !== 'N') continue;
            const nxt = applyMoveRaw(b, castle, ep, mv);
            const sc = -negamax(nxt.b, opp(col), nxt.castle, nxt.ep, Math.max(0, depth - 1), -999999, -alpha + Math.max(40, noise * 2), useQ);
            if (sc > alpha) alpha = sc;
            scored.push({ mv, sc: sc + (noise > 0 ? (Math.random() - 0.5) * noise : 0) });
          }
          scored.sort((a, z) => z.sc - a.sc);
          return scored[0].mv;
        }

        function materialDiff(b) {
          let w = 0, bl = 0;
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p) continue;
            if (p[0] === 'w') w += MAT_VAL[p[1]]; else bl += MAT_VAL[p[1]];
          }
          return w - bl;
        }

        function syncSideAndCamUI() {
          const side = settings.ctPlayColor || 'w';
          const cam = settings.ctCamMode || '3d';
          const fxOn = settings.ctComicFx !== false ? 'on' : 'off';
          document.querySelectorAll('[data-ctside]').forEach(b => b.classList.toggle('active', b.dataset.ctside === side));
          document.querySelectorAll('[data-ctcam]').forEach(b => b.classList.toggle('active', b.dataset.ctcam === cam));
          document.querySelectorAll('[data-ctfx]').forEach(b => b.classList.toggle('active', b.dataset.ctfx === fxOn));
        }

        function renderColorModalGrid() {
          const wrap = document.getElementById('ct-color-grid');
          if (!wrap) return;
          const cur = settings.ctSkinId || 's0';
          const en = settings.lang === 'en';
          wrap.innerHTML = '';
          THEME_ORDER.forEach(id => {
            const th = THEMES[id];
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ct-theme-card' + (cur === id ? ' active' : '');
            btn.innerHTML = `<span class="ct-theme-sw"><i style="background:${th.light}"></i><i style="background:${th.dark}"></i><i style="background:${th.dark}"></i><i style="background:${th.light}"></i></span><strong>${en ? th.nameEn : th.nameId}</strong>`;
            btn.addEventListener('click', () => {
              sound.unlock(); sound.playUiTap();
              settings.ctSkinId = id;
              saveSettings();
              const dot = document.getElementById('ct-hud-dot');
              if (dot) dot.style.background = `linear-gradient(135deg, ${th.light} 50%, ${th.dark} 50%)`;
              renderColorModalGrid();
              if (typeof v14RenderMenu === 'function') v14RenderMenu('catur');
            });
            wrap.appendChild(btn);
          });
          syncSideAndCamUI();
        }


        // ==================== MANGA / COMIC ACTION VFX ENGINE (v246) ====================
        let _ctHalftoneDark = null;
        let _ctHalftoneLight = null;
        let _ctMangaBgCache = null;
        let _ctMangaBgW = 0, _ctMangaBgH = 0;

        function getCtHalftone(ctx, dark) {
          if (dark && _ctHalftoneDark) return _ctHalftoneDark;
          if (!dark && _ctHalftoneLight) return _ctHalftoneLight;
          try {
            const tile = document.createElement('canvas');
            tile.width = 7; tile.height = 7;
            const tc = tile.getContext('2d');
            tc.clearRect(0, 0, 7, 7);
            tc.fillStyle = dark ? 'rgba(14, 14, 18, 0.28)' : 'rgba(255, 255, 255, 0.22)';
            tc.beginPath(); tc.arc(1.8, 1.8, 1.25, 0, Math.PI * 2); tc.fill();
            tc.beginPath(); tc.arc(5.3, 5.3, 1.25, 0, Math.PI * 2); tc.fill();
            const pat = ctx.createPattern(tile, 'repeat');
            if (dark) _ctHalftoneDark = pat; else _ctHalftoneLight = pat;
            return pat;
          } catch (_) { return null; }
        }

        function drawMangaBackdrop(c, w, h) {
          const rw = Math.max(2, Math.round(w)), rh = Math.max(2, Math.round(h));
          if (!_ctMangaBgCache || _ctMangaBgW !== rw || _ctMangaBgH !== rh) {
            _ctMangaBgW = rw; _ctMangaBgH = rh;
            const oc = document.createElement('canvas');
            oc.width = rw; oc.height = rh;
            const g = oc.getContext('2d');
            g.fillStyle = '#ffffff';
            g.fillRect(0, 0, rw, rh);
            const step = 6;
            g.fillStyle = '#111115';
            for (let y = 0; y < rh; y += step) {
              const ny = y / rh;
              const edgeDist = Math.min(ny, 1 - ny);
              if (edgeDist > 0.30) continue;
              const strength = Math.pow(Math.max(0, 1 - edgeDist / 0.30), 1.45);
              const rad = strength * (step * 0.44);
              if (rad < 0.35) continue;
              const rowShift = ((Math.round(y / step)) & 1) ? step * 0.5 : 0;
              for (let x = -step; x < rw + step; x += step) {
                g.beginPath();
                g.arc(x + rowShift, y, rad, 0, Math.PI * 2);
                g.fill();
              }
            }
            _ctMangaBgCache = oc;
          }
          c.drawImage(_ctMangaBgCache, 0, 0, w, h);
        }

        function drawComicWord(c, text, size, fill, stroke, opts) {
          const o = opts || {};
          const slant = o.slant != null ? o.slant : -0.18;
          const squeezeX = o.squeezeX || 0.84;
          const stretchY = o.stretchY || 1.18;
          const depth = o.depth || 5;
          const outlineW = o.outlineW || Math.max(6.5, size * 0.21);
          const chars = Array.from(text);

          c.save();
          c.transform(squeezeX, 0, slant, stretchY, 0, 0);
          c.font = `900 ${Math.round(size)}px GNWMarks,"Avenir Next Condensed", "Arial Narrow", "Impact", "Zen Maru Gothic", sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.lineJoin = 'round';
          c.lineCap = 'round';

          const widths = chars.map(ch => Math.max(size * 0.34, c.measureText(ch).width * 0.94));
          const totalW = widths.reduce((a, b) => a + b, 0);
          let curX = -totalW * 0.5;
          const placements = chars.map((ch, i) => {
            const w = widths[i];
            const px = curX + w * 0.5;
            curX += w;
            const seed = (ch.charCodeAt(0) * 17 + i * 31) % 11;
            const dy = ((seed - 5) / 5) * (size * 0.055);
            const rot = ((seed - 5) / 5) * 0.065;
            const sc = (ch === '!' ? 1.14 : (1 + ((seed % 3) - 1) * 0.035));
            return { ch, px, dy, rot, sc };
          });

          c.fillStyle = '#09090c';
          c.strokeStyle = '#09090c';
          c.lineWidth = outlineW;
          for (let d = depth; d >= 1; d--) {
            for (const p of placements) {
              c.save();
              c.translate(p.px + d * 1.35, p.dy + d * 1.45);
              c.rotate(p.rot);
              c.scale(p.sc, p.sc);
              c.strokeText(p.ch, 0, 0);
              c.fillText(p.ch, 0, 0);
              c.restore();
            }
          }

          for (const p of placements) {
            c.save();
            c.translate(p.px, p.dy);
            c.rotate(p.rot);
            c.scale(p.sc, p.sc);
            c.lineWidth = outlineW;
            c.strokeStyle = stroke || '#0b0b0f';
            c.strokeText(p.ch, 0, 0);
            c.fillStyle = fill || '#ef233c';
            c.fillText(p.ch, 0, 0);
            c.lineWidth = Math.max(1.2, size * 0.035);
            c.strokeStyle = 'rgba(255, 255, 255, 0.62)';
            c.strokeText(p.ch, -1.2, -1.2);
            c.restore();
          }
          c.restore();
        }

        function ctFxEnabled() {
          return window.MangaFX ? window.MangaFX.isEnabled('catur') : (settings.ctComicFx !== false);
        }

        function ctCamReset(st) {
          st.camAnim = {
            zoom: 1, tZoom: 1,
            fx: 0, fz: 0, tFx: 0, tFz: 0,
            yawOff: 0, tYawOff: 0,
            pitchOff: 0, tPitchOff: 0,
            roll: 0, tRoll: 0,
            hold: 0
          };
        }

        // Instant anime hard-cut jump into extreme comic close-up, then smooth pull-back to board overview!
        function ctCamSnap(st, wx, wz, zoom, yawOff, pitchOff, roll, hold) {
          if (!ctFxEnabled() || !st.camAnim) return;
          const ca = st.camAnim;
          const fx = Math.max(-3.6, Math.min(3.6, wx || 0));
          const fz = Math.max(-3.6, Math.min(3.6, wz || 0));
          ca.fx = ca.tFx = fx;
          ca.fz = ca.tFz = fz;
          ca.zoom = ca.tZoom = zoom || 0.45;
          ca.yawOff = ca.tYawOff = yawOff || 0;
          ca.pitchOff = ca.tPitchOff = pitchOff || 0;
          ca.roll = ca.tRoll = roll || 0;
          ca.hold = hold || 0.46;
        }

        function ctCamFocus(st, wx, wz, zoom, yawOff, pitchOff, roll, hold) {
          if (!ctFxEnabled() || !st.camAnim) return;
          const ca = st.camAnim;
          ca.tFx = Math.max(-3.6, Math.min(3.6, wx || 0));
          ca.tFz = Math.max(-3.6, Math.min(3.6, wz || 0));
          ca.tZoom = zoom || 1;
          ca.tYawOff = yawOff || 0;
          ca.tPitchOff = pitchOff || 0;
          ca.tRoll = roll || 0;
          ca.hold = Math.max(ca.hold || 0, hold || 0.35);
        }

        function ctCamUpdate(st, dt) {
          const ca = st.camAnim;
          if (!ca) return;
          if (ca.hold > 0) {
            ca.hold = Math.max(0, ca.hold - dt);
            if (ca.hold === 0 && !st._mateHold) {
              ca.tZoom = 1; ca.tFx = 0; ca.tFz = 0;
              ca.tYawOff = 0; ca.tPitchOff = 0; ca.tRoll = 0;
            }
          }
          // During hold keep crisp anime framing (slight punch drift), then smooth fast pull-back to overview!
          const k = Math.min(1, dt * (ca.hold > 0 ? 14.0 : 6.0));
          ca.zoom += (ca.tZoom - ca.zoom) * k;
          ca.fx += (ca.tFx - ca.fx) * k;
          ca.fz += (ca.tFz - ca.fz) * k;
          ca.yawOff += (ca.tYawOff - ca.yawOff) * k;
          ca.pitchOff += (ca.tPitchOff - ca.pitchOff) * k;
          ca.roll += (ca.tRoll - ca.roll) * k;
          if (Math.abs(1 - ca.zoom) < 0.003 && Math.abs(ca.roll) < 0.002 && ca.hold === 0) {
            ca.zoom = 1; ca.fx = 0; ca.fz = 0; ca.yawOff = 0; ca.pitchOff = 0; ca.roll = 0;
          }
        }

        function ctFxReset(st) {
          st.ctFx = {
            speedlines: [],
            rings: [],
            splats: [],
            words: [],
            cutIn: null,
            banner: null,
            flash: null,
            lastCutInAt: -10
          };
          ctCamReset(st);
        }

        function ctFxSpeedlines(st, ang, mode, dur) {
          if (!ctFxEnabled() || !st.ctFx) return;
          const lines = [];
          const count = mode === 'radial' ? 36 : 20;
          for (let i = 0; i < count; i++) {
            lines.push({
              off: (i / count) + (Math.random() - 0.5) * 0.035,
              w: mode === 'radial' ? (2.0 + Math.random() * 5.2) : (1.8 + Math.random() * 4.4),
              len: 0.42 + Math.random() * 0.58,
              phase: Math.random(),
              ink: Math.random() < 0.82 ? '#0c0c10' : '#ffffff'
            });
          }
          st.ctFx.speedlines.push({ t: 0, dur: dur || 0.30, ang: ang || 0, mode: mode || 'streak', lines });
          if (st.ctFx.speedlines.length > 4) st.ctFx.speedlines.shift();
        }

        function ctFxWord(st, x, y, text, opts) {
          if (!ctFxEnabled() || !st.ctFx) return;
          const o = opts || {};
          st.ctFx.words.push({
            x, y, text,
            t: 0,
            dur: o.dur || 0.72,
            tilt: o.tilt != null ? o.tilt : ((Math.random() - 0.5) * 0.24),
            size: o.size || 40,
            fill: o.fill || '#ef233c',
            stroke: o.stroke || '#0b0b0f',
            burst: !!o.burst
          });
          if (st.ctFx.words.length > 6) st.ctFx.words.shift();
        }

        function ctFxImpact(st, x, y, heavy, word) {
          if (!ctFxEnabled() || !st.ctFx) return;
          st.ctFx.rings.push({
            x, y, t: 0, dur: heavy ? 0.50 : 0.38,
            r0: heavy ? 14 : 10,
            r1: heavy ? 156 : 96,
            lw: heavy ? 11.5 : 7.5,
            color: '#0c0c10'
          });
          if (heavy) {
            st.ctFx.rings.push({
              x, y, t: 0, dur: 0.38,
              r0: 8, r1: 112, lw: 5.2, color: '#ef233c'
            });
          }
          const n = heavy ? 34 : 20;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.42;
            const spd = (heavy ? 200 : 130) + Math.random() * (heavy ? 360 : 230);
            const r = Math.random();
            const color = r < 0.58 ? '#ef233c' : (r < 0.88 ? '#0c0c10' : '#ffffff');
            const kind = r < 0.44 ? 'shard' : (r < 0.80 ? 'drop' : 'dot');
            st.ctFx.splats.push({
              x, y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd - (heavy ? 70 : 40),
              sz: (heavy ? 6.5 : 4.5) + Math.random() * (heavy ? 11.0 : 7.0),
              rot: a,
              vrot: (Math.random() - 0.5) * 15,
              t: 0,
              dur: (heavy ? 0.62 : 0.48) + Math.random() * 0.16,
              color, kind
            });
          }
          if (st.ctFx.splats.length > 84) st.ctFx.splats.splice(0, st.ctFx.splats.length - 84);
          if (heavy) {
            ctFxSpeedlines(st, 0, 'radial', 0.44);
            st.ctFx.flash = { t: 0, dur: 0.12, color: 'rgba(255, 255, 255, 0.78)' };
          }
          if (word) {
            ctFxWord(st, x, y - (heavy ? 105 : 22), word, {
              size: heavy ? 56 : 38,
              dur: heavy ? 0.96 : 0.68,
              fill: heavy ? '#ef233c' : '#ffffff',
              stroke: '#0a0a0e',
              burst: false
            });
          }
        }

        function ctFxCutIn(st, attacker, victim) {
          if (!ctFxEnabled() || !st.ctFx) return false;
          const now = st.time || 0;
          const isHuge = victim[1] === 'Q' || victim[1] === 'R' || attacker[1] === 'Q';
          if (!isHuge && (now - st.ctFx.lastCutInAt) < 0.35) return false;
          st.ctFx.lastCutInAt = now;
          st.ctFx.cutIn = {
            t: 0,
            dur: 0.90,
            splitAt: 0.40,
            attacker,
            victim
          };
          return true;
        }

        function ctFxBanner(st, text, isMate, kingPiece, delay) {
          if (!ctFxEnabled() || !st.ctFx) return;
          const shards = [];
          for (let i = 0; i < (isMate ? 28 : 18); i++) {
            shards.push({
              rx: (Math.random() - 0.5) * 1.1,
              ry: (Math.random() - 0.5) * 0.9,
              vx: (Math.random() < 0.5 ? -1 : 1) * (150 + Math.random() * 280),
              vy: (Math.random() - 0.5) * 130,
              sz: 5.5 + Math.random() * 11,
              rot: Math.random() * Math.PI * 2,
              col: Math.random() < 0.52 ? '#0c0c10' : (isMate ? '#facc15' : '#ef233c')
            });
          }
          const bn = {
            text,
            isMate: !!isMate,
            kingPiece: kingPiece || 'bK',
            t: -(delay || 0),
            dur: isMate ? 1.02 : 0.86,
            shards
          };
          st.ctFx.banner = bn;
          if (!delay) {
            st.ctFx.flash = {
              t: 0,
              dur: isMate ? 0.14 : 0.09,
              color: isMate ? 'rgba(250, 204, 21, 0.52)' : 'rgba(239, 35, 60, 0.42)'
            };
          }
        }

        function drawMangaPiece(c, piece, cx, cy, sc, isAttacker) {
          const isW = piece[0] === 'w';
          const tp = piece[1];
          c.save();
          c.translate(cx, cy);
          c.scale(sc, sc);
          c.lineJoin = 'round';
          c.lineCap = 'round';

          const fillMain = isW ? '#ffffff' : '#141418';
          const strokeMain = '#0a0a0d';
          const rimCol = isW ? 'rgba(14, 14, 18, 0.22)' : 'rgba(255, 255, 255, 0.28)';

          c.beginPath();
          if (tp === 'P') {
            c.moveTo(-30, 52); c.lineTo(30, 52); c.lineTo(25, 36);
            c.quadraticCurveTo(14, 18, 12, -2);
            c.lineTo(18, -8); c.lineTo(14, -14);
            c.lineTo(-14, -14); c.lineTo(-18, -8); c.lineTo(-12, -2);
            c.quadraticCurveTo(-14, 18, -25, 36); c.closePath();
          } else if (tp === 'R') {
            c.moveTo(-34, 54); c.lineTo(34, 54); c.lineTo(28, 36);
            c.lineTo(22, -16); c.lineTo(30, -24); c.lineTo(30, -48);
            c.lineTo(17, -48); c.lineTo(17, -36); c.lineTo(7, -36);
            c.lineTo(7, -48); c.lineTo(-7, -48); c.lineTo(-7, -36);
            c.lineTo(-17, -36); c.lineTo(-17, -48); c.lineTo(-30, -48);
            c.lineTo(-30, -24); c.lineTo(-22, -16); c.lineTo(-28, 36); c.closePath();
          } else if (tp === 'N') {
            c.moveTo(-34, 54); c.lineTo(34, 54); c.lineTo(28, 36);
            c.quadraticCurveTo(26, 6, 16, -12);
            c.quadraticCurveTo(28, -28, 14, -48);
            c.lineTo(4, -58); c.lineTo(-2, -46);
            c.quadraticCurveTo(-24, -40, -34, -16);
            c.quadraticCurveTo(-36, -4, -22, 0);
            c.quadraticCurveTo(-12, 0, -4, -8);
            c.quadraticCurveTo(-16, 14, -28, 36); c.closePath();
          } else if (tp === 'B') {
            c.moveTo(-32, 54); c.lineTo(32, 54); c.lineTo(26, 36);
            c.quadraticCurveTo(16, 14, 14, -4);
            c.quadraticCurveTo(24, -24, 0, -48);
            c.quadraticCurveTo(-24, -24, -14, -4);
            c.quadraticCurveTo(-16, 14, -26, 36); c.closePath();
          } else if (tp === 'Q') {
            c.moveTo(-36, 54); c.lineTo(36, 54); c.lineTo(28, 34);
            c.lineTo(22, -6); c.lineTo(36, -38); c.lineTo(16, -20);
            c.lineTo(0, -50); c.lineTo(-16, -20); c.lineTo(-36, -38);
            c.lineTo(-22, -6); c.lineTo(-28, 34); c.closePath();
          } else {
            c.moveTo(-36, 54); c.lineTo(36, 54); c.lineTo(28, 34);
            c.lineTo(24, -6); c.lineTo(32, -32); c.lineTo(12, -24);
            c.lineTo(0, -36); c.lineTo(-12, -24); c.lineTo(-32, -32);
            c.lineTo(-24, -6); c.lineTo(-28, 34); c.closePath();
          }

          c.fillStyle = fillMain;
          c.fill();
          const ht = getCtHalftone(c, isW);
          if (ht) {
            c.save();
            c.clip();
            c.fillStyle = ht;
            c.fillRect(-50, -65, 100, 130);
            c.fillStyle = rimCol;
            c.fillRect(4, -65, 50, 130);
            c.restore();
          }
          c.lineWidth = 4.6;
          c.strokeStyle = strokeMain;
          c.stroke();

          if (tp === 'P') {
            c.beginPath(); c.arc(0, -30, 18, 0, Math.PI * 2);
            c.fillStyle = fillMain; c.fill();
            if (ht) { c.save(); c.clip(); c.fillStyle = ht; c.fillRect(-20, -50, 40, 40); c.restore(); }
            c.stroke();
          } else if (tp === 'B') {
            c.beginPath(); c.arc(0, -54, 7, 0, Math.PI * 2);
            c.fillStyle = fillMain; c.fill(); c.stroke();
            c.beginPath(); c.moveTo(4, -32); c.lineTo(15, -20);
            c.lineWidth = 3.5; c.strokeStyle = isW ? '#0a0a0d' : '#ffffff'; c.stroke();
          } else if (tp === 'K') {
            c.fillStyle = fillMain; c.strokeStyle = strokeMain; c.lineWidth = 3.6;
            c.beginPath();
            c.rect(-5, -62, 10, 28);
            c.rect(-14, -54, 28, 10);
            c.fill(); c.stroke();
          } else if (tp === 'Q') {
            [[-36, -40], [0, -53], [36, -40]].forEach(([px, py]) => {
              c.beginPath(); c.arc(px, py, 5.5, 0, Math.PI * 2);
              c.fillStyle = fillMain; c.fill(); c.stroke();
            });
          }

          if (isAttacker) {
            const gx = tp === 'N' ? -10 : 0;
            const gy = tp === 'N' ? -26 : (tp === 'P' ? -30 : (tp === 'R' ? -36 : (tp === 'K' ? -48 : -28)));
            c.save();
            c.shadowColor = '#ef233c';
            c.shadowBlur = 14;
            c.fillStyle = '#ef233c';
            c.beginPath(); c.arc(gx, gy, 8.2, 0, Math.PI * 2); c.fill();
            c.lineWidth = 2.2; c.strokeStyle = '#0a0a0d'; c.stroke();
            c.strokeStyle = '#ffffff'; c.lineWidth = 2;
            c.beginPath();
            c.moveTo(gx - 13, gy); c.lineTo(gx + 13, gy);
            c.moveTo(gx, gy - 13); c.lineTo(gx, gy + 13);
            c.stroke();
            c.restore();
          }
          c.restore();
        }

        function ctFxUpdate(st, dt) {
          ctCamUpdate(st, dt);
          const fx = st.ctFx;
          if (!fx) return;
          for (let i = fx.speedlines.length - 1; i >= 0; i--) {
            fx.speedlines[i].t += dt;
            if (fx.speedlines[i].t >= fx.speedlines[i].dur) fx.speedlines.splice(i, 1);
          }
          for (let i = fx.rings.length - 1; i >= 0; i--) {
            fx.rings[i].t += dt;
            if (fx.rings[i].t >= fx.rings[i].dur) fx.rings.splice(i, 1);
          }
          for (let i = fx.splats.length - 1; i >= 0; i--) {
            const p = fx.splats[i];
            p.t += dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= Math.pow(0.08, dt);
            p.vy = p.vy * Math.pow(0.14, dt) + 340 * dt;
            p.rot += p.vrot * dt;
            if (p.t >= p.dur) fx.splats.splice(i, 1);
          }
          for (let i = fx.words.length - 1; i >= 0; i--) {
            fx.words[i].t += dt;
            if (fx.words[i].t >= fx.words[i].dur) fx.words.splice(i, 1);
          }
          if (fx.cutIn) {
            fx.cutIn.t += dt;
            if (fx.cutIn.t >= fx.cutIn.dur) fx.cutIn = null;
          }
          if (fx.banner) {
            fx.banner.t += dt;
            if (fx.banner.t >= fx.banner.dur) fx.banner = null;
          }
          if (fx.flash) {
            fx.flash.t += dt;
            if (fx.flash.t >= fx.flash.dur) fx.flash = null;
          }
          if (st.knocked) {
            st.knocked.t += dt;
            if (st.knocked.t >= st.knocked.dur) st.knocked = null;
          }
          if (st._mateHold) {
            st._mateHold.t += dt;
          }
        }

        function ctFxRender(c, v, st) {
          const fx = st.ctFx;
          const w = v.w, h = v.h, cx = v.cx, cy = v.cy;

          if (st._mateHold && gl3d) {
            const mh = st._mateHold;
            const en = settings.lang === 'en';
            const kp = gl3d.project(mh.kr.c - 3.5, 0.55, mh.kr.r - 3.5);
            const pulse = 0.5 + 0.5 * Math.sin(mh.t * 9);
            c.save();
            c.strokeStyle = '#ef233c';
            c.lineWidth = 4.5;
            c.beginPath();
            c.arc(kp.x, kp.y, 26 + pulse * 8, 0, Math.PI * 2);
            c.stroke();
            c.strokeStyle = '#0a0a0e';
            c.lineWidth = 2;
            c.beginPath();
            c.arc(kp.x, kp.y, 31 + pulse * 8, 0, Math.PI * 2);
            c.stroke();

            if (mh.from) {
              const fp = gl3d.project(mh.from.c - 3.5, 0.45, mh.from.r - 3.5);
              const ang = Math.atan2(kp.y - fp.y, kp.x - fp.x);
              const dist = Math.hypot(kp.x - fp.x, kp.y - fp.y);
              if (dist > 22) {
                const ex = kp.x - Math.cos(ang) * 24, ey = kp.y - Math.sin(ang) * 24;
                c.lineCap = 'round';
                c.strokeStyle = '#0a0a0e'; c.lineWidth = 8.5;
                c.beginPath(); c.moveTo(fp.x, fp.y); c.lineTo(ex, ey); c.stroke();
                c.strokeStyle = '#ef233c'; c.lineWidth = 4.5;
                c.beginPath(); c.moveTo(fp.x, fp.y); c.lineTo(ex, ey); c.stroke();
                c.fillStyle = '#ef233c'; c.strokeStyle = '#0a0a0e'; c.lineWidth = 2.5;
                c.beginPath();
                c.moveTo(ex + Math.cos(ang) * 10, ey + Math.sin(ang) * 10);
                c.lineTo(ex - Math.cos(ang - 0.55) * 14, ey - Math.sin(ang - 0.55) * 14);
                c.lineTo(ex - Math.cos(ang + 0.55) * 14, ey - Math.sin(ang + 0.55) * 14);
                c.closePath();
                c.fill(); c.stroke();
              }
            }

            if (mh.t >= 0.92) {
              const pillTxt = en ? 'CHECKMATE! Tap to see result ' : 'SKAKMAT! Ketuk untuk lihat hasil ';
              const pw = Math.min(w - 32, 310), ph = 38;
              const px = cx - pw * 0.5, py = h - 114;
              c.fillStyle = '#0a0a0e';
              c.beginPath(); c.roundRect(px + 4, py + 4, pw, ph, 10); c.fill();
              c.fillStyle = '#ffffff';
              c.strokeStyle = '#0a0a0e';
              c.lineWidth = 3;
              c.beginPath(); c.roundRect(px, py, pw, ph, 10); c.fill(); c.stroke();
              c.fillStyle = '#ef233c';
              c.font = '900 13px GNWMarks,"Zen Maru Gothic", sans-serif';
              c.textAlign = 'center'; c.textBaseline = 'middle';
              c.fillText(pillTxt, cx, py + ph * 0.5 + 0.5);
            }
            c.restore();
          }

          if (!fx || !ctFxEnabled()) return;

          for (const sl of fx.speedlines) {
            const u = sl.t / sl.dur;
            const alpha = (u < 0.18 ? u / 0.18 : Math.max(0, 1 - (u - 0.18) / 0.82)) * 0.86;
            c.save();
            c.globalAlpha = alpha;
            if (sl.mode === 'radial') {
              const maxR = Math.hypot(w, h) * 0.62;
              for (const ln of sl.lines) {
                const a = ln.off * Math.PI * 2;
                const rIn = maxR * (0.30 + ln.phase * 0.24);
                const rOut = maxR * 1.18;
                c.strokeStyle = ln.ink;
                c.lineWidth = ln.w;
                c.beginPath();
                c.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
                c.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
                c.stroke();
              }
            } else {
              c.translate(cx, cy);
              c.rotate(sl.ang);
              const span = Math.hypot(w, h) * 0.68;
              for (const ln of sl.lines) {
                const yOff = (ln.off - 0.5) * span * 1.45;
                const xStart = -span + ((u * 2.1 + ln.phase) % 1.2) * span * 1.3;
                const segLen = span * 0.52 * ln.len;
                c.strokeStyle = ln.ink;
                c.lineWidth = ln.w;
                c.beginPath();
                c.moveTo(xStart, yOff);
                c.lineTo(xStart + segLen, yOff);
                c.stroke();
              }
            }
            c.restore();
          }

          for (const rg of fx.rings) {
            const u = rg.t / rg.dur;
            const ease = 1 - Math.pow(1 - u, 3);
            const r = rg.r0 + (rg.r1 - rg.r0) * ease;
            c.save();
            c.globalAlpha = Math.max(0, 1 - u * 0.90);
            c.strokeStyle = rg.color;
            c.lineWidth = Math.max(1.8, rg.lw * (1 - u * 0.76));
            c.beginPath();
            c.arc(rg.x, rg.y, r, 0, Math.PI * 2);
            c.stroke();
            c.restore();
          }

          for (const p of fx.splats) {
            const u = p.t / p.dur;
            const alpha = u < 0.72 ? 1 : Math.max(0, 1 - (u - 0.72) / 0.28);
            const sz = p.sz * (1 - u * 0.40);
            c.save();
            c.globalAlpha = alpha;
            c.translate(p.x, p.y);
            c.rotate(p.rot);
            c.fillStyle = p.color;
            c.strokeStyle = '#0c0c10';
            c.lineWidth = 1.8;
            if (p.kind === 'shard') {
              c.beginPath();
              c.moveTo(sz * 1.35, 0);
              c.lineTo(-sz * 0.72, -sz * 0.54);
              c.lineTo(-sz * 0.35, 0);
              c.lineTo(-sz * 0.72, sz * 0.54);
              c.closePath();
              c.fill(); c.stroke();
            } else if (p.kind === 'drop') {
              c.beginPath();
              c.moveTo(sz * 1.25, 0);
              c.quadraticCurveTo(0, -sz * 0.78, -sz * 0.82, 0);
              c.quadraticCurveTo(0, sz * 0.78, sz * 1.25, 0);
              c.fill();
            } else {
              c.beginPath();
              c.arc(0, 0, sz * 0.55, 0, Math.PI * 2);
              c.fill();
            }
            c.restore();
          }

          for (const wd of fx.words) {
            const u = wd.t / wd.dur;
            const pop = u < 0.14 ? (0.35 + (u / 0.14) * 0.92)
              : (u < 0.28 ? (1.27 - ((u - 0.14) / 0.14) * 0.27) : 1.0);
            const alpha = u < 0.72 ? 1 : Math.max(0, 1 - (u - 0.72) / 0.28);
            const rise = u * 16;
            const px = Math.max(82, Math.min(w - 82, wd.x));
            const py = Math.max(86, Math.min(h - 96, wd.y - rise));
            c.save();
            c.globalAlpha = alpha;
            c.translate(px, py);
            c.rotate(wd.tilt);
            c.scale(pop, pop);

            if (wd.burst) {
              c.fillStyle = '#ffffff';
              c.strokeStyle = '#0c0c10';
              c.lineWidth = 3.8;
              const spikes = 14;
              c.beginPath();
              for (let i = 0; i < spikes * 2; i++) {
                const a = (i / (spikes * 2)) * Math.PI * 2;
                const rx = (i % 2 === 0 ? 86 : 52);
                const ry = (i % 2 === 0 ? 44 : 25);
                const bx = Math.cos(a) * rx, by = Math.sin(a) * ry;
                if (i === 0) c.moveTo(bx, by); else c.lineTo(bx, by);
              }
              c.closePath();
              c.fill(); c.stroke();
            }

            drawComicWord(c, wd.text, wd.size, wd.fill, wd.stroke, {
              depth: wd.burst ? 6 : 4,
              slant: -0.20,
              squeezeX: 0.84,
              stretchY: 1.18
            });
            c.restore();
          }

          // 5. Full-Screen Staggered 2-Panel Manga Page (Real 3D WebGL Close-Ups, One-by-One like Ref Images 3 & 4!)
          if (fx.cutIn) {
            const ci = fx.cutIn;
            const splitAt = ci.splitAt || 0.38;
            const skId = settings.ctSkinId || 's7';
            const th = THEMES[skId] || THEMES.s7;

            // Pure solid white manga page edge-to-edge!
            c.save();
            c.fillStyle = '#ffffff';
            c.fillRect(0, 0, w, h);

            const mX = Math.max(12, Math.min(20, w * 0.038));
            const mTop = Math.max(16, Math.min(26, h * 0.025));
            const mBot = Math.max(16, Math.min(26, h * 0.025));
            const pW = w - mX * 2;
            const pH = h - mTop - mBot;
            const left = mX;
            const top = mTop;
            // Diagonal manga split line (tilted slightly up-right just like Ref Images 3 & 4!)
            const midL = top + pH * 0.50;
            const midR = top + pH * 0.44;
            const gap = 14;

            const drawRealPanel = (isTop, localT) => {
              const enter = Math.min(1, localT / 0.11);
              const slide = (1 - Math.pow(1 - enter, 3)) === 1 ? 0 : (1 - Math.pow(1 - enter, 3)) * 0;
              const snapScale = 0.94 + 0.06 * (1 - Math.pow(1 - enter, 3));
              c.save();
              c.translate(cx, isTop ? (top + pH * 0.24) : (top + pH * 0.74));
              c.scale(snapScale, snapScale);
              c.translate(-cx, -(isTop ? (top + pH * 0.24) : (top + pH * 0.74)));

              c.beginPath();
              if (isTop) {
                c.moveTo(left, top);
                c.lineTo(left + pW, top);
                c.lineTo(left + pW, midR - gap * 0.5);
                c.lineTo(left, midL - gap * 0.5);
              } else {
                c.moveTo(left, midL + gap * 0.5);
                c.lineTo(left + pW, midR + gap * 0.5);
                c.lineTo(left + pW, top + pH);
                c.lineTo(left, top + pH);
              }
              c.closePath();

              c.save();
              c.clip();
              const boxTop = isTop ? top : (midR + gap * 0.5 - 6);
              const boxH = isTop ? (midL - top + 6) : (top + pH - midR + 6);
              const pCy = boxTop + boxH * 0.5;

              if (isTop) {
                // Top panel: Bright pure white aura around towering 3D Attacker + halftone corners + sharp manga speedlines (Ref Image 4!)
                c.fillStyle = '#ffffff';
                c.fillRect(left, boxTop, pW, boxH);
                const ht = getCtHalftone(c, true);
                if (ht) {
                  c.save();
                  c.fillStyle = ht;
                  c.fillRect(left, boxTop, pW, boxH);
                  // Bright white radial glow clearing halftone right behind the attacker piece!
                  const glow = c.createRadialGradient(cx, pCy, Math.min(pW, boxH) * 0.14, cx, pCy, Math.max(pW, boxH) * 0.56);
                  glow.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
                  glow.addColorStop(0.58, 'rgba(255, 255, 255, 0.92)');
                  glow.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
                  c.fillStyle = glow;
                  c.fillRect(left, boxTop, pW, boxH);
                  c.restore();
                }
                // Crisp black manga speedlines radiating from outer border inward
                c.strokeStyle = '#0c0c10';
                for (let i = 0; i < 42; i++) {
                  const a = (i / 42) * Math.PI * 2;
                  const rIn = Math.min(pW, boxH) * (0.34 + ((i * 7) % 5) * 0.045);
                  const rOut = Math.hypot(pW, boxH) * 0.72;
                  c.lineWidth = (i % 4 === 0) ? 2.6 : 1.1;
                  c.beginPath();
                  c.moveTo(cx + Math.cos(a) * rIn, pCy + Math.sin(a) * rIn);
                  c.lineTo(cx + Math.cos(a) * rOut, pCy + Math.sin(a) * rOut);
                  c.stroke();
                }
              } else {
                // Bottom panel: Dark manga header edge + bright checkered board shot (Ref Image 3!)
                c.fillStyle = '#141418';
                c.fillRect(left, boxTop, pW, boxH);
              }

              // Render REAL 3D WebGL Manga Close-Up of our actual chess piece!
              if (gl3d && typeof gl3d.renderMangaPanel === 'function') {
                const mode = isTop ? 'attacker' : 'victim';
                const targetPiece = isTop ? ci.attacker : ci.victim;
                const zoomDrift = 1 + Math.min(0.08, localT * 0.14);
                const panelCanvas = gl3d.renderMangaPanel(pW, boxH, Math.min(v.dpr, 2), targetPiece, mode, th);
                c.save();
                c.translate(cx, pCy);
                c.scale(zoomDrift, zoomDrift);
                c.drawImage(panelCanvas, -pW * 0.5, -boxH * 0.5, pW, boxH);
                c.restore();
              } else {
                const pieceScale = Math.min(pW, boxH) / 180;
                drawMangaPiece(c, isTop ? ci.attacker : ci.victim, cx, pCy + 10, pieceScale, false);
              }
              c.restore();

              // Re-trace panel polygon cleanly so BOTH top & bottom panels always get crisp thick black ink outlines!
              c.beginPath();
              if (isTop) {
                c.moveTo(left, top);
                c.lineTo(left + pW, top);
                c.lineTo(left + pW, midR - gap * 0.5);
                c.lineTo(left, midL - gap * 0.5);
              } else {
                c.moveTo(left, midL + gap * 0.5);
                c.lineTo(left + pW, midR + gap * 0.5);
                c.lineTo(left + pW, top + pH);
                c.lineTo(left, top + pH);
              }
              c.closePath();
              c.lineWidth = 5.0;
              c.strokeStyle = '#0a0a0e';
              c.stroke();
              c.restore();
            };

            // Panel 1 (Top: Attacker) appears immediately at t=0
            drawRealPanel(true, ci.t);
            // Panel 2 (Bottom: Victim on board) slams in second at t >= splitAt (staggered comic beat!)
            if (ci.t >= splitAt) {
              drawRealPanel(false, ci.t - splitAt);
            }
            c.restore();
          }

          // 6. Full-Width Tilted Horizontal Comic-Strip Banner (SKAK! / CHECK! / SKAKMAT!) with 3D King inside (Ref Image 6!)
          if (fx.banner && fx.banner.t >= 0) {
            const bn = fx.banner;
            const u = bn.t / bn.dur;
            const inScale = u < 0.14 ? (u / 0.14) : 1;
            const outAlpha = u > 0.78 ? Math.max(0, 1 - (u - 0.78) / 0.22) : 1;
            const stripH = bn.isMate ? Math.min(182, h * 0.26) : Math.min(156, h * 0.22);
            const skId = settings.ctSkinId || 's7';
            const th = THEMES[skId] || THEMES.s7;

            c.save();
            c.globalAlpha = outAlpha;
            c.translate(cx, cy);
            // Tilted down-right (+7.5deg) matching Ref Image 6!
            c.rotate(0.125);
            c.scale(1, Math.max(0.08, inScale));

            c.save();
            c.beginPath();
            c.rect(-w * 0.75, -stripH * 0.5, w * 1.5, stripH);
            c.clip();

            c.fillStyle = '#ffffff';
            c.fillRect(-w * 0.75, -stripH * 0.5, w * 1.5, stripH);

            // Dense crisp red-and-white radial speedlines (Ref Image 6!)
            const rays = 56;
            for (let i = 0; i < rays; i++) {
              const a0 = (i / rays) * Math.PI * 2;
              const a1 = a0 + (Math.PI * 2 / rays) * (i % 2 === 0 ? 0.56 : 0.30);
              c.fillStyle = (i % 2 === 0) ? (bn.isMate ? '#dc2626' : '#ef233c') : '#ffffff';
              c.beginPath();
              c.moveTo(0, 0);
              c.lineTo(Math.cos(a0) * w * 0.95, Math.sin(a0) * w * 0.95);
              c.lineTo(Math.cos(a1) * w * 0.95, Math.sin(a1) * w * 0.95);
              c.closePath();
              c.fill();
            }

            // Bright white center radial halo behind the threatened 3D King
            const halo = c.createRadialGradient(0, 0, 14, 0, 0, Math.min(w * 0.42, 165));
            halo.addColorStop(0, 'rgba(255,255,255,0.96)');
            halo.addColorStop(0.65, 'rgba(255,255,255,0.65)');
            halo.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = halo;
            c.fillRect(-w * 0.75, -stripH * 0.5, w * 1.5, stripH);

            // Real 3D threatened King looming inside the CHECK!/SKAK! strip!
            if (gl3d && typeof gl3d.renderMangaPanel === 'function') {
              const kW = Math.min(w * 0.55, 220), kH = stripH * 1.15;
              const kCan = gl3d.renderMangaPanel(kW, kH, Math.min(v.dpr, 2), bn.kingPiece || 'bK', 'kingCheck', th);
              c.save();
              c.rotate(-0.125);
              c.drawImage(kCan, -kW * 0.5, -kH * 0.44, kW, kH);
              c.restore();
            }

            for (const sh of bn.shards) {
              const sx = sh.rx * w * 0.45 + sh.vx * bn.t * 0.48;
              const sy = sh.ry * stripH * 0.42 + sh.vy * bn.t * 0.32;
              c.save();
              c.translate(sx, sy);
              c.rotate(sh.rot + bn.t * 6);
              c.fillStyle = sh.col;
              c.fillRect(-sh.sz * 0.5, -sh.sz * 0.35, sh.sz, sh.sz * 0.7);
              c.restore();
            }
            c.restore();

            // Thick black ink borders with crisp white outer trim
            c.strokeStyle = '#ffffff';
            c.lineWidth = 11;
            c.beginPath();
            c.moveTo(-w * 0.75, -stripH * 0.5); c.lineTo(w * 0.75, -stripH * 0.5);
            c.moveTo(-w * 0.75, stripH * 0.5);  c.lineTo(w * 0.75, stripH * 0.5);
            c.stroke();
            c.strokeStyle = '#0c0c10';
            c.lineWidth = 5.5;
            c.beginPath();
            c.moveTo(-w * 0.75, -stripH * 0.5); c.lineTo(w * 0.75, -stripH * 0.5);
            c.moveTo(-w * 0.75, stripH * 0.5);  c.lineTo(w * 0.75, stripH * 0.5);
            c.stroke();

            // Bold comic lettering angled slightly counter-clockwise like Ref Image 6!
            const popT = u < 0.16 ? (1.38 - (u / 0.16) * 0.38) : 1.0;
            c.save();
            c.rotate(-0.19);
            c.scale(popT, popT);
            const fz = Math.min(bn.isMate ? 66 : 64, w * (bn.isMate ? 0.145 : 0.175));
            drawComicWord(c, bn.text, fz, bn.isMate ? '#fde047' : '#ef233c', '#0a0a0e', {
              depth: 7,
              slant: -0.18,
              squeezeX: 0.85,
              stretchY: 1.18
            });
            c.restore();
            c.restore();
          }

          if (fx.flash) {
            const u = fx.flash.t / fx.flash.dur;
            c.save();
            c.globalAlpha = Math.max(0, 1 - u);
            c.fillStyle = fx.flash.color;
            c.fillRect(0, 0, w, h);
            c.restore();
          }
        }

        v14Register({
          id: 'catur', p: 'ct', title: 'Catur', salt: 25,
          skins: CT_SKINS,
          chapters: v14MakeChaps([
            ['Teras Pemula','Porch Rookie'],
            ['Pos Ronda','Night Watch'],
            ['Klub Kecamatan','Local Club'],
            ['Turnamen Kota','City Open'],
            ['Grandmaster','Grandmaster']
          ]),
          buildSpec(lvl) {
            const d = getDiff();
            // Always FULL 32-piece authentic chess board! Difficulty scales purely via AI depth & sharpness.
            let depth = lvl <= 10 ? 1 : (lvl <= 28 ? 2 : 3);
            let noise = lvl <= 5 ? 190 : (lvl <= 10 ? 110 : (lvl <= 20 ? 56 : (lvl <= 30 ? 26 : (lvl <= 40 ? 10 : 0))));
            let useQ = lvl >= 18;
            if (d.id === 'easy') { depth = Math.max(1, depth - 1); noise += 90; useQ = false; }
            else if (d.id === 'hard') { depth = Math.min(3, depth + (lvl <= 15 ? 1 : 0)); noise = Math.round(noise * 0.45); useQ = true; }
            else if (d.id === 'extrahard') { depth = Math.min(3, Math.max(2, depth + 1)); noise = 0; useQ = true; }
            const timeSec = Math.max(150, Math.round(300 - (lvl - 1) * 3.06));
            return { level: lvl, aiDepth: depth, aiNoise: noise, useQ, timeSec };
          },
          buildEndlessSpec() {
            return { level: 1, aiDepth: 2, aiNoise: 45, useQ: true };
          },
          safeLayout() {
            const v = this.v;
            const hudEl = document.querySelector('#view-catur .hud');
            const barEl = document.getElementById('ct-ctrl-bar');
            let hudBot = hudEl ? Math.max(62, hudEl.getBoundingClientRect().bottom) : 72;
            const tpEl = document.getElementById('hud-timer-pill');
            if (tpEl && tpEl.classList.contains('show')) {
              const tr = tpEl.getBoundingClientRect();
              if (tr.bottom > hudBot && tr.bottom < v.h * 0.4) hudBot = Math.ceil(tr.bottom);
            }
            const barTop = barEl && barEl.getBoundingClientRect().top > 100
              ? barEl.getBoundingClientRect().top
              : (v.h - 62);
            const trayH = 30;
            const topTrayY = hudBot + 8 + trayH * 0.5;
            const botTrayY = barTop - 8 - trayH * 0.5;
            const boardTop = topTrayY + trayH * 0.5 + 6;
            const boardBot = botTrayY - trayH * 0.5 - 6;
            return { hudBot, barTop, topTrayY, botTrayY, boardTop, boardBot, trayH };
          },
          initMatch() {
            const st = this.st;
            if (!gl3d) gl3d = createCatur3DGL();
            if (st.aiTimer) { clearTimeout(st.aiTimer); st.aiTimer = null; }
            const init = makeStandardBoard();
            st.board = init.b;
            st.castle = init.castle;
            st.ep = null;
            st.turn = 'w';
            st.halfMove = 0;
            st.fullMove = 1;
            st.capW = [];
            st.capB = [];
            st.selected = null;
            st.legalForSel = [];
            st.allLegal = genLegalMoves(st.board, 'w', st.castle, st.ep);
            st.lastMove = null;
            st.hintMove = null;
            st.anim = null;
            st.pendingPromo = null;
            st._endlessTransition = false;
            st._colorModalOpen = false;
            st.aiThinking = false;
            st.history = [];
            st.posCounts = {};
            st.posCounts[posKey(st.board, st.turn, st.castle, st.ep)] = 1;
            st.checkPulse = 0;
            st.shakeT = 0;
            st.shakeAmp = 0;
            if (st._mateTimer) { clearTimeout(st._mateTimer); st._mateTimer = null; }
            st._mateDelay = false;
            st._mateHold = null;
            st.knocked = null;
            ctFxReset(st);
            if (!st._keepStreak) st.streak = 0;
            st._keepStreak = false;

            if (st.mode === 'pvp') {
              st.humanCol = 'both';
              const pns = (Array.isArray(window._ctPartyNames) && window._ctPartyNames.length >= 2) ? window._ctPartyNames : ['Pemain 1', 'Pemain 2'];
              st.wName = pns[0];
              st.bName = pns[1];
              st.flipped = false;
            } else {
              const pref = settings.ctPlayColor || 'w';
              st.humanCol = pref === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : pref;
              const me = (settings.playerName || '').trim() || (settings.lang === 'en' ? 'You' : 'Kamu');
              st.wName = st.humanCol === 'w' ? me : 'Bot';
              st.bName = st.humanCol === 'b' ? me : 'Bot';
              st.flipped = (st.humanCol === 'b');
            }
            st.camYaw = st.flipped ? Math.PI : 0;
            st.targetYaw = st.camYaw;

            st.timeSec = (st.mode === 'level' || st.mode === 'daily') ? (st.spec.timeSec || 240) : 0;
            st.timeLeft = st.timeSec;
            st.lastWholeSec = Math.ceil(st.timeLeft);
            if (st.timeSec > 0) gnTimerShow(st.timeLeft, 20); else gnTimerHide();
            document.getElementById('overlay-ct-promo')?.classList.add('hidden');
            document.getElementById('overlay-ct-color')?.classList.add('hidden');
            this.syncHudAndControls();
            this.maybeScheduleAi();
          },
          onResume() {
            const st = this.st;
            if (st._pendingEndlessNext) {
              st._pendingEndlessNext = false;
              st._keepStreak = true;
              this.initMatch();
              return;
            }
            if (st.phase === 'playing' && this.isBotTurn() && !st.aiThinking && !st.anim) {
              this.maybeScheduleAi();
            }
          },
          isBotTurn() {
            const st = this.st;
            return st.mode !== 'pvp' && st.turn !== st.humanCol;
          },
          maybeScheduleAi() {
            const st = this.st;
            if (!this.isBotTurn() || st.phase !== 'playing' || st.anim || st.aiThinking) return;
            st.aiThinking = true;
            this.syncHudAndControls();
            const gId = st.matchGen;
            const delay = 260 + Math.min(200, (st.spec?.aiDepth || 2) * 55);
            st.aiTimer = setTimeout(() => {
              if (st.matchGen !== gId || activeView !== 'catur' || st.phase !== 'playing') { st.aiThinking = false; return; }
              const spec = st.spec || this.buildSpec(1);
              const d = st.mode === 'endless' ? Math.min(3, 1 + Math.floor((st.streak || 0) / 2)) : spec.aiDepth;
              const n = st.mode === 'endless' ? Math.max(0, 60 - (st.streak || 0) * 14) : spec.aiNoise;
              const aiMv = pickBestMove(st.board, st.turn, st.castle, st.ep, d, n, spec.useQ);
              st.aiThinking = false;
              if (aiMv) this.executeMove(aiMv);
            }, delay);
          },

          syncHudAndControls() {
            const st = this.st, en = settings.lang === 'en';
            const rawDiff = materialDiff(st.board);
            const myDiff = (st.mode !== 'pvp' && st.humanCol === 'b') ? -rawDiff : rawDiff;
            const diffStr = myDiff > 0 ? `+${myDiff}` : String(myDiff);
            const l1 = document.getElementById('ct-lbl-s1');
            const l2 = document.getElementById('ct-lbl-s2');
            if (l1) l1.textContent = en ? 'Moves' : 'Langkah';
            if (l2) l2.textContent = st.mode === 'endless' ? 'Streak' : (en ? 'Material' : 'Materi');
            v14Hud('catur', st.fullMove, st.mode === 'endless' ? st.streak : diffStr, false, false);
            const bUndo = document.getElementById('btn-ct-undo');
            const bFlip = document.getElementById('btn-ct-flip');
            const bCol  = document.getElementById('btn-ct-color');
            const bHint = document.getElementById('btn-ct-hint');
            if (bUndo) { bUndo.disabled = st.aiThinking || st.history.length === 0 || !!st.anim || st.phase !== 'playing' || !!st._endlessTransition; bUndo.textContent = en ? ' Undo' : ' Batal'; }
            if (bFlip) { bFlip.textContent = en ? ' Flip' : ' Putar'; bFlip.classList.toggle('on', !!st.flipped); }
            if (bCol)  { bCol.textContent = en ? ' Colors' : ' Warna'; }
            if (bHint) { bHint.disabled = st.aiThinking || st.mode === 'pvp' || this.isBotTurn() || !!st.anim || st.phase !== 'playing' || !!st._endlessTransition; bHint.textContent = en ? ' Hint' : ' Saran'; }
          },
          saveSnapshot() {
            const st = this.st;
            st.history.push({
              board: cloneBoard(st.board),
              castle: { ...st.castle },
              ep: st.ep ? { ...st.ep } : null,
              turn: st.turn,
              halfMove: st.halfMove,
              fullMove: st.fullMove,
              capW: st.capW.slice(),
              capB: st.capB.slice(),
              lastMove: st.lastMove ? { ...st.lastMove } : null,
              posCounts: { ...st.posCounts }
            });
            if (st.history.length > 60) st.history.shift();
          },
          undoMove() {
            const st = this.st;
            if (st.aiThinking || st.anim || st.phase !== 'playing' || st._endlessTransition || !st.history.length) return;
            const steps = (st.mode === 'pvp') ? 1 : (st.history.length >= 2 && !this.isBotTurn() ? 2 : 1);
            let snap = null;
            for (let i = 0; i < steps && st.history.length; i++) snap = st.history.pop();
            if (!snap) return;
            st.board = snap.board;
            st.castle = snap.castle;
            st.ep = snap.ep;
            st.turn = snap.turn;
            st.halfMove = snap.halfMove;
            st.fullMove = snap.fullMove;
            st.capW = snap.capW;
            st.capB = snap.capB;
            st.lastMove = snap.lastMove;
            st.posCounts = snap.posCounts;
            st.selected = null;
            st.legalForSel = [];
            st.hintMove = null;
            st.allLegal = genLegalMoves(st.board, st.turn, st.castle, st.ep);
            sound.playUiTap();
            this.syncHudAndControls();
            this.maybeScheduleAi();
          },
          showHint() {
            const st = this.st;
            if (st.aiThinking || st.mode === 'pvp' || this.isBotTurn() || st.anim || st.phase !== 'playing' || st._endlessTransition) return;
            const best = pickBestMove(st.board, st.turn, st.castle, st.ep, 2, 0, true);
            if (best) {
              st.hintMove = best;
              sound.playUiTap();
              const en = settings.lang === 'en';
              const moveTxt = `${FILES[best.fc]}${8 - best.fr} · ${FILES[best.tc]}${8 - best.tr}`;
              showToast(en ? `Hint: ${moveTxt}` : `Saran: ${moveTxt}`, 1600);
            }
          },
          executeMove(mv) {
            const st = this.st;
            this.saveSnapshot();
            const piece = st.board[mv.fr][mv.fc];
            const res = applyMoveRaw(st.board, st.castle, st.ep, mv);
            st.selected = null;
            st.legalForSel = [];
            st.hintMove = null;
            const dist = Math.max(Math.abs(mv.tr - mv.fr), Math.abs(mv.tc - mv.fc));
            let delay = 0;
            let dur = piece[1] === 'N' ? 0.28 : 0.22;
            let hasAnimeSeq = false;
            if (res.captured && ctFxEnabled()) {
              // Reference video rule: non-pawn captures (Knight/Bishop/Rook/Queen/King attacking OR captured) get the anime cut-in + hard-cut close-up!
              // Pawn-vs-Pawn captures stay on the steady overview board with instant SMACK!
              const isNonPawnCap = (piece[1] !== 'P') || (res.captured[1] !== 'P') || !!mv.promo;
              if (isNonPawnCap && ctFxCutIn(st, piece, res.captured)) {
                hasAnimeSeq = true;
                delay = 0.90;
                dur = 1.34;
              }
            }
            if (!delay && ctFxEnabled() && (dist >= 2 || piece[1] === 'N' || mv.castle || res.captured)) {
              const p0 = gl3d ? gl3d.project(mv.fc - 3.5, 0.35, mv.fr - 3.5) : { x: this.v.cx, y: this.v.cy };
              const p1 = gl3d ? gl3d.project(mv.tc - 3.5, 0.35, mv.tr - 3.5) : { x: this.v.cx, y: this.v.cy };
              ctFxSpeedlines(st, Math.atan2(p1.y - p0.y, p1.x - p0.x), 'streak', 0.26);
            }
            st.anim = {
              mv, piece, res, t: 0, dur, delay,
              dist, hasAnimeSeq,
              isKnight: piece[1] === 'N',
              captured: res.captured
            };
            this.syncHudAndControls();
          },
          commitAnimatedMove() {
            const st = this.st, an = st.anim;
            if (!an) return;
            st.anim = null;
            const { mv, res } = an;
            st.board = res.b;
            st.castle = res.castle;
            st.ep = res.ep;
            if (res.captured) {
              if (res.captured[0] === 'b') st.capW.push(res.captured);
              else st.capB.push(res.captured);
            }
            st.halfMove = (an.piece[1] === 'P' || res.captured) ? 0 : (st.halfMove + 1);
            if (st.turn === 'b') st.fullMove++;
            st.lastMove = { fr: mv.fr, fc: mv.fc, tr: mv.tr, tc: mv.tc };
            st.turn = opp(st.turn);
            const pk = posKey(st.board, st.turn, st.castle, st.ep);
            st.posCounts[pk] = (st.posCounts[pk] || 0) + 1;

            const pt = gl3d ? gl3d.project(mv.tc - 3.5, 0.35, mv.tr - 3.5) : { x: this.v.cx, y: this.v.cy };
            const en = settings.lang === 'en';
            const fxOn = ctFxEnabled();
            const wx = mv.tc - 3.5, wz = mv.tr - 3.5;
            const sideSign = (mv.tc >= 4 ? -1 : 1);
            if (res.captured) {
              const isNonPawnCap = (an.piece[1] !== 'P') || (res.captured[1] !== 'P') || !!mv.promo;
              const heavy = isNonPawnCap || !!an.hasAnimeSeq;
              sound.playWoodClack(heavy ? 1.28 : 1.18);
              sound.playStoneThud(heavy ? 130 : 165);
              doVibrate(heavy ? [18, 16, 20] : 15);
              v14Burst(st, pt.x, pt.y, heavy ? '#ef233c' : '#facc15', heavy ? 18 : 12);
              st.shakeT = heavy ? 0.28 : 0.16;
              st.shakeAmp = heavy ? 10.5 : 5.5;
              if (fxOn) {
                if (heavy) {
                  // Spawn flying 3D knockback of the captured victim piece so you clearly see what got smashed up close!
                  const dx = mv.tc - mv.fc, dz = mv.tr - mv.fr;
                  const dl = Math.hypot(dx, dz) || 1;
                  st.knocked = {
                    piece: res.captured,
                    x: wx, z: wz,
                    vx: (dx / dl) * 2.6,
                    vz: (dz / dl) * 2.6,
                    spin: sideSign * 8.5,
                    t: 0, dur: 0.62
                  };
                  // Keep close-up locked for 0.68s on impact & knockback, then smoothly pull back to overview!
                  if (st.camAnim && an._camSnapped) {
                    st.camAnim.hold = 0.68;
                  } else {
                    ctCamSnap(st, wx * 0.82, wz * 0.82, 0.48, sideSign * 0.42, -0.24, sideSign * 0.08, 0.68);
                  }
                  const heavyWords = ['WHAM!', 'CRACK!', 'BOOM!', 'SLASH!'];
                  const wTxt = heavyWords[Math.floor(Math.random() * heavyWords.length)];
                  ctFxImpact(st, this.v.cx, this.v.cy, true, wTxt);
                } else {
                  // Pawn-vs-Pawn capture: steady board camera + on-square SMACK! (like video 00:12)
                  const lightWords = ['SMACK!', 'POW!', 'BAM!'];
                  const wTxt = lightWords[Math.floor(Math.random() * lightWords.length)];
                  ctFxImpact(st, pt.x, pt.y, false, wTxt);
                }
              }
            } else {
              // Normal move: rock-steady board camera (ZERO camera zoom/tilt!), only crisp on-board SFX like video 00:13
              sound.playWoodClack(0.88);
              doVibrate(6);
              if (fxOn) {
                if (mv.castle) {
                  ctFxWord(st, pt.x, pt.y - 18, en ? 'CASTLE!' : 'ROKADE!', { size: 32, fill: '#fde047', dur: 0.62 });
                } else if (an.isKnight || (an.dist || 0) >= 2) {
                  const moveWords = an.isKnight ? ['FWIP!', 'HOP!'] : ['FWIP!', 'SWISH!'];
                  ctFxWord(st, pt.x, pt.y - 16, moveWords[Math.floor(Math.random() * moveWords.length)], { size: 30, fill: '#ffffff', dur: 0.50 });
                }
              }
            }

            if (mv.promo && fxOn) {
              ctFxImpact(st, this.v.cx, this.v.cy, true, en ? 'PROMOTED!' : 'PROMOSI!');
            }

            st.allLegal = genLegalMoves(st.board, st.turn, st.castle, st.ep);
            const inChk = isInCheck(st.board, st.turn);
            const isMate = inChk && st.allLegal.length === 0;
            const kPos = inChk ? findKing(st.board, st.turn) : null;
            if (inChk) {
              st.checkPulse = 1.0;
              sound.playStoneThud(isMate ? 88 : 110);
              doVibrate(isMate ? [24, 24, 32] : [16, 22, 16]);
              st.shakeT = isMate ? 0.32 : 0.20;
              st.shakeAmp = isMate ? 11 : 6.5;
              if (fxOn) {
                // Regular CHECK keeps camera steady (like video 00:07); CHECKMATE focuses clearly on the checkmated King during the hold!
                if (isMate && kPos) {
                  const kx = kPos.c - 3.5, kz = kPos.r - 3.5;
                  const ks = kPos.c >= 4 ? -1 : 1;
                  ctCamFocus(st, kx * 0.68, kz * 0.68, 0.72, ks * 0.20, -0.10, 0, 2.9);
                }
                ctFxBanner(st, isMate ? (en ? 'CHECKMATE!' : 'SKAKMAT!') : (en ? 'CHECK!' : 'SKAK!'), isMate, st.turn + 'K', (res.captured && an.hasAnimeSeq && !isMate) ? 0.55 : 0);
              } else if (kPos) {
                const kp = gl3d ? gl3d.project(kPos.c - 3.5, 1.8, kPos.r - 3.5) : { x: this.v.cx, y: this.v.cy };
                v14Pop(st, kp.x, kp.y - 12, en ? 'CHECK!' : 'SKAK!', '#ff5757');
              }
            }

            this.syncHudAndControls();

            if (st.allLegal.length === 0) {
              if (inChk) {
                st._mateDelay = true;
                const gId = st.matchGen;
                const winner = opp(st.turn);
                st._mateHold = {
                  t: 0,
                  winner,
                  kr: kPos || { r: mv.tr, c: mv.tc },
                  from: { r: mv.tr, c: mv.tc }
                };
                st._mateTimer = setTimeout(() => {
                  st._mateTimer = null;
                  st._mateDelay = false;
                  st._mateHold = null;
                  if (st.matchGen !== gId || activeView !== 'catur' || st.phase !== 'playing') return;
                  this.finishChess(winner, 'checkmate');
                }, 2850);
              } else {
                this.finishChess('draw', 'stalemate');
              }
              return;
            }
            if (isInsufficientMaterial(st.board)) { this.finishChess('draw', 'material'); return; }
            if (st.halfMove >= 100) { this.finishChess('draw', '50move'); return; }
            if (st.posCounts[pk] >= 3) { this.finishChess('draw', 'repeat'); return; }

            this.maybeScheduleAi();
          },
          finishChess(result, reason) {
            const st = this.st, en = settings.lang === 'en';
            st.pendingPromo = null;
            document.getElementById('overlay-ct-promo')?.classList.add('hidden');
            const rawDiff = materialDiff(st.board);
            const myDiff = (st.mode !== 'pvp' && st.humanCol === 'b') ? -rawDiff : rawDiff;
            const diffTxt = myDiff > 0 ? `+${myDiff}` : String(myDiff);
            const reasonTxt = {
              checkmate: en ? 'Checkmate!' : 'Skakmat!',
              stalemate: en ? 'Stalemate (Draw)' : 'Pat, Raja tak bisa melangkah (Remis)',
              material: en ? 'Insufficient material (Draw)' : 'Materi nggak cukup (Remis)',
              '50move': en ? '50-move rule (Draw)' : 'Aturan 50 langkah (Remis)',
              repeat: en ? 'Threefold repetition (Draw)' : '3× posisi sama (Remis)',
              timeout: en ? "Time's up! Judged by material score." : 'Waktu habis! Dinilai dari keunggulan materi bidak.'
            }[reason] || '';

            const el1 = document.getElementById('ct-end-lbl-1');
            const el2 = document.getElementById('ct-end-lbl-2');
            if (el1) el1.textContent = st.mode === 'endless' ? 'Streak' : (en ? 'Moves' : 'Langkah');
            if (el2) el2.textContent = st.mode === 'endless' ? (en ? 'Best' : 'Rekor') : (en ? 'Material' : 'Materi');

            if (st.mode === 'pvp') {
              const title = result === 'draw'
                ? (en ? 'DRAW!' : 'REMIS! SERI!')
                : (result === 'w' ? `${st.wName} ${en ? 'WINS!' : 'MENANG!'}` : `${st.bName} ${en ? 'WINS!' : 'MENANG!'}`);
              v14FinishMatch('catur', true, 3, `${st.fullMove}`, diffTxt, 0, title, title, reasonTxt);
              return;
            }
            const isWin = result === st.humanCol;
            if (st.mode === 'endless') {
              if (isWin) {
                st.streak = (st.streak || 0) + 1;
                if (st.streak > meta.ctEndless.best) { meta.ctEndless.best = st.streak; saveMeta(); }
                sound.playCollect(3);
                showToast(en ? `CHECKMATE! Streak ${st.streak}, Next opponent!` : `SKAKMAT! Streak ${st.streak}, Lawan berikutnya!`, 2000);
                st._keepStreak = true;
                st._pendingEndlessNext = false;
                st._endlessTransition = true;
                this.syncHudAndControls();
                const gId = st.matchGen;
                setTimeout(() => {
                  if (st.matchGen !== gId || activeView !== 'catur') return;
                  if (st.phase === 'paused') { st._pendingEndlessNext = true; return; }
                  if (st.phase === 'playing') this.initMatch();
                }, 1300);
                return;
              }
              v14FinishMatch('catur', false, 1, st.streak, meta.ctEndless.best, st.streak,
                en ? 'RUN COMPLETE!' : 'SELESAI!', en ? 'RUN COMPLETE!' : 'SELESAI!',
                `${reasonTxt} • Streak: ${st.streak}`);
              return;
            }
            gnTimerHide();
            const ctTf = st.timeSec > 0 ? (st.timeLeft / st.timeSec) : 0;
            const stars = !isWin ? 0 : (reason === 'timeout'
              ? (myDiff >= 6 ? 3 : (myDiff >= 3 ? 2 : 1))
              : ((myDiff >= 4 || ctTf >= 0.35 || st.fullMove <= 24) ? 3 : ((myDiff >= 0 || ctTf >= 0.15) ? 2 : 1)));
            const winT = reason === 'timeout' ? (en ? "TIME'S UP! YOU WIN!" : 'WAKTU HABIS! MENANG!') : (en ? 'CHECKMATE! YOU WIN!' : 'SKAKMAT! MENANG!');
            const loseT = result === 'draw' ? (en ? 'DRAW!' : 'REMIS!') : (reason === 'timeout' ? (en ? "TIME'S UP!" : 'WAKTU HABIS!') : (en ? 'CHECKMATED!' : 'KENA SKAKMAT!'));
            const sub = isWin
              ? (en ? `${reasonTxt} Won in ${st.fullMove} moves!` : `${reasonTxt} Menang dalam ${st.fullMove} langkah!`)
              : reasonTxt;
            v14FinishMatch('catur', isWin, stars, `${st.fullMove}`, diffTxt, 0, winT, loseT, sub);
          },
          openPromoPicker(moves) {
            const st = this.st;
            st.pendingPromo = moves;
            const col = st.turn;
            const map = col === 'w' ? SYM_W : SYM_B;
            document.querySelectorAll('#ct-promo-grid .ct-promo-btn').forEach(btn => {
              const pr = btn.dataset.promo;
              const ic = btn.querySelector('.ct-promo-ico');
              if (ic) ic.textContent = map[pr] || '';
            });
            document.getElementById('overlay-ct-promo')?.classList.remove('hidden');
          },
          handleSquareTap(r, c) {
            const st = this.st;
            if (st.phase !== 'playing' || st.anim || st.aiThinking || st.pendingPromo || st._endlessTransition || st._mateDelay) return;
            if (this.isBotTurn()) return;

            if (st.selected) {
              const matching = st.legalForSel.filter(m => m.tr === r && m.tc === c);
              if (matching.length > 0) {
                if (matching.length > 1 && matching[0].promo) this.openPromoPicker(matching);
                else this.executeMove(matching[0]);
                return;
              }
            }
            const p = st.board[r][c];
            if (p && p[0] === st.turn) {
              st.selected = { r, c };
              st.legalForSel = st.allLegal.filter(m => m.fr === r && m.fc === c);
              sound.playUiTap();
            } else {
              st.selected = null;
              st.legalForSel = [];
            }
          },
          fallbackBoardBox(lay) {
            const v = this.v;
            const sz = Math.min(v.w - 30, Math.max(180, lay.boardBot - lay.boardTop - 16), 420);
            return { x: v.cx - sz * 0.5, y: (lay.boardTop + lay.boardBot) * 0.5 - sz * 0.5, sz };
          },
          bindInputs() {
            const onTap = (e) => {
              if (activeView !== 'catur' || this.st.phase !== 'playing') return;
              e.preventDefault();
              sound.unlock();
              if (this.st._mateHold && this.st._mateHold.t >= 0.92) {
                const w = this.st._mateHold.winner;
                if (this.st._mateTimer) { clearTimeout(this.st._mateTimer); this.st._mateTimer = null; }
                this.st._mateDelay = false;
                this.st._mateHold = null;
                this.finishChess(w, 'checkmate');
                return;
              }
              const rect = this.canvas.getBoundingClientRect();
              const px = e.clientX - rect.left, py = e.clientY - rect.top;
              let sq = null;
              if (gl3d) {
                sq = gl3d.pickSquare(px, py, this.st);
              } else {
                const lay = this.safeLayout();
                const b = this.fallbackBoardBox(lay);
                const cell = b.sz / 8;
                const sc = Math.floor((px - b.x) / cell), sr = Math.floor((py - b.y) / cell);
                if (sr >= 0 && sr < 8 && sc >= 0 && sc < 8) {
                  sq = this.st.flipped ? { r: 7 - sr, c: 7 - sc } : { r: sr, c: sc };
                }
              }
              if (sq) this.handleSquareTap(sq.r, sq.c);
            };
            this.canvas.addEventListener('pointerdown', onTap, { passive: false });

            document.getElementById('btn-ct-undo')?.addEventListener('click', () => { sound.unlock(); this.undoMove(); });
            document.getElementById('btn-ct-flip')?.addEventListener('click', () => {
              sound.unlock(); sound.playUiTap();
              this.st.flipped = !this.st.flipped;
              this.st.targetYaw = this.st.flipped ? Math.PI : 0;
              this.syncHudAndControls();
            });
            document.getElementById('btn-ct-color')?.addEventListener('click', () => {
              sound.unlock(); sound.playUiTap();
              this.st._colorModalOpen = true;
              renderColorModalGrid();
              document.getElementById('overlay-ct-color')?.classList.remove('hidden');
            });
            document.getElementById('btn-ct-color-done')?.addEventListener('click', () => {
              sound.unlock(); sound.playUiTap();
              this.st._colorModalOpen = false;
              document.getElementById('overlay-ct-color')?.classList.add('hidden');
            });
            document.getElementById('btn-ct-hint')?.addEventListener('click', () => { sound.unlock(); this.showHint(); });

            document.querySelectorAll('[data-ctside]').forEach(btn => {
              btn.addEventListener('click', () => {
                sound.unlock(); sound.playUiTap();
                settings.ctPlayColor = btn.dataset.ctside || 'w';
                saveSettings();
                syncSideAndCamUI();
                if (activeView === 'catur' && this.st.mode !== 'pvp' && this.st.fullMove === 1 && this.st.history.length === 0) {
                  this.initMatch();
                } else if (activeView === 'catur' && this.st.mode !== 'pvp') {
                  showToast(settings.lang === 'en' ? 'Applies on next match / restart!' : 'Berlaku di main berikutnya / ulang!', 1700);
                }
              });
            });
            document.querySelectorAll('[data-ctcam]').forEach(btn => {
              btn.addEventListener('click', () => {
                sound.unlock(); sound.playUiTap();
                settings.ctCamMode = btn.dataset.ctcam || '3d';
                saveSettings();
                syncSideAndCamUI();
              });
            });
            document.querySelectorAll('[data-ctfx]').forEach(btn => {
              btn.addEventListener('click', () => {
                sound.unlock(); sound.playUiTap();
                settings.ctComicFx = (btn.dataset.ctfx !== 'off');
                if (window.MangaFX) window.MangaFX.setGame('catur', settings.ctComicFx);
                saveSettings();
                syncSideAndCamUI();
              });
            });

            document.querySelectorAll('#ct-promo-grid .ct-promo-btn').forEach(btn => {
              btn.addEventListener('click', () => {
                sound.unlock();
                const pr = btn.dataset.promo;
                const list = this.st.pendingPromo;
                this.st.pendingPromo = null;
                document.getElementById('overlay-ct-promo')?.classList.add('hidden');
                if (this.st.phase !== 'playing' || !list) return;
                const chosen = list.find(m => m.promo === pr) || list[0];
                if (chosen) this.executeMove(chosen);
              });
            });
            syncSideAndCamUI();
          },
          update(dt) {
            const st = this.st;
            if (st.phase !== 'playing') return;
            st.time += dt;
            if (st.timeSec > 0 && !st._colorModalOpen) {
              st.timeLeft -= dt;
              const nw = gnTickBeep(st.lastWholeSec, st.timeLeft);
              if (nw !== st.lastWholeSec) { st.lastWholeSec = nw; gnTimerShow(st.timeLeft, 20); }
              if (st.timeLeft <= 0) {
                st.timeLeft = 0;
                if (st.aiTimer) { clearTimeout(st.aiTimer); st.aiTimer = null; }
                st.aiThinking = false; st.anim = null;
                gnTimerHide();
                const rawDiff = materialDiff(st.board);
                const myDiff = (st.humanCol === 'b') ? -rawDiff : rawDiff;
                const res = myDiff > 0 ? st.humanCol : (myDiff < 0 ? opp(st.humanCol) : 'draw');
                this.finishChess(res, 'timeout');
                return;
              }
            }
            const target = st.flipped ? Math.PI : 0;
            const diff = target - (st.camYaw || 0);
            st.camYaw = (st.camYaw || 0) + diff * Math.min(1, dt * 10);
            if (Math.abs(target - st.camYaw) < 0.004) st.camYaw = target;

            if (st.checkPulse > 0) st.checkPulse = Math.max(0, st.checkPulse - dt * 0.6);
            if (st.shakeT > 0) st.shakeT = Math.max(0, st.shakeT - dt);
            if (st.anim) {
              st.anim.t += dt;
              // The instant the 2-panel manga page ends, HARD-CUT camera into close-up BEFORE the attack lands,
              // so the player clearly watches the attacker charge/leap into the standing victim up close!
              if (st.anim.hasAnimeSeq && !st.anim._camSnapped && st.anim.t >= (st.anim.delay || 0)) {
                st.anim._camSnapped = true;
                const mv = st.anim.mv;
                const wx = mv.tc - 3.5, wz = mv.tr - 3.5;
                const sideSign = (mv.tc >= 4 ? -1 : 1);
                ctCamSnap(st, wx * 0.82, wz * 0.82, 0.48, sideSign * 0.42, -0.24, sideSign * 0.08, 1.15);
                ctFxSpeedlines(st, Math.atan2(mv.tr - mv.fr, mv.tc - mv.fc), 'streak', 0.38);
              }
              if (st.anim.t >= st.anim.dur) this.commitAnimatedMove();
            }
            ctFxUpdate(st, dt);
            v14TickFx(st, dt);
          },
          render() {
            const c = this.ctx, v = this.v, st = this.st;
            const skId = settings.ctSkinId || 's7';
            const th = THEMES[skId] || THEMES.s7;
            const lay = this.safeLayout();
            const kingInChk = (st.board && isInCheck(st.board, st.turn)) ? findKing(st.board, st.turn) : null;
            const useMangaLook = !!th.mangaPalette;

            c.save();
            c.scale(v.dpr, v.dpr);

            if (st.shakeT > 0) {
              const s = st.shakeAmp * (st.shakeT / 0.18);
              c.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
            }
            const hasRoll = st.camAnim && Math.abs(st.camAnim.roll || 0) > 0.001;
            if (hasRoll) {
              c.save();
              c.translate(v.cx, v.cy);
              c.rotate(st.camAnim.roll);
              c.translate(-v.cx, -v.cy);
            }

            // Full-Screen Backdrop: Authentic Manga Ben-Day Halftone Paper when Comic FX is ON, else Warm Wood Table
            if (useMangaLook) {
              drawMangaBackdrop(c, v.w, v.h);
            } else {
              const w = v.w, h = v.h;
              const ctBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('catur') : 'tikar';
              const woodPal = ctBgId === 'posronda'
                ? ['#4a2c18', '#361f10', '#1f1108']
                : (ctBgId === 'warkop' ? ['#663d22', '#4d2c16', '#2b160a']
                : (ctBgId === 'joglo' ? ['#784828', '#59331a', '#331b0b']
                : (ctBgId === 'keraton' ? ['#593822', '#3f2615', '#24140a']
                : ['#5e371e', '#472814', '#291509'])));

              const tblG = c.createLinearGradient(0, 0, 0, h);
              tblG.addColorStop(0, woodPal[0]);
              tblG.addColorStop(0.5, woodPal[1]);
              tblG.addColorStop(1, woodPal[2]);
              c.fillStyle = tblG;
              c.fillRect(0, 0, w, h);

              // Horizontal wooden plank lines & subtle wood grain across entire screen
              c.strokeStyle = 'rgba(24, 12, 4, 0.36)';
              c.lineWidth = 1.5;
              for (let py = 34; py < h; py += 42) {
                c.beginPath();
                c.moveTo(0, py);
                c.lineTo(w, py);
                c.stroke();
              }
              c.strokeStyle = 'rgba(255, 214, 158, 0.06)';
              c.lineWidth = 1.1;
              for (let gy = 14; gy < h; gy += 42) {
                c.beginPath();
                c.moveTo(0, gy);
                c.lineTo(w, gy);
                c.stroke();
              }

              // Soft warm overhead light pool centered on the chessboard so black pieces stay crisp
              const pool = c.createRadialGradient(w * 0.5, (lay.boardTop + lay.boardBot) * 0.5, 30, w * 0.5, (lay.boardTop + lay.boardBot) * 0.5, Math.max(w, h) * 0.56);
              pool.addColorStop(0, 'rgba(255, 232, 180, 0.22)');
              pool.addColorStop(0.65, 'rgba(255, 214, 150, 0.07)');
              pool.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
              c.fillStyle = pool;
              c.fillRect(0, 0, w, h);
            }

            if (gl3d) {
              gl3d.renderScene(v.w, v.h, v.dpr, lay.boardTop, lay.boardBot, st, th, kingInChk);
              c.drawImage(gl3d.canvas, 0, 0, v.w, v.h);

              const nearSide = Math.cos(st.camYaw || 0) >= 0;
              c.fillStyle = useMangaLook ? '#111115' : 'rgba(255, 240, 206, 0.86)';
              c.font = '900 10px GNWMarks,"Zen Maru Gothic", sans-serif';
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              for (let i = 0; i < 8; i++) {
                const fp = gl3d.project(i - 3.5, 0.03, nearSide ? 4.30 : -4.30);
                c.fillText(FILES[i], fp.x, fp.y);
                const rp = gl3d.project(nearSide ? -4.32 : 4.32, 0.03, i - 3.5);
                c.fillText(String(8 - i), rp.x, rp.y);
              }

              if (st.hintMove) {
                const pf = gl3d.project(st.hintMove.fc - 3.5, 0.25, st.hintMove.fr - 3.5);
                const pt = gl3d.project(st.hintMove.tc - 3.5, 0.25, st.hintMove.tr - 3.5);
                const ang = Math.atan2(pt.y - pf.y, pt.x - pf.x);
                c.save();
                c.strokeStyle = 'rgba(250, 204, 21, 0.94)';
                c.fillStyle = 'rgba(250, 204, 21, 0.96)';
                c.lineWidth = 5;
                c.lineCap = 'round';
                c.beginPath(); c.moveTo(pf.x, pf.y); c.lineTo(pt.x - Math.cos(ang)*10, pt.y - Math.sin(ang)*10); c.stroke();
                c.beginPath();
                c.moveTo(pt.x, pt.y);
                c.lineTo(pt.x - Math.cos(ang - 0.52)*15, pt.y - Math.sin(ang - 0.52)*15);
                c.lineTo(pt.x - Math.cos(ang + 0.52)*15, pt.y - Math.sin(ang + 0.52)*15);
                c.closePath(); c.fill();
                c.restore();
              }
            } else {
              if (!(window.GN_NB && window.GN_NB.drawCover(c, 'tbl_felt', v.w, v.h, 1))) {
                c.fillStyle = th.bgB;
                c.fillRect(0, 0, v.w, v.h);
              }
              const b = this.fallbackBoardBox(lay), cell = b.sz / 8;
              c.fillStyle = th.frameTop;
              c.fillRect(b.x - 8, b.y - 8, b.sz + 16, b.sz + 16);
              for (let sr = 0; sr < 8; sr++) {
                for (let sc = 0; sc < 8; sc++) {
                  const r = st.flipped ? 7 - sr : sr, col = st.flipped ? 7 - sc : sc;
                  c.fillStyle = ((r + col) & 1) === 0 ? th.light : th.dark;
                  c.fillRect(b.x + sc * cell, b.y + sr * cell, cell, cell);
                  const p = st.board[r][col];
                  if (p) {
                    c.fillStyle = p[0] === 'w' ? '#ffffff' : '#1b1410';
                    c.font = `700 ${Math.round(cell * 0.72)}px GNWMarks,serif`;
                    c.textAlign = 'center'; c.textBaseline = 'middle';
                    c.fillText((p[0] === 'w' ? SYM_W : SYM_B)[p[1]], b.x + (sc + 0.5) * cell, b.y + (sr + 0.52) * cell);
                  }
                }
              }
            }

            if (hasRoll) c.restore();

            // Top & Bottom Player Status + Captured Piece Trays (STRICTLY inside safe non-overlapping slots!)
            const en = settings.lang === 'en';
            const topIsBlack = !st.flipped;
            const topName = topIsBlack ? st.bName : st.wName;
            const botName = topIsBlack ? st.wName : st.bName;
            const topCol = topIsBlack ? 'b' : 'w';
            const botCol = topIsBlack ? 'w' : 'b';
            const topCaps = topIsBlack ? st.capB : st.capW;
            const botCaps = topIsBlack ? st.capW : st.capB;
            const mat = materialDiff(st.board);
            const topAdv = topCol === 'w' ? mat : -mat;
            const botAdv = botCol === 'w' ? mat : -mat;

            const drawTray = (yPos, name, pCol, caps, adv, isTurn) => {
              const barW = Math.min(v.w - 22, 430);
              const bx = v.cx - barW * 0.5, bh = lay.trayH;
              c.save();
              if (useMangaLook) {
                c.fillStyle = '#0c0c10';
                c.beginPath(); c.roundRect(bx + 3, yPos - bh * 0.5 + 3, barW, bh, 6); c.fill();
                c.fillStyle = isTurn ? '#111115' : '#ffffff';
                c.strokeStyle = '#0c0c10';
                c.lineWidth = 2.4;
                c.beginPath(); c.roundRect(bx, yPos - bh * 0.5, barW, bh, 6); c.fill(); c.stroke();

                c.fillStyle = pCol === 'w' ? '#ffffff' : '#141418';
                c.strokeStyle = isTurn ? '#ffffff' : '#0c0c10';
                c.lineWidth = 2;
                c.beginPath(); c.arc(bx + 15, yPos, 6.2, 0, Math.PI * 2); c.fill(); c.stroke();

                c.fillStyle = isTurn ? '#ffffff' : '#111115';
                c.font = '900 12px GNWMarks,"Zen Maru Gothic", sans-serif';
                c.textAlign = 'left'; c.textBaseline = 'middle';
                const isBotSide = st.mode !== 'pvp' && pCol !== st.humanCol;
                const tag = isTurn
                  ? (isBotSide ? (en ? '• Thinking' : '• Mikir...') : (en ? '• Your move' : '• Giliranmu'))
                  : '';
                c.fillText(`${name} ${tag}`.trim(), bx + 28, yPos + 0.5);

                const capStr = caps.map(p => (p[0] === 'w' ? SYM_W[p[1]] : SYM_B[p[1]])).join('');
                const advStr = adv > 0 ? ` +${adv}` : '';
                c.fillStyle = isTurn ? '#fde047' : '#ef233c';
                c.font = '900 12.5px GNWMarks,"Zen Maru Gothic", sans-serif';
                c.textAlign = 'right';
                c.fillText((capStr + advStr).slice(-14), bx + barW - 10, yPos + 0.5);
              } else {
                c.fillStyle = isTurn ? 'rgba(64, 38, 18, 0.92)' : 'rgba(26, 16, 10, 0.84)';
                c.strokeStyle = isTurn ? '#fde047' : 'rgba(248, 224, 176, 0.28)';
                c.lineWidth = isTurn ? 2 : 1.2;
                c.beginPath(); c.roundRect(bx, yPos - bh * 0.5, barW, bh, 11); c.fill(); c.stroke();

                c.fillStyle = pCol === 'w' ? th.wFill : th.bFill;
                c.strokeStyle = pCol === 'w' ? '#3d2817' : '#fde68a';
                c.lineWidth = 1.6;
                c.beginPath(); c.arc(bx + 15, yPos, 6.5, 0, Math.PI * 2); c.fill(); c.stroke();

                c.fillStyle = isTurn ? '#fde047' : '#f8efd9';
                c.font = '900 12px GNWMarks,"Zen Maru Gothic", sans-serif';
                c.textAlign = 'left'; c.textBaseline = 'middle';
                const tag = isTurn
                  ? (st.aiThinking && this.isBotTurn() ? (en ? 'Thinking...' : 'Berpikir...') : (en ? '• Turn' : '• Giliran'))
                  : '';
                c.fillText(`${name} ${tag}`.trim(), bx + 28, yPos + 0.5);

                const capStr = caps.map(p => (p[0] === 'w' ? SYM_W[p[1]] : SYM_B[p[1]])).join('');
                const advStr = adv > 0 ? ` +${adv}` : '';
                c.fillStyle = '#fde68a';
                c.font = '700 12.5px GNWMarks,"Zen Maru Gothic", sans-serif';
                c.textAlign = 'right';
                c.fillText((capStr + advStr).slice(-14), bx + barW - 10, yPos + 0.5);
              }
              c.restore();
            };

            drawTray(lay.topTrayY, topName, topCol, topCaps, topAdv, st.turn === topCol);
            drawTray(lay.botTrayY, botName, botCol, botCaps, botAdv, st.turn === botCol);

            v14DrawFx(c, st);
            ctFxRender(c, v, st);
            c.restore();
          }
        });
      })();


            if (window._gnMarkGameReady) window._gnMarkGameReady('catur');
})();
