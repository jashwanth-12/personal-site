import Link from "next/link";

export default function SpeechModels() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-6 pt-12 pb-4">
        <Link href="/" className="text-[13px]">
          &larr; Back
        </Link>
      </header>

      <div className="w-full max-w-5xl mx-auto px-6">
        <hr className="border-t" style={{ borderColor: "var(--border)" }} />
      </div>

      <main className="w-full max-w-5xl mx-auto px-6 py-10 flex-1">
        <span className="text-[12px]" style={{ color: "var(--muted)" }}>
          April 2026
        </span>
        <h1 className="text-xl font-semibold mt-1 mb-6">
          Open Source Speech Models Need a Specialist
        </h1>

        <div className="space-y-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            Open-source ASR models have gotten remarkably good. NVIDIA&apos;s FastConformer and
            Nemotron, Meta&apos;s MMS, OpenAI&apos;s Whisper — the accuracy gap with commercial APIs
            like Deepgram and Google Speech has nearly closed. But there&apos;s a catch: getting these
            models into production is still brutally hard.
          </p>

          <p>
            The problem isn&apos;t the model. It&apos;s everything around it. You need streaming support
            (most models are batch-only out of the box), you need to handle WebSocket connections at
            scale, you need GPU memory management for concurrent streams, and you need sub-200ms
            latency for real-time voice agents. None of this ships with the model checkpoint.
          </p>

          <p>
            We ran benchmarks comparing Nemotron, Whisper, and Deepgram Nova-3 on LibriSpeech
            test-clean. The WER numbers were within a point of each other. But Deepgram&apos;s P95
            latency was 3x better out of the box — not because their model is faster, but because
            they&apos;ve spent years optimizing the inference stack around it.
          </p>

          <p>
            That&apos;s the gap. Open-source speech models need a dedicated inference layer — one that
            handles streaming, batching, GPU scheduling, and protocol translation (WebSocket, gRPC,
            Pipecat, LiveKit). Existing serving frameworks like vLLM and TensorRT-LLM are built for
            LLMs. Speech has different constraints: fixed-length audio chunks, CTC/RNN-T decoding,
            real-time factor targets, and audio-specific preprocessing.
          </p>

          <p>
            We wrote custom Triton kernels (a fused log-softmax + top-K for joint network decoding)
            and deployed them into our streaming pipeline. The kernel itself was a modest speedup. But
            it taught us something important: the wins in speech inference come from fusing operations
            across the entire pipeline, not from optimizing individual model layers.
          </p>

          <p>
            The companies spending $1M+/year on Deepgram aren&apos;t paying for a better model. They&apos;re
            paying for a production-grade inference stack. Open source can match the model. It needs
            a specialist to match the stack.
          </p>

          <p>
            That&apos;s what we&apos;re building at{" "}
            <a href="https://monosemantic.com" target="_blank" rel="noopener noreferrer">
              Monosemantic
            </a>
            .
          </p>
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-6 py-8">
        <hr className="border-t mb-6" style={{ borderColor: "var(--border)" }} />
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          Jashwanth Pedapudi
        </p>
      </footer>
    </div>
  );
}
