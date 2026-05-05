import { MessageBus } from './message-bus.js';
import { KnowledgeBase } from './knowledge-base.js';
import { ResearchAgent } from '../agents/research-agent.js';
import { FlowArchitectAgent } from '../agents/flow-architect-agent.js';
import { InteractionAgent } from '../agents/interaction-agent.js';
import { OptimizationAgent } from '../agents/optimization-agent.js';

/**
 * Orchestrator — manages the agent team.
 * 
 * Responsibilities:
 * - Initializes agents with shared bus and knowledge base
 * - Manages execution sequence with handoffs
 * - Handles feedback loops (optimization → architect)
 * - Collects flags and resolves conflicts
 * - Produces the final combined report
 */
export class Orchestrator {
  constructor() {
    this.bus = new MessageBus();
    this.kb = new KnowledgeBase();
    this.maxIterations = 2; // max feedback loops before forcing completion
    this.flags = [];

    // Initialize agent team
    this.agents = {
      research: new ResearchAgent(this.bus, this.kb),
      architect: new FlowArchitectAgent(this.bus, this.kb),
      interaction: new InteractionAgent(this.bus, this.kb),
      optimization: new OptimizationAgent(this.bus, this.kb)
    };

    // Listen for flags from any agent
    this.bus.subscribe('orchestrator', (msg) => {
      if (msg.type === 'flag') {
        this.flags.push({ from: msg.from, ...msg.payload });
      }
    });
  }

  /** Run the full agent pipeline with feedback loops */
  async run(problemStatement) {
    const startTime = Date.now();

    // ── Phase 1: Research Agent ──
    this.bus.post('orchestrator', 'research', 'handoff', { problemStatement });
    const research = await this.agents.research.execute(problemStatement);

    // ── Phase 2: Flow Architect Agent ──
    this.agents.research.handoff('architect', research);
    let flow = await this.agents.architect.execute();

    // ── Phase 3: Interaction Agent ──
    this.agents.architect.handoff('interaction', flow);
    let interaction = await this.agents.interaction.execute();

    // ── Phase 4: Optimization Agent (with feedback loop) ──
    this.agents.interaction.handoff('optimization', { interaction, flow, research });
    let optimization = await this.agents.optimization.execute();

    // ── Feedback Loop: Optimization → Architect → Interaction ──
    let iteration = 0;
    while (optimization.feedbackForArchitect && optimization.feedbackForArchitect.length > 0 && iteration < this.maxIterations) {
      iteration++;

      // Send feedback
      for (const fb of optimization.feedbackForArchitect) {
        this.agents.optimization.sendFeedback('architect', fb.message, fb.severity);
      }

      // Architect revises
      flow = await this.agents.architect.revise(optimization.feedbackForArchitect);

      // Interaction rebuilds
      this.agents.architect.handoff('interaction', flow);
      interaction = await this.agents.interaction.execute();

      // Optimization re-evaluates
      this.agents.interaction.handoff('optimization', { interaction, flow, research });
      optimization = await this.agents.optimization.execute();
    }

    const elapsed = Date.now() - startTime;

    // ── Compile final report ──
    return {
      research,
      flow,
      interaction,
      optimization,
      agentTeam: {
        agents: Object.values(this.agents).map(a => a.getState()),
        communicationLog: this.bus.getLog(),
        flags: this.flags,
        iterations: iteration + 1,
        totalTimeMs: elapsed
      }
    };
  }
}
