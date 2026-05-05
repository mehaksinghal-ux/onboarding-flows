import { BaseAgent } from '../agent-framework/base-agent.js';

/**
 * Agent 1: Research & Diagnosis Agent
 * Autonomously analyzes the problem, queries the knowledge base,
 * identifies risks, and produces a research brief for the team.
 */
export class ResearchAgent extends BaseAgent {
  constructor(bus, kb) {
    super('research', 'Research & Diagnosis', bus, kb);
  }

  async execute(problemStatement) {
    return this.executeSync(problemStatement);
  }

  executeSync(problemStatement) {
    return this.executeWork(problemStatement);
  }

  executeWork(problemStatement) {
    this.status = 'thinking';
    this.think('Received problem statement. Beginning analysis...');

    // Step 1: Parse and understand the problem
    const context = this.analyzeContext(problemStatement);
    this.think(`Detected user type: ${context.userType}, business: ${context.businessType}, mode: ${context.onboardingMode}`);

    // Step 2: Query knowledge base for similar flows
    const similarFlows = this.findSimilarFlows(context);
    this.think(`Found ${similarFlows.length} similar flow(s) in knowledge base`);

    // Step 3: Find applicable patterns
    const applicablePatterns = this.findApplicablePatterns(context);
    this.think(`Identified ${applicablePatterns.length} applicable pattern(s)`);

    // Step 4: Identify risks based on evidence
    const risks = this.assessRisks(context, similarFlows);
    this.think(`Identified ${risks.length} risk(s)`);

    // Step 5: Generate clarification questions
    const questions = this.generateQuestions(context, risks);

    // Step 6: Formulate recommended approach
    const approach = this.formulateApproach(context, similarFlows, applicablePatterns);

    // Step 7: Flag critical issues to orchestrator
    const criticalRisks = risks.filter(r => r.severity === 'high');
    if (criticalRisks.length > 0) {
      this.flag(`${criticalRisks.length} high-severity risk(s) detected: ${criticalRisks.map(r => r.type).join(', ')}`, 'high');
    }

    this.decide(
      `Recommend ${approach.direction}`,
      `Based on ${similarFlows.length} similar flows and ${applicablePatterns.length} applicable patterns`,
      risks.map(r => r.detail)
    );

    this.status = 'done';

    return {
      agent: this.name,
      problemSummary: context.summary,
      detectedContext: {
        userType: context.userType,
        businessType: context.businessType,
        onboardingMode: context.onboardingMode,
        platform: 'web'
      },
      keyConstraints: context.constraints,
      similarFlows: similarFlows.map(f => ({
        platform: f.platform,
        onboardingType: f.onboarding_type || '',
        stepsCount: f.steps_count || f.steps.length,
        timeTaken: f.time_taken || 'N/A',
        volume: f.volume || 'N/A'
      })),
      applicablePatterns: applicablePatterns.map(p => ({
        id: p.id, name: p.name, category: p.category, notes: p.notes
      })),
      risks,
      clarificationQuestions: questions,
      recommendedApproach: approach
    };
  }

  analyzeContext(statement) {
    const lower = statement.toLowerCase();
    this.think('Parsing problem statement for user type, business type, and constraints...');

    const typeMap = {
      delivery_partner: ['driver', 'delivery partner', 'rider', 'delivery boy', 'fe '],
      transporter: ['transporter', 'fleet', 'trucking'],
      shipper: ['shipper', 'seller', 'merchant', 'brand', 'd2c'],
      warehouse_client: ['warehouse', 'wms', 'fulfillment center'],
      employee: ['employee', 'worker', 'loader', 'hr', 'staff', 'adhoc']
    };

    let userType = 'business_user';
    for (const [key, keywords] of Object.entries(typeMap)) {
      if (keywords.some(k => lower.includes(k))) { userType = key; break; }
    }

    let businessType = 'logistics';
    if (lower.includes('ecommerce') || lower.includes('e-commerce')) businessType = 'ecommerce_logistics';
    else if (lower.includes('hyperlocal') || lower.includes('quick commerce')) businessType = 'hyperlocal';
    else if (lower.includes('b2b')) businessType = 'b2b_logistics';
    else if (lower.includes('hr') || lower.includes('workforce')) businessType = 'workforce';

    let onboardingMode = 'self';
    if (lower.includes('assisted') || lower.includes('hr-assisted') || lower.includes('internal'))
      onboardingMode = 'assisted';

    const constraints = [];
    if (lower.includes('kyc') || lower.includes('verification') || lower.includes('aadhaar') || lower.includes('pan') || lower.includes('gst'))
      constraints.push('Government ID verification required (KYC)');
    if (lower.includes('scale') || lower.includes('high volume') || lower.includes('bulk'))
      constraints.push('High-volume onboarding — design for scale');
    if (lower.includes('fast') || lower.includes('quick') || lower.includes('minimal'))
      constraints.push('Speed is priority — minimal upfront friction');
    if (lower.includes('branch') || lower.includes('multiple type') || lower.includes('different flow'))
      constraints.push('Branching logic needed for different user types');
    if (lower.includes('progressive') || lower.includes('defer'))
      constraints.push('Progressive onboarding — defer non-critical steps');
    if (constraints.length === 0) constraints.push('Standard web onboarding for logistics platform');

    return {
      summary: `${onboardingMode === 'assisted' ? 'Assisted' : 'Self-service'} onboarding for ${userType.replace(/_/g, ' ')} on a ${businessType.replace(/_/g, ' ')} platform. ${statement}`,
      userType, businessType, onboardingMode, constraints
    };
  }

  findSimilarFlows(context) {
    this.think('Querying knowledge base for similar onboarding flows...');
    const keywordMap = {
      delivery_partner: ['Partner App'],
      transporter: ['Transporter'],
      shipper: ['Delivery One', 'UCP'],
      warehouse_client: ['WMS'],
      employee: ['HRMS'],
      business_user: ['UCP', 'Delivery One']
    };
    const keywords = keywordMap[context.userType] || ['UCP'];
    const matches = this.kb.findFlows(keywords);

    if (matches.length < 2) {
      this.think('Not enough similar flows found. Adding closest alternatives for comparison.');
      const all = this.kb.getAll('flows');
      const extras = all.filter(f => !matches.includes(f)).slice(0, 2 - matches.length);
      matches.push(...extras);
    }
    return matches;
  }

  findApplicablePatterns(context) {
    this.think('Searching for applicable interaction and system patterns...');
    const categoryMap = {
      delivery_partner: ['authentication', 'data_handling', 'flow_control', 'structure'],
      transporter: ['data_handling', 'structure', 'guidance', 'flow_control'],
      shipper: ['structure', 'data_handling', 'flow_control', 'input'],
      warehouse_client: ['data_handling', 'input', 'structure', 'guidance'],
      employee: ['data_handling', 'scale', 'user_context', 'system_behavior'],
      business_user: ['structure', 'data_handling', 'flow_control', 'authentication']
    };
    const cats = categoryMap[context.userType] || categoryMap.business_user;
    return this.kb.findPatterns(cats)
      .sort((a, b) => cats.indexOf(a.category) - cats.indexOf(b.category));
  }

  assessRisks(context, similarFlows) {
    this.think('Assessing risks based on similar flows and constraints...');
    const risks = [];

    const highStepFlows = similarFlows.filter(f => (f.steps_count || f.steps.length) > 4);
    if (highStepFlows.length > 0) {
      risks.push({
        type: 'high_step_count', severity: 'medium',
        detail: `Similar flows (${highStepFlows.map(f => f.platform).join(', ')}) have 5+ steps — risk of drop-off`,
        mitigation: 'Use progressive onboarding to defer non-critical steps'
      });
    }

    if (context.constraints.some(c => c.includes('KYC'))) {
      risks.push({
        type: 'verification_stacking', severity: 'high',
        detail: 'Multiple verifications (OTP + ID) can cause significant drop-off (INS_03)',
        mitigation: 'Minimize mandatory verifications during signup, use async verification'
      });
    }

    if (context.constraints.some(c => c.includes('scale'))) {
      risks.push({
        type: 'scale_bottleneck', severity: 'high',
        detail: 'High-volume onboarding exposes inefficiencies rapidly (INS_07)',
        mitigation: 'Auto-fetch data, minimize manual entry, design for peak load'
      });
    }

    const crossSystem = this.kb.findPatterns(['system_behavior']).filter(p => p.id === 'PT_SYSTEM_02');
    if (crossSystem.length > 0) {
      risks.push({
        type: 'cross_system_dependency', severity: 'medium',
        detail: 'Cross-system dependencies break onboarding continuity (INS_06)',
        mitigation: 'Keep entire onboarding within a single system'
      });
    }

    risks.push({
      type: 'data_quality', severity: 'medium',
      detail: 'Users provide inaccurate data when fields are irrelevant or unclear (INS_08)',
      mitigation: 'Only collect necessary data at each stage, provide clear helper text'
    });

    return risks;
  }

  generateQuestions(context, risks) {
    this.think('Generating clarification questions based on gaps in understanding...');
    const questions = [
      `What is the primary user persona? (e.g., ${context.userType.replace(/_/g, ' ')}, or different?)`,
      'What is the "first value moment" — what should the user be able to do immediately after basic onboarding?'
    ];

    if (context.constraints.some(c => c.includes('KYC')))
      questions.push('Which government IDs are mandatory vs. optional? Can verification run asynchronously?');
    else
      questions.push('Are there any KYC or compliance requirements (Aadhaar, PAN, GST verification)?');

    if (risks.some(r => r.type === 'high_step_count'))
      questions.push('Which fields/steps can be deferred to post-onboarding without blocking core functionality?');

    if (context.onboardingMode === 'assisted')
      questions.push('What is the expected daily volume? Is the assisting user (HR/ops) tech-savvy?');
    else
      questions.push('Will users onboard on desktop web, mobile web, or both?');

    return questions.slice(0, 5);
  }

  formulateApproach(context, similarFlows, applicablePatterns) {
    this.think('Formulating recommended approach based on all evidence...');
    const relevantInsights = this.kb.findInsights(['onboarding', 'auto-fetch', 'progressive', 'drop']);
    const targetSteps = context.constraints.some(c => c.includes('KYC')) ? '3-5' :
      context.constraints.some(c => c.includes('Speed')) ? '2-3' : '2-4';

    return {
      direction: `${context.onboardingMode === 'assisted' ? 'Assisted' : 'Self-service'} progressive onboarding with auto-fetch and minimal upfront friction`,
      suggestedPatterns: applicablePatterns.slice(0, 6).map(p => `${p.name} (${p.id})`),
      keyInsights: relevantInsights.slice(0, 5).map(i => `${i.id}: ${i.insight}`),
      targetSteps,
      guidelinesApplied: this.kb.findGuidelines('GL_STRUCT').concat(this.kb.findGuidelines('GL_DATA'), this.kb.findGuidelines('GL_VERIFY'))
        .map(g => `${g.id}: ${g.rule}`)
    };
  }
}
