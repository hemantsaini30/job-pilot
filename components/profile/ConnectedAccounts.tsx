import { CARD_CLASS } from "@/components/profile/field-styles";
import { LinkedInIcon } from "@/components/profile/LinkedInIcon";

export function ConnectedAccounts() {
  return (
    <section className={CARD_CLASS}>
      <h2 className="text-lg font-semibold text-text-primary">
        Connected Accounts
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        Connect your LinkedIn to let the agent handle manual apply with LinkedIn
        workflows.
      </p>
      <div className="mt-6 flex flex-col gap-4 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-linkedin-light">
            <LinkedInIcon className="size-5 text-linkedin" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">LinkedIn</h3>
            <p className="text-xs text-text-muted">Not connected</p>
          </div>
        </div>
        {/* Visual only: there is no LinkedIn connection yet */}
        <button
          type="button"
          className="h-[42px] cursor-pointer rounded-lg bg-linkedin px-4 text-sm font-medium text-linkedin-foreground shadow-sm hover:opacity-90"
        >
          Connect LinkedIn
        </button>
      </div>
    </section>
  );
}
