import Exa from "exa-js";
import type { ArticleCategory, SourceReference } from "@/domain/entities/article";
import { normalizeSourceUrl } from "@/lib/article-dedup";

const RESEARCH_SOURCE_LIMIT = 2;
const SEARCH_CANDIDATE_COUNT = 5;

export interface ExaResearchInput {
  title: string;
  description: string;
  seedUrl: string;
  category: ArticleCategory;
}

export interface ExaResearchDocument {
  source: SourceReference;
  highlights: string[];
}

function getHostname(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

function toIsoDate(value?: string): string | undefined {
  if (!value) return undefined;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? undefined : new Date(timestamp).toISOString();
}

/**
 * Finds independent corroboration for an RSS candidate before article synthesis.
 * Search uses Exa's recommended token-efficient highlights and an explicit
 * objective because this is one step of the larger editorial pipeline.
 */
export class ExaResearchService {
  private readonly client: Exa | null;

  constructor(apiKey = process.env.EXA_API_KEY?.trim()) {
    this.client = apiKey ? new Exa(apiKey) : null;
  }

  get isConfigured(): boolean {
    return this.client !== null;
  }

  async findCorroboratingSources(input: ExaResearchInput): Promise<ExaResearchDocument[]> {
    if (!this.client) return [];

    const query = `latest independent reporting and primary documentation about ${input.title}`;
    const objective = `I am preparing an original analytical news report about ${input.title} in the ${input.category} category. Rank primary documents and substantive independent reporting first. Exclude duplicate copies of the seed article, opinion-only pages, and pages without useful evidence. Pull specific facts, figures, dates, disagreements, limitations, and real-world implications that can corroborate the report or add meaningful context. RSS summary for disambiguation: ${input.description}`;

    const response = await this.client.search(query, {
      type: "auto",
      objective,
      // Five candidates give us room to reject duplicates while storing at most
      // two independent sources; this is an intentional editorial limit.
      numResults: SEARCH_CANDIDATE_COUNT,
      contents: { highlights: true },
      timeout: 20000,
    });

    const seedHost = getHostname(input.seedUrl);
    const seedUrl = normalizeSourceUrl(input.seedUrl);
    const seenHosts = new Set<string>(seedHost ? [seedHost] : []);
    const seenUrls = new Set<string>(seedUrl ? [seedUrl] : []);
    const documents: ExaResearchDocument[] = [];

    for (const result of response.results) {
      const host = getHostname(result.url);
      const normalizedUrl = normalizeSourceUrl(result.url);
      const highlights = (result.highlights || [])
        .map((highlight) => highlight.trim())
        .filter((highlight) => highlight.length >= 40);

      if (!host || !normalizedUrl || highlights.length === 0) continue;
      if (seenHosts.has(host) || seenUrls.has(normalizedUrl)) continue;

      seenHosts.add(host);
      seenUrls.add(normalizedUrl);

      const publisher = host;
      documents.push({
        source: {
          name: result.title?.trim() || publisher,
          url: result.url,
          publisher,
          publishedAt: toIsoDate(result.publishedDate),
          isPrimary: false,
          // Exa does not supply a credibility score, so do not invent one.
        },
        highlights,
      });

      if (documents.length >= RESEARCH_SOURCE_LIMIT) break;
    }

    return documents;
  }
}
