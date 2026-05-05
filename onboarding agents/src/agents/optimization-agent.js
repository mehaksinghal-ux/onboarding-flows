import { BaseAgent } from '../agent-framework/base-agent.js';

/**
 * Agent 4: Optimization & Review Agent
 * Evaluates the flow, identifies friction, and can send feedback to architect for revision.
 */
export class OptimizationAgent extends BaseAgent {
  constructor(bus, kb) {
    super('optimization', 'Optimization & Review', bus, kb);
  }

  async execute() {
    return this.executeSync();
  }

  executeSync() {
    return this.executeWork();
  }

  executeWork() {
    this.status = 'thinking';
    const input = this.receiveHandoff();
    if (!input) throw new Error('No handoff received');

    const { interaction, flow, research } = input;

    this.think('Received flow and wireframes. Beginning optimization review...');

    // Step 1: Audit against guidelines
    const audit = this.auditGuidelines(interaction, flow);
    this.think(`Guideline audit complete: ${audit.filter(a => a.status === 'PASS').length}/${audit.length} passed`);

    // Step 2: Identify friction points
    const frictionPoints = this.identifyFriction(interaction, flow);
    this.think(`Found ${frictionPoints.length} friction point(s)`);

    // Step 3: Find redundancies
    const redundancies = this.findRedundancies(interaction);

    // Step 4: Generate improvements
    const improvements = this.suggestImprovements(interaction, flow, research);

    // Step 5: Calculate score
    const score = this.calculateScore(audit, frictionPoints, redundancies);

    // Step 6: Determine if feedback loop is needed
    const feedbackForArchitect = this.determineFeedback(frictionPoints, audit, flow);
    if (feedbackForArchitect.length > 0) {
      this.think(`Sending ${feedbackForArchitect.length} feedback item(s) to architect for revision`);
    } else {
      this.think('Flow passes review — no revision needed');
    }

    this.decide(
      `Score: ${score}/100 — ${feedbackForArchitect.length > 0 ? 'Revision recommended' : 'Ready for implementation'}`,
      `Based on ${audit.length} guideline checks, ${frictionPoints.length} friction points, ${improvements.length} improvements`,
      frictionPoints.map(f => f.detail)
    );

    this.status = 'done';

    return {
      agent: this.name,
      overallScore: score,
      guidelineAudit: audit,
      frictionPoints,
      redundancies,
      improvements,
      feedbackForArchitect,
      optimizedFlow: {
        ...interaction,
        optimizationsApplied: improvements.filter(i => i.priority === 'high').map(i => i.description)
      },
      summary: this.generateSummary(score, improvements, frictionPoints)
    };
  }

  auditGuidelines(interaction, flow) {
    this.think('Running guideline audit...');
    const results = [];

    results.push({
      rule: 'GL_STRUCT_01', description: 'Limit steps to ~5',
      status: flow.totalSteps <= 5 ? 'PASS' : 'WARN',
      detail: `Flow has ${flow.totalSteps} steps`
    });

    const step1Fields = interaction.screens[0]?.fields?.length || 0;
    results.push({
      rule: 'GL_STRUCT_02', description: 'Separate account creation from profile setup',
      status: step1Fields <= 3 ? 'PASS' : 'WARN',
      detail: `Step 1 has ${step1Fields} field(s)`
    });

    const deferrableSteps = flow.steps.filter(s => s.deferrable);
    results.push({
      rule: 'GL_STRUCT_03', description: 'Use progressive onboarding',
      status: deferrableSteps.length > 0 ? 'PASS' : 'WARN',
      detail: deferrableSteps.length > 0
        ? `${deferrableSteps.length} deferrable step(s): ${deferrableSteps.map(s => s.name).join(', ')}`
        : 'No deferrable steps'
    });

    const autoFetchSteps = flow.steps.filter(s => s.autoFetch && s.autoFetch.length > 0);
    results.push({
      rule: 'GL_DATA_01', description: 'Auto-fetch from verified sources',
      status: autoFetchSteps.length > 0 ? 'PASS' : 'FAIL',
      detail: `${autoFetchSteps.length} step(s) use auto-fetch`
    });

    let inputIssues = 0;
    for (const screen of interaction.screens) {
      for (const field of screen.fields) {
        if (field.type === 'dropdown' && Array.isArray(field.options) && field.options.length <= 4) inputIssues++;
      }
    }
    results.push({
      rule: 'GL_INPUT_01', description: 'Radio buttons for ≤4 options',
      status: inputIssues === 0 ? 'PASS' : 'WARN',
      detail: inputIssues === 0 ? 'All small option sets use radio' : `${inputIssues} dropdown(s) could be radio`
    });

    const verificationSteps = flow.steps.filter(s => s.verification);
    results.push({
      rule: 'GL_VERIFY_01', description: 'Minimize mandatory verifications',
      status: verificationSteps.length <= 2 ? 'PASS' : 'WARN',
      detail: `${verificationSteps.length} verification step(s): ${verificationSteps.map(s => s.verification).join(', ')}`
    });

    results.push({
      rule: 'GL_PROGRESS_01', description: 'Show progress indicators',
      status: interaction.globalElements.progressBar ? 'PASS' : 'FAIL',
      detail: interaction.globalElements.progressBar ? 'Progress bar enabled' : 'Missing'
    });

    results.push({
      rule: 'GL_HELP_01', description: 'Contextual helper text',
      status: interaction.globalElements.helperTextEnabled ? 'PASS' : 'WARN',
      detail: 'Helper text enabled'
    });

    return results;
  }

  identifyFriction(interaction, flow) {
    this.think('Scanning for friction points...');
    const points = [];

    for (const screen of interaction.screens) {
      if (screen.fields.length > 4) {
        points.push({
          screen: screen.screenName, type: 'too_many_fields', severity: 'medium',
          detail: `${screen.fields.length} fields — consider splitting`,
          insight: 'INS_03: Users drop off when onboarding front-loads too many requirements'
        });
      }
      const uploads = screen.fields.filter(f => f.type === 'file_upload');
      if (uploads.length > 0) {
        points.push({
          screen: screen.screenName, type: 'file_upload', severity: 'high',
          detail: `${uploads.length} file upload(s) — highest drop-off input type`,
          insight: 'Ensure drag-and-drop + camera capture are available'
        });
      }
    }

    const verifications = flow.steps.filter(s => s.verification);
    if (verifications.length > 2) {
      points.push({
        screen: 'Overall', type: 'verification_stacking', severity: 'high',
        detail: `${verifications.length} verification steps — sequential verification friction`,
        insight: 'GL_VERIFY_02: Avoid sequential verification flows'
      });
    }

    if (flow.estimatedTimeSeconds > 60) {
      points.push({
        screen: 'Overall', type: 'long_flow',
        severity: flow.estimatedTimeSeconds > 90 ? 'high' : 'medium',
        detail: `Estimated ${flow.estimatedTimeSeconds}s — target is ≤60s`,
        insight: 'INS_01: Design decisions determine onboarding time'
      });
    }

    return points;
  }

  findRedundancies(interaction) {
    const redundancies = [];
    const seen = new Set();
    for (const screen of interaction.screens) {
      for (const field of screen.fields) {
        const key = field.label.toLowerCase();
        if (seen.has(key)) {
          redundancies.push({ field: key, issue: 'Duplicate field across steps (GL_DATA_03)' });
        }
        seen.add(key);
      }
    }
    return redundancies;
  }

  suggestImprovements(interaction, flow, research) {
    this.think('Generating improvement suggestions...');
    const improvements = [];

    const autoFetchSteps = flow.steps.filter(s => s.autoFetch && s.autoFetch.length > 0);
    if (autoFetchSteps.length > 0) {
      improvements.push({
        type: 'maximize_auto_fetch', priority: 'high',
        description: 'Maximize auto-fetch: Aadhaar→profile, PAN→name, GST→business, Pincode→city/state (INS_02)',
        impact: 'Single biggest factor in reducing onboarding time'
      });
    }

    improvements.push({
      type: 'dashboard_onboarding', priority: 'medium',
      description: 'Use dashboard CTAs for deferred steps (GL_STRUCT_04)',
      impact: 'Makes onboarding feel lightweight'
    });

    if (flow.steps.some(s => s.verification)) {
      improvements.push({
        type: 'async_verification', priority: 'medium',
        description: 'Run verification async — let users proceed while it completes (GL_ASYNC_01)',
        impact: 'Reduces perceived wait time'
      });
    }

    if (autoFetchSteps.length > 0) {
      improvements.push({
        type: 'graceful_fallback', priority: 'medium',
        description: 'Add manual entry fallback when auto-fetch fails',
        impact: 'Prevents flow blockage on API failures'
      });
    }

    improvements.push({
      type: 'input_clarity', priority: 'low',
      description: 'Use radio/checkbox over chips — clarity over aesthetics (INS_09, GL_INPUT_03)',
      impact: 'Prevents single vs multi-select ambiguity'
    });

    if (research.keyConstraints.some(c => c.includes('scale'))) {
      improvements.push({
        type: 'scale_optimization', priority: 'high',
        description: 'Optimize for peak scale: batch processing, pre-loaded dropdowns (INS_07)',
        impact: 'Critical for high-volume scenarios'
      });
    }

    return improvements;
  }

  /** Determine if feedback should be sent back to architect for revision */
  determineFeedback(frictionPoints, audit, flow) {
    const feedback = [];

    const heavyScreens = frictionPoints.filter(f => f.type === 'too_many_fields');
    if (heavyScreens.length > 0) {
      feedback.push({
        message: `Screens with too many fields: ${heavyScreens.map(f => f.screen).join(', ')} — consider splitting`,
        severity: 'medium'
      });
    }

    const verificationIssue = frictionPoints.find(f => f.type === 'verification_stacking');
    if (verificationIssue) {
      feedback.push({
        message: 'Too many sequential verifications — consolidate or make some async',
        severity: 'high'
      });
    }

    // Only send feedback on first pass (revision count 0)
    if (flow.revisionCount > 0) {
      this.think('This is already a revised flow — accepting current state');
      return [];
    }

    return feedback;
  }

  calculateScore(audit, frictionPoints, redundancies) {
    let score = 100;
    for (const r of audit) {
      if (r.status === 'FAIL') score -= 10;
      if (r.status === 'WARN') score -= 5;
    }
    for (const fp of frictionPoints) {
      if (fp.severity === 'high') score -= 8;
      if (fp.severity === 'medium') score -= 4;
    }
    score -= redundancies.length * 5;
    return Math.max(0, Math.min(100, score));
  }

  generateSummary(score, improvements, frictionPoints) {
    const highPriority = improvements.filter(i => i.priority === 'high');
    return {
      score: `${score}/100`,
      verdict: score >= 85 ? 'Excellent — ready for implementation' :
               score >= 70 ? 'Good — minor improvements recommended' :
               score >= 50 ? 'Fair — several improvements needed' :
               'Needs significant rework',
      topActions: highPriority.map(i => i.description),
      frictionAreas: frictionPoints.length,
      estimatedImpact: highPriority.length > 0
        ? `Implementing ${highPriority.length} high-priority improvement(s) can significantly reduce onboarding time and drop-offs`
        : 'Flow is well-optimized'
    };
  }
}
