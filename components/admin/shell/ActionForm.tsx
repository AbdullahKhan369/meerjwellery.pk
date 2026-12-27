"use client";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState } from "react";

export type FormState = { error?: string; ok?: string };

type Props = {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  submitLabel: string;
  pendingLabel?: string;
  fullWidth?: boolean;
  warnUnsaved?: boolean;
  children: React.ReactNode;
};

/** Form bound to a server action. Submits by hand so typed values survive a validation error
 *  (React resets forms that use the `action` prop). */
export default function ActionForm({ action, submitLabel, pendingLabel = "Saving…", fullWidth, warnUnsaved, children }: Props) {
  const [state, run, pending] = useActionState(action, {});
  const [dirty, setDirty] = useState(false);
  const router = useRouter();

  // Refresh from the client. revalidatePath() inside these actions could leave the button stuck on "Saving…".
  useEffect(() => { if (state.ok) router.refresh(); }, [state, router]);

  useEffect(() => {
    if (!warnUnsaved || !dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [warnUnsaved, dirty]);

  useEffect(() => { if (state.error) setDirty(true); }, [state]);

  return (
    <form
      className="space-y-4"
      onChange={() => setDirty(true)}
      onSubmit={e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setDirty(false);
        startTransition(() => run(data));
      }}
    >
      {children}
      {state.error && <p role="alert" className="text-sm text-ruby">{state.error}</p>}
      {state.ok && !dirty && !pending && <p role="status" className="text-sm font-medium text-emerald">{state.ok}</p>}
      <button className={`btn-dark ${fullWidth ? "w-full" : ""}`} disabled={pending}>
        {pending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
