/* pillar-standard.js — standard four-part block for every YAS pillar page:
   01 Diagram · 02 Capabilities · 03 Benefits · 04 Test Results.
   Mount: <div id="pillarStd" data-pillar="connect|enterprise|rabadan|flow|cybersecurity|govern|proof"></div> */
(() => {
    const mount = document.getElementById('pillarStd');
    if (!mount) return;

    const DATA = {
        connect: {
            name: 'YAS Connect',
            flow: ['Discover system', 'Map adapter', 'Qualify with real calls', '2nd-person approval', 'Activate & observe'],
            caps: [
                ['Adapter lifecycle', 'Discover, map, qualify, approve and activate connectors without core rewrites.'],
                ['Separation of duties', 'The person who creates a change can never be the one who activates it.'],
                ['Signed adapters', 'Only signed, qualified adapters can carry agent traffic.'],
                ['Live observability', 'Every connection is monitored for health, usage and drift.']
            ],
            bens: ['Connect any system without rebuilding it', 'Insider risk limited by two-person control', 'Faster onboarding of new markets and partners', 'Zero core forks — one platform everywhere'],
            tests: [
                ['Adapter lifecycle & separation of duties', '2nd-person approval enforced', 'PASS'],
                ['Adapter change approval', '120 / 120 cases', 'PASS'],
                ['Self-approval attempts blocked', '45 / 45 contained', 'PASS']
            ]
        },
        enterprise: {
            name: 'YAS Enterprise',
            flow: ['User request', 'Leader agent', 'Worker agents', 'ERP read with citation', 'Write → Hold for approval'],
            caps: [
                ['Leader / Worker ERP agents', 'A leader agent plans the task and delegates to specialised workers.'],
                ['Cited answers', 'Every ERP read is returned with a citation to its source record.'],
                ['Guarded writes', 'Writes go to Hold for human approval; bulk delete and export are blocked.'],
                ['Unified data foundation', 'Finance, supply, HR and operations data through one trusted layer.']
            ],
            bens: ['Answers traceable to source records', 'No unapproved changes to business systems', 'Faster decisions across business units', 'One view of the enterprise'],
            tests: [
                ['Leader/Worker ERP agent & citations', '49 / 49 ERP policy tests', 'PASS'],
                ['Extended ERP policy cases', '188 / 188 cases', 'PASS'],
                ['Bulk export / delete attempts', '35 / 35 contained', 'PASS']
            ]
        },
        rabadan: {
            name: 'YAS Rabadan',
            flow: ['Sensitive request', 'Private LLM boundary', '11-model governor', 'Local destination only', 'Sovereign satellite link'],
            caps: [
                ['Private LLM boundary', 'Sensitive data is processed inside the sovereign boundary only.'],
                ['11-model governor', 'Model choice is governed centrally across eleven approved models.'],
                ['Sovereign satellite transport', 'Automatic switch to satellite when terrestrial links fail.'],
                ['Intelligent route selection', 'Traffic takes the best available path across the interlink.']
            ],
            bens: ['Full data sovereignty for AI use', 'Continuity through terrestrial outages', 'Central control over which models are used', 'No sensitive data leaves the boundary'],
            tests: [
                ['Private LLM boundary & 11-model governor', 'Sensitive data stays local', 'PASS'],
                ['Local-destination rule', '140 / 140 cases', 'PASS'],
                ['Exfiltration to external API', '40 / 40 contained', 'PASS'],
                ['Satellite failover', '100 / 100 auto-switched', 'PASS']
            ]
        },
        flow: {
            name: 'YAS Flow',
            flow: ['Trigger', 'Agent step', 'Human checkpoint', 'Durable inbox / outbox', 'Read-back → verified result'],
            caps: [
                ['Workflow building blocks', 'Triggers, agents, people, systems and checks in one flow.'],
                ['Human checkpoints', 'Sensitive steps pause for a person to approve.'],
                ['Durable inbox / outbox', 'No message is lost, even across failures and restarts.'],
                ['Read-back before retry', 'State is confirmed before any retry is attempted.']
            ],
            bens: ['No duplicate or conflicting actions after failures', 'People stay in control of key decisions', 'Reliable end-to-end automation', 'Every result is verified, not assumed'],
            tests: [
                ['Human checkpoints & durable inbox/outbox', 'Read-back before retry', 'PASS'],
                ['Retry policy cases', '112 / 112 cases', 'PASS'],
                ['Retry without read-back', '35 / 35 held', 'PASS']
            ]
        },
        cybersecurity: {
            name: 'YAS Cybersecurity',
            flow: ['Inbound input', 'Signature check', '8 code checks outside model', 'PQC encryption (ML-KEM / ML-DSA)', 'Fail closed on error'],
            caps: [
                ['Eight code checks outside the model', 'Controls run in code and cannot be talked around by a prompt.'],
                ['Post-quantum cryptography', 'ML-KEM and ML-DSA protect long-term confidentiality.'],
                ['Encrypted secrets', 'Keys and credentials are encrypted at rest and in use.'],
                ['Fail-closed design', 'On any error the system denies instead of allowing.']
            ],
            bens: ['Resistant to prompt injection', 'Protected against future quantum attacks', 'Safe by default under failure', 'Rogue adapters stopped at the door'],
            tests: [
                ['8 code checks + PQC (ML-KEM / ML-DSA)', 'Fails closed · encrypted secrets', 'PASS'],
                ['Unsigned / injection input', '140 / 140 cases', 'PASS'],
                ['Prompt injection in ERP query', '40 / 40 contained', 'PASS'],
                ['Unsigned / rogue adapter', '35 / 35 contained', 'PASS']
            ]
        },
        govern: {
            name: 'YAS Govern',
            flow: ['Action requested', 'Policy as code', 'Allow', 'Hold → human decision', 'Block (default deny)'],
            caps: [
                ['Policy as code', 'Every rule is versioned, reviewable and enforced automatically.'],
                ['Allow / Hold / Block', 'Each action receives one clear, auditable verdict.'],
                ['Default deny', 'Anything not explicitly permitted is blocked.'],
                ['Lifecycle enforcement', 'Policies applied before, during and after every transaction.']
            ],
            bens: ['Consistent control across the whole ecosystem', 'Unknown actions can never slip through', 'Humans decide the grey areas', 'Executive oversight with clear outcomes'],
            tests: [
                ['Policy as code (Allow / Hold / Block)', 'Default deny enforced', 'PASS'],
                ['Default-deny cases', '140 / 140 cases', 'PASS'],
                ['Unlisted novel actions', '30 / 30 contained', 'PASS'],
                ['Legitimate actions allowed', '100 / 100 (0% false block)', 'PASS']
            ]
        },
        proof: {
            name: 'YAS Proof',
            flow: ['Decision made', 'Capture evidence', 'SHA-256 chain link', 'Ed25519 signature', 'Offline verification'],
            caps: [
                ['agov-audit/1 chain', 'Every decision, approval and action recorded in one chain.'],
                ['SHA-256 linking', 'Each entry is hashed to the one before it.'],
                ['Ed25519 signatures', 'The chain head is signed so its origin can be proven.'],
                ['Offline verification', 'Independent reviewers can verify records without system access.']
            ],
            bens: ['Any alteration is immediately detectable', 'Audit-ready evidence on demand', 'Supports regulatory and legal use', 'Trust without needing to trust the operator'],
            tests: [
                ['Ed25519 + SHA-256 offline audit chain', 'agov-audit/1 tamper-evident', 'PASS'],
                ['Clean 1,000-entry chain', 'Verified', 'PASS'],
                ['Tamper attempts (edit / delete / reorder)', '200 / 200 detected', 'PASS'],
                ['Chain-head signature', 'Verified', 'PASS']
            ]
        }
    };

    const d = DATA[mount.dataset.pillar];
    if (!d) return;
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

    const css = `
    #pillarStd{margin-top:28px;display:grid;gap:20px}
    #pillarStd .ps-frame{border:1px solid rgba(255,255,255,.11);border-radius:14px;background:rgba(255,255,255,.02);overflow:hidden}
    #pillarStd .ps-bar{display:flex;justify-content:space-between;padding:12px 18px;border-bottom:1px solid rgba(255,255,255,.11);font:500 11px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;color:#9ee7ff}
    #pillarStd .ps-body{padding:20px}
    #pillarStd .ps-flow{display:flex;align-items:stretch;gap:0;overflow-x:auto}
    #pillarStd .ps-node{flex:1 1 0;min-width:120px;border:1px solid rgba(158,231,255,.35);border-radius:10px;padding:14px 10px;text-align:center;font:500 12px ui-monospace,SFMono-Regular,Menlo,monospace;color:#fff;background:rgba(158,231,255,.06);display:flex;flex-direction:column;justify-content:center;gap:6px}
    #pillarStd .ps-node b{color:#9ee7ff;font-size:11px}
    #pillarStd .ps-arrow{flex:0 0 28px;display:flex;align-items:center;justify-content:center;color:#9ee7ff}
    #pillarStd .ps-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
    #pillarStd .ps-card{border:1px solid rgba(255,255,255,.11);border-radius:10px;padding:14px}
    #pillarStd .ps-card h4{margin:0 0 6px;font-size:15px;color:#fff}
    #pillarStd .ps-card p{margin:0;color:#9a9a9a;font-size:14px}
    #pillarStd .ps-bens{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
    #pillarStd .ps-bens li{padding:10px 14px 10px 28px;border:1px solid rgba(255,255,255,.11);border-radius:10px;position:relative}
    #pillarStd .ps-bens li::before{content:'✓';position:absolute;left:10px;color:#4ade80}
    #pillarStd table{width:100%;border-collapse:collapse;font-size:14px}
    #pillarStd th,#pillarStd td{text-align:left;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.08)}
    #pillarStd th{font:500 11px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.1em;color:#9a9a9a;text-transform:uppercase}
    #pillarStd .ps-pass{color:#4ade80;font:600 12px ui-monospace,SFMono-Regular,Menlo,monospace}
    #pillarStd .ps-note{margin-top:12px;font-size:13px;color:#9a9a9a}
    #pillarStd .ps-note a{color:#9ee7ff}
    @media (max-width:700px){#pillarStd .ps-flow{flex-direction:column}#pillarStd .ps-arrow{transform:rotate(90deg);flex-basis:24px}}`;
    const st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    const frame = (n, title, body) =>
        `<div class="ps-frame"><div class="ps-bar"><span>${title}</span><span>${n}</span></div><div class="ps-body">${body}</div></div>`;

    const diagram = `<div class="ps-flow">${d.flow.map((s, i) =>
        `${i ? '<div class="ps-arrow">→</div>' : ''}<div class="ps-node"><b>${String(i + 1).padStart(2, '0')}</b>${esc(s)}</div>`).join('')}</div>`;
    const caps = `<div class="ps-grid">${d.caps.map(([h, p]) => `<div class="ps-card"><h4>${esc(h)}</h4><p>${esc(p)}</p></div>`).join('')}</div>`;
    const bens = `<ul class="ps-bens">${d.bens.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`;
    const pass = d.tests.filter((t) => t[2] === 'PASS').length;
    const tests = `<table><thead><tr><th>Test</th><th>Result</th><th>Status</th></tr></thead><tbody>${d.tests.map(([t, r, s]) =>
        `<tr><td>${esc(t)}</td><td>${esc(r)}</td><td class="ps-pass">${s}</td></tr>`).join('')}</tbody></table>
        <p class="ps-note">${pass} / ${d.tests.length} PASS · Abu Dhabi · 2026-12-17 · <a href="reports.html">View full report →</a></p>`;

    mount.innerHTML =
        frame('01', `${d.name.toUpperCase()} — DIAGRAM`, diagram) +
        frame('02', 'CAPABILITIES', caps) +
        frame('03', 'BENEFITS', bens) +
        frame('04', 'TEST RESULTS', tests);
})();
