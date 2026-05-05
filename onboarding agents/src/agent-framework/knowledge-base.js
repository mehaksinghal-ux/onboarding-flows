import { onboardingFlows, patterns, guidelines, insights } from '../data-loader.js';

/**
 * Knowledge Base — shared data layer all agents can query.
 * Wraps the JSON datasets with query/filter capabilities.
 */
export class KnowledgeBase {
  constructor() {
    this.collections = {
      flows: onboardingFlows,
      patterns,
      guidelines,
      insights
    };
  }

  /** Query a collection with optional filter function */
  query(collection, filterFn) {
    const data = this.collections[collection];
    if (!data) return [];
    if (!filterFn) return data;
    return data.filter(filterFn);
  }

  /** Find flows matching keywords */
  findFlows(keywords) {
    const lower = keywords.map(k => k.toLowerCase());
    return this.collections.flows.filter(f => {
      const text = `${f.platform} ${f.onboarding_type || ''} ${f.user_type || ''}`.toLowerCase();
      return lower.some(k => text.includes(k));
    });
  }

  /** Find patterns by category */
  findPatterns(categories) {
    return this.collections.patterns.filter(p => categories.includes(p.category));
  }

  /** Find guidelines by ID prefix */
  findGuidelines(prefix) {
    return this.collections.guidelines.filter(g => g.id.startsWith(prefix));
  }

  /** Find insights matching keywords */
  findInsights(keywords) {
    const lower = keywords.map(k => k.toLowerCase());
    return this.collections.insights.filter(i => {
      const text = `${i.insight} ${i.evidence} ${i.implication}`.toLowerCase();
      return lower.some(k => text.includes(k));
    });
  }

  /** Get all data for a collection */
  getAll(collection) {
    return this.collections[collection] || [];
  }
}
