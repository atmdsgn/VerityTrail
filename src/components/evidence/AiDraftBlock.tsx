import { COPY } from "@/lib/copy";
import type { AiStatus } from "@/lib/domain";
import { Icon } from "@/components/ui/Icon";

type AiDraftBlockProps = {
  status: AiStatus;
  summary?: string;
  onCitation?: () => void;
};

export function AiDraftBlock({ status, summary, onCitation }: AiDraftBlockProps) {
  if (status === "ok") {
    return <section aria-labelledby="ai-draft-title" className="ai-draft-block"><div className="ai-draft-heading"><Icon name="spark" size={18} /><h2 id="ai-draft-title">{COPY.AI_DRAFT_LABEL}</h2></div><p>{summary ?? "No draft summary was returned."}</p><p className="ai-draft-note">This is a draft for a human reviewer, not a finding.</p>{onCitation ? <button className="text-button" onClick={onCitation} type="button">View cited source span</button> : null}</section>;
  }

  if (status === "unavailable") return <section aria-labelledby="ai-unavailable-title" className="ai-draft-block ai-draft-unavailable"><div className="ai-draft-heading"><Icon name="alert" size={18} /><h2 id="ai-unavailable-title">{COPY.AI_UNAVAILABLE}</h2></div><p>The deterministic evidence is still available. No AI text was included because the model step was unavailable.</p></section>;
  if (status === "disabled") return <p className="ai-off-note"><Icon name="info" size={16} />AI drafts are off for this run.</p>;
  return <p className="ai-off-note"><Icon name="info" size={16} />No AI draft was run for this alert.</p>;
}

