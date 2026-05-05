/**
 * Formats the full pipeline output into a readable report.
 */
export function formatReport(result) {
  const lines = [];
  const hr = '═'.repeat(60);
  const hr2 = '─'.repeat(60);

  lines.push('');
  lines.push(hr);
  lines.push('  ONBOARDING FLOW GENERATOR — MULTI-AGENT REPORT');
  lines.push(hr);

  // ── STEP 1: Research ──
  lines.push('');
  lines.push('▶ STEP 1: Research & Diagnosis Agent');
  lines.push(hr2);
  lines.push('');
  lines.push(`Problem: ${result.research.problemSummary}`);
  const ctx = result.research.detectedContext;
  lines.push(`User Type: ${ctx.userType} | Business: ${ctx.businessType} | Mode: ${ctx.onboardingMode} | Platform: ${ctx.platform}`);
  lines.push('');
  lines.push('Key Constraints:');
  for (const c of result.research.keyConstraints) {
    lines.push(`  • ${c}`);
  }
  lines.push('');
  lines.push('Similar Flows Analyzed:');
  for (const f of result.research.similarFlows) {
    lines.push(`  • ${f.platform} (${f.onboardingType}) — ${f.stepsCount} steps, time: ${f.timeTaken}, volume: ${f.volume}`);
  }
  lines.push('');
  lines.push('Applicable Patterns:');
  for (const p of result.research.applicablePatterns.slice(0, 6)) {
    lines.push(`  • ${p.name} [${p.id}] — ${p.notes}`);
  }
  lines.push('');
  lines.push('Risks Identified:');
  for (const r of result.research.risks) {
    lines.push(`  ⚠ [${r.severity.toUpperCase()}] ${r.detail}`);
    lines.push(`    → Mitigation: ${r.mitigation}`);
  }
  lines.push('');
  lines.push('Clarification Questions:');
  result.research.clarificationQuestions.forEach((q, i) => {
    lines.push(`  ${i + 1}. ${q}`);
  });
  lines.push('');
  const approach = result.research.recommendedApproach;
  lines.push('Recommended Approach:');
  lines.push(`  Direction: ${approach.direction}`);
  lines.push(`  Target Steps: ${approach.targetSteps}`);
  lines.push(`  Patterns: ${approach.suggestedPatterns.join(', ')}`);
  lines.push('  Key Insights:');
  for (const ins of approach.keyInsights) {
    lines.push(`    • ${ins}`);
  }

  // ── STEP 2: Flow Architecture ──
  lines.push('');
  lines.push('');
  lines.push('▶ STEP 2: Flow Architect Agent');
  lines.push(hr2);
  lines.push('');
  lines.push(`Flow: ${result.flow.flowName} (${result.flow.onboardingMode})`);
  lines.push(`Steps: ${result.flow.totalSteps} | Estimated Time: ${result.flow.estimatedTimeSeconds}s`);
  lines.push('');
  lines.push('Onboarding Steps:');
  result.flow.steps.forEach((step, idx) => {
    const tags = [];
    if (step.deferrable) tags.push('DEFERRABLE');
    if (!step.required) tags.push('OPTIONAL');
    if (step.verification) tags.push(`VERIFY: ${step.verification}`);
    const tagStr = tags.length > 0 ? ` [${tags.join(' | ')}]` : '';

    lines.push(`  Step ${idx + 1}: ${step.name}${tagStr}`);
    lines.push(`    Purpose: ${step.purpose}`);
    lines.push(`    Fields: ${step.fields.length > 0 ? step.fields.join(', ') : '(none — guided experience)'}`);
    if (step.autoFetch && step.autoFetch.length > 0) {
      lines.push(`    Auto-fetch: ${step.autoFetch.join(', ')}`);
    }
    lines.push(`    Est. Time: ${step.estimatedTimeSec}s`);
    lines.push('');
  });

  if (result.flow.branchingLogic.length > 0) {
    lines.push('Branching Logic:');
    for (const b of result.flow.branchingLogic) {
      lines.push(`  At "${b.atStep}": IF ${b.condition}`);
      lines.push(`    → ${b.action}`);
    }
    lines.push('');
  }

  lines.push('Principles Applied:');
  for (const p of result.flow.appliedPrinciples) {
    lines.push(`  ✓ ${p}`);
  }

  // ── STEP 3: Low-fi Screens ──
  lines.push('');
  lines.push('');
  lines.push('▶ STEP 3: Interaction & UI Logic Agent (Low-fi Wireframes)');
  lines.push(hr2);

  for (const screen of result.interaction.screens) {
    lines.push('');
    lines.push(screen.wireframe);
    if (screen.helperText.length > 0) {
      lines.push('  Helper text:');
      for (const h of screen.helperText) {
        lines.push(`    ℹ ${h}`);
      }
    }
    if (screen.autoFetchFields.length > 0) {
      lines.push(`  Auto-fetch: ${screen.autoFetchFields.join(', ')}`);
    }
    lines.push('');
  }

  lines.push('Guidelines Enforced:');
  for (const g of result.interaction.guidelinesEnforced) {
    lines.push(`  ✓ ${g}`);
  }

  // ── STEP 4: Optimization ──
  lines.push('');
  lines.push('');
  lines.push('▶ STEP 4: Optimization & Review Agent');
  lines.push(hr2);
  lines.push('');
  lines.push(`Overall Score: ${result.optimization.summary.score}`);
  lines.push(`Verdict: ${result.optimization.summary.verdict}`);
  lines.push('');

  lines.push('Guideline Audit:');
  for (const a of result.optimization.guidelineAudit) {
    const icon = a.status === 'PASS' ? '✅' : a.status === 'WARN' ? '⚠️' : '❌';
    lines.push(`  ${icon} ${a.rule}: ${a.description} — ${a.detail}`);
  }
  lines.push('');

  if (result.optimization.frictionPoints.length > 0) {
    lines.push('Friction Points:');
    for (const fp of result.optimization.frictionPoints) {
      lines.push(`  🔴 [${fp.screen}] ${fp.detail}`);
      if (fp.insight) lines.push(`     ${fp.insight}`);
    }
    lines.push('');
  }

  if (result.optimization.redundancies.length > 0) {
    lines.push('Redundancies:');
    for (const r of result.optimization.redundancies) {
      lines.push(`  ♻️  ${r.field}: ${r.issue}`);
    }
    lines.push('');
  }

  lines.push('Improvements:');
  for (const imp of result.optimization.improvements) {
    const icon = imp.priority === 'high' ? '🔥' : imp.priority === 'medium' ? '💡' : '📌';
    lines.push(`  ${icon} [${imp.priority.toUpperCase()}] ${imp.description}`);
    lines.push(`     Impact: ${imp.impact}`);
  }
  lines.push('');

  lines.push('Estimated Impact:');
  lines.push(`  ${result.optimization.summary.estimatedImpact}`);
  lines.push('');
  lines.push(hr);
  lines.push('  END OF REPORT');
  lines.push(hr);
  lines.push('');

  return lines.join('\n');
}
