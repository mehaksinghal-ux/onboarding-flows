/**
 * Base Agent — every agent extends this.
 * Provides identity, context awareness, reasoning log, and communication.
 */
export class BaseAgent {
  constructor(name, role, bus, knowledgeBase) {
    this.name = name;
    this.role = role;
    this.bus = bus;
    this.kb = knowledgeBase;
    this.reasoning = [];   // internal reasoning trace
    this.decisions = [];   // decisions made with rationale
    this.status = 'idle';  // idle, thinking, waiting, done
  }

  /** Log an internal reasoning step */
  think(thought) {
    this.reasoning.push({ timestamp: Date.now(), thought });
  }

  /** Record a decision with rationale */
  decide(decision, rationale, evidence) {
    this.decisions.push({ decision, rationale, evidence: evidence || [] });
    this.think(`DECISION: ${decision} — ${rationale}`);
  }

  /** Send a handoff to the next agent */
  handoff(toAgent, payload) {
    this.think(`Handing off to ${toAgent}`);
    this.bus.post(this.name, toAgent, 'handoff', payload);
  }

  /** Send feedback to another agent */
  sendFeedback(toAgent, message, severity) {
    this.think(`Sending feedback to ${toAgent}: ${message}`);
    this.bus.post(this.name, toAgent, 'feedback', { message, severity });
  }

  /** Flag an issue to the orchestrator */
  flag(issue, severity) {
    this.think(`FLAGGING: [${severity}] ${issue}`);
    this.bus.post(this.name, 'orchestrator', 'flag', { issue, severity });
  }

  /** Broadcast a message to all agents */
  broadcast(message) {
    this.bus.post(this.name, null, 'broadcast', message);
  }

  /** Read incoming handoff data */
  receiveHandoff() {
    return this.bus.getHandoff(this.name);
  }

  /** Read feedback from other agents */
  receiveFeedback() {
    return this.bus.getFeedback(this.name);
  }

  /** Query the knowledge base */
  query(collection, filter) {
    return this.kb.query(collection, filter);
  }

  /** Main execution — subclasses override this */
  async execute(input) {
    throw new Error(`${this.name}.execute() not implemented`);
  }

  /** Synchronous execution wrapper — subclasses override executeWork() */
  executeSync(input) {
    return this.executeWork(input);
  }

  /** Override this in subclasses for the actual work */
  executeWork(input) {
    throw new Error(`${this.name}.executeWork() not implemented`);
  }

  /** Get agent's full state for reporting */
  getState() {
    return {
      name: this.name,
      role: this.role,
      status: this.status,
      reasoning: this.reasoning,
      decisions: this.decisions
    };
  }
}
