import Link from "next/link";

export default function RealtimePipelines() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-2xl mx-auto px-6 pt-12 pb-4">
        <Link href="/" className="text-[13px]">&larr; Back</Link>
      </header>
      <div className="w-full max-w-2xl mx-auto px-6">
        <hr className="border-t" style={{ borderColor: "var(--border)" }} />
      </div>
      <main className="w-full max-w-2xl mx-auto px-6 py-10 flex-1">
        <span className="text-[12px]" style={{ color: "var(--muted)" }}>August 2023</span>
        <h1 className="text-xl font-semibold mt-1 mb-2">
          Real-Time Streaming Pipelines — Uber
        </h1>
        <p className="text-[13px] mb-8" style={{ color: "var(--muted)" }}>
          Building and optimizing Apache Flink pipelines that processed the entirety of Uber&apos;s
          trip and driver data in real time.
        </p>

        <article className="space-y-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            Uber processes trillions of Kafka messages per day across the company. Our team owned the
            15 pipelines that covered all trip and driver event data — every ride request, driver
            location update, trip state change, and earnings event. These fed an internal tool used
            by customer support agents and engineers to debug issues in real time.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The Architecture
          </h2>

          <p>
            The system had three layers:
          </p>

          <ul className="list-disc list-inside space-y-1">
            <li><strong style={{ color: "var(--foreground)" }}>UI layer</strong> — internal tool for querying and debugging trip/driver data live</li>
            <li><strong style={{ color: "var(--foreground)" }}>Backend service layer</strong> — API serving queries against real-time and historical data</li>
            <li><strong style={{ color: "var(--foreground)" }}>Data pipeline layer</strong> — Apache Flink stream processing, ~300K messages/sec across 15 Kafka topics</li>
          </ul>

          <p>
            Flink jobs wrote to both a real-time data store (for live queries) and a persistent Hive
            data store. We maintained ~1.5 PB of driver data and ~500-600 TB of trip data.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The $900K Optimization
          </h2>

          <p>
            The original architecture had two separate Flink streams for each data type — one
            writing to the real-time store, one writing to Hive for historical queries. Same data,
            processed twice, stored in different formats.
          </p>

          <p>
            I identified this as unnecessary duplication and executed a two-part optimization:
          </p>

          <ol className="list-decimal list-inside space-y-1">
            <li><strong style={{ color: "var(--foreground)" }}>Migrated the serialization format from JSON to Protobuf</strong> — reduced storage footprint and improved serialization/deserialization performance</li>
            <li><strong style={{ color: "var(--foreground)" }}>Merged the two Flink streams into one</strong> — a single stream that writes to both stores, eliminating redundant processing</li>
          </ol>

          <p>
            Combined savings: <strong style={{ color: "var(--foreground)" }}>~$900K/year</strong> in compute (Flink job consolidation)
            and storage costs.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Reliability at Scale
          </h2>

          <p>
            These pipelines had to stay up through every peak period — holidays, major events, surge
            periods. A pipeline outage meant customer support agents couldn&apos;t debug live issues and
            engineers couldn&apos;t investigate production problems. The reliability bar was high because
            the blast radius of a failure was operational, not just technical.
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
