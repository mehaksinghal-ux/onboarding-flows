import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '..', 'data');

function load(filename) {
  return JSON.parse(readFileSync(join(dataDir, filename), 'utf-8'));
}

export const onboardingFlows = load('onboarding_flows.json').onboarding_flows;
export const patterns = load('patterns.json').patterns;
export const guidelines = load('guidelines.json').guidelines;
export const insights = load('insights.json').insights;
