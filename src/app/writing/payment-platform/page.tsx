import Link from "next/link";

export default function PaymentPlatform() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-6 pt-12 pb-4">
        <Link href="/" className="text-[13px]">&larr; Back</Link>
      </header>
      <div className="w-full max-w-5xl mx-auto px-6">
        <hr className="border-t" style={{ borderColor: "var(--border)" }} />
      </div>
      <main className="w-full max-w-5xl mx-auto px-6 py-10 flex-1">
        <span className="text-[12px]" style={{ color: "var(--muted)" }}>February 2023</span>
        <h1 className="text-xl font-semibold mt-1 mb-2">
          Building a Payment Platform — Uber
        </h1>
        <p className="text-[13px] mb-8" style={{ color: "var(--muted)" }}>
          Designing and building a retain-and-remit payment system for tax withholding and
          remittance across multiple countries.
        </p>

        <article className="space-y-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            Uber pays millions of driver-partners across hundreds of jurisdictions. In many of these,
            Uber is legally required to retain a portion of partner earnings (for taxes, regulatory
            fees, social contributions) and remit those amounts to the appropriate authorities.
            Every country has different rules, different beneficiaries, different schedules.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The Problem
          </h2>

          <p>
            Before this system existed, the operations team handled retain-and-remit manually. Each
            country&apos;s compliance workflow was a spreadsheet-driven process: calculate withholding
            amounts, generate reports, initiate payments, reconcile. Adding a new country meant
            building a new manual workflow from scratch. The process took about 3 days per cycle.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The System
          </h2>

          <p>
            I designed and built a generic, extensible platform that could handle any country&apos;s
            remittance requirements through configuration rather than code changes. The core ideas:
          </p>

          <ul className="list-disc list-inside space-y-1">
            <li><strong style={{ color: "var(--foreground)" }}>Country-agnostic core</strong> — the withholding, remittance, and reconciliation logic is generic. Country-specific rules plug in as configuration.</li>
            <li><strong style={{ color: "var(--foreground)" }}>Job scheduler</strong> — handles asynchronous file processing, reconciliations, partner communications, weekly disbursement adjustments, and earnings reporting to authorities. Each job type runs in configurable time slots.</li>
            <li><strong style={{ color: "var(--foreground)" }}>End-to-end design</strong> — I created the ERD, proposed the modular low-level design, led implementation, and wrote the runbook and rollback strategy.</li>
          </ul>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The Result
          </h2>

          <p>
            The system reduced the operations team&apos;s workload from <strong style={{ color: "var(--foreground)" }}>3 days to a few hours</strong> per
            cycle. Adding a new country went from &quot;build a new workflow&quot; to &quot;add configuration.&quot;
          </p>

          <p>
            The design principle that mattered most: compliance requirements look wildly different
            across countries on the surface, but the underlying operations (withhold, report, remit,
            reconcile) are the same everywhere. Building the abstraction at the right level — generic
            operations, configurable rules — is what made it extensible without being over-engineered.
          </p>
        </article>
      </main>
      <footer className="w-full max-w-5xl mx-auto px-6 py-8">
        <hr className="border-t mb-6" style={{ borderColor: "var(--border)" }} />
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>Jashwanth Pedapudi</p>
      </footer>
    </div>
  );
}
