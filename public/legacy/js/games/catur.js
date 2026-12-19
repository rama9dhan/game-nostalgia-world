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
          s6: { nameId: 'Hitam & Putih', nameEn: 'Black & White', light: '#f5f5f5', dark: '#1c1c20', frameTop: '#141417', frameEdge: '#08080a', inlay: '#e4e4e7', bgA: '#232329', bgB: '#0c0c0f', wFill: '#ffffff', bFill: '#18181b', grain: 0.18, spec: 0.56 }
        };
        const THEME_ORDER = ['s0', 's1', 's2', 's3', 's4', 's5', 's6'];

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
        const SYM_W = { K:'♔', Q:'♕', R:'♖', B:'♗', N:'♘', P:'♙' };
        const SYM_B = { K:'♚', Q:'♛', R:'♜', B:'♝', N:'♞', P:'♟' };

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
            void main() {
              vec3 col = uColor;
              if (uFlat > 0.5) {
                gl_FragColor = vec4(col, uAlpha);
                return;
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
              vec3 N = normalize(vWNorm);
              vec3 V = normalize(uCamPos - vWPos);
              vec3 L1 = normalize(vec3(5.2, 12.0, 6.8));
              vec3 L2 = normalize(vec3(-6.5, 5.5, -5.0));
              float d1 = max(dot(N, L1), 0.0);
              float d2 = max(dot(N, L2), 0.0);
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
            uMitre: gl.getUniformLocation(prog, 'uMitre')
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

          function drawMesh(mesh, model, rgb, alpha, spec, grain, flat, mitre) {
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
            gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
          }

          function computeCamera(w, h, safeTop, safeBot, yaw, camMode) {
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
            const ey = Math.sin(pitch) * dist, er = Math.cos(pitch) * dist;
            const ex = Math.sin(yaw) * er, ez = Math.cos(yaw) * er;
            const V = mat4.lookAt(ex, ey, ez, 0, -0.08, 0);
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

              const cam = computeCamera(w, h, safeTop, safeBot, st.camYaw || 0, settings.ctCamMode || '3d');
              curVP = cam.VP;
              curInvVP = cam.invVP;

              gl.useProgram(prog);
              gl.uniformMatrix4fv(loc.uVP, false, cam.VP);
              gl.uniform3fv(loc.uCamPos, cam.camPos);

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
                const u = Math.min(1, an.t / an.dur);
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
                drawMesh(meshes[t] || meshes.P, m, isW ? cW : cB, 1.0, isW ? th.spec : th.spec + 0.16, 0.25, false, t === 'B');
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
                const u = Math.min(1, an.t / an.dur);
                const ease = u < 0.5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2) / 2;
                const ax = (an.mv.fc + (an.mv.tc - an.mv.fc) * ease) - 3.5;
                const az = (an.mv.fr + (an.mv.tr - an.mv.fr) * ease) - 3.5;
                const lift = Math.sin(u * Math.PI) * (an.isKnight ? 1.15 : 0.42);
                drawPiece(an.piece, ax, lift, az);
              }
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
          document.querySelectorAll('[data-ctside]').forEach(b => b.classList.toggle('active', b.dataset.ctside === side));
          document.querySelectorAll('[data-ctcam]').forEach(b => b.classList.toggle('active', b.dataset.ctcam === cam));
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
            if (bUndo) { bUndo.disabled = st.aiThinking || st.history.length === 0 || !!st.anim || st.phase !== 'playing' || !!st._endlessTransition; bUndo.textContent = en ? '↺ Undo' : '↺ Batal'; }
            if (bFlip) { bFlip.textContent = en ? '⇅ Flip' : '⇅ Putar'; bFlip.classList.toggle('on', !!st.flipped); }
            if (bCol)  { bCol.textContent = en ? '◐ Colors' : '◐ Warna'; }
            if (bHint) { bHint.disabled = st.aiThinking || st.mode === 'pvp' || this.isBotTurn() || !!st.anim || st.phase !== 'playing' || !!st._endlessTransition; bHint.textContent = en ? '✦ Hint' : '✦ Saran'; }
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
              const moveTxt = `${FILES[best.fc]}${8 - best.fr} → ${FILES[best.tc]}${8 - best.tr}`;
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
            st.anim = {
              mv, piece, res, t: 0, dur: piece[1] === 'N' ? 0.28 : 0.22,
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
            if (res.captured) {
              sound.playWoodClack(1.18);
              sound.playStoneThud(160);
              doVibrate(15);
              v14Burst(st, pt.x, pt.y, '#facc15', 14);
              st.shakeT = 0.14; st.shakeAmp = 4;
            } else {
              sound.playWoodClack(0.88);
              doVibrate(6);
            }

            st.allLegal = genLegalMoves(st.board, st.turn, st.castle, st.ep);
            const inChk = isInCheck(st.board, st.turn);
            if (inChk) {
              st.checkPulse = 1.0;
              sound.playStoneThud(110);
              doVibrate([16, 22, 16]);
              st.shakeT = 0.18; st.shakeAmp = 5;
              const k = findKing(st.board, st.turn);
              if (k) {
                const kp = gl3d ? gl3d.project(k.c - 3.5, 1.8, k.r - 3.5) : { x: this.v.cx, y: this.v.cy };
                v14Pop(st, kp.x, kp.y - 12, settings.lang === 'en' ? 'CHECK!' : 'SKAK!', '#ff5757');
              }
            }

            this.syncHudAndControls();

            if (st.allLegal.length === 0) {
              if (inChk) this.finishChess(opp(st.turn), 'checkmate');
              else this.finishChess('draw', 'stalemate');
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
              if (ic) ic.textContent = map[pr] || '♕';
            });
            document.getElementById('overlay-ct-promo')?.classList.remove('hidden');
          },
          handleSquareTap(r, c) {
            const st = this.st;
            if (st.phase !== 'playing' || st.anim || st.aiThinking || st.pendingPromo || st._endlessTransition) return;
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
              if (st.anim.t >= st.anim.dur) this.commitAnimatedMove();
            }
            v14TickFx(st, dt);
          },
          render() {
            const c = this.ctx, v = this.v, st = this.st;
            const skId = settings.ctSkinId || 's0';
            const th = THEMES[skId] || THEMES.s0;
            const lay = this.safeLayout();
            const kingInChk = (st.board && isInCheck(st.board, st.turn)) ? findKing(st.board, st.turn) : null;

            c.save();
            c.scale(v.dpr, v.dpr);

            if (st.shakeT > 0) {
              const s = st.shakeAmp * (st.shakeT / 0.18);
              c.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
            }

            // Full-Screen Warm Brown Lined Wood Table Backdrop (Matching Lower Wood Texture)
            {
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
              c.fillStyle = 'rgba(255, 240, 206, 0.86)';
              c.font = '900 10px "Zen Maru Gothic", sans-serif';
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
                    c.font = `700 ${Math.round(cell * 0.72)}px serif`;
                    c.textAlign = 'center'; c.textBaseline = 'middle';
                    c.fillText((p[0] === 'w' ? SYM_W : SYM_B)[p[1]], b.x + (sc + 0.5) * cell, b.y + (sr + 0.52) * cell);
                  }
                }
              }
            }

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
              c.fillStyle = isTurn ? 'rgba(64, 38, 18, 0.92)' : 'rgba(26, 16, 10, 0.84)';
              c.strokeStyle = isTurn ? '#fde047' : 'rgba(248, 224, 176, 0.28)';
              c.lineWidth = isTurn ? 2 : 1.2;
              c.beginPath(); c.roundRect(bx, yPos - bh * 0.5, barW, bh, 11); c.fill(); c.stroke();

              c.fillStyle = pCol === 'w' ? th.wFill : th.bFill;
              c.strokeStyle = pCol === 'w' ? '#3d2817' : '#fde68a';
              c.lineWidth = 1.6;
              c.beginPath(); c.arc(bx + 15, yPos, 6.5, 0, Math.PI * 2); c.fill(); c.stroke();

              c.fillStyle = isTurn ? '#fde047' : '#f8efd9';
              c.font = '900 12px "Zen Maru Gothic", sans-serif';
              c.textAlign = 'left'; c.textBaseline = 'middle';
              const tag = isTurn
                ? (st.aiThinking && this.isBotTurn() ? (en ? 'Thinking...' : 'Berpikir...') : (en ? '• Turn' : '• Giliran'))
                : '';
              c.fillText(`${name} ${tag}`.trim(), bx + 28, yPos + 0.5);

              const capStr = caps.map(p => (p[0] === 'w' ? SYM_W[p[1]] : SYM_B[p[1]])).join('');
              const advStr = adv > 0 ? ` +${adv}` : '';
              c.fillStyle = '#fde68a';
              c.font = '700 12.5px "Zen Maru Gothic", sans-serif';
              c.textAlign = 'right';
              c.fillText((capStr + advStr).slice(-14), bx + barW - 10, yPos + 0.5);
              c.restore();
            };

            drawTray(lay.topTrayY, topName, topCol, topCaps, topAdv, st.turn === topCol);
            drawTray(lay.botTrayY, botName, botCol, botCaps, botAdv, st.turn === botCol);

            v14DrawFx(c, st);
            c.restore();
          }
        });
      })();


            if (window._gnMarkGameReady) window._gnMarkGameReady('catur');
})();
