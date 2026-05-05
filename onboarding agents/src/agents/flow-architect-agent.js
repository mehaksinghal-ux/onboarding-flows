import { BaseAgent } from '../agent-framework/base-agent.js';

/**
 * Agent 2: Flow Architect Agent
 * Designs the onboarding structure. Can revise based on feedback from optimization agent.
 */
export class FlowArchitectAgent extends BaseAgent {
  constructor(bus, kb) {
    super('architect', 'Flow Architect', bus, kb);
    this.revisionCount = 0;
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
    if (!input) throw new Error('No handoff received from research agent');

    this.think('Received research brief. Designing onboarding flow...');

    const { userType, businessType, onboardingMode } = input.detectedContext;
    const constraints = input.keyConstraints;

    // Step 1: Select flow template based on user type
    const steps = this.buildFlow(userType, businessType, constraints);
    this.think(`Built ${steps.length}-step flow for ${userType}`);

    // Step 2: Define branching logic
    const branching = this.defineBranching(userType, steps);
    this.think(`Defined ${branching.length} branching rule(s)`);

    // Step 3: Validate against guidelines
    this.validateAgainstGuidelines(steps);

    // Step 4: Apply principles
    const principles = this.getAppliedPrinciples(constraints);

    const result = this.buildResult(userType, onboardingMode, steps, branching, principles);

    this.decide(
      `${steps.length}-step ${onboardingMode} flow with ${branching.length} branch(es)`,
      `Optimized for ${userType} based on similar flows and guidelines`,
      constraints
    );

    this.status = 'done';
    return result;
  }

  /** Revise the flow based on feedback from optimization agent */
  async revise(feedbackItems) {
    return this.reviseSync(feedbackItems);
  }

  reviseSync(feedbackItems) {
    this.revisionCount++;
    this.status = 'thinking';
    this.think(`Revision #${this.revisionCount}: Processing ${feedbackItems.length} feedback item(s) from optimization agent`);

    const input = this.receiveHandoff();
    const { userType, businessType, onboardingMode } = input.detectedContext;
    const constraints = input.keyConstraints;

    let steps = this.buildFlow(userType, businessType, constraints);

    // Apply each feedback item
    for (const fb of feedbackItems) {
      this.think(`Applying feedback: ${fb.message}`);

      if (fb.message.includes('too many fields')) {
        steps = this.splitHeavySteps(steps);
        this.decide('Split heavy steps', fb.message);
      }
      if (fb.message.includes('verification') || fb.message.includes('sequential')) {
        steps = this.consolidateVerifications(steps);
        this.decide('Consolidated verification steps', fb.message);
      }
      if (fb.message.includes('deferrable') || fb.message.includes('skip')) {
        steps = this.addDeferrals(steps);
        this.decide('Added deferral options to non-critical steps', fb.message);
      }
    }

    const branching = this.defineBranching(userType, steps);
    const principles = this.getAppliedPrinciples(constraints);
    const result = this.buildResult(userType, onboardingMode, steps, branching, principles);

    this.status = 'done';
    return result;
  }

  buildResult(userType, onboardingMode, steps, branching, principles) {
    const label = userType.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    return {
      agent: this.name,
      flowName: `${label} Web Onboarding`,
      onboardingMode,
      totalSteps: steps.length,
      estimatedTimeSeconds: steps.reduce((s, step) => s + step.estimatedTimeSec, 0),
      steps,
      branchingLogic: branching,
      appliedPrinciples: principles,
      guidelinesApplied: this.kb.findGuidelines('GL_STRUCT')
        .concat(this.kb.findGuidelines('GL_DATA').slice(0, 1), this.kb.findGuidelines('GL_VERIFY').slice(0, 1))
        .map(g => `${g.id}: ${g.rule}`),
      revisionCount: this.revisionCount
    };
  }

  buildFlow(userType, businessType, constraints) {
    this.think(`Building flow template for user type: ${userType}`);

    const templates = {
      delivery_partner: [
        { name: 'Signup', purpose: 'Quick entry via phone OTP — single field, lowest friction', fields: ['phone_number'], verification: 'OTP', autoFetch: [], estimatedTimeSec: 10, required: true, deferrable: false },
        { name: 'Identity Verification', purpose: 'Aadhaar-based auto-fetch to populate profile — minimal manual entry', fields: ['aadhaar_number'], verification: 'Aadhaar OTP', autoFetch: ['name', 'dob', 'gender', 'address from Aadhaar'], estimatedTimeSec: 15, required: true, deferrable: false },
        { name: 'Work Preferences', purpose: 'Understand delivery mode to route to correct flow', fields: ['delivery_mode', 'vehicle_type'], verification: null, autoFetch: [], estimatedTimeSec: 8, required: true, deferrable: false },
        { name: 'Documents & Payout', purpose: 'Collect remaining KYC docs and bank details — deferrable for quick start', fields: ['pan_number', 'driving_license', 'bank_account'], verification: 'PAN auto-verify', autoFetch: ['name verification from PAN'], estimatedTimeSec: 20, required: false, deferrable: true },
        { name: 'Ready to Deliver', purpose: 'Confirmation + first delivery guidance — the value moment', fields: [], verification: null, autoFetch: [], estimatedTimeSec: 5, required: true, deferrable: false }
      ],
      transporter: [
        { name: 'Get Started', purpose: 'Phone-based signup with OTP — fast entry', fields: ['phone_number'], verification: 'OTP', autoFetch: [], estimatedTimeSec: 10, required: true, deferrable: false },
        { name: 'Business Identity', purpose: 'PAN-based auto-fetch for company details', fields: ['pan_number'], verification: 'PAN verification', autoFetch: ['company_name', 'legal_entity_type from PAN'], estimatedTimeSec: 12, required: true, deferrable: false },
        { name: 'Company Profile', purpose: 'Business details and fleet information', fields: ['company_name', 'fleet_size', 'lane_preferences'], verification: null, autoFetch: ['company_name pre-filled from PAN'], estimatedTimeSec: 15, required: true, deferrable: false },
        { name: 'Financial Setup', purpose: 'GST and bank details — deferrable via dashboard', fields: ['gst_number', 'bank_account'], verification: 'GST auto-verify', autoFetch: ['business_address from GST'], estimatedTimeSec: 15, required: false, deferrable: true }
      ],
      shipper: [
        { name: 'Create Account', purpose: 'Quick signup with name and contact — get into the platform fast', fields: ['name', 'phone_number', 'company_name'], verification: null, autoFetch: [], estimatedTimeSec: 12, required: true, deferrable: false },
        { name: 'Business Activation', purpose: 'GST-based verification to unlock shipping — auto-fetch business details', fields: ['gst_number'], verification: 'GST auto-verify + OTP', autoFetch: ['business_name', 'business_address', 'legal_entity from GST'], estimatedTimeSec: 15, required: true, deferrable: false },
        { name: 'Shipping Preferences', purpose: 'Configure shipping regions and volume — personalize experience', fields: ['shipping_regions', 'orders_per_month'], verification: null, autoFetch: [], estimatedTimeSec: 10, required: false, deferrable: true },
        { name: 'Place First Order', purpose: 'Guided first shipment — the value moment', fields: [], verification: null, autoFetch: [], estimatedTimeSec: 5, required: true, deferrable: false }
      ],
      warehouse_client: [
        { name: 'Partner Setup', purpose: 'Link OMS partner and create tenant — assisted by ops team', fields: ['oms_partner', 'tenant_name', 'credentials'], verification: null, autoFetch: [], estimatedTimeSec: 15, required: true, deferrable: false },
        { name: 'Inventory Configuration', purpose: 'Set up product catalog and inventory source', fields: ['product_catalog', 'inventory_source', 'update_method'], verification: null, autoFetch: ['catalog from OMS integration'], estimatedTimeSec: 20, required: true, deferrable: false },
        { name: 'Channel & Facility Mapping', purpose: 'Map sales channels to warehouses — combined to reduce steps', fields: ['channel_selection', 'channel_mapping', 'city', 'warehouse'], verification: null, autoFetch: ['available warehouses from system'], estimatedTimeSec: 20, required: true, deferrable: false },
        { name: 'Courier Setup', purpose: 'Select and configure courier partners', fields: ['courier_partners'], verification: null, autoFetch: ['available couriers from system'], estimatedTimeSec: 10, required: true, deferrable: false }
      ],
      employee: [
        { name: 'ID Entry', purpose: 'Single Aadhaar entry — auto-fetch all profile data', fields: ['aadhaar_number'], verification: 'Aadhaar auto-fetch', autoFetch: ['name', 'dob', 'gender', 'address', 'photo from Aadhaar'], estimatedTimeSec: 8, required: true, deferrable: false },
        { name: 'Assignment', purpose: 'Assign center, department, and role — HR fills this', fields: ['center', 'department', 'designation', 'reporting_manager'], verification: null, autoFetch: ['center list', 'department list from system'], estimatedTimeSec: 12, required: true, deferrable: false },
        { name: 'Confirmation', purpose: 'Review auto-filled data and confirm — employee ID generated', fields: [], verification: null, autoFetch: [], estimatedTimeSec: 5, required: true, deferrable: false }
      ],
      business_user: [
        { name: 'Get Started', purpose: 'Quick signup — email/phone with minimal fields', fields: ['name', 'email_or_phone'], verification: 'OTP', autoFetch: [], estimatedTimeSec: 12, required: true, deferrable: false },
        { name: 'Business Verification', purpose: 'GST or PAN-based auto-fetch for business identity', fields: ['gst_or_pan'], verification: 'Auto-verify', autoFetch: ['business_name', 'address', 'legal_entity from GST/PAN'], estimatedTimeSec: 15, required: true, deferrable: false },
        { name: 'Setup & Personalize', purpose: 'Configure preferences and workspace', fields: ['business_category', 'preferences'], verification: null, autoFetch: [], estimatedTimeSec: 10, required: false, deferrable: true },
        { name: 'First Action', purpose: 'Guide to first meaningful action — the value moment', fields: [], verification: null, autoFetch: [], estimatedTimeSec: 5, required: true, deferrable: false }
      ]
    };

    return templates[userType] || templates.business_user;
  }

  defineBranching(userType, steps) {
    const branches = [];
    if (userType === 'delivery_partner') {
      branches.push({ atStep: 'Work Preferences', condition: 'User selects "E-commerce" delivery mode', action: 'Show payout model + frequency fields, skip vehicle details' });
      branches.push({ atStep: 'Work Preferences', condition: 'User selects "Hyperlocal" delivery mode', action: 'Show vehicle details + driving license fields, skip payout model' });
      branches.push({ atStep: 'Documents & Payout', condition: 'User clicks "Complete later"', action: 'Mark as pending → allow basic deliveries → prompt from dashboard' });
    }
    if (userType === 'transporter') {
      branches.push({ atStep: 'Financial Setup', condition: 'User clicks "Set up later"', action: 'Skip → allow lane browsing → block bidding until GST verified' });
    }
    if (userType === 'shipper') {
      branches.push({ atStep: 'Business Activation', condition: 'User does not have GST', action: 'Offer PAN + Aadhaar alternative verification path' });
      branches.push({ atStep: 'Shipping Preferences', condition: 'User clicks "Skip for now"', action: 'Use defaults → allow first order → prompt preferences from dashboard' });
    }
    if (userType === 'warehouse_client') {
      branches.push({ atStep: 'Channel & Facility Mapping', condition: 'Single channel / single warehouse', action: 'Auto-select and skip mapping table → go to Courier Setup' });
    }
    if (userType === 'employee') {
      branches.push({ atStep: 'ID Entry', condition: 'Aadhaar auto-fetch fails', action: 'Fall back to manual entry of name, DOB, gender, address' });
    }
    return branches;
  }

  /** Split steps that have too many fields */
  splitHeavySteps(steps) {
    this.think('Checking for steps with too many fields to split...');
    const result = [];
    for (const step of steps) {
      if (step.fields.length > 4) {
        const mid = Math.ceil(step.fields.length / 2);
        result.push({ ...step, fields: step.fields.slice(0, mid), name: `${step.name} (1/2)`, estimatedTimeSec: Math.ceil(step.estimatedTimeSec / 2) });
        result.push({ ...step, fields: step.fields.slice(mid), name: `${step.name} (2/2)`, estimatedTimeSec: Math.floor(step.estimatedTimeSec / 2) });
        this.think(`Split "${step.name}" into two sub-steps`);
      } else {
        result.push(step);
      }
    }
    return result;
  }

  /** Consolidate multiple verification steps */
  consolidateVerifications(steps) {
    this.think('Checking for verification consolidation opportunities...');
    // Make non-critical verifications async
    return steps.map(s => {
      if (s.verification && s.deferrable) {
        this.think(`Making verification on "${s.name}" async`);
        return { ...s, verification: `${s.verification} (async)` };
      }
      return s;
    });
  }

  /** Add deferral options to non-critical steps */
  addDeferrals(steps) {
    return steps.map(s => {
      if (!s.required && !s.deferrable) {
        this.think(`Making "${s.name}" deferrable`);
        return { ...s, deferrable: true };
      }
      return s;
    });
  }

  validateAgainstGuidelines(steps) {
    const structGuidelines = this.kb.findGuidelines('GL_STRUCT');
    if (steps.length > 5) {
      this.flag(`Flow has ${steps.length} steps — exceeds GL_STRUCT_01 recommendation of ~5`, 'medium');
    }
    if (steps[0] && steps[0].fields.length > 3) {
      this.flag(`Step 1 has ${steps[0].fields.length} fields — violates GL_STRUCT_02 (separate account from profile)`, 'medium');
    }
  }

  getAppliedPrinciples(constraints) {
    const principles = [
      'Progressive onboarding — get users in fast, complete profile later (GL_STRUCT_03)',
      'Auto-fetch over manual entry — use Aadhaar/PAN/GST APIs (GL_DATA_01)',
      'Just-in-time data collection — ask only when needed (GL_FLOW_04)',
      'Minimal upfront friction — fewest possible fields on step 1 (GL_STRUCT_02)'
    ];
    if (constraints.some(c => c.includes('scale')))
      principles.push('Scale-ready design — optimized for high-volume onboarding (GL_SCALE_01)');
    if (constraints.some(c => c.includes('assisted') || c.includes('low-literacy')))
      principles.push('Assisted onboarding support — simplified UI for operators (GL_USER_01)');
    return principles;
  }
}
