import express from 'express';
import { generateOnboardingFlow } from './src/pipeline.js';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

app.post('/api/generate', (req, res) => {
  try {
    const { prompt, fields } = req.body;
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: 'Please provide a description' });
    }

    // Build enriched prompt from optional fields
    let enrichedPrompt = prompt.trim();
    if (fields) {
      const parts = [];
      if (fields.userType) parts.push(`User type: ${fields.userType}`);
      if (fields.onboardingMode) parts.push(`Onboarding mode: ${fields.onboardingMode}`);
      if (fields.governmentIds) parts.push(`Government IDs: ${fields.governmentIds}`);
      if (fields.volume) parts.push(`Volume: ${fields.volume}`);
      if (fields.firstValueMoment) parts.push(`First value moment: ${fields.firstValueMoment}`);
      if (fields.constraints) parts.push(`Constraints: ${fields.constraints}`);
      if (parts.length > 0) {
        enrichedPrompt += '\n\nAdditional context:\n' + parts.join('\n');
      }
    }

    const result = generateOnboardingFlow(enrichedPrompt);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong generating the flow' });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Onboarding Flow Generator running at http://localhost:${PORT}\n`);
});
