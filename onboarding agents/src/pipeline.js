import { MessageBus } from './agent-framework/message-bus.js';
import { KnowledgeBase } from './agent-framework/knowledge-base.js';
import { ResearchAgent } from './agents/research-agent.js';
import { FlowArchitectAgent } from './agents/flow-architect-agent.js';
import { InteractionAgent } from './agents/interaction-agent.js';
import { OptimizationAgent } from './agents/optimization-agent.js';

/**
 * Runs the full multi-agent pipeline synchronously.
 * Agents communicate through a shared message bus with feedback loops.
 */
export function generateOnboardingFlow(problemStatement) {
  const bus = new MessageBus();
  const kb = new KnowledgeBase();
  const flags = [];

  // Initialize agent team
  const agents = {
    research: new ResearchAgent(bus, kb),
    architect: new FlowArchitectAgent(bus, kb),
    interaction: new InteractionAgent(bus, kb),
    optimization: new OptimizationAgent(bus, kb)
  };

  // Listen for flags
  bus.subscribe('orchestrator', (msg) => {
    if (msg.type === 'flag') flags.push({ from: msg.from, ...msg.payload });
  });

  // ── Phase 1: Research ──
  bus.post('orchestrator', 'research', 'handoff', { problemStatement });
  const research = agents.research.executeSync(problemStatement);

  // ── Phase 2: Flow Architect ──
  agents.research.handoff('architect', research);
  let flow = agents.architect.executeSync();

  // ── Phase 3: Interaction ──
  agents.architect.handoff('interaction', flow);
  let interaction = agents.interaction.executeSync();

  // ── Phase 4: Optimization (with feedback loop) ──
  agents.interaction.handoff('optimization', { interaction, flow, research });
  let optimization = agents.optimization.executeSync();

  // ── Feedback Loop ──
  let iteration = 0;
  const maxIterations = 2;
  while (optimization.feedbackForArchitect && optimization.feedbackForArchitect.length > 0 && iteration < maxIterations) {
    iteration++;

    for (const fb of optimization.feedbackForArchitect) {
      agents.optimization.sendFeedback('architect', fb.message, fb.severity);
    }

    flow = agents.architect.reviseSync(optimization.feedbackForArchitect);
    agents.architect.handoff('interaction', flow);
    interaction = agents.interaction.executeSync();
    agents.interaction.handoff('optimization', { interaction, flow, research });
    optimization = agents.optimization.executeSync();
  }

  return {
    research,
    flow,
    interaction,
    optimization,
    agentTeam: {
      agents: Object.values(agents).map(a => a.getState()),
      communicationLog: bus.getLog(),
      flags,
      iterations: iteration + 1,
      totalTimeMs: 0
    }
  };
}
