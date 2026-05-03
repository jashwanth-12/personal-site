export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="w-full max-w-4xl mx-auto px-6 pt-12 pb-4 flex items-center justify-between">
        <div className="text-base font-semibold tracking-tight">
          Jashwanth Pedapudi
        </div>
        <a
          href="https://www.linkedin.com/in/jashwanth12/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px]"
        >
          LinkedIn
        </a>
      </header>

      <div className="w-full max-w-4xl mx-auto px-6">
        <hr className="border-t" style={{ borderColor: "var(--border)" }} />
      </div>

      {/* Main */}
      <main className="w-full max-w-4xl mx-auto px-6 py-10 flex-1 flex flex-col lg:flex-row gap-12">
        {/* Left column */}
        <div className="flex-1 min-w-0">
          {/* Bio */}
          <p className="mb-10" style={{ color: "var(--muted)" }}>
            Software engineer interested in systems, infrastructure, and ML
            inference. Currently at Meta working on Core Ads Delivery, previously
            at Uber building payments infrastructure and real-time data pipelines.
            Co-founder of{" "}
            <a href="https://monosemantic.com" target="_blank" rel="noopener noreferrer">
              Monosemantic
            </a>
            , an inference-first open-source speech serving platform. IIT Madras,
            Electrical Engineering.
          </p>

          {/* Articles & Projects */}
          <div className="space-y-8">
            <Article
              date="Apr 2026"
              title="Building a Voice AI Agent From Scratch"
              preview="What it takes to go from an open-source speech model to a production voice agent. Deployed Nemotron on Baseten, wired into LiveKit, then built 7000 lines of streaming runtime to make it actually work."
              href="/writing/voice-agent-journey"
            />

            <Article
              date="Apr 2026"
              title="Profiling a Production Streaming ASR Pipeline"
              preview="We were optimizing our streaming RNN-T server for latency. Profiling revealed where the time actually went — and where custom Triton kernels helped, where they didn't."
              href="/writing/profiling"
            />

            <Article
              date="Mar 2026"
              title="Open Source Speech Models Need a Specialist"
              preview="On the gap between open-source ASR model releases and production-ready inference. Why a dedicated optimization and serving layer is needed — and what we learned deploying Nemotron on GPU infrastructure."
              href="/writing/speech-models"
            />

            <Article
              date="Feb 2026"
              title="Learnings from a 2M QPS Ads Endpoint"
              preview="Optimized the ads retrieval phase for a ~2M QPS endpoint on Audience Network. Built a better throttling model based on expected serving cost and moved ad filtering before ranking, saving 7% CPU."
              href="/writing/ads-endpoint"
            />

            <Article
              date="Dec 2025"
              title="Horizon Events in Meta Quest"
              preview="Built the Events Arena from scratch, a 0-to-1 immersive VR venue launched by Zuckerberg at Connect 2025. First-of-its-kind live 3D event experience for up to 1,000 people on Quest, with stereo video, spatial audio, and stadium-scale presence."
              href="/writing/horizon-events"
            />

            <Article
              date="Aug 2023"
              title="Real-Time Streaming Pipelines — Uber"
              preview="Built real-time data pipelines using Apache Flink processing ~300K messages/sec across 15 Kafka pipelines. Migrated JSON to Protobuf and merged redundant streams, saving ~$900K/year."
              href="/writing/realtime-pipelines"
            />

            <Article
              date="Feb 2023"
              title="Building a Payment Platform — Uber"
              preview="Designed and built a retain-and-remit payment system handling tax withholding and remittance across multiple countries. Generic, extensible architecture that reduced operations workload from 3 days to hours."
              href="/writing/payment-platform"
            />
          </div>
        </div>

        {/* Right column — Reading List */}
        <aside className="lg:w-56 shrink-0">
          <h3
            className="text-[11px] font-semibold uppercase tracking-widest mb-4"
            style={{ color: "var(--muted)", letterSpacing: "0.12em" }}
          >
            Reading List
          </h3>
          <ul className="space-y-3 text-[13px]">
            <ReadingItem
              title="Speed-of-Light RNN-T"
              href="https://arxiv.org/abs/2406.03791"
            />
            <ReadingItem
              title="Fast Conformer with Linearly Scalable Attention"
              href="https://arxiv.org/pdf/2312.17279"
            />
            <ReadingItem
              title="Nemotron Speech ASR — Scaling Voice Agents"
              href="https://huggingface.co/blog/nvidia/nemotron-speech-asr-scaling-voice-agents"
            />
            <ReadingItem
              title="NYSRG — Systems Reading Group"
              href="https://notes.ekzhang.com/events/nysrg"
            />
            <ReadingItem
              title="HuggingFace Audio Course"
              href="https://huggingface.co/learn/audio-course/chapter3/introduction"
            />
            <ReadingItem
              title="Modular AI — Graph Inference Docs"
              href="https://docs.modular.com"
            />
          </ul>
        </aside>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-4xl mx-auto px-6 py-8">
        <hr className="border-t mb-6" style={{ borderColor: "var(--border)" }} />
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          Jashwanth Pedapudi
        </p>
      </footer>
    </div>
  );
}

function Article({
  date,
  title,
  preview,
  href,
}: {
  date: string;
  title: string;
  preview: string;
  href?: string;
}) {
  return (
    <div>
      <span className="text-[12px]" style={{ color: "var(--muted)" }}>
        {date}
      </span>
      {href ? (
        <h3 className="font-semibold mt-0.5">
          <a href={href}>{title}</a>
        </h3>
      ) : (
        <h3 className="font-semibold mt-0.5">{title}</h3>
      )}
      <p className="mt-1 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
        {preview}
      </p>
      {href && (
        <a href={href} className="inline-block mt-1.5 text-[13px]">
          Read more &rarr;
        </a>
      )}
    </div>
  );
}

function ReadingItem({ title, href }: { title: string; href: string }) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="leading-snug"
        style={{ color: "var(--muted)" }}
      >
        {title}
      </a>
    </li>
  );
}
