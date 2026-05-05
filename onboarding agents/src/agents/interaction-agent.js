import { BaseAgent } from '../agent-framework/base-agent.js';

/**
 * Agent 3: Interaction & UI Logic Agent
 * Converts flow structure into screen-level wireframes with input types and field logic.
 */
export class InteractionAgent extends BaseAgent {
  constructor(bus, kb) {
    super('interaction', 'Interaction & UI Logic', bus, kb);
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
    if (!input) throw new Error('No handoff received from architect agent');

    this.think('Received flow structure. Converting to screen-level wireframes...');

    // Step 1: Resolve field configs using guidelines
    const screens = input.steps.map((step, idx) => {
      this.think(`Building screen ${idx + 1}: ${step.name}`);
      return this.buildScreen(step, idx + 1, input.totalSteps, input.flowName);
    });

    // Step 2: Validate input types against guidelines
    this.validateInputTypes(screens);

    // Step 3: Check for redundant fields
    this.checkRedundancy(screens);

    const guidelinesEnforced = this.kb.findGuidelines('GL_INPUT')
      .concat(this.kb.findGuidelines('GL_DATA').slice(0, 2), this.kb.findGuidelines('GL_HELP'), this.kb.findGuidelines('GL_PROGRESS'))
      .map(g => `${g.id}: ${g.rule}`);

    this.decide(
      `${screens.length} screens with validated input types`,
      'All fields mapped to appropriate input components per guidelines'
    );

    this.status = 'done';

    return {
      agent: this.name,
      flowName: input.flowName,
      totalScreens: screens.length,
      screens,
      globalElements: {
        progressBar: input.totalSteps >= 3,
        backButton: true,
        sessionPersistence: true,
        mobileResponsive: true,
        helperTextEnabled: true
      },
      guidelinesEnforced
    };
  }

  buildScreen(step, stepNumber, totalSteps, flowName) {
    const fields = step.fields.map(f => this.resolveFieldConfig(f));
    const wireframe = this.generateWireframe(step, stepNumber, totalSteps, fields, flowName);

    return {
      stepNumber,
      screenName: step.name,
      purpose: step.purpose,
      fields,
      wireframe,
      helperText: this.generateHelperText(step),
      autoFetchFields: step.autoFetch || [],
      skippable: step.deferrable || !step.required
    };
  }

  resolveFieldConfig(fieldName) {
    this.think(`Resolving input type for field: ${fieldName}`);

    const configs = {
      phone_number: { type: 'phone_input', label: 'Phone Number', placeholder: '+91 98765 43210', validation: 'indian_mobile_10_digit', required: true, helperText: "We'll send an OTP to verify" },
      aadhaar_number: { type: 'text_input', label: 'Aadhaar Number', placeholder: 'XXXX XXXX XXXX', validation: '12_digit_numeric', required: true, helperText: 'Your details will be auto-filled from Aadhaar' },
      pan_number: { type: 'text_input', label: 'PAN Number', placeholder: 'ABCDE1234F', validation: 'pan_format', required: true, helperText: 'Used for identity and tax verification' },
      delivery_mode: { type: 'radio_group', label: 'Delivery Mode', options: ['E-commerce', 'Hyperlocal'], required: true, helperText: 'This determines your onboarding path' },
      vehicle_type: { type: 'radio_group', label: 'Vehicle Type', options: ['Two Wheeler', 'Three Wheeler', 'Four Wheeler'], required: true },
      driving_license: { type: 'file_upload', label: 'Driving License', accept: ['image/jpeg', 'image/png', 'application/pdf'], required: true, helperText: 'Upload front side of your driving license' },
      bank_account: { type: 'text_input', label: 'Bank Account Number', placeholder: 'Account number', validation: 'numeric', required: true, helperText: 'For receiving payouts' },
      name: { type: 'text_input', label: 'Full Name', placeholder: 'Your full name', validation: 'non_empty', required: true },
      email_or_phone: { type: 'text_input', label: 'Email or Phone', placeholder: 'you@company.com or +91 98765 43210', validation: 'email_or_phone', required: true, helperText: "We'll send a verification code" },
      company_name: { type: 'text_input', label: 'Company Name', placeholder: 'Your company name', validation: 'non_empty', required: true },
      gst_number: { type: 'text_input', label: 'GST Number', placeholder: '22AAAAA0000A1Z5', validation: 'gst_format_15_char', required: true, helperText: 'Business details will be auto-filled from GST' },
      gst_or_pan: { type: 'text_input', label: 'GST or PAN Number', placeholder: 'GST (15 chars) or PAN (10 chars)', validation: 'gst_or_pan_format', required: true, helperText: "We'll auto-fetch your business details" },
      fleet_size: { type: 'radio_group', label: 'Fleet Size', options: ['1-5 vehicles', '6-20 vehicles', '21-50 vehicles', '50+ vehicles'], required: true },
      lane_preferences: { type: 'checkbox_group', label: 'Preferred Lanes', options: ['Intra-city', 'Intra-state', 'Inter-state', 'Pan India'], required: false, helperText: 'Select all that apply' },
      shipping_regions: { type: 'checkbox_group', label: 'Shipping Regions', options: ['Metro cities', 'Tier 1', 'Tier 2', 'Tier 3+', 'Pan India'], required: false },
      orders_per_month: { type: 'radio_group', label: 'Monthly Order Volume', options: ['< 100', '100-500', '500-2000', '2000+'], required: false },
      oms_partner: { type: 'dropdown', label: 'OMS Partner', options: 'oms_partner_list', searchable: true, required: true },
      tenant_name: { type: 'text_input', label: 'Tenant Name', placeholder: 'Client tenant identifier', required: true },
      credentials: { type: 'text_input', label: 'Username / Password', placeholder: 'System credentials', required: true },
      product_catalog: { type: 'file_upload', label: 'Product Catalog', accept: ['text/csv', 'application/vnd.ms-excel'], required: true, helperText: 'Upload CSV or Excel file' },
      inventory_source: { type: 'radio_group', label: 'Inventory Source', options: ['OMS Sync', 'Manual Upload', 'API Integration'], required: true },
      update_method: { type: 'radio_group', label: 'Inventory Update Method', options: ['Real-time sync', 'Scheduled sync', 'Manual'], required: true },
      channel_selection: { type: 'checkbox_group', label: 'Sales Channels', options: 'channel_list', required: true },
      channel_mapping: { type: 'table_mapping', label: 'Channel → Warehouse Mapping', required: true, helperText: 'Map each channel to its fulfillment warehouse' },
      city: { type: 'dropdown', label: 'City', options: 'city_list', searchable: true, required: true },
      warehouse: { type: 'dropdown', label: 'Warehouse', options: 'warehouse_list', searchable: true, required: true },
      courier_partners: { type: 'checkbox_group', label: 'Courier Partners', options: 'courier_list', required: true, helperText: 'Select courier partners for your shipments' },
      center: { type: 'dropdown', label: 'Center / Location', options: 'center_list', searchable: true, required: true },
      department: { type: 'dropdown', label: 'Department', options: 'department_list', searchable: true, required: true },
      designation: { type: 'dropdown', label: 'Designation', options: 'designation_list', required: true },
      reporting_manager: { type: 'dropdown', label: 'Reporting Manager', options: 'manager_list', searchable: true, required: true },
      business_category: { type: 'dropdown', label: 'Business Category', options: 'category_list', searchable: true, required: false },
      preferences: { type: 'checkbox_group', label: 'What do you need?', options: ['Shipping', 'Warehousing', 'Returns', 'COD', 'International'], required: false }
    };

    const config = configs[fieldName];
    if (config) {
      // Validate: radio for ≤4 options per GL_INPUT_01
      if (config.type === 'dropdown' && Array.isArray(config.options) && config.options.length <= 4) {
        this.think(`Converting dropdown to radio for "${fieldName}" (≤4 options, per GL_INPUT_01)`);
        config.type = 'radio_group';
      }
      return config;
    }

    return { type: 'text_input', label: fieldName.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), required: true };
  }

  validateInputTypes(screens) {
    this.think('Validating all input types against guidelines...');
    for (const screen of screens) {
      for (const field of screen.fields) {
        if (field.type === 'dropdown' && Array.isArray(field.options) && field.options.length <= 4) {
          this.sendFeedback('architect', `Field "${field.label}" uses dropdown for ≤4 options — should be radio (GL_INPUT_01)`, 'low');
        }
      }
    }
  }

  checkRedundancy(screens) {
    this.think('Checking for redundant fields across screens...');
    const seen = new Set();
    for (const screen of screens) {
      for (const field of screen.fields) {
        const key = field.label.toLowerCase();
        if (seen.has(key)) {
          this.flag(`Duplicate field "${field.label}" found across screens (GL_DATA_03)`, 'medium');
        }
        seen.add(key);
      }
    }
  }

  generateWireframe(step, stepNumber, totalSteps, fields, flowName) {
    const W = 56;
    const lines = [];
    const border = '┌' + '─'.repeat(W) + '┐';
    const bottom = '└' + '─'.repeat(W) + '┘';
    const sep = '├' + '─'.repeat(W) + '┤';
    const pad = (t) => '│ ' + t + ' '.repeat(Math.max(0, W - 1 - t.length)) + '│';
    const empty = '│' + ' '.repeat(W) + '│';

    lines.push(border);
    lines.push(pad(flowName));
    lines.push(pad(`Step ${stepNumber} of ${totalSteps}: ${step.name}`));
    const filled = Math.round((stepNumber / totalSteps) * 30);
    lines.push(pad(`[${('█').repeat(filled)}${'░'.repeat(30 - filled)}] ${Math.round((stepNumber / totalSteps) * 100)}%`));
    lines.push(sep);
    lines.push(empty);
    lines.push(pad(step.purpose));
    lines.push(empty);

    if (step.autoFetch && step.autoFetch.length > 0) {
      lines.push(pad('  ⚡ Auto-filled: ' + step.autoFetch.join(', ').substring(0, 35)));
      lines.push(empty);
    }

    if (fields.length === 0) {
      lines.push(pad("  🎉 You're all set!"));
      lines.push(pad('  ┌──────────────────────────────────┐'));
      lines.push(pad('  │  → Take a quick tour             │'));
      lines.push(pad('  │  → Jump right in                 │'));
      lines.push(pad('  └──────────────────────────────────┘'));
    }

    for (const field of fields) {
      const req = field.required ? ' *' : ' (optional)';
      lines.push(pad(`  ${field.label}${req}`));

      if (['text_input', 'email_input', 'phone_input'].includes(field.type)) {
        const ph = field.placeholder || '';
        lines.push(pad('  ┌──────────────────────────────────┐'));
        lines.push(pad(`  │ ${ph.substring(0, 34).padEnd(34)} │`));
        lines.push(pad('  └──────────────────────────────────┘'));
      } else if (field.type === 'radio_group') {
        const opts = Array.isArray(field.options) ? field.options : [];
        for (const opt of opts.slice(0, 5)) lines.push(pad(`  ○ ${opt}`));
      } else if (field.type === 'checkbox_group') {
        const opts = Array.isArray(field.options) ? field.options : ['Option 1', 'Option 2', 'Option 3'];
        for (const opt of opts.slice(0, 5)) lines.push(pad(`  ☐ ${opt}`));
      } else if (field.type === 'dropdown') {
        lines.push(pad('  ┌──────────────────────────────────┐'));
        lines.push(pad('  │ Select...                    ▼   │'));
        lines.push(pad('  └──────────────────────────────────┘'));
      } else if (field.type === 'file_upload') {
        lines.push(pad('  ┌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┐'));
        lines.push(pad('  ╎  📁 Drag & drop or click to upload ╎'));
        lines.push(pad('  ╎  📷 Or use camera                  ╎'));
        lines.push(pad('  └╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘'));
      } else if (field.type === 'table_mapping') {
        lines.push(pad('  ┌────────────────┬─────────────────┐'));
        lines.push(pad('  │ Channel        │ Warehouse    ▼  │'));
        lines.push(pad('  ├────────────────┼─────────────────┤'));
        lines.push(pad('  │ Channel 1      │ Select...       │'));
        lines.push(pad('  │ Channel 2      │ Select...       │'));
        lines.push(pad('  └────────────────┴─────────────────┘'));
      }

      if (field.helperText) lines.push(pad(`  ℹ ${field.helperText}`));
      lines.push(empty);
    }

    if (step.verification) {
      lines.push(sep);
      lines.push(pad(`  🔐 Verification: ${step.verification}`));
      lines.push(empty);
    }

    lines.push(sep);
    const skipBtn = step.deferrable ? '  [ Skip for now ]' : '';
    const contBtn = '[ Continue → ]';
    lines.push(pad(`${skipBtn}${contBtn.padStart(W - 1 - skipBtn.length)}`));
    lines.push(bottom);

    return lines.join('\n');
  }

  generateHelperText(step) {
    const helpers = [];
    if (step.verification === 'OTP') {
      helpers.push('OTP will be sent to your registered number');
      helpers.push('Code expires in 10 minutes — click resend if needed');
    }
    if (step.verification && step.verification.includes('Aadhaar')) {
      helpers.push('Your name, DOB, and address will be auto-filled from Aadhaar');
      helpers.push('Ensure your Aadhaar-linked mobile is accessible for OTP');
    }
    if (step.autoFetch && step.autoFetch.length > 0) {
      helpers.push(`Auto-fetched fields: ${step.autoFetch.join(', ')}`);
    }
    if (step.deferrable) {
      helpers.push('You can complete this step later from your dashboard');
    }
    return helpers;
  }
}
