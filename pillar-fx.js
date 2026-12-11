/* pillar-fx.js — large cinematic sci-fi scenes for the seven YAS71 pillar pages.
   Each page gets: (1) a full-width animated canvas scene built around that pillar's
   real content, (2) a big 7X orbit map, (3) a live telemetry panel.
   Mount: <div id="fxMount" data-pillar="connect|enterprise|rabadan|flow|cybersecurity|govern|proof"> */
(() => {
    const mount = document.getElementById('fxMount');
    if (!mount) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TAU = Math.PI * 2;
    const MONO = 'ui-monospace,SFMono-Regular,Menlo,monospace';
    const CL = { cy: '158,231,255', am: '255,211,122', gr: '74,222,128', rd: '255,123,123', or: '255,150,90', wh: '255,255,255' };
    const rgba = (c, a) => `rgba(${c},${a})`;

    const PILLARS = [
        ['connect', 'CONNECT', 'pillar-connect.html'],
        ['enterprise', 'ENTERPRISE', 'pillar-enterprise.html'],
        ['rabadan', 'RABADAN', 'pillar-rabadan.html'],
        ['flow', 'FLOW', 'pillar-flow.html'],
        ['cybersecurity', 'CYBERSECURITY', 'pillar-cybersecurity.html'],
        ['govern', 'GOVERN', 'pillar-govern.html'],
        ['proof', 'PROOF', 'pillar-proof.html']
    ];
    const key = mount.dataset.pillar || '';
    const cur = Math.max(0, PILLARS.findIndex((p) => p[0] === key));

    /* ------------------------------------------------------------------ helpers */
    const ez = (p) => (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    const lerp = (a, b, k) => a + (b - a) * k;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
    const bez = (p0, pc, p1, t) => { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * pc[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * pc[1] + t * t * p1[1]]; };
    const polyAt = (pts, u) => {
        u = clamp(u, 0, 1);
        const L = []; let T = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(d); T += d; }
        let m = u * T;
        for (let i = 0; i < L.length; i++) {
            if (m <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, m / L[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }
            m -= L[i];
        }
        return pts[pts.length - 1];
    };
    const txt = (c, s, x, y, size, col, al = 'center', a = 1, wt = 500) => {
        c.save(); c.font = `${wt} ${size}px ${MONO}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = rgba(col, a); c.fillText(s, x, y); c.restore();
    };
    const glow = (c, x, y, r, col, a = 1) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(col, .9 * a)); g.addColorStop(.35, rgba(col, .35 * a)); g.addColorStop(1, rgba(col, 0));
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    };
    const line = (c, x1, y1, x2, y2, col, a, wd = 1, dash, off) => {
        c.save(); c.strokeStyle = rgba(col, a); c.lineWidth = wd; if (dash) { c.setLineDash(dash); c.lineDashOffset = off || 0; }
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
    };
    const curve = (c, p0, pc, p1, col, a, wd = 1, dash, off) => {
        c.save(); c.strokeStyle = rgba(col, a); c.lineWidth = wd; if (dash) { c.setLineDash(dash); c.lineDashOffset = off || 0; }
        c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(pc[0], pc[1], p1[0], p1[1]); c.stroke(); c.restore();
    };
    const ring = (c, x, y, r, col, a, wd = 1, dash, off) => {
        c.save(); c.strokeStyle = rgba(col, a); c.lineWidth = wd; if (dash) { c.setLineDash(dash); c.lineDashOffset = off || 0; }
        c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore();
    };
    const hex = (c, x, y, r, rot = 0) => {
        c.beginPath(); for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; i ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath();
    };
    const dot = (c, x, y, r, col) => { glow(c, x, y, r * 3.2, col, .9); c.fillStyle = rgba(CL.wh, .95); c.beginPath(); c.arc(x, y, r * .55, 0, TAU); c.fill(); };

    const drone = (c, x, y, s, t, col, seed = 0) => {
        c.save(); c.translate(x, y); c.scale(s, s);
        glow(c, 0, 4, 46, col, .22);
        const arms = [[-36, -20], [36, -20], [-36, 20], [36, 20]];
        c.lineCap = 'round';
        arms.forEach(([ax, ay]) => {
            c.strokeStyle = rgba(col, .9); c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(ax, ay); c.stroke();
            c.strokeStyle = rgba(col, .35); c.lineWidth = 1; c.setLineDash([5, 4]); c.beginPath(); c.ellipse(ax, ay, 19, 6.5, 0, 0, TAU); c.stroke(); c.setLineDash([]);
            const a = t * .05 + seed + ax; c.strokeStyle = rgba(col, .75); c.beginPath();
            c.moveTo(ax - Math.cos(a) * 17, ay - Math.sin(a) * 5.5); c.lineTo(ax + Math.cos(a) * 17, ay + Math.sin(a) * 5.5); c.stroke();
        });
        c.fillStyle = '#0b0d10'; c.strokeStyle = rgba(col, 1); c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(0, -22); c.lineTo(14, -4); c.lineTo(10, 18); c.lineTo(-10, 18); c.lineTo(-14, -4); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = rgba(col, .9); c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill();
        c.fillStyle = rgba(col, .5 + .4 * Math.sin(t * .006 + seed)); c.fillRect(-4, 12, 8, 2);
        c.restore();
    };

    /* HUD corner brackets + faint grid on every scene */
    const hudBase = (c, w, h, t) => {
        c.save(); c.strokeStyle = rgba(CL.cy, .045); c.lineWidth = 1;
        const g = 48, off = (t * .01) % g;
        for (let x = -off; x < w; x += g) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
        for (let y = 0; y < h; y += g) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        c.restore();
        c.strokeStyle = rgba(CL.cy, .7); c.lineWidth = 1.5; const m = 14, L = 22;
        [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(([x, y, sx, sy]) => {
            c.beginPath(); c.moveTo(x, y + L * sy); c.lineTo(x, y); c.lineTo(x + L * sx, y); c.stroke();
        });
    };

    /* ------------------------------------------------------------------ SCENES */
    const scenes = {};

    /* 01 CONNECT — legacy racks -> adapter portal -> agents */
    scenes.connect = () => {
        const ps = []; let last = 0, lt = 0;
        const stages = ['DISCOVER', 'MAP · INTERLINK', 'QUALIFY', 'APPROVE'];
        return (c, w, h, t) => {
            const dt = Math.min(60, t - lt); lt = t;
            const s = clamp(w / 1000, .62, 1.1), px = w * .5, py = h * .5, R = Math.min(h * .3, w * .17);
            const ys = [.22, .5, .78];
            const act = Math.floor(t / 2400) % 4;
            if (t - last > 240) { last = t; ps.push({ i: Math.floor(Math.random() * 3), p: 0, d: 0 }); }
            // legacy racks
            ys.forEach((y, i) => {
                const x = w * .1, yy = h * y, bw = 118 * s, bh = 74 * s;
                glow(c, x, yy, 90 * s, CL.am, .12);
                c.fillStyle = '#100d08'; c.strokeStyle = rgba(CL.am, .75); c.lineWidth = 1.4; rr(c, x - bw / 2, yy - bh / 2, bw, bh, 6); c.fill(); c.stroke();
                for (let r = 0; r < 4; r++) {
                    const ry = yy - bh / 2 + 10 * s + r * 15 * s;
                    line(c, x - bw / 2 + 8 * s, ry, x + bw / 2 - 26 * s, ry, CL.am, .35, 1.4);
                    c.fillStyle = rgba(Math.sin(t * .004 + i * 3 + r * 2) > 0 ? CL.gr : CL.am, .9); c.beginPath(); c.arc(x + bw / 2 - 14 * s, ry, 2.4 * s, 0, TAU); c.fill();
                }
                txt(c, ['ERP', 'CRM', 'DATABASE'][i], x, yy + bh / 2 + 16 * s, 11 * s + 1, CL.am);
            });
            txt(c, 'YOUR EXISTING SYSTEMS', w * .1, h * .06, 11 * s + 1, CL.am, 'center', .8);
            // streams
            ys.forEach((y, i) => {
                const a = [w * .1 + 62 * s, h * y], m = [px - R, py + (y - .5) * R * .7];
                curve(c, a, [px - R * 1.6, h * y], m, CL.am, .35, 1.2, [5, 6], -t * .03);
                const b = [px + R, py + (y - .5) * R * .7], e = [w * .9 - 52 * s, h * y];
                curve(c, b, [px + R * 1.6, h * y], e, CL.cy, .35, 1.2, [5, 6], -t * .03);
            });
            // agents
            ys.forEach((y, i) => {
                drone(c, w * .9, h * y + Math.sin(t * .002 + i) * 5, .78 * s, t, CL.cy, i);
                txt(c, 'AGENT ' + (i + 1), w * .9, h * y + 44 * s, 10 * s + 1, CL.cy);
            });
            txt(c, 'AGENTS + WORKFLOWS', w * .9, h * .06, 11 * s + 1, CL.cy, 'center', .8);
            // portal
            c.save(); c.translate(px, py);
            glow(c, 0, 0, R * 1.9, CL.cy, .16);
            c.save(); c.rotate(t * .00022); ring(c, 0, 0, R * 1.22, CL.cy, .3, 1, [3, 9]); c.restore();
            c.save(); c.rotate(-t * .0004); ring(c, 0, 0, R * .78, CL.cy, .35, 1, [10, 8]); c.restore();
            for (let i = 0; i < 4; i++) {
                const ang = (-135 + i * 90) * Math.PI / 180, on = i === act, col = i === 3 ? CL.am : CL.cy;
                c.strokeStyle = rgba(col, on ? 1 : .35); c.lineWidth = on ? 7 * s : 3; c.shadowColor = rgba(col, .9); c.shadowBlur = on ? 18 : 0;
                c.beginPath(); c.arc(0, 0, R, ang - .62, ang + .62); c.stroke(); c.shadowBlur = 0;
                const lx = Math.cos(ang) * (R + 34 * s), ly = Math.sin(ang) * (R + 28 * s);
                txt(c, `${i + 1} · ${stages[i]}`, lx, ly, 10.5 * s + 1, col, Math.cos(ang) > 0 ? 'left' : 'right', on ? 1 : .55, on ? 700 : 500);
            }
            const pulse = 1 + .08 * Math.sin(t * .005);
            glow(c, 0, 0, R * .62 * pulse, CL.cy, .5);
            c.fillStyle = '#071014'; c.strokeStyle = rgba(CL.cy, .9); c.lineWidth = 1.6; hex(c, 0, 0, R * .36, t * .0006); c.fill(); c.stroke();
            txt(c, 'ADAPTER', 0, -5 * s, 11 * s + 1, CL.wh, 'center', 1, 700); txt(c, 'VERSIONED', 0, 9 * s, 8.5 * s + 1, CL.cy);
            c.restore();
            // packets
            for (let k = ps.length - 1; k >= 0; k--) {
                const q = ps[k]; q.p += dt * .00085;
                if (q.p >= 1) { if (q.d === 0) ps.push({ i: Math.floor(Math.random() * 3), p: 0, d: 1 }); ps.splice(k, 1); continue; }
                const y = ys[q.i];
                const pos = q.d === 0
                    ? bez([w * .1 + 62 * s, h * y], [px - R * 1.6, h * y], [px - R, py + (y - .5) * R * .7], q.p)
                    : bez([px + R, py + (y - .5) * R * .7], [px + R * 1.6, h * y], [w * .9 - 52 * s, h * y], q.p);
                dot(c, pos[0], pos[1], 3.4 * s + 1, q.d === 0 ? CL.am : CL.cy);
            }
            txt(c, act === 3 ? 'SECOND PERSON MUST SIGN OFF · THE CREATOR CANNOT' : 'NOTHING IS REPLACED · THE ADAPTER SITS NEXT TO THE SYSTEM YOU ALREADY RUN', px, h * .94, 11.5 * s + 1, act === 3 ? CL.am : CL.cy, 'center', .9, 600);
            txt(c, 'ROLLBACK ⟲ 1 STEP', px, py + R + 48 * s, 10 * s + 1, CL.gr, 'center', .8);
        };
    };

    /* 02 ENTERPRISE — leader + workers over an ERP city, one Govern band */
    scenes.enterprise = () => {
        const ps = []; let last = 0;
        const H = Array.from({ length: 24 }, (_, i) => .3 + .7 * Math.abs(Math.sin(i * 1.7 + .4)));
        return (c, w, h, t) => {
            const s = clamp(w / 1000, .62, 1.1);
            const Lp = [w * .5, h * .17], Wp = [[w * .24, h * .39], [w * .5, h * .42], [w * .76, h * .39]];
            const gy = h * .62, base = h * .95, n = 24, tw = (w * .84) / n;
            if (t - last > 650) {
                last = t; const k = Math.floor(Math.random() * 3), ti = Math.floor(Math.random() * n);
                ps.push({ t0: t, pts: [Lp, Wp[k], [Wp[k][0] + (Math.random() - .5) * 40, gy], [w * .08 + ti * tw + tw / 2, base - H[ti] * h * .26]], ti });
            }
            // towers
            for (let i = 0; i < n; i++) {
                const x = w * .08 + i * tw, th = H[i] * h * .26;
                c.fillStyle = '#0a1013'; c.strokeStyle = rgba(CL.gr, .45); c.lineWidth = 1; c.fillRect(x + 2, base - th, tw - 4, th); c.strokeRect(x + 2, base - th, tw - 4, th);
                for (let r = 0; r < th / 11; r++) for (let q = 0; q < 2; q++)
                    if (Math.sin(t * .0012 + i * 7 + r * 3 + q) > .1) { c.fillStyle = rgba(CL.gr, .35); c.fillRect(x + 6 + q * (tw / 2 - 3), base - th + 6 + r * 11, Math.max(2, tw / 2 - 9), 4); }
            }
            txt(c, 'YOUR SYSTEM OF RECORD · LIVE ERP', w * .5, base + 12, 10.5 * s + 1, CL.gr, 'center', .85);
            // gov band
            let flash = 0; ps.forEach((q) => { const u = (t - q.t0) / 2200; if (u > .35 && u < .5) flash = 1; });
            const bx = w * .1, bw = w * .8, bh = 34 * s;
            glow(c, w * .5, gy, w * .4, CL.am, .07 + flash * .08);
            c.fillStyle = '#12100a'; c.strokeStyle = rgba(CL.am, .8 + flash * .2); c.lineWidth = 1.5; c.shadowColor = rgba(CL.am, .8); c.shadowBlur = 10 + flash * 14; rr(c, bx, gy - bh / 2, bw, bh, 8); c.fill(); c.stroke(); c.shadowBlur = 0;
            txt(c, 'YAS GOVERN · ONE OUTSIDE POLICY FOR LEADER AND WORKERS · 49 ERP POLICY TESTS', w * .5, gy, 11 * s + 1, CL.am, 'center', 1, 700);
            // links
            Wp.forEach((p) => { line(c, Lp[0], Lp[1] + 18, p[0], p[1] - 22, CL.cy, .35, 1.2, [5, 6], -t * .03); line(c, p[0], p[1] + 22, p[0], gy - bh / 2, CL.cy, .3, 1.2, [5, 6], -t * .03); });
            // docs
            const dx = w * .08, dy = h * .17;
            for (let i = 2; i >= 0; i--) { c.fillStyle = '#0b0d10'; c.strokeStyle = rgba(CL.cy, .6 - i * .12); c.lineWidth = 1.2; rr(c, dx - 34 * s + i * 7, dy - 24 * s + i * 7, 68 * s, 48 * s, 4); c.fill(); c.stroke(); }
            for (let r = 0; r < 4; r++) line(c, dx - 24 * s, dy - 12 * s + r * 10 * s, dx + 22 * s, dy - 12 * s + r * 10 * s, CL.cy, .4, 1.4);
            txt(c, 'OWN DOCUMENTS', dx, dy + 52 * s, 10 * s + 1, CL.cy, 'center', .8);
            txt(c, 'CITED · SOURCE SHOWN', dx, dy + 66 * s, 9 * s + 1, CL.cy, 'center', .55);
            curve(c, [dx + 40 * s, dy], [w * .3, dy - 24], [Lp[0] - 56 * s, Lp[1]], CL.cy, .45, 1.2, [4, 6], -t * .04);
            const dp = bez([dx + 40 * s, dy], [w * .3, dy - 24], [Lp[0] - 56 * s, Lp[1]], (t * .0004) % 1); dot(c, dp[0], dp[1], 2.8 * s + 1, CL.cy);
            // drones
            drone(c, Lp[0], Lp[1] + Math.sin(t * .0018) * 6, 1.4 * s, t, CL.cy, 0);
            txt(c, 'LEADER AGENT · PLANS AND CHECKS THE RESULT', Lp[0], Lp[1] - 52 * s, 11 * s + 1, CL.cy, 'center', 1, 700);
            Wp.forEach((p, i) => {
                drone(c, p[0], p[1] + Math.sin(t * .002 + i * 2) * 5, .95 * s, t, CL.cy, i + 1);
                txt(c, 'WORKER ' + (i + 1) + ' · ONE STEP AT A TIME', p[0], p[1] - 40 * s, 9.5 * s + 1, CL.cy);
            });
            txt(c, 'ROLE · NAMED OWNER · ROLE-LIMITED TOOLS', w * .5, h * .525, 10 * s + 1, CL.cy, 'center', .6);
            // packets
            for (let k = ps.length - 1; k >= 0; k--) {
                const q = ps[k], u = (t - q.t0) / 2200;
                if (u >= 2) { ps.splice(k, 1); continue; }
                const pos = u < 1 ? polyAt(q.pts, u) : polyAt(q.pts, 2 - u);
                dot(c, pos[0], pos[1], 3.2 * s + 1, u < 1 ? CL.cy : CL.gr);
            }
            txt(c, 'READ-BACK CONFIRMED ↑', w * .88, h * .52, 10 * s + 1, CL.gr, 'center', .8);
        };
    };

    /* 03 RABADAN — governor at the core, local models inside a boundary dome, cloud models orbiting */
    scenes.rabadan = () => {
        const pk = []; let last = 0, ans = null;
        const spend = Array.from({ length: 11 }, (_, i) => .3 + .5 * Math.abs(Math.sin(i * 2.3)));
        return (c, w, h, t) => {
            const s = clamp(w / 1000, .62, 1.1), cx = w * .5, cy = h * .5, R1 = Math.min(h * .21, w * .13), rx = w * .36, ry = h * .38;
            const loc = (i) => [cx + Math.cos(t * .0007 * (i % 2 ? -1 : 1) + i * 2.1) * R1 * .6, cy + Math.sin(t * .0007 * (i % 2 ? -1 : 1) + i * 2.1) * R1 * .6];
            const cld = (i) => [cx + Math.cos(t * .00016 + i * TAU / 8) * rx, cy + Math.sin(t * .00016 + i * TAU / 8) * ry];
            ring(c, cx, cy, 1, CL.am, 0); c.save(); c.strokeStyle = rgba(CL.am, .2); c.setLineDash([4, 8]); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke(); c.restore();
            // dome
            const g = c.createRadialGradient(cx, cy, 0, cx, cy, R1); g.addColorStop(0, rgba(CL.gr, .02)); g.addColorStop(1, rgba(CL.gr, .17));
            c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R1, 0, TAU); c.fill();
            c.save(); c.shadowColor = rgba(CL.gr, .9); c.shadowBlur = 16; ring(c, cx, cy, R1, CL.gr, .9, 2); c.restore();
            c.save(); c.translate(cx, cy); c.rotate(t * .0003); ring(c, 0, 0, R1 + 9, CL.gr, .35, 1, [3, 8]); c.restore();
            txt(c, 'INSIDE YOUR BOUNDARY', cx, cy - R1 - 18 * s, 10.5 * s + 1, CL.gr, 'center', .95, 700);
            // cloud nodes
            for (let i = 0; i < 8; i++) {
                const [x, y] = cld(i); glow(c, x, y, 26 * s, CL.am, .22);
                c.fillStyle = '#12100a'; c.strokeStyle = rgba(CL.am, .95); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 11 * s, 0, TAU); c.fill(); c.stroke();
                ring(c, x, y, 16 * s, CL.am, .35, 1, [3, 4], t * .01);
                txt(c, 'C' + (i + 1), x, y, 8.5 * s + 1, CL.am);
            }
            txt(c, 'CLOUD MODELS · NON-SENSITIVE ONLY', cx, h * .06, 11 * s + 1, CL.am, 'center', .9, 600);
            // local nodes
            for (let i = 0; i < 3; i++) {
                const [x, y] = loc(i); glow(c, x, y, 22 * s, CL.gr, .3);
                c.fillStyle = '#07120b'; c.strokeStyle = rgba(CL.gr, 1); c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 9.5 * s, 0, TAU); c.fill(); c.stroke();
                txt(c, 'L' + (i + 1), x, y, 8 * s + 1, CL.gr);
            }
            // governor
            glow(c, cx, cy, 52 * s, CL.am, .35);
            c.fillStyle = '#17120a'; c.strokeStyle = rgba(CL.am, 1); c.lineWidth = 2; c.shadowColor = rgba(CL.am, .9); c.shadowBlur = 16; hex(c, cx, cy, 24 * s, t * .0007); c.fill(); c.stroke(); c.shadowBlur = 0;
            txt(c, 'MODEL', cx, cy - 4 * s, 7.5 * s + 1, CL.am, 'center', 1, 700); txt(c, 'GOVERNOR', cx, cy + 6 * s, 7.5 * s + 1, CL.am, 'center', 1, 700);
            // packets
            if (t - last > 1300) { last = t; const sens = Math.random() < .45; pk.push({ t0: t, sens, tg: Math.floor(Math.random() * (sens ? 3 : 8)), y: h * (.2 + Math.random() * .6), seen: false }); }
            const sx = w * .05;
            txt(c, 'QUESTIONS + DATA', sx + 40 * s, h * .06, 10.5 * s + 1, CL.cy, 'center', .85);
            for (let k = pk.length - 1; k >= 0; k--) {
                const q = pk[k], e = t - q.t0, col = q.sens ? CL.or : CL.cy;
                if (e > 3300) { pk.splice(k, 1); continue; }
                const np = q.sens ? loc(q.tg) : cld(q.tg);
                let pos, cc = col;
                if (e < 1000) { pos = [lerp(sx, cx, ez(e / 1000)), lerp(q.y, cy, ez(e / 1000))]; line(c, sx, q.y, pos[0], pos[1], col, .25, 1, [3, 5]); }
                else if (e < 2200) { const u = ez((e - 1000) / 1200); pos = [lerp(cx, np[0], u), lerp(cy, np[1], u)]; line(c, cx, cy, pos[0], pos[1], col, .45, 1.4); }
                else {
                    if (!q.seen) { q.seen = true; ans = { m: q.sens ? 'LOCAL L' + (q.tg + 1) : 'CLOUD C' + (q.tg + 1), sens: q.sens, t }; }
                    const u = ez((e - 2200) / 1100); pos = [lerp(np[0], sx, u), lerp(np[1], q.y, u)]; cc = CL.wh; line(c, np[0], np[1], pos[0], pos[1], CL.gr, .25, 1, [2, 5]);
                }
                dot(c, pos[0], pos[1], 3.6 * s + 1, cc);
            }
            // answer label
            const ax = w * .74, ay = h * .86;
            c.fillStyle = 'rgba(8,9,12,.85)'; c.strokeStyle = rgba(ans && ans.sens ? CL.gr : CL.cy, .6); c.lineWidth = 1.2; rr(c, ax - 36 * s, ay - 26 * s, w * .24 + 40 * s, 52 * s, 6); c.fill(); c.stroke();
            txt(c, 'ANSWER LABEL', ax - 24 * s, ay - 12 * s, 9 * s + 1, CL.cy, 'left', .7);
            txt(c, ans ? `ANSWERED BY ${ans.m}` : 'AWAITING QUESTION', ax - 24 * s, ay + 3 * s, 11 * s + 1, ans && ans.sens ? CL.gr : CL.cy, 'left', 1, 700);
            txt(c, ans ? (ans.sens ? 'SENSITIVE DATA STAYED INSIDE' : 'NON-SENSITIVE · CLOUD OK') : '', ax - 24 * s, ay + 17 * s, 9 * s + 1, CL.wh, 'left', .7);
            // spend bars
            txt(c, 'LIVE SPEND / MODEL · 11 MODELS', w * .04, h * .79, 9.5 * s + 1, CL.cy, 'left', .75);
            spend.forEach((v, i) => {
                const bh2 = (v + .25 * Math.sin(t * .0016 + i)) * 52 * s, bx = w * .04 + i * 11.5 * s, loc2 = i < 3;
                c.fillStyle = rgba(loc2 ? CL.gr : CL.am, .75); c.fillRect(bx, h * .79 + 50 * s - bh2, 7 * s, bh2);
            });
        };
    };

    /* 04 FLOW — five stations, a drone carrying a request, a human gate, read-back wave */
    scenes.flow = () => {
        const WP = [[.04, 0], [.14, 900], [.32, 2300], [.5, 3700], [.5, 5600], [.68, 6900], [.86, 8300], [.86, 9100]];
        const CYC = 11800;
        const names = ['TRIGGER', 'AGENT STEP', 'PERSON', 'SYSTEM WRITE', 'READ-BACK'];
        const sub = ['request · schedule · event', 'does the work', 'approves the risky step', 'via governed adapter', 'confirm in the system'];
        const SX = [.14, .32, .5, .68, .86];
        return (c, w, h, t) => {
            const s = clamp(w / 1000, .62, 1.1), tt = t % CYC, cyc = Math.floor(t / CYC), ty = h * .66;
            // drone position
            let u = .86;
            for (let i = 0; i < WP.length - 1; i++) if (tt >= WP[i][1] && tt < WP[i + 1][1]) { u = lerp(WP[i][0], WP[i + 1][0], ez((tt - WP[i][1]) / (WP[i + 1][1] - WP[i][1]))); break; }
            if (tt < WP[0][1] + 1) u = WP[0][0];
            const holding = tt >= 3700 && tt < 5600;
            const wave = tt >= 9100 && tt < 11000 ? .86 - ((tt - 9100) / 1900) * .72 : null;
            // track
            c.save(); c.shadowColor = rgba(CL.cy, .8); c.shadowBlur = 10; line(c, w * .05, ty, w * .95, ty, CL.cy, .7, 2); c.restore();
            for (let x = w * .05; x < w * .95; x += 18) line(c, x, ty + 8, x + 8, ty + 8, CL.cy, .18, 1);
            // inbox / outbox
            const stack = (x, n, col, lab) => { for (let i = 0; i < n; i++) { c.fillStyle = '#0b0d10'; c.strokeStyle = rgba(col, .7); c.lineWidth = 1.1; rr(c, x - 22 * s, ty - 40 * s - i * 9 * s, 44 * s, 26 * s, 3); c.fill(); c.stroke(); } txt(c, lab, x, ty + 24 * s, 9 * s + 1, col, 'center', .85); };
            stack(w * .05, 3, CL.cy, 'INBOX'); stack(w * .95, 1 + Math.min(3, cyc % 4 + (tt > 9100 ? 1 : 0)), CL.gr, 'OUTBOX');
            // stations
            SX.forEach((fx, i) => {
                const x = w * fx, passed = u >= fx - .005 && tt < 9100, active = Math.abs(u - fx) < .02 && tt < 9100;
                const confirmed = wave !== null && wave <= fx + .01 || tt >= 11000;
                const col = i === 2 ? CL.am : (i === 4 || confirmed ? CL.gr : CL.cy);
                if (active || (i === 2 && holding)) glow(c, x, ty - 60 * s, 90 * s, col, .22);
                c.fillStyle = '#0b0d10'; c.strokeStyle = rgba(col, passed || confirmed ? 1 : .5); c.lineWidth = 1.8; c.shadowColor = rgba(col, .9); c.shadowBlur = passed ? 12 : 0;
                hex(c, x, ty, 17 * s, TAU / 12); c.fill(); c.stroke(); c.shadowBlur = 0;
                txt(c, String(i + 1), x, ty, 11 * s + 1, col, 'center', 1, 700);
                txt(c, names[i], x, ty + 34 * s, 11 * s + 1, col, 'center', passed ? 1 : .6, 700);
                txt(c, sub[i], x, ty + 49 * s, 8.5 * s + 1, CL.wh, 'center', .5);
                // icons
                const iy = ty - 86 * s; c.strokeStyle = rgba(col, passed ? 1 : .5); c.lineWidth = 2; c.fillStyle = rgba(col, .12);
                if (i === 0) { c.beginPath(); c.moveTo(x + 4 * s, iy - 22 * s); c.lineTo(x - 10 * s, iy + 2 * s); c.lineTo(x, iy + 2 * s); c.lineTo(x - 5 * s, iy + 22 * s); c.lineTo(x + 12 * s, iy - 5 * s); c.lineTo(x + 2 * s, iy - 5 * s); c.closePath(); c.fill(); c.stroke(); }
                if (i === 1) drone(c, x, iy, .5 * s, t, col, 2);
                if (i === 2) { c.beginPath(); c.arc(x, iy - 8 * s, 9 * s, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(x, iy + 24 * s, 17 * s, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
                if (i === 3) { hex(c, x, iy, 17 * s); c.fill(); c.stroke(); line(c, x - 8 * s, iy, x + 8 * s, iy, col, 1, 2); line(c, x + 2 * s, iy - 6 * s, x + 8 * s, iy, col, 1, 2); line(c, x + 2 * s, iy + 6 * s, x + 8 * s, iy, col, 1, 2); }
                if (i === 4) { ring(c, x, iy, 17 * s, col, passed || confirmed ? 1 : .5, 2); c.beginPath(); c.moveTo(x - 8 * s, iy); c.lineTo(x - 2 * s, iy + 7 * s); c.lineTo(x + 9 * s, iy - 8 * s); c.stroke(); }
            });
            // human gate hold ring
            if (holding) {
                const p = (tt - 3700) / 1900, x = w * .5, y = ty - 86 * s;
                c.save(); c.strokeStyle = rgba(CL.am, 1); c.lineWidth = 3; c.shadowColor = rgba(CL.am, 1); c.shadowBlur = 14; c.beginPath(); c.arc(x, y, 40 * s, -Math.PI / 2, -Math.PI / 2 + TAU * p); c.stroke(); c.restore();
                txt(c, 'HELD · SINGLE-USE APPROVAL', x, y + 52 * s, 10.5 * s + 1, CL.am, 'center', 1, 700);
                if (p > .85) txt(c, 'APPROVED ✓', x, y - 52 * s, 11 * s + 1, CL.gr, 'center', 1, 700);
            }
            // readback wave
            if (wave !== null) { const x = w * wave; glow(c, x, ty, 60 * s, CL.gr, .5); line(c, x, ty - 100 * s, x, ty + 20 * s, CL.gr, .8, 2); txt(c, 'READ-BACK', x, ty - 112 * s, 9.5 * s + 1, CL.gr, 'center', .9, 700); }
            // drone + packet
            const dx = w * u, dy = ty - 196 * s + Math.sin(t * .003) * 5;
            if (tt < 9100 || tt > 11200 ? false : false) { /* hidden during wave */ }
            const showDrone = tt < 9400 || tt > 11500;
            if (showDrone) {
                line(c, dx, dy + 20 * s, dx, ty - 14 * s, CL.cy, .25, 1, [3, 4]);
                drone(c, dx, dy, .85 * s, t, CL.cy, 4);
                c.fillStyle = '#0b0d10'; c.strokeStyle = rgba(holding ? CL.am : CL.cy, 1); c.lineWidth = 1.6; c.shadowColor = rgba(CL.cy, .9); c.shadowBlur = 10; rr(c, dx - 10 * s, dy + 32 * s, 20 * s, 14 * s, 2); c.fill(); c.stroke(); c.shadowBlur = 0;
            }
            txt(c, tt >= 9100 && tt < 11800 ? 'RESULT READ BACK BEFORE ANY RETRY' : 'IF A STEP FAILS: STOP · ROLL BACK · ASK A PERSON', w * .5, h * .94, 11 * s + 1, tt >= 9100 ? CL.gr : CL.rd, 'center', .85, 600);
            txt(c, 'DURABLE INBOX + OUTBOX · A RESTART LOSES NOTHING', w * .5, h * .06, 11 * s + 1, CL.cy, 'center', .8);
        };
    };

    /* 05 CYBERSECURITY — layered shield rings, incoming attacks deflected, fail-closed */
    scenes.cybersecurity = () => {
        const at = [], sp = []; let last = 0, lt = 0, fail = -1e9, nextFail = 7000; const flash = [0, 0, 0, 0, 0];
        const names = ['TWO-STEP SIGN-IN', 'ROLE-BASED ACCESS', '8 CODE CHECKS · OUTSIDE THE MODEL', 'ENCRYPTED SECRETS', 'TAMPER-EVIDENT RECORD'];
        return (c, w, h, t) => {
            const dt = Math.min(60, t - lt); lt = t;
            const s = clamp(w / 1000, .62, 1.1), cx = w * .56, cy = h * .5, M = Math.min(w * .4, h * .42);
            const radii = [1, .8, .62, .45, .3].map((k) => M * k);
            if (t > nextFail) { fail = t; nextFail = t + 10000; }
            const failing = t - fail < 2600;
            const hi = Math.floor(t / 1600) % 5;
            if (t - last > 330) { last = t; at.push({ a: Math.random() * TAU, r: M * 1.32, tg: Math.floor(Math.random() * 3), col: Math.random() < .25 ? CL.am : CL.rd }); }
            glow(c, cx, cy, M * 1.1, failing ? CL.rd : CL.cy, failing ? .16 : .1);
            // rings
            radii.forEach((r, k) => {
                const mid = k === 2, base = failing && mid ? CL.rd : (mid ? CL.am : CL.cy), dir = k % 2 ? 1 : -1, rot = dir * t * .00018 * (1 + k * .3);
                const fl = clamp(1 - (t - flash[k]) / 400, 0, 1) + (k === hi ? .35 : 0);
                for (let i = 0; i < 8; i++) {
                    const a0 = rot + i * TAU / 8 + .06, a1 = rot + (i + 1) * TAU / 8 - .06;
                    const flick = failing && mid && i === 3 && Math.sin(t * .03) > 0;
                    c.save(); c.strokeStyle = rgba(flick ? CL.rd : base, flick ? .15 : clamp(.5 + fl * .5, 0, 1)); c.lineWidth = (3.5 + fl * 4) * s; c.shadowColor = rgba(base, .9); c.shadowBlur = 6 + fl * 22;
                    c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke(); c.restore();
                    if (mid) { const am = (a0 + a1) / 2; txt(c, String(i + 1), cx + Math.cos(am) * (r - 14 * s), cy + Math.sin(am) * (r - 14 * s), 9 * s + 1, failing && i === 3 ? CL.rd : CL.am, 'center', .9, 700); }
                }
                ring(c, cx, cy, r + 9 * s, base, .12, 1, [2, 7], t * .01 * dir);
            });
            // core
            const cp = 1 + .07 * Math.sin(t * .005); glow(c, cx, cy, radii[4] * .9 * cp, CL.gr, .5);
            c.fillStyle = '#07120b'; c.strokeStyle = rgba(CL.gr, 1); c.lineWidth = 2; c.shadowColor = rgba(CL.gr, .9); c.shadowBlur = 14; hex(c, cx, cy, radii[4] * .5, t * .0004); c.fill(); c.stroke(); c.shadowBlur = 0;
            txt(c, 'YOUR', cx, cy - 6 * s, 9.5 * s + 1, CL.gr, 'center', 1, 700); txt(c, 'SYSTEM', cx, cy + 7 * s, 9.5 * s + 1, CL.gr, 'center', 1, 700);
            // attackers
            for (let k = at.length - 1; k >= 0; k--) {
                const q = at[k]; q.r -= dt * .2;
                const x = cx + Math.cos(q.a) * q.r, y = cy + Math.sin(q.a) * q.r;
                if (q.r <= radii[q.tg] + 6) {
                    flash[q.tg] = t;
                    for (let i = 0; i < 9; i++) { const a = q.a + Math.PI + (Math.random() - .5) * 2.2, v = .05 + Math.random() * .12; sp.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, col: q.col }); }
                    at.splice(k, 1); continue;
                }
                line(c, x, y, cx + Math.cos(q.a) * (q.r + 34), cy + Math.sin(q.a) * (q.r + 34), q.col, .5, 1.6);
                dot(c, x, y, 3.2 * s + 1, q.col);
            }
            for (let k = sp.length - 1; k >= 0; k--) { const q = sp[k]; q.x += q.vx * dt; q.y += q.vy * dt; q.l -= dt * .0018; if (q.l <= 0) { sp.splice(k, 1); continue; } c.fillStyle = rgba(q.col, q.l); c.fillRect(q.x, q.y, 2.5, 2.5); }
            // legend
            names.forEach((n, k) => {
                const y = h * .22 + k * 46 * s, x = w * .04, on = k === hi, col = k === 2 ? CL.am : CL.cy;
                c.fillStyle = on ? rgba(col, .12) : 'rgba(255,255,255,.02)'; c.strokeStyle = rgba(col, on ? .9 : .25); c.lineWidth = 1.2; rr(c, x, y - 17 * s, w * .27, 34 * s, 6); c.fill(); c.stroke();
                txt(c, 'L' + (k + 1), x + 16 * s, y, 11 * s + 1, col, 'center', 1, 700);
                txt(c, n, x + 34 * s, y, 9.5 * s + 1, on ? CL.wh : col, 'left', on ? 1 : .7, on ? 700 : 500);
            });
            txt(c, 'EVERY ACTION PASSES EVERY LAYER', w * .04 + w * .135, h * .12, 10.5 * s + 1, CL.cy, 'center', .85);
            txt(c, 'TAINT DETECTION IS HEURISTIC', w * .04 + w * .135, h * .22 + 5 * 46 * s, 9 * s + 1, CL.am, 'center', .65);
            if (failing) { c.fillStyle = rgba(CL.rd, .06 + .04 * Math.sin(t * .02)); c.fillRect(0, 0, w, h); txt(c, 'A CHECK CANNOT RUN → FAILS CLOSED · THE ANSWER IS NO', w * .5, h * .94, 12 * s + 1, CL.rd, 'center', 1, 700); }
            else txt(c, 'ATTACKS DEFLECTED OUTSIDE THE MODEL · SECRETS NEVER SHOWN TO A MODEL', w * .5, h * .94, 10.5 * s + 1, CL.cy, 'center', .75);
        };
    };

    /* 06 GOVERN — eight-check gateway, allow / hold / block lanes, signed ledger */
    scenes.govern = () => {
        const ps = [], led = []; let last = 0, lt = 0;
        const N = ['IDENTITY', 'TOOL GRANT', 'FACTS', 'SESSION TAINT', 'POLICY', 'LIMITS', 'APPROVAL', 'SIGNED RECORD'];
        return (c, w, h, t) => {
            const dt = Math.min(60, t - lt); lt = t;
            const s = clamp(w / 1000, .62, 1.1), gx = w * .45, gy = h * .47, R = Math.min(h * .27, w * .18);
            const nar = w < 600, ax0 = Math.max(w * .07, 40), ag = [[ax0, h * .24], [ax0, h * .47], [ax0, h * .7]];
            const gateX = w * .8, lanes = [[gateX, h * .2, 'ALLOW', CL.gr], [gateX, h * .47, 'HOLD · A PERSON', CL.am], [gateX, h * .74, 'BLOCK', CL.rd]];
            if (t - last > 800) { last = t; const r = Math.random(); ps.push({ t0: t, a: Math.floor(Math.random() * 3), out: r < .45 ? 0 : r < .78 ? 1 : 2, done: false }); }
            // agents
            ag.forEach((p, i) => { drone(c, p[0], p[1] + Math.sin(t * .002 + i) * 5, .75 * s, t, CL.cy, i); line(c, p[0] + 40 * s, p[1], gx - R - 16, gy, CL.cy, .2, 1.2, [4, 7], -t * .03); });
            txt(c, 'AI AGENTS PROPOSE', ax0, h * .07, 10.5 * s + 1, CL.cy, 'center', .85);
            // gateway ring
            glow(c, gx, gy, R * 1.9, CL.am, .13);
            c.save(); c.translate(gx, gy); c.rotate(t * .00018); ring(c, 0, 0, R * 1.2, CL.am, .25, 1, [3, 9]); c.restore();
            ring(c, gx, gy, R, CL.am, .3, 1.5);
            let activeNode = -1; ps.forEach((q) => { const e = t - q.t0; if (e > 1100 && e < 1700) activeNode = Math.floor((e - 1100) / 75) % 8; });
            for (let i = 0; i < 8; i++) {
                const a = -Math.PI / 2 + i * TAU / 8 + t * .00012, x = gx + Math.cos(a) * R, y = gy + Math.sin(a) * R, on = i === activeNode;
                line(c, gx, gy, x, y, CL.am, on ? .8 : .15, on ? 2 : 1);
                if (on) glow(c, x, y, 30 * s, CL.am, .7);
                c.fillStyle = '#12100a'; c.strokeStyle = rgba(CL.am, on ? 1 : .7); c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 12 * s, 0, TAU); c.fill(); c.stroke();
                txt(c, String(i + 1), x, y, 9.5 * s + 1, CL.am, 'center', 1, 700);
                const lx = gx + Math.cos(a) * (R + 36 * s), ly = gy + Math.sin(a) * (R + 22 * s);
                if (!nar) txt(c, N[i], lx, ly, 8.5 * s + 1, on ? CL.wh : CL.am, Math.abs(Math.cos(a)) < .3 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right', on ? 1 : .65);
            }
            glow(c, gx, gy, 42 * s, CL.am, .4);
            c.fillStyle = '#17120a'; c.strokeStyle = rgba(CL.am, 1); c.lineWidth = 2; c.shadowColor = rgba(CL.am, .9); c.shadowBlur = 14; hex(c, gx, gy, 26 * s, t * .0005); c.fill(); c.stroke(); c.shadowBlur = 0;
            txt(c, 'YAS', gx, gy - 6 * s, 10 * s + 1, CL.am, 'center', 1, 700); txt(c, 'GOVERN', gx, gy + 7 * s, 10 * s + 1, CL.am, 'center', 1, 700);
            txt(c, 'OUTSIDE THE MODEL · DEFAULT DENY', gx, h * .07, 10.5 * s + 1, CL.am, 'center', .85, 600);
            // lanes
            lanes.forEach(([x, y, lab, col], i) => {
                curve(c, [gx + R * .5, gy], [gx + R * 1.8, y], [x - 36 * s, y], col, .3, 1.4, [5, 6], -t * .03);
                glow(c, x, y, 50 * s, col, .15);
                c.strokeStyle = rgba(col, 1); c.lineWidth = 2; c.fillStyle = rgba(col, .1); c.shadowColor = rgba(col, .9); c.shadowBlur = 10;
                if (i === 0) { c.beginPath(); c.arc(x, y + 14 * s, 26 * s, Math.PI, 0); c.stroke(); line(c, x - 26 * s, y + 14 * s, x - 26 * s, y + 30 * s, col, 1, 2); line(c, x + 26 * s, y + 14 * s, x + 26 * s, y + 30 * s, col, 1, 2); }
                if (i === 1) { c.beginPath(); c.arc(x, y - 6 * s, 9 * s, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y + 22 * s, 16 * s, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
                if (i === 2) { for (let k = -2; k <= 2; k++) line(c, x + k * 9 * s, y - 24 * s, x + k * 9 * s + 6, y + 24 * s, col, 1, 2); line(c, x - 28 * s, y - 24 * s, x + 28 * s, y - 24 * s, col, 1, 2); line(c, x - 28 * s, y + 24 * s, x + 28 * s, y + 24 * s, col, 1, 2); }
                c.shadowBlur = 0;
                txt(c, lab, x, y - 40 * s, 10.5 * s + 1, col, 'center', 1, 700);
            });
            if (!nar) txt(c, 'APPROVALS: SINGLE-USE · BOUND TO THE EXACT ACTION', lanes[1][0], lanes[1][1] + 52 * s, 8.5 * s + 1, CL.am, 'center', .7);
            // packets
            for (let k = ps.length - 1; k >= 0; k--) {
                const q = ps[k], e = t - q.t0, lane = lanes[q.out], a0 = ag[q.a];
                let pos, col = CL.cy, a = 1;
                if (e < 1100) { const u = ez(e / 1100); pos = [lerp(a0[0] + 40 * s, gx, u), lerp(a0[1], gy, u)]; }
                else if (e < 1750) { pos = [gx + Math.sin(e * .02) * 6, gy + Math.cos(e * .02) * 6]; col = CL.am; }
                else if (e < 2900) { const u = (e - 1750) / 1150; pos = bez([gx + R * .5, gy], [gx + R * 1.8, lane[1]], [lane[0] - 36 * s, lane[1]], u); col = lane[3]; }
                else {
                    if (!q.done) { q.done = true; led.push({ out: q.out, t }); if (led.length > 12) led.shift(); }
                    if (q.out === 2) { if (e > 3300) { ps.splice(k, 1); continue; } pos = [lane[0] - 36 * s, lane[1]]; col = CL.rd; a = 1 - (e - 2900) / 400; ring(c, pos[0], pos[1], 6 + (e - 2900) * .05, CL.rd, a, 2); }
                    else if (q.out === 1 && e < 4300) { pos = [lane[0] - 36 * s, lane[1]]; col = CL.am; ring(c, pos[0], pos[1], 9 * s + 3 * Math.sin(e * .01), CL.am, .8, 1.5); if (e > 3900) txt(c, 'APPROVED', pos[0], pos[1] - 18 * s, 9 * s + 1, CL.gr, 'center', 1, 700); }
                    else { const e0 = q.out === 1 ? 4300 : 2900, u = clamp((e - e0) / 700, 0, 1); if (u >= 1) { ps.splice(k, 1); continue; } pos = [lerp(lane[0] - 36 * s, w * .98, u), lane[1]]; col = CL.gr; a = 1 - u * .6; }
                }
                c.globalAlpha = a; dot(c, pos[0], pos[1], 3.6 * s + 1, col); c.globalAlpha = 1;
            }
            // ledger
            txt(c, 'EVERY DECISION SIGNED (Ed25519) INTO THE RECORD', w * .5, h * .83, 9.5 * s + 1, CL.cy, 'center', .75);
            led.forEach((e, i) => {
                const age = (t - e.t) * .02, x = w * .5 - 170 * s + i * 30 * s - (led.length - 1) * 0, col = [CL.gr, CL.am, CL.rd][e.out];
                const bx = w * .1 + i * (w * .8 / 12) - Math.min(0, 0), by = h * .88;
                c.fillStyle = rgba(col, .15); c.strokeStyle = rgba(col, .85); c.lineWidth = 1.1; rr(c, bx, by, w * .8 / 12 - 6, 20 * s, 3); c.fill(); c.stroke();
                txt(c, ['A', 'H', 'B'][e.out], bx + (w * .8 / 12 - 6) / 2, by + 10 * s, 9 * s + 1, col, 'center', 1, 700);
                void age; void x;
            });
        };
    };

    /* 07 PROOF — perspective hash chain, verifier beam, tamper breaks every later link */
    scenes.proof = () => {
        let tk = 3, lastCyc = -1;
        const HX = '0123456789abcdef';
        const cols = Array.from({ length: 48 }, (_, i) => ({ o: Math.random() * 1000, v: .02 + Math.random() * .05, ch: Array.from({ length: 16 }, () => HX[Math.floor(Math.random() * 16)]) }));
        const CYC = 12500;
        return (c, w, h, t) => {
            const s = clamp(w / 1000, .62, 1.1), tt = t % CYC, cyc = Math.floor(t / CYC);
            if (cyc !== lastCyc) { lastCyc = cyc; tk = 2 + (cyc % 4); }
            // hash rain
            cols.forEach((col, i) => {
                const x = (i + .5) * w / cols.length; c.font = `10px ${MONO}`; c.textAlign = 'center';
                col.ch.forEach((ch, j) => { const y = ((t * col.v + col.o + j * 14) % (h + 200)) - 100; c.fillStyle = rgba(CL.cy, .05 + .09 * (j / col.ch.length)); c.fillText(ch, x, y); });
            });
            const beam = tt > 900 && tt < 8200 ? (tt - 900) / 7300 : (tt >= 8200 ? 1.05 : -.05);
            const nB = 8, P = [];
            for (let i = 0; i < nB; i++) { const u = i / (nB - 1); P.push({ x: w * (.085 + .83 * u), y: h * (.68 - .24 * u), sc: (1.0 - .42 * u) * s }); }
            const state = (i) => { const passed = beam > (i / (nB - 1)) + .03; if (!passed) return 0; return i < tk ? 1 : 2; };
            // draw far → near
            for (let i = nB - 1; i >= 0; i--) {
                const p = P[i], bw = 104 * p.sc, bh = 92 * p.sc, dx = 24 * p.sc, dy = -18 * p.sc, st = state(i);
                const col = st === 2 ? CL.rd : st === 1 ? CL.gr : CL.cy;
                const x = p.x - bw / 2, y = p.y - bh / 2;
                glow(c, p.x, p.y, 120 * p.sc, col, st ? .16 : .08);
                // top + side
                c.fillStyle = rgba(col, .12); c.strokeStyle = rgba(col, .9); c.lineWidth = 1.4;
                c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.lineTo(x + bw + dx, y + dy); c.lineTo(x + bw, y); c.closePath(); c.fill(); c.stroke();
                c.fillStyle = rgba(col, .06); c.beginPath(); c.moveTo(x + bw, y); c.lineTo(x + bw + dx, y + dy); c.lineTo(x + bw + dx, y + bh + dy); c.lineTo(x + bw, y + bh); c.closePath(); c.fill(); c.stroke();
                c.fillStyle = '#080b0e'; c.shadowColor = rgba(col, .9); c.shadowBlur = st ? 14 : 4; c.fillRect(x, y, bw, bh); c.strokeRect(x, y, bw, bh); c.shadowBlur = 0;
                txt(c, st === 2 && i === tk ? `ENTRY ${i + 1} · EDITED` : `ENTRY ${i + 1}`, p.x, y + 15 * p.sc, 9.5 * p.sc + 1, col, 'center', 1, 700);
                txt(c, 'prev ' + (i === 0 ? '0000…' : ['a91f', 'c07d', 'e44b', '71b2', '9d03', '2ae8', 'f5c1'][(i - 1) % 7] + '…'), p.x, y + 38 * p.sc, 8.5 * p.sc + 1, CL.wh, 'center', .6);
                txt(c, st === 2 ? 'hash MISMATCH' : 'sha-256 ✓', p.x, y + 56 * p.sc, 8.5 * p.sc + 1, st === 2 ? CL.rd : CL.cy, 'center', .9);
                txt(c, 'signed · Ed25519', p.x, y + 74 * p.sc, 7.5 * p.sc + 1, CL.wh, 'center', .45);
                if (i < nB - 1) {
                    const q = P[i + 1], broken = state(i + 1) === 2 && i + 1 > tk - 0 || (state(i + 1) === 2);
                    const x1 = p.x + bw / 2 + dx, y1 = p.y, x2 = q.x - (104 * q.sc) / 2;
                    line(c, x1, y1, x2, q.y, broken ? CL.rd : CL.gr, broken ? .7 : .6, 2, broken ? [4, 5] : [6, 4], -t * .03);
                }
            }
            // verifier beam
            if (beam > 0 && beam < 1.02) {
                const bx = w * (.04 + .88 * clamp(beam, 0, 1));
                const g = c.createLinearGradient(bx - 40, 0, bx + 40, 0); g.addColorStop(0, rgba(CL.cy, 0)); g.addColorStop(.5, rgba(CL.cy, .22)); g.addColorStop(1, rgba(CL.cy, 0));
                c.fillStyle = g; c.fillRect(bx - 40, h * .12, 80, h * .76); line(c, bx, h * .12, bx, h * .88, CL.cy, .95, 2);
                txt(c, 'OFFLINE VERIFIER', bx, h * .1, 10 * s + 1, CL.cy, 'center', .95, 700);
            }
            const tampered = beam > (tk / (nB - 1)) + .03;
            txt(c, tampered ? 'EDIT ONE ENTRY · EVERY LATER LINK FAILS VERIFICATION · CHANGES CANNOT HIDE' : 'AN AUDITOR RE-COMPUTES THE CHAIN AND CHECKS EVERY SIGNATURE ON THEIR OWN MACHINE', w * .5, h * .94, 11 * s + 1, tampered ? CL.rd : CL.cy, 'center', .95, 700);
            txt(c, 'agov-audit/1 · NO ACCESS TO OUR SERVER · NO NEED TO TRUST IT', w * .5, h * .06, 10.5 * s + 1, CL.gr, 'center', .8);
        };
    };

    /* ------------------------------------------------------------------ meta per pillar */
    const META = {
        connect: {
            title: 'ADAPTER GATEWAY · LEGACY → YAS', right: 'DISCOVER · MAP · QUALIFY · APPROVE', chips: ['4-STEP ADAPTER LIFECYCLE', '2ND-PERSON APPROVAL', '1-STEP ROLLBACK'],
            meters: [['Adapter health', '98%'], ['Approvals pending', '1'], ['Versions kept', 'ALL']], log: [['[1] discover · fields found', 'OK'], ['[2] map · shared vocabulary', 'OK'], ['[3] qualify · live test calls', 'OK'], ['[4] approve · second person required', 'HOLD']]
        },
        enterprise: {
            title: 'AGENT TEAM · LEADER + WORKERS', right: 'ONE POLICY · LIVE ERP', chips: ['49 ERP POLICY TESTS', 'ROLE · OWNER · TOOLS', 'CITED ANSWERS'],
            meters: [['Policy tests passing', '49/49'], ['Cited answers', '100%'], ['Read-back confirmed', 'YES']], log: [['[L] leader · plan drafted', 'OK'], ['[W] worker · step proposed', 'OK'], ['[G] govern · role-limited tool check', 'ALLOW'], ['[L] leader · result verified', 'OK']]
        },
        rabadan: {
            title: 'MODEL GOVERNOR · 11 MODELS', right: 'LOCAL + CLOUD', chips: ['11 MODELS · ONE LIST', 'POLICY DECIDES, NOT THE MODEL', 'LABEL ON EVERY ANSWER'],
            meters: [['Sensitive kept inside', '100%'], ['Models approved', '11'], ['Live spend tracked', 'ON']], log: [['[Q] question + data arrives', 'OK'], ['[G] governor · data marked sensitive', 'HOLD'], ['[R] routed · local model inside boundary', 'OK'], ['[L] label · answer names its model', 'OK']]
        },
        flow: {
            title: 'GOVERNED WORKFLOW · 5 STEPS', right: 'HUMAN GATE · READ-BACK', chips: ['SINGLE-USE APPROVALS', 'READ-BACK BEFORE RETRY', 'DURABLE INBOX / OUTBOX'],
            meters: [['Workflow steps', '5'], ['Human checkpoints', '1'], ['Requests lost on restart', '0']], log: [['[1] trigger · request received', 'OK'], ['[2] agent · action prepared', 'OK'], ['[3] person · approval single-use', 'HOLD'], ['[5] read-back · confirmed in system', 'OK']]
        },
        cybersecurity: {
            title: 'DEFENCE LAYERS · 5 RINGS', right: 'FAILS CLOSED', chips: ['8 CODE CHECKS', 'ENCRYPTED SECRETS', 'IF A CHECK CANNOT RUN: NO'],
            meters: [['Checks outside model', '8/8'], ['Secrets shown to model', '0'], ['Default answer', 'NO']], log: [['[1] sign-in · two-step verified', 'OK'], ['[2] role · access within grant', 'OK'], ['[3] checks 1–8 · one cannot run', 'BLOCK'], ['[4] fail closed · answer is no', 'BLOCK']]
        },
        govern: {
            title: 'POLICY GATEWAY · 8 CHECKS', right: 'ALLOW · HOLD · BLOCK', chips: ['8 CHECKS OUTSIDE THE MODEL', 'DEFAULT DENY', 'ED25519-SIGNED DECISIONS'],
            meters: [['Checks per action', '8'], ['Approvals single-use', 'YES'], ['Decisions signed', '100%']], log: [['[1] identity + tool grant', 'OK'], ['[2] policy · create order needs approval', 'HOLD'], ['[3] approver agrees · single-use', 'ALLOW'], ['[4] decision signed to record', 'OK']]
        },
        proof: {
            title: 'SIGNED HASH CHAIN · OFFLINE VERIFY', right: 'AGOV-AUDIT/1', chips: ['SHA-256 HASH CHAIN', 'Ed25519 SIGNATURES', 'OFFLINE BUNDLE'],
            meters: [['Entries verified', 'LIVE'], ['Tamper detected', 'YES'], ['Server trust needed', 'NONE']], log: [['[1] entry 1 · hash matches', 'OK'], ['[2] entry 2 · hash matches', 'OK'], ['[3] entry 3 · hash mismatch', 'BAD'], ['[4] chain halted · tamper evident', 'BAD']]
        }
    };
    const meta = META[key] || META.connect;

    /* ------------------------------------------------------------------ DOM */
    const css = document.createElement('style');
    css.textContent = `
    #fxMount .pfx-frame{margin-top:0}
    #fxMount .fx-hud-bar span:first-of-type{margin-right:auto}
    .pfx-stage{position:relative;height:clamp(400px,50vw,600px);background:radial-gradient(ellipse at 50% 40%,rgba(${CL.cy},.06),transparent 70%),#040608}
    .pfx-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
    .pfx-scan{position:absolute;inset:0 auto 0 0;width:22%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(${CL.cy},.07),transparent);animation:pfxScan 6s ease-in-out infinite}
    @keyframes pfxScan{0%{transform:translateX(-100%)}100%{transform:translateX(470%)}}
    .pfx-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%),repeating-linear-gradient(to bottom,transparent 0,transparent 3px,rgba(${CL.cy},.018) 4px)}
    .pfx-chips{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:14px 16px 4px;border-top:1px solid rgba(255,255,255,.08)}
    .pfx-chips span{font:600 10.5px ${MONO};letter-spacing:.14em;color:#9ee7ff;padding:6px 12px;border:1px solid rgba(${CL.cy},.35);border-radius:999px;background:rgba(5,8,10,.7);backdrop-filter:blur(6px)}
    .pfx-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:20px;margin-top:20px}
    @media(max-width:860px){.pfx-grid{grid-template-columns:1fr}}
    .pfx-grid .fx-frame{margin-top:0}
    .pfx-orbit svg{display:block;width:100%;height:auto}
    .pfx-spin{transform-box:fill-box;transform-origin:center;animation:pfxSpin 40s linear infinite}
    .pfx-spin.rev{animation-direction:reverse;animation-duration:26s}.pfx-spin.slow{animation-duration:70s}
    @keyframes pfxSpin{to{transform:rotate(360deg)}}
    .pfx-flow{stroke-dasharray:5 6;animation:pfxFlow 1.8s linear infinite}
    @keyframes pfxFlow{to{stroke-dashoffset:-22}}
    .pfx-node{cursor:pointer}
    .pfx-node text{font:10.5px ${MONO};letter-spacing:.06em;fill:#cfcfcf;transition:fill .25s}
    .pfx-node circle.d{fill:#0b0d10;stroke:rgba(${CL.cy},.55);stroke-width:1.2;transition:all .25s}
    .pfx-node:hover circle.d,.pfx-node.cur circle.d{fill:#9ee7ff;stroke:#fff}
    .pfx-node:hover text,.pfx-node.cur text{fill:#fff}
    .pfx-tel{padding:18px 22px;display:grid;gap:16px}
    .pfx-m{display:grid;grid-template-columns:1fr auto;gap:6px 12px;font:500 11px ${MONO};letter-spacing:.12em;text-transform:uppercase;color:#9a9a9a}
    .pfx-m b{color:#9ee7ff;font-weight:500}
    .pfx-bar{grid-column:1/-1;height:4px;background:rgba(255,255,255,.07);position:relative;overflow:hidden}
    .pfx-bar i{position:absolute;inset:0 auto 0 0;width:40%;background:linear-gradient(90deg,rgba(${CL.cy},.15),#9ee7ff);box-shadow:0 0 12px rgba(${CL.cy},.5);animation:pfxBar 5s ease-in-out infinite alternate}
    .pfx-m:nth-child(2) .pfx-bar i{animation-duration:6.4s;animation-delay:-1.5s}.pfx-m:nth-child(3) .pfx-bar i{animation-duration:8.2s;animation-delay:-3.4s}
    @keyframes pfxBar{0%{width:30%}100%{width:96%}}
    .pfx-log{padding:4px 0 0;font:500 12.5px/1.9 ${MONO};color:#9a9a9a;min-height:110px;white-space:pre-wrap;border-top:1px solid rgba(255,255,255,.08);padding-top:14px}
    .pfx-log .ok{color:#4ade80}.pfx-log .hold{color:#ffd37a}.pfx-log .bad{color:#ff7b7b}
    .pfx-caret{display:inline-block;width:7px;height:13px;background:#9ee7ff;vertical-align:-2px;margin-left:2px;animation:pfxBlink .9s steps(1) infinite}
    @keyframes pfxBlink{50%{opacity:0}}
    .pfx-cap{padding:0 18px 14px;font:500 10.5px ${MONO};letter-spacing:.12em;text-transform:uppercase;color:#7d8791}
    @media(prefers-reduced-motion:reduce){.pfx-scan,.pfx-spin,.pfx-flow,.pfx-bar i,.pfx-caret{animation:none!important}}
  `;
    document.head.appendChild(css);

    // orbit svg
    const orbitSvg = () => {
        const cx = 250, cy = 215, R = 128;
        let h = `<defs><radialGradient id="pfxCore"><stop offset="0" stop-color="#9ee7ff" stop-opacity=".4"/><stop offset="1" stop-color="#9ee7ff" stop-opacity="0"/></radialGradient></defs>
      <circle cx="${cx}" cy="${cy}" r="110" fill="url(#pfxCore)"/>
      <circle class="pfx-spin slow" cx="${cx}" cy="${cy}" r="${R + 40}" fill="none" stroke="rgba(${CL.cy},.18)" stroke-dasharray="2 8"/>
      <circle class="pfx-spin rev" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(${CL.cy},.4)" stroke-dasharray="6 8"/>
      <circle class="pfx-spin" cx="${cx}" cy="${cy}" r="76" fill="none" stroke="rgba(255,255,255,.22)" stroke-dasharray="14 6"/>`;
        const pos = PILLARS.map((p, i) => { const a = -Math.PI / 2 + i * TAU / 7; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R, a]; });
        pos.forEach(([x, y], i) => { h += `<line class="pfx-flow" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(${CL.cy},${i === cur ? .8 : .22})" stroke-width="${i === cur ? 1.8 : 1}"/>`; });
        PILLARS.forEach((p, i) => {
            const [x, y, a] = pos[i], lx = cx + Math.cos(a) * (R + 24), ly = cy + Math.sin(a) * (R + 24) + 3;
            const anchor = Math.abs(Math.cos(a)) < .2 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
            h += `<g class="pfx-node${i === cur ? ' cur' : ''}" data-href="${p[2]}"><circle class="d" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === cur ? 11 : 8.5}"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}">${String(i + 1).padStart(2, '0')} · ${p[1]}</text></g>`;
        });
        h += `<circle cx="${cx}" cy="${cy}" r="38" fill="#0b0d10" stroke="rgba(${CL.cy},.75)"/><text x="${cx}" y="${cy + 9}" text-anchor="middle" fill="#fff" font-size="26" font-weight="600" font-family="system-ui,sans-serif">7<tspan fill="#9ee7ff">X</tspan></text>`;
        return `<svg viewBox="0 0 500 430" role="img" aria-label="Seven pillars orbiting the 7X core">${h}</svg>`;
    };

    mount.innerHTML = `
    <div class="fx-frame pfx-frame">
      <div class="fx-hud-bar"><span>${meta.title}</span><span>${meta.right}</span></div>
      <div class="pfx-stage"><canvas id="pfxCanvas" aria-label="Animated ${key} scene"></canvas><div class="pfx-scan"></div><div class="pfx-vig"></div></div>
      <div class="pfx-chips">${meta.chips.map((x) => `<span>${x}</span>`).join('')}</div>
      <div class="pfx-cap" style="padding-top:12px">Illustrative simulation · not live telemetry</div>
    </div>
    <div class="pfx-grid">
      <div class="fx-frame pfx-orbit"><div class="fx-hud-bar"><span>7X CORE // ORBIT MAP</span><span>YOU ARE HERE · ${String(cur + 1).padStart(2, '0')} / 07</span></div>
        <div style="padding:6px 14px">${orbitSvg()}</div><div class="pfx-cap">Click a pillar to jump</div></div>
      <div class="fx-frame"><div class="fx-hud-bar"><span>SYSTEM TELEMETRY</span><span>${key.toUpperCase()}</span></div>
        <div class="pfx-tel">${meta.meters.map(([a, b]) => `<div class="pfx-m"><span>${a}</span><b>${b}</b><div class="pfx-bar"><i></i></div></div>`).join('')}
        <div class="pfx-log" id="pfxLog"></div></div></div>
    </div>`;

    mount.querySelectorAll('.pfx-node').forEach((n) => n.addEventListener('click', () => { location.href = n.dataset.href; }));

    /* ------------------------------------------------------------------ canvas loop */
    const canvas = mount.querySelector('#pfxCanvas'), c = canvas.getContext('2d');
    let W = 0, Hh = 0;
    const size = () => {
        const d = Math.min(2, devicePixelRatio || 1), r = canvas.getBoundingClientRect();
        W = r.width; Hh = r.height; canvas.width = Math.round(W * d); canvas.height = Math.round(Hh * d); c.setTransform(d, 0, 0, d, 0, 0);
    };
    size(); addEventListener('resize', () => { size(); if (reduce) frame(4500); });
    const scene = (scenes[key] || scenes.connect)();
    const frame = (t) => { c.clearRect(0, 0, W, Hh); hudBase(c, W, Hh, t); scene(c, W, Hh, t); };
    if (reduce) frame(4500);
    else {
        let raf = 0, vis = true;
        const loop = (t) => { if (!vis) { raf = 0; return; } frame(t); raf = requestAnimationFrame(loop); };
        new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }, { threshold: .01 }).observe(canvas);
        raf = requestAnimationFrame(loop);
    }

    /* ------------------------------------------------------------------ typing log */
    const logEl = mount.querySelector('#pfxLog'), lines = meta.log;
    const tag = { OK: 'ok', ALLOW: 'ok', HOLD: 'hold', BLOCK: 'bad', BAD: 'bad' };
    const render = (done, part) => { logEl.innerHTML = done.map(([t, s]) => `${t} <span class="${tag[s] || 'ok'}">${s}</span>`).join('\n') + (done.length ? '\n' : '') + (part || '') + (reduce ? '' : '<span class="pfx-caret"></span>'); };
    if (reduce) { render(lines, ''); return; }
    let li = 0, ci = 0, timer = 0;
    const step = () => {
        if (li >= lines.length) { timer = setTimeout(() => { li = 0; ci = 0; step(); }, 3600); return; }
        const t = lines[li][0]; ci++;
        if (ci <= t.length) { render(lines.slice(0, li), t.slice(0, ci)); timer = setTimeout(step, 20); }
        else { li++; ci = 0; render(lines.slice(0, li), ''); timer = setTimeout(step, 340); }
    };
    new IntersectionObserver((es) => { if (es[0].isIntersecting) { if (!timer) step(); } else { clearTimeout(timer); timer = 0; li = 0; ci = 0; } }, { threshold: .2 }).observe(logEl);
})();