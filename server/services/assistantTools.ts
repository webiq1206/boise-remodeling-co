import { estimatorContinuation } from "@/lib/p5/legacyContinuation";
import type Anthropic from "@anthropic-ai/sdk";

/**
 * The assistant's tools.
 *
 * Owner, 29 November 2026: "Absolutely nothing can use the old original
 * estimators." The assistant used to price in chat: price_remodel_estimate
 * ran this site's remodel engine and price_repair_list ran its RE-10 repair
 * engine. Both tools are gone, their definitions and their code, and this
 * file imports no pricing engine. The assistant can say no price at all: a
 * preliminary range is shown by the instant estimator at /instant-estimate,
 * on its own screen.
 *
 * capture_lead stays as it has been since the calculators moved: it answers
 * with the continuation into the project estimator, issues no price and
 * sends no lead.
 */

/** What the loop carries between requests, inside the signed transcript. */
export interface AssistantSessionState {
  /**
   * Always empty. Kept because signed transcripts from open conversations
   * carry the field; the chat route allows only figures the customer typed.
   */
  groundedPrices: number[];
  /** Always null: nothing is priced in chat. */
  lastEstimate: {
    kind: "remodel" | "repairs";
    label: string;
    priceLow: number;
    priceHigh: number;
    detail: string;
  } | null;
  leadCaptured: boolean;
}

export function emptySessionState(): AssistantSessionState {
  return { groundedPrices: [], lastEstimate: null, leadCaptured: false };
}

/** Tool definitions sent to the model. */
export const ASSISTANT_TOOL_DEFINITIONS: Anthropic.Tool[] = [
  {
    name: "capture_lead",
    description: "Continue the project at /estimate. Returns no price and sends no lead. The customer can carry chat notes using Continue project.",
    input_schema: {
      type: "object" as const,
      properties: {
        name: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        preferredContact: { type: "string", enum: ["email", "phone", "text"] },
        projectSummary: { type: "string", description: "One or two sentences on what they want done." },
        timeline: { type: "string" },
        propertyAddress: { type: "string" },
        zip: { type: "string" },
        conversationSummary: {
          type: "string",
          description: "Faithful recap of the conversation for the team: scope discussed and open questions. No prices.",
        },
      },
      required: ["name", "preferredContact", "projectSummary", "conversationSummary"],
    },
  },
];

export interface ToolExecution {
  /** JSON string handed back to the model as the tool result. */
  resultJson: string;
  /** True when the call was refused; the payload then carries the reason. */
  isError: boolean;
}

function toolError(message: string): ToolExecution {
  return { resultJson: JSON.stringify({ error: message }), isError: true };
}

export async function executeAssistantTool(
  name: string,
  _input: unknown,
  state: AssistantSessionState,
): Promise<ToolExecution> {
  state.groundedPrices = [];
  state.lastEstimate = null;
  if (name === "capture_lead") return { isError: false, resultJson: JSON.stringify(estimatorContinuation()) };
  // The retired pricing tools, and anything else, fail closed.
  return toolError(`Unknown tool "${name}".`);
}
