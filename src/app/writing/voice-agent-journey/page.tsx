import Link from "next/link";

export default function VoiceAgentJourney() {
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
        <h1 className="text-xl font-semibold mt-1 mb-2">
          Building a Voice AI Agent From Scratch
        </h1>
        <p className="text-[13px] mb-8" style={{ color: "var(--muted)" }}>
          What it actually takes to go from an open-source speech model to a production voice agent — stage by stage, with real code and real numbers.
        </p>

        <article className="space-y-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            If you&apos;re building a voice AI agent today, you have more options than ever. Managed
            platforms get you to a demo in hours. Open-source models like NVIDIA Nemotron and Qwen3-ASR
            match proprietary quality. Orchestration frameworks like LiveKit handle the real-time plumbing.
          </p>

          <p>
            But every team that scales voice AI hits the same wall. The managed platform gets expensive.
            The proprietary STT doesn&apos;t support your language. The latency isn&apos;t good enough. And
            suddenly you&apos;re building infrastructure instead of product.
          </p>

          <p>
            I built through every stage. Here&apos;s the journey, with real code and real numbers.
          </p>

          {/* ── Stage 1: Managed ── */}

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Stage 1: Use a Managed Platform
          </h2>

          <p>
            Sign up for Retell, Vapi, or Bland. Configure an agent. Get a phone number. Done in hours,
            zero code. STT (usually Deepgram), LLM, TTS, phone provisioning — all bundled.
          </p>

          <p>
            This is great for validating product-market fit. But when voice becomes core to your product:
            cost scales linearly with volume, you can&apos;t swap the STT model, you can&apos;t tune endpointing,
            and you can&apos;t self-host for compliance.
          </p>

          {/* ── Stage 2: Orchestrator ── */}

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Stage 2: Use an Orchestrator + Swap Providers
          </h2>

          <p>
            Switch to LiveKit or Pipecat. Keep using managed STT/LLM/TTS APIs, but choose which ones.
            Mostly configuration, minimal code:
          </p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`session = AgentSession(
    stt=deepgram.STT(),              # or assemblyai, groq, etc.
    vad=silero.VAD.load(),
    llm=openai.LLM(model="gpt-4o"),  # or groq, google, etc.
    tts=elevenlabs.TTS(),             # or cartesia, groq, etc.
)`}
          </pre>

          <p>
            Most voice AI startups live here. It works well up to moderate scale. But you&apos;re still paying
            per-minute for STT, still locked into proprietary models, and can&apos;t customize inference.
          </p>

          {/* ── Stage 3: Own Inference ── */}

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Stage 3: Bring Your Own Inference
          </h2>

          <p>
            This is where it gets interesting. Run open-source speech models on your own GPUs, plug them
            into LiveKit as a custom STT provider. 10-20x cost reduction at scale, full model choice, total control.
          </p>

          <p>The problem: going from &ldquo;I have a model&rdquo; to &ldquo;I have a production streaming STT endpoint&rdquo; is a cliff.</p>

          {/* ── 3.1: Deploy ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            3.1 — Deploy a Model
          </h3>

          <p>
            I deployed NVIDIA&apos;s <code>nemotron-speech-streaming-en-0.6b</code> on Baseten — an inference
            platform with GPU hosting and native WebSocket support. Two files:
          </p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`# config.yaml
model_name: nemotron-streaming-asr
resources:
  accelerator: L4
  use_gpu: true
runtime:
  transport:
    kind: websocket`}
          </pre>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`# model.py — load model, receive audio over WebSocket, transcribe
class Model:
    def load(self):
        self._model = nemo_asr.models.ASRModel.from_pretrained(
            "nvidia/nemotron-speech-streaming-en-0.6b"
        )

    async def websocket(self, websocket):
        audio_buffer = bytearray()
        while True:
            message = await websocket.receive()
            if message["text"] == "END":
                pcm = np.frombuffer(bytes(audio_buffer), dtype=np.int16)
                      .astype(np.float32) / 32768.0
                result = self._model.transcribe([pcm], batch_size=1)
                await websocket.send_json({"text": result[0].text})
                break
            audio_buffer.extend(message["bytes"])`}
          </pre>

          <p>
            Deploy: <code>truss push</code>. Then wire it into LiveKit with a custom STT plugin (~200 lines)
            that forwards audio frames from WebRTC to our Baseten WebSocket.
          </p>

          {/* ── Table 1: Stage 1+2 Metrics ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            Stage 1+2 Results: Batch Inference in a Voice Agent
          </h3>

          <p>Same voice agent, same LiveKit pipeline, two different STT backends:</p>

          {/* TODO: Replace with actual measured numbers */}
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left py-2 pr-4">Metric</th>
                  <th className="text-left py-2 pr-4">Groq STT (Whisper)</th>
                  <th className="text-left py-2">Baseten STT (Nemotron batch)</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--foreground)" }}>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Time to first transcript</td>
                  <td className="py-2 pr-4">TODO</td>
                  <td className="py-2">TODO</td>
                </tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Avg inference latency</td>
                  <td className="py-2 pr-4">TODO</td>
                  <td className="py-2">TODO</td>
                </tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Transcript accuracy</td>
                  <td className="py-2 pr-4">TODO</td>
                  <td className="py-2">TODO</td>
                </tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Partial results</td>
                  <td className="py-2 pr-4">No</td>
                  <td className="py-2">No</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Conversation feel</td>
                  <td className="py-2 pr-4">TODO</td>
                  <td className="py-2">TODO</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p>
            Both are batch inference — LiveKit&apos;s VAD collects the full utterance, sends it to STT, waits
            for the result. The latency is similar. The accuracy difference comes from our Baseten model
            getting isolated chunks vs Groq&apos;s Whisper getting full utterances. Neither provides partial
            results while the user speaks.
          </p>

          <p>
            The model supports streaming — it&apos;s literally called &ldquo;nemotron-speech-<strong style={{ color: "var(--foreground)" }}>streaming</strong>.&rdquo;
            But <code>model.transcribe()</code> doesn&apos;t use any streaming capabilities. It&apos;s like buying a
            sports car and driving it in first gear.
          </p>

          {/* ── 3.2: Streaming ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            3.2 — Cache-Aware Streaming Pipeline
          </h3>

          <p>
            The Nemotron encoder is a 17-layer FastConformer with cache-aware attention. It&apos;s designed
            to process 80ms audio chunks incrementally, carrying forward activation caches between chunks.
          </p>

          <p>To use this, I needed ~2800 lines of pipeline code:</p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`# ~150 lines of config dataclasses
@dataclass
class StreamingConfig:
    sample_rate: int = 16000
    att_context_size: list[int] = field(default_factory=lambda: [70, 1])
    num_slots: int = 256  # max concurrent streams

# Build the pipeline, pre-cast to bfloat16
pipeline = StreamingPipelineBuilder.build_pipeline(config)
pipeline.asr_model.asr_model.to(torch.bfloat16)

# Per-chunk inference: 80ms audio → encoder with cache
stream_id = pipeline.open_streaming_session(options)
pipeline.append_streaming_audio(stream_id, audio_chunk)  # 80ms
ready = pipeline.get_ready_frames_and_features({stream_id})
pipeline.encode_batch(frames, features, rpad)  # carries cache forward`}
          </pre>

          {/* ── 3.3: VAD ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            3.3 — Voice Activity Detection
          </h3>

          <p>
            Silero VAD integrated into the inference loop. Runs <strong style={{ color: "var(--foreground)" }}>batched across all concurrent
            streams</strong> — 10 streams × 2 windows = 1 GPU call, not 10 sequential calls. ~200 lines.
          </p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`class BatchVADProcessor:
    def drain_and_write(self, feed_audio_fn):
        # Drain staging queues from all client recv_loops
        # Stack windows across streams → batch tensor
        # GPU: probs = silero_model(batch_tensor, sr)
        # Per-stream: speech → feed to ASR, silence → flush encoder`}
          </pre>

          {/* ── 3.4: Beam Decoder ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            3.4 — Beam Decoder with Partial Results
          </h3>

          <p>
            RNN-T beam search tracking multiple hypotheses per stream. Emits partial transcripts as
            prefixes stabilize. ~2200 lines across two implementations (streaming and tensor-batched).
          </p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`class StreamingBeamDecoder:
    def step_batch(self, encoder_output, stream_ids):
        # Expand beam hypotheses via joint network
        # Prune to top-K per stream
        # Emit stable prefix as partial transcript
        # "I want" → "I want to schedule" → "I want to schedule a meeting"`}
          </pre>

          {/* ── 3.5: Batching + Server ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            3.5 — Concurrent Batching &amp; Production Server
          </h3>

          <p>
            The full production WebSocket server: one inference loop serving all concurrent streams,
            batched encoder calls, per-stream result routing. Auth, metrics, health monitoring. ~1100 lines.
          </p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`async def _inference_loop(self):
    while True:
        # 1. VAD: batched across all streams
        self.vad.drain_and_write(self.model.feed_audio)
        # 2. Batch encode — one GPU call for ALL streams
        pipeline.encode_batch(all_frames, all_features, rpad)
        # 3. Beam decode per stream
        beam_decoder.step_batch(encoder_output, stream_ids)
        # 4. Route results to correct WebSocket connections`}
          </pre>

          <p>Went from 1 stream per GPU to 70-80 concurrent streams on a single L4.</p>

          {/* ── 3.6: Optimization ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            3.6 — GPU Optimizations
          </h3>

          <p>
            Custom Triton kernel fusing log-softmax + top-K in the joint network. Vectorized feature
            buffer updates. ~300 lines.
          </p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`# Before: 6 separate CUDA kernels, read/write full vocab tensor each time
log_probs = torch.log_softmax(joint_output, dim=-1)
topk_vals, topk_ids = torch.topk(log_probs, k)

# After: 1 fused Triton kernel, single read, single write
topk_vals, topk_ids = fused_joint_topk(joint_output, k)`}
          </pre>

          {/* ── Table 2: Stage 3 Metrics ── */}

          <h3 className="text-base font-semibold mt-6 mb-2" style={{ color: "var(--foreground)" }}>
            Stage 3 Results: After Building the Streaming Runtime
          </h3>

          {/* TODO: Replace with actual numbers from EC2 server */}
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left py-2 pr-4">Metric</th>
                  <th className="text-left py-2 pr-4">Batch (Stage 1)</th>
                  <th className="text-left py-2">Streaming (Stage 3)</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--foreground)" }}>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Chunk size</td>
                  <td className="py-2 pr-4">Full utterance</td>
                  <td className="py-2">80ms</td>
                </tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Per-chunk latency</td>
                  <td className="py-2 pr-4">TODO</td>
                  <td className="py-2">~15ms</td>
                </tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Partial results</td>
                  <td className="py-2 pr-4">No</td>
                  <td className="py-2">Yes (streaming)</td>
                </tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2 pr-4">Concurrent streams (1x L4)</td>
                  <td className="py-2 pr-4">1</td>
                  <td className="py-2">70-80</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Lines of code</td>
                  <td className="py-2 pr-4">~115</td>
                  <td className="py-2">~7000</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ── The Point ── */}

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The Total Cost
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left py-2 pr-4">Stage</th>
                  <th className="text-left py-2 pr-4">Lines</th>
                  <th className="text-left py-2 pr-4">Time</th>
                  <th className="text-left py-2">What You Get</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--foreground)" }}>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">Deploy model</td><td className="py-2 pr-4">~115</td><td className="py-2 pr-4">Hours</td><td className="py-2">Batch inference</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">LiveKit integration</td><td className="py-2 pr-4">~260</td><td className="py-2 pr-4">1-2 days</td><td className="py-2">Voice agent with batch STT</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">Streaming pipeline</td><td className="py-2 pr-4">~2800</td><td className="py-2 pr-4">2-3 days</td><td className="py-2">80ms chunk processing</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">VAD</td><td className="py-2 pr-4">~200</td><td className="py-2 pr-4">1-2 days</td><td className="py-2">Speech detection</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">Beam decoder</td><td className="py-2 pr-4">~2200</td><td className="py-2 pr-4">2-3 days</td><td className="py-2">Partial results, accuracy</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">Server + batching</td><td className="py-2 pr-4">~1100</td><td className="py-2 pr-4">3-5 days</td><td className="py-2">70+ concurrent streams</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">Optimization</td><td className="py-2 pr-4">~300</td><td className="py-2 pr-4">3-5 days</td><td className="py-2">Custom Triton kernels</td></tr>
                <tr><td className="py-2 pr-4"><strong style={{ color: "var(--foreground)" }}>Total</strong></td><td className="py-2 pr-4"><strong style={{ color: "var(--foreground)" }}>~7000</strong></td><td className="py-2 pr-4"><strong style={{ color: "var(--foreground)" }}>4-6 weeks</strong></td><td className="py-2"><strong style={{ color: "var(--foreground)" }}>Production streaming ASR</strong></td></tr>
              </tbody>
            </table>
          </div>

          <p>
            And that&apos;s for <strong style={{ color: "var(--foreground)" }}>one model</strong> (FastConformer + RNN-T).
            Adding Whisper (attention decoder), Qwen3-ASR (LLM-based), or future architectures means
            redoing the decoder integration.
          </p>

          {/* ── Where This Is Going ── */}

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Where This Is Going
          </h2>

          <p>
            Every voice AI team that reaches Stage 3 builds the same thing. The streaming pipeline, the VAD,
            the beam decoder, the batching — it&apos;s the same engineering, repeated independently, for every
            model.
          </p>

          <p>
            The LLM ecosystem converged: one architecture, standardized serving (vLLM), config-only
            deployment. Baseten deploys an LLM with zero code. Speech hasn&apos;t converged — multiple
            architectures, no standard runtime, no config-only path.
          </p>

          <p>
            The gap between &ldquo;deploy a model&rdquo; and &ldquo;production streaming inference&rdquo; is 7000 lines
            and 4-6 weeks. Every team. Every model. <strong style={{ color: "var(--foreground)" }}>Speech doesn&apos;t have its vLLM yet.</strong>
          </p>

          <p>
            That&apos;s what we&apos;re building at{" "}
            <a href="https://monosemantic.com" target="_blank" rel="noopener noreferrer">
              Monosemantic
            </a>
            .
          </p>

          <p className="mt-6 text-[13px]">
            Code:{" "}
            <a href="https://github.com/monosemantic/voice-ai-demo" target="_blank" rel="noopener noreferrer">
              github.com/monosemantic/voice-ai-demo
            </a>
          </p>
        </article>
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
