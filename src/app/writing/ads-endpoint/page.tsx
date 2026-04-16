import Link from "next/link";

export default function AdsEndpoint() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-2xl mx-auto px-6 pt-12 pb-4">
        <Link href="/" className="text-[13px]">&larr; Back</Link>
      </header>
      <div className="w-full max-w-2xl mx-auto px-6">
        <hr className="border-t" style={{ borderColor: "var(--border)" }} />
      </div>
      <main className="w-full max-w-2xl mx-auto px-6 py-10 flex-1">
        <span className="text-[12px]" style={{ color: "var(--muted)" }}>February 2026</span>
        <h1 className="text-xl font-semibold mt-1 mb-2">
          Learnings from a 2M QPS Ads Endpoint
        </h1>
        <p className="text-[13px] mb-8" style={{ color: "var(--muted)" }}>
          Notes from working on Core Ads Delivery at Meta — the retrieval phase of ad serving for
          Audience Network (third-party apps).
        </p>

        <article className="space-y-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            The ads retrieval system on Audience Network serves ~2M queries per second. At that scale,
            small inefficiencies compound fast. A 1% CPU regression means hundreds of machines. A
            bad throttling decision means either dropped revenue or overloaded infrastructure.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Throttling Based on Expected Serving Cost
          </h2>

          <p>
            The original throttling system made binary decisions — let a request through or drop it —
            based on simple load signals. The problem: not all requests cost the same to serve. A
            request with 500 candidate ads costs significantly more than one with 10, but the
            throttler treated them identically.
          </p>

          <p>
            We rebuilt the throttling model to use <strong style={{ color: "var(--foreground)" }}>expected serving cost</strong> as
            the decision input. Instead of &quot;is the system busy?&quot; the question became &quot;can the system
            afford this specific request?&quot; This meant cheaper requests could still flow during partial
            overload, while expensive requests got shed first.
          </p>

          <p>
            The result was more accurate throttling — fewer false drops during normal traffic, faster
            shedding during genuine overload.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Moving Filtering Before Ranking
          </h2>

          <p>
            The retrieval pipeline had a classic ordering problem: we were running the full ranking
            stage on ads that would later be filtered out for eligibility reasons (targeting
            mismatch, budget exhaustion, policy violations). The ranking stage is expensive — it
            involves ML model inference for each candidate.
          </p>

          <p>
            We moved the eligibility filters upstream, before ranking. Ads that can&apos;t possibly win
            get dropped before we spend compute scoring them. This saved <strong style={{ color: "var(--foreground)" }}>7% CPU</strong> across
            the retrieval system — a significant reduction at this scale.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            What I Took Away
          </h2>

          <p>
            Working on a 2M QPS system teaches you to think in distributions, not averages. P50
            latency can look fine while P99 is on fire. A throttling model that works at 1M QPS can
            fall apart at 2M because the cost distribution shifts. And the biggest wins often come
            from reordering operations — not from making individual operations faster.
          </p>
        </article>
      </main>
      <footer className="w-full max-w-2xl mx-auto px-6 py-8">
        <hr className="border-t mb-6" style={{ borderColor: "var(--border)" }} />
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>Jashwanth Pedapudi</p>
      </footer>
    </div>
  );
}
