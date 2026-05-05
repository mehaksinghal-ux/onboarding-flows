let currentData = null;

function useExample(btn) {
  const map = {
    'Shipper B2B with GST': 'Self-service onboarding for shippers on a B2B logistics platform with GST verification',
    'Delivery partner KYC onboarding': 'Delivery partner onboarding for hyperlocal quick commerce with Aadhaar KYC and branching flows',
    'High-volume employee onboarding': 'High-volume HR-assisted employee onboarding for warehouse loaders and ground staff with Aadhaar auto-fetch',
    'Transporter fleet onboarding': 'Transporter self-onboarding with PAN verification, fleet size, lane preferences and GST setup',
    'Warehouse client WMS setup': 'Assisted warehouse client onboarding for WMS with channel mapping, facility setup and courier management'
  };
  const text = map[btn.textContent] || btn.textContent;
  document.getElementById('prompt').value = text;
}

async function generate() {
  const prompt = document.getElementById('prompt').value.trim();
  if (!prompt) return;

  const btn = document.getElementById('generateBtn');
  const btnText = btn.querySelector('.btn-text');
  const btnLoader = btn.querySelector('.btn-loader');

  btn.disabled = true;
  btnText.textContent = 'Generating...';
  btnLoader.style.display = 'block';

  // Collect optional fields
  const fields = {};
  const userType = document.getElementById('field-userType')?.value;
  const onboardingMode = document.getElementById('field-onboardingMode')?.value;
  const governmentIds = document.getElementById('field-governmentIds')?.value?.trim();
  const volume = document.getElementById('field-volume')?.value;
  const firstValueMoment = document.getElementById('field-firstValueMoment')?.value?.trim();
  const constraints = document.getElementById('field-constraints')?.value?.trim();

  if (userType) fields.userType = userType;
  if (onboardingMode) fields.onboardingMode = onboardingMode;
  if (governmentIds) fields.governmentIds = governmentIds;
  if (volume) fields.volume = volume;
  if (firstValueMoment) fields.firstValueMoment = firstValueMoment;
  if (constraints) fields.constraints = constraints;

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, fields: Object.keys(fields).length > 0 ? fields : undefined })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);

    currentData = data;
    renderResults(data);
    document.getElementById('results').style.display = 'block';
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    alert('Error: ' + err.message);
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Generate Flow';
    btnLoader.style.display = 'none';
  }
}

function toggleFields() {
  const panel = document.getElementById('optionalFields');
  const icon = document.getElementById('toggleIcon');
  const btn = document.getElementById('toggleFieldsBtn');
  if (panel.style.display === 'none') {
    panel.style.display = 'block';
    icon.classList.add('open');
    btn.innerHTML = '<span id="toggleIcon" class="open">▶</span> Hide context fields';
  } else {
    panel.style.display = 'none';
    icon.classList.remove('open');
    btn.innerHTML = '<span id="toggleIcon">▶</span> Add context (optional)';
  }
}

function renderResults(data) {
  // Mark pipeline steps done
  for (let i = 1; i <= 4; i++) {
    document.getElementById(`pipe-${i}`).classList.add('done');
  }

  renderResearch(data.research);
  renderFlow(data.flow);
  renderWireframes(data.interaction);
  renderOptimization(data.optimization);
  if (data.agentTeam) renderAgentTeam(data.agentTeam);
  switchTab('research');
}

// ── Tab switching ──
function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelector(`.tab[data-tab="${tab}"]`).classList.add('active');
  document.getElementById(`tab-${tab}`).classList.add('active');
}

// ── Research Tab ──
function renderResearch(r) {
  const ctx = r.detectedContext;
  document.getElementById('tab-research').innerHTML = `
    <div class="card">
      <div class="card-title"><span class="icon">🔍</span> Problem Summary</div>
      <p style="font-size:14px;margin-bottom:12px">${esc(r.problemSummary)}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        <span class="tag tag-purple">${esc(ctx.userType)}</span>
        <span class="tag tag-blue">${esc(ctx.businessType)}</span>
        <span class="tag tag-green">${esc(ctx.onboardingMode)} onboarding</span>
        <span class="tag tag-blue">${esc(ctx.platform)}</span>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-title"><span class="icon">🎯</span> Key Constraints</div>
        <ul class="item-list">
          ${r.keyConstraints.map(c => `<li><span class="bullet">•</span>${esc(c)}</li>`).join('')}
        </ul>
      </div>
      <div class="card">
        <div class="card-title"><span class="icon">📊</span> Similar Flows</div>
        <ul class="item-list">
          ${r.similarFlows.map(f => `
            <li><span class="bullet">📋</span>
              <div><strong>${esc(f.platform)}</strong><br>
              <span style="color:var(--text2);font-size:12px">${esc(f.onboardingType)} · ${f.stepsCount} steps · ${esc(f.timeTaken)} · vol: ${esc(f.volume)}</span></div>
            </li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span class="icon">⚠️</span> Risks Identified</div>
      ${r.risks.map(risk => `
        <div class="risk-item risk-${risk.severity}">
          <div class="risk-label">[${risk.severity.toUpperCase()}] ${esc(risk.detail)}</div>
          <div class="risk-mitigation">→ ${esc(risk.mitigation)}</div>
        </div>`).join('')}
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-title"><span class="icon">❓</span> Clarification Questions</div>
        <ul class="item-list">
          ${r.clarificationQuestions.map((q, i) => `<li><span class="bullet" style="font-weight:700">${i + 1}.</span>${esc(q)}</li>`).join('')}
        </ul>
      </div>
      <div class="card">
        <div class="card-title"><span class="icon">🧩</span> Applicable Patterns</div>
        <ul class="item-list">
          ${r.applicablePatterns.slice(0, 6).map(p => `
            <li><span class="bullet">⚙️</span>
              <div><strong>${esc(p.name)}</strong> <span class="tag tag-blue">${esc(p.id)}</span><br>
              <span style="color:var(--text2);font-size:12px">${esc(p.notes)}</span></div>
            </li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span class="icon">🧭</span> Recommended Approach</div>
      <p style="font-size:14px;margin-bottom:10px"><strong>${esc(r.recommendedApproach.direction)}</strong></p>
      <p style="font-size:13px;color:var(--text2);margin-bottom:8px">Target: ${esc(r.recommendedApproach.targetSteps)} steps</p>
      <div style="font-size:13px">
        <strong>Key Insights:</strong>
        <ul class="item-list" style="margin-top:6px">
          ${r.recommendedApproach.keyInsights.map(i => `<li><span class="bullet">💡</span>${esc(i)}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;
}

// ── Flow Tab ──
function renderFlow(f) {
  document.getElementById('tab-flow').innerHTML = `
    <div class="card" style="text-align:center;padding:20px">
      <h2 style="font-size:20px;margin-bottom:6px">${esc(f.flowName)}</h2>
      <div style="display:flex;justify-content:center;gap:20px;color:var(--text2);font-size:14px">
        <span>📋 ${f.totalSteps} steps</span>
        <span>⏱️ ~${f.estimatedTimeSeconds}s</span>
        <span>🔄 ${esc(f.onboardingMode)}</span>
      </div>
    </div>

    ${f.steps.map((step, idx) => {
      const tags = [];
      if (step.deferrable) tags.push('<span class="tag tag-yellow">Deferrable</span>');
      if (!step.required) tags.push('<span class="tag tag-yellow">Optional</span>');
      if (step.verification) tags.push(`<span class="tag tag-red">🔐 ${esc(step.verification)}</span>`);
      if (step.autoFetch && step.autoFetch.length > 0) tags.push('<span class="tag tag-green">⚡ Auto-fetch</span>');

      return `
        <div class="flow-step" data-step="${idx + 1}">
          <div class="flow-step-name">${esc(step.name)}</div>
          <div class="flow-step-purpose">${esc(step.purpose)}</div>
          <div class="flow-step-meta">${tags.join('')}</div>
          <div class="flow-detail"><strong>Fields:</strong> ${step.fields.length > 0 ? step.fields.map(f => esc(f)).join(', ') : '<em>Guided experience (no fields)</em>'}</div>
          ${step.autoFetch && step.autoFetch.length > 0 ? `<div class="flow-detail"><strong>Auto-fetch:</strong> ${step.autoFetch.map(a => esc(a)).join(', ')}</div>` : ''}
          <div class="flow-detail"><strong>Est. time:</strong> ${step.estimatedTimeSec}s</div>
        </div>`;
    }).join('')}

    ${f.branchingLogic.length > 0 ? `
      <div class="card">
        <div class="card-title"><span class="icon">🔀</span> Branching Logic</div>
        ${f.branchingLogic.map(b => `
          <div class="branch-item">
            <div class="branch-condition">At "${esc(b.atStep)}": IF ${esc(b.condition)}</div>
            <div class="branch-action">→ ${esc(b.action)}</div>
          </div>`).join('')}
      </div>` : ''}

    <div class="card">
      <div class="card-title"><span class="icon">✅</span> Principles Applied</div>
      <ul class="item-list">
        ${f.appliedPrinciples.map(p => `<li><span class="bullet">✓</span>${esc(p)}</li>`).join('')}
      </ul>
    </div>
  `;
}

// ── Wireframes Tab ──
function renderWireframes(interaction) {
  document.getElementById('tab-wireframes').innerHTML = `
    <div class="card" style="padding:16px;margin-bottom:20px">
      <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--text2)">
        <span>📱 ${interaction.totalScreens} screens</span>
        <span>${interaction.globalElements.progressBar ? '✅' : '❌'} Progress bar</span>
        <span>${interaction.globalElements.backButton ? '✅' : '❌'} Back button</span>
        <span>${interaction.globalElements.sessionPersistence ? '✅' : '❌'} Session persistence</span>
        <span>${interaction.globalElements.mobileResponsive ? '✅' : '❌'} Mobile responsive</span>
      </div>
    </div>

    ${interaction.screens.map(screen => `
      <div class="wireframe-container">
        <div class="wireframe-header">
          <span>Step ${screen.stepNumber}: ${esc(screen.screenName)}</span>
          <span style="font-size:12px;color:var(--text2)">${screen.skippable ? '⏭️ Skippable' : '✅ Required'}</span>
        </div>
        <div class="wireframe-body">
          <div class="wireframe-pre">${esc(screen.wireframe)}</div>
        </div>
        ${screen.helperText.length > 0 || screen.autoFetchFields.length > 0 ? `
          <div class="wireframe-helpers">
            ${screen.helperText.map(h => `<div>ℹ️ ${esc(h)}</div>`).join('')}
            ${screen.autoFetchFields.length > 0 ? `<div>⚡ Auto-fetch: ${screen.autoFetchFields.map(f => esc(f)).join(', ')}</div>` : ''}
          </div>` : ''}
      </div>`).join('')}

    <div class="card">
      <div class="card-title"><span class="icon">📏</span> Guidelines Enforced</div>
      <ul class="item-list">
        ${interaction.guidelinesEnforced.map(g => `<li><span class="bullet">✓</span>${esc(g)}</li>`).join('')}
      </ul>
    </div>
  `;
}

// ── Optimization Tab ──
function renderOptimization(opt) {
  const score = parseInt(opt.summary.score);
  const scoreClass = score >= 85 ? 'excellent' : score >= 70 ? 'good' : score >= 50 ? 'fair' : 'poor';

  document.getElementById('tab-optimization').innerHTML = `
    <div class="score-card">
      <div class="score-number ${scoreClass}">${opt.summary.score}</div>
      <div class="score-verdict">${esc(opt.summary.verdict)}</div>
    </div>

    <div class="card">
      <div class="card-title"><span class="icon">📋</span> Guideline Audit</div>
      ${opt.guidelineAudit.map(a => {
        const icon = a.status === 'PASS' ? '✅' : a.status === 'WARN' ? '⚠️' : '❌';
        return `
          <div class="audit-row">
            <span class="audit-icon">${icon}</span>
            <span class="audit-rule">${esc(a.rule)}</span>
            <span>${esc(a.description)}</span>
            <span class="audit-detail">— ${esc(a.detail)}</span>
          </div>`;
      }).join('')}
    </div>

    ${opt.frictionPoints.length > 0 ? `
      <div class="card">
        <div class="card-title"><span class="icon">🔴</span> Friction Points</div>
        ${opt.frictionPoints.map(fp => `
          <div class="risk-item risk-${fp.severity}">
            <div class="risk-label">[${esc(fp.screen)}] ${esc(fp.detail)}</div>
            ${fp.insight ? `<div class="risk-mitigation">${esc(fp.insight)}</div>` : ''}
          </div>`).join('')}
      </div>` : ''}

    ${opt.redundancies.length > 0 ? `
      <div class="card">
        <div class="card-title"><span class="icon">♻️</span> Redundancies</div>
        <ul class="item-list">
          ${opt.redundancies.map(r => `<li><span class="bullet">♻️</span><strong>${esc(r.field)}</strong>: ${esc(r.issue)}</li>`).join('')}
        </ul>
      </div>` : ''}

    <div class="card">
      <div class="card-title"><span class="icon">🚀</span> Improvements</div>
      ${opt.improvements.map(imp => `
        <div class="improvement-item improvement-${imp.priority}">
          <div class="improvement-priority">${imp.priority === 'high' ? '🔥' : imp.priority === 'medium' ? '💡' : '📌'} ${imp.priority}</div>
          <div>${esc(imp.description)}</div>
          <div class="improvement-impact">Impact: ${esc(imp.impact)}</div>
        </div>`).join('')}
    </div>

    <div class="card" style="text-align:center">
      <p style="font-size:14px;color:var(--text2)">${esc(opt.summary.estimatedImpact)}</p>
    </div>
  `;
}

// ── Agent Team Tab ──
function renderAgentTeam(team) {
  const el = document.getElementById('tab-agents');
  if (!team) { el.innerHTML = '<div class="card"><p>Agent team data not available</p></div>'; return; }

  const totalReasoning = team.agents.reduce((s, a) => s + (a.reasoning?.length || 0), 0);
  const totalDecisions = team.agents.reduce((s, a) => s + (a.decisions?.length || 0), 0);

  el.innerHTML = `
    <div class="team-stats">
      <div class="team-stat">
        <div class="team-stat-value">${team.agents.length}</div>
        <div class="team-stat-label">Agents</div>
      </div>
      <div class="team-stat">
        <div class="team-stat-value">${team.iterations}</div>
        <div class="team-stat-label">Iteration(s)</div>
      </div>
      <div class="team-stat">
        <div class="team-stat-value">${team.communicationLog.length}</div>
        <div class="team-stat-label">Messages</div>
      </div>
      <div class="team-stat">
        <div class="team-stat-value">${totalReasoning}</div>
        <div class="team-stat-label">Reasoning Steps</div>
      </div>
      <div class="team-stat">
        <div class="team-stat-value">${totalDecisions}</div>
        <div class="team-stat-label">Decisions</div>
      </div>
      <div class="team-stat">
        <div class="team-stat-value">${team.flags.length}</div>
        <div class="team-stat-label">Flags</div>
      </div>
    </div>

    <!-- Communication Log -->
    <div class="card">
      <div class="card-title"><span class="icon">💬</span> Agent Communication Log</div>
      ${team.communicationLog.map(msg => `
        <div class="comm-log-item">
          <span class="comm-from">${esc(msg.from)}</span>
          <span class="comm-arrow">→</span>
          <span class="comm-to">${esc(msg.to)}</span>
          <span class="comm-type">${esc(msg.type)}</span>
          <span class="comm-summary">${esc(msg.summary)}</span>
        </div>`).join('')}
    </div>

    ${team.flags.length > 0 ? `
      <div class="card">
        <div class="card-title"><span class="icon">🚩</span> Flags Raised</div>
        ${team.flags.map(f => `
          <div class="risk-item risk-${f.severity}">
            <div class="risk-label">[${esc(f.from)}] ${esc(f.issue)}</div>
          </div>`).join('')}
      </div>` : ''}

    <!-- Individual Agent Details -->
    ${team.agents.map(agent => `
      <div class="agent-card">
        <div class="agent-card-header">
          <h3>🤖 ${esc(agent.name)} <span style="color:var(--text2);font-weight:400">— ${esc(agent.role)}</span></h3>
          <span class="tag tag-green">${esc(agent.status)}</span>
        </div>
        <div class="agent-card-body">
          ${agent.decisions && agent.decisions.length > 0 ? `
            <div style="margin-bottom:16px">
              <strong style="font-size:13px;color:var(--text2)">Decisions Made:</strong>
              ${agent.decisions.map(d => `
                <div class="decision-item">
                  <div>${esc(d.decision)}</div>
                  <div class="decision-rationale">${esc(d.rationale)}</div>
                </div>`).join('')}
            </div>` : ''}
          
          <details>
            <summary style="cursor:pointer;font-size:13px;color:var(--text2);margin-bottom:8px">
              Reasoning Trace (${agent.reasoning?.length || 0} steps)
            </summary>
            ${(agent.reasoning || []).map(r => `
              <div class="reasoning-step">
                <span class="reasoning-icon">💭</span>
                <span>${esc(r.thought)}</span>
              </div>`).join('')}
          </details>
        </div>
      </div>`).join('')}
  `;
}

// ── Utility ──
function esc(str) {
  if (str == null) return '';
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

// Allow Enter key to generate
document.getElementById('prompt').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    generate();
  }
});
