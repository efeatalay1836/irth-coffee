"use client"

// The steps for adding IRTH Coffee to an iPhone/iPad home screen, which is
// needed before iPhones allow notifications. Tapping outside just closes it.
export function InstallSteps({
  buttonLabel,
  onButton,
  onClose,
}: {
  buttonLabel: string
  onButton: () => void
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-espresso/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-steps-title"
        className="w-full max-w-md rounded-3xl bg-card p-6 text-left"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="install-steps-title" className="text-2xl leading-tight font-semibold">
          Get notified when it&apos;s ready
        </h2>
        <ol className="mt-4 flex flex-col gap-3 text-base">
          <Step number={1}>
            Tap <strong>Share</strong> (the square with an arrow)
          </Step>
          <Step number={2}>
            Choose <strong>Add to Home Screen</strong>
          </Step>
          <Step number={3}>
            Open <strong>IRTH Coffee</strong> from the new icon
          </Step>
        </ol>
        <button
          type="button"
          autoFocus
          onClick={onButton}
          className="mt-6 h-14 w-full rounded-full bg-primary text-lg font-semibold text-white active:bg-espresso"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  )
}

function Step({ number, children }: { number: number; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cappuccino text-sm font-semibold">
        {number}
      </span>
      <span>{children}</span>
    </li>
  )
}
