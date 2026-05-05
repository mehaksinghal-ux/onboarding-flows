import { generateOnboardingFlow } from './pipeline.js';
import { formatReport } from './formatter.js';
import { writeFileSync, mkdirSync } from 'fs';
import { createInterface } from 'readline';

const rl = createInterface({ input: process.stdin, output: process.stdout });

function ask(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function run() {
  // If a problem statement was passed as CLI arg, use it directly
  const cliInput = process.argv.slice(2).join(' ').trim();

  if (cliInput) {
    generate(cliInput);
    rl.close();
    return;
  }

  // Interactive mode
  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   ONBOARDING FLOW GENERATOR                        ║');
  console.log('║   Describe the onboarding you want to build.       ║');
  console.log('║   Type "exit" to quit.                              ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');
  console.log('Examples:');
  console.log('  → Delivery partner onboarding with Aadhaar KYC');
  console.log('  → Shipper self-onboarding for B2B logistics with GST');
  console.log('  → High-volume employee onboarding for warehouse workers');
  console.log('  → Transporter onboarding with fleet and lane setup');
  console.log('');

  while (true) {
    const input = await ask('Describe your onboarding flow → ');
    if (!input || input.trim().toLowerCase() === 'exit') {
      console.log('\nBye 👋\n');
      rl.close();
      break;
    }
    generate(input.trim());
    console.log('\n─── Ready for another one. Type "exit" to quit. ───\n');
  }
}

function generate(problemStatement) {
  console.log(`\nGenerating onboarding flow for:\n"${problemStatement}"\n`);

  const result = generateOnboardingFlow(problemStatement);
  const report = formatReport(result);
  console.log(report);

  // Save JSON output
  mkdirSync('output', { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outputPath = `output/result-${timestamp}.json`;
  writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`JSON saved to ${outputPath}`);
}

run();
