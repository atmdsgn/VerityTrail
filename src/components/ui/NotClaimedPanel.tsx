import { COPY, NOT_CLAIMED_BODY } from "@/lib/copy";
import { Icon } from "./Icon";

export function NotClaimedPanel() {
  return (
    <section aria-labelledby="not-claimed-title" className="not-claimed-panel" id="not-claimed">
      <div className="not-claimed-icon"><Icon name="info" size={22} /></div>
      <div>
        <h2 id="not-claimed-title">{COPY.NOT_CLAIMED_TITLE}</h2>
        <p>{NOT_CLAIMED_BODY}</p>
      </div>
    </section>
  );
}

