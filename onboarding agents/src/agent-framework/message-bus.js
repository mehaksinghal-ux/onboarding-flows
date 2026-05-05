/**
 * Message Bus — shared communication layer between agents.
 * Agents post messages, other agents can read the full conversation history.
 */
export class MessageBus {
  constructor() {
    this.messages = [];
    this.listeners = new Map();
  }

  /** Post a message from one agent to another (or broadcast) */
  post(from, to, type, payload) {
    const msg = {
      id: this.messages.length + 1,
      timestamp: Date.now(),
      from,
      to,       // null = broadcast
      type,     // 'handoff', 'feedback', 'question', 'answer', 'flag', 'result'
      payload
    };
    this.messages.push(msg);

    // Notify listeners
    const key = to || '*';
    if (this.listeners.has(key)) {
      this.listeners.get(key).forEach(cb => cb(msg));
    }
    if (to && this.listeners.has('*')) {
      this.listeners.get('*').forEach(cb => cb(msg));
    }

    return msg;
  }

  /** Subscribe to messages directed at a specific agent */
  subscribe(agentName, callback) {
    if (!this.listeners.has(agentName)) {
      this.listeners.set(agentName, []);
    }
    this.listeners.get(agentName).push(callback);
  }

  /** Get all messages for a specific agent */
  getMessagesFor(agentName) {
    return this.messages.filter(m => m.to === agentName || m.to === null);
  }

  /** Get the last handoff payload directed at an agent */
  getHandoff(agentName) {
    const handoffs = this.messages.filter(m => m.to === agentName && m.type === 'handoff');
    return handoffs.length > 0 ? handoffs[handoffs.length - 1].payload : null;
  }

  /** Get all feedback messages for an agent */
  getFeedback(agentName) {
    return this.messages
      .filter(m => m.to === agentName && m.type === 'feedback')
      .map(m => m.payload);
  }

  /** Get full conversation log */
  getLog() {
    return this.messages.map(m => ({
      id: m.id,
      from: m.from,
      to: m.to || 'ALL',
      type: m.type,
      summary: typeof m.payload === 'string' ? m.payload : (m.payload?.summary || m.payload?.message || JSON.stringify(m.payload).slice(0, 100))
    }));
  }
}
