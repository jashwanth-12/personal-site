import Link from "next/link";

export default function Profiling() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-2xl mx-auto px-6 pt-12 pb-4">
        <Link href="/" className="text-[13px]">
          &larr; Back
        </Link>
      </header>

      <div className="w-full max-w-2xl mx-auto px-6">
        <hr className="border-t" style={{ borderColor: "var(--border)" }} />
      </div>

      <main className="w-full max-w-2xl mx-auto px-6 py-10 flex-1">
        <span className="text-[12px]" style={{ color: "var(--muted)" }}>
          April 2026
        </span>
        <h1 className="text-xl font-semibold mt-1 mb-2">
          Profiling a Production Streaming ASR Pipeline: Where Custom Kernels Help and Where They Don&apos;t
        </h1>
        <p className="text-[13px] mb-8" style={{ color: "var(--muted)" }}>
          We were optimizing our streaming RNN-T server for latency. Profiling revealed where the
          time actually went and where custom Triton kernels helped, where they didn&apos;t.
        </p>

        <article className="space-y-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            We run a streaming ASR server that handles dozens of concurrent WebSocket connections on a
            single GPU. Audio flows in at 80ms chunks, passes through VAD, a Conformer encoder, and
            an RNN-T beam search decoder, all in one async inference loop.
          </p>

          <p>
            We were chasing latency. Every millisecond in this loop matters. It&apos;s the difference
            between a voice agent that feels instant and one that feels broken. So we profiled
            everything, phase by phase, to find where the time was actually going.
          </p>

          <p>
            What we found led us to write custom Triton kernels in two places and to leave the rest
            alone. Along the way, <code>torch.compile</code> made things <em>worse</em>.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The Pipeline
          </h2>

          <p>Our inference loop processes all concurrent streams in a single <code>while</code> loop:</p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`Audio (WebSocket) → VAD → Encoder → Beam Search → Text (WebSocket)
                     ↑                    ↑
               Silero LSTM          Joint + Softmax + TopK
              (speech boundaries)    (candidate selection)`}
          </pre>

          <p>Each cycle:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li><strong style={{ color: "var(--foreground)" }}>VAD phase</strong>: Decode PCM audio, run batched Silero VAD, inject silence at speech boundaries</li>
            <li><strong style={{ color: "var(--foreground)" }}>Encoder phase</strong>: Batch-encode audio frames through Conformer</li>
            <li><strong style={{ color: "var(--foreground)" }}>Decoder phase</strong>: Run beam search steps (joint network, softmax, top-K, beam update)</li>
          </ol>

          <p>We profiled each phase to find where custom kernels would pay off.</p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Fusing the Batched VAD Pipeline
          </h2>

          <p>
            Every inference cycle, we process audio from all connected clients. The original code did
            this in scattered steps: numpy PCM decode on CPU, copy to GPU for VAD, back to Python for
            the speech state machine, then write results to the pipeline. Data bounced between CPU and
            GPU, between numpy and torch, between Python loops and CUDA kernels.
          </p>

          <p>
            We fused this into a single GPU-resident path: raw int16 bytes go up to the GPU once, PCM
            decode + windowing happens in a Triton kernel, Silero VAD runs on the already-resident
            data, and the post-VAD state machine runs as vectorized tensor ops. No round-trips.
          </p>

          <p><strong style={{ color: "var(--foreground)" }}>The original code</strong>, per-stream numpy on CPU, N separate GPU transfers:</p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`# Per-stream: numpy decode on CPU, then transfer each to GPU separately
for chunk_count, audio_bytes in chunks:
    pcm = np.frombuffer(audio_bytes, dtype=np.int16).astype(np.float32) / 32768.0
    pcm = np.concatenate([pcm_buf, pcm])
    # ... slice into 512-sample windows on CPU ...

# Later: stack and transfer to GPU for VAD
batch_tensor = torch.from_numpy(np.stack(round_windows)).to(self.device)`}
          </pre>

          <p><strong style={{ color: "var(--foreground)" }}>The fused path</strong>, one transfer, everything stays on GPU:</p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`# Fused: concat bytes, single transfer, decode + window on GPU
all_bytes = b"".join(audio_bytes for _, audio_bytes in all_chunks)
pcm_int16 = torch.frombuffer(all_bytes, dtype=torch.int16).to(device)

# Triton kernel: int16→float32 + windowing in one pass
pcm_windows = fused_pcm_decode_and_window(pcm_int16, stream_offsets, window_size=512)

# Silero runs directly on GPU-resident windows, no transfer needed
probs = silero_model(pcm_windows, sample_rate)

# Vectorized state machine, parallel across all streams
speech_end_mask = vad_state_step(probs, triggered, temp_end, current_sample)`}
          </pre>

          <p><strong style={{ color: "var(--foreground)" }}>Results, PCM decode + GPU transfer</strong> (A100):</p>

          <div className="overflow-x-auto">
            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left py-2 pr-4">Streams</th>
                  <th className="text-left py-2 pr-4">Per-stream numpy→GPU</th>
                  <th className="text-left py-2 pr-4">Fused single transfer</th>
                  <th className="text-left py-2">Speedup</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--foreground)" }}>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">10</td><td className="py-2 pr-4">0.345ms</td><td className="py-2 pr-4">0.083ms</td><td className="py-2">4.2x</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">50</td><td className="py-2 pr-4">1.698ms</td><td className="py-2 pr-4">0.114ms</td><td className="py-2">14.9x</td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">100</td><td className="py-2 pr-4">3.038ms</td><td className="py-2 pr-4">0.158ms</td><td className="py-2">19.2x</td></tr>
                <tr><td className="py-2 pr-4">1000</td><td className="py-2 pr-4">32.178ms</td><td className="py-2 pr-4">0.787ms</td><td className="py-2">40.9x</td></tr>
              </tbody>
            </table>
          </div>

          <p>
            The key insight: the win isn&apos;t from faster math. It&apos;s from <strong style={{ color: "var(--foreground)" }}>eliminating N separate CPU→GPU transfers</strong> in favor of one. At 1000 streams, that&apos;s 32ms of overhead eliminated by a one-line change.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Fused Log-Softmax + Top-K for Beam Search
          </h2>

          <p>
            In each beam search step, the joint network produces logits over the full vocabulary. We
            then need log-softmax, extract non-blank tokens, top-K, append blank. The standard
            PyTorch implementation uses 6 separate CUDA kernels, each reading and writing the full{" "}
            <code>[N_streams, vocab_size]</code> tensor from global memory.
          </p>

          <p>This runs up to <strong style={{ color: "var(--foreground)" }}>20 times per inference cycle</strong> (one per beam step).</p>

          <p><strong style={{ color: "var(--foreground)" }}>The current code</strong>, 6 separate CUDA kernels:</p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`log_probs = torch.log_softmax(ytu[:, 0, 0, :] / temperature, dim=-1)  # kernel 1-2
non_blank = log_probs[:, ids_t]                                         # kernel 3
topk_vals, topk_ids = non_blank.topk(beam_k, dim=-1)                   # kernel 4
blank_probs = log_probs[:, blank_idx:blank_idx+1]                       # kernel 5
topk_vals = torch.cat([topk_vals, blank_probs], dim=-1)                 # kernel 6`}
          </pre>

          <p><strong style={{ color: "var(--foreground)" }}>The fused Triton kernel</strong>, one program per stream, one read, one write:</p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`@triton.jit
def _fused_log_softmax_topk_kernel(
    logits_ptr, topk_vals_ptr, topk_ids_ptr,
    V: tl.constexpr, K: tl.constexpr,
    blank_idx: tl.constexpr, inv_temperature: tl.constexpr,
    BLOCK_V: tl.constexpr,
):
    row = tl.program_id(0)
    offs = tl.arange(0, BLOCK_V)
    mask = offs < V

    # Single load from global memory
    logits = tl.load(logits_ptr + row * V + offs, mask=mask, other=float('-inf'))
    logits = logits * inv_temperature

    # Log-softmax in registers (no intermediate writes)
    max_val = tl.max(logits, axis=0)
    shifted = logits - max_val
    log_sum_exp = tl.log(tl.sum(tl.exp(shifted), axis=0))
    log_probs = shifted - log_sum_exp

    # Extract blank, mask it from candidates
    blank_logit = tl.load(logits_ptr + row * V + blank_idx)
    blank_log_prob = blank_logit * inv_temperature - max_val - log_sum_exp
    candidates = tl.where(offs == blank_idx, float('-inf'), log_probs)

    # Iterative top-K (K is small, 2-8, fully unrolled)
    out_base = row * (K + 1)
    for k in tl.static_range(K):
        best_val = tl.max(candidates, axis=0)
        is_best = (candidates == best_val) & mask
        best_idx = tl.min(tl.where(is_best, offs, V), axis=0)
        tl.store(topk_vals_ptr + out_base + k, best_val)
        tl.store(topk_ids_ptr + out_base + k, best_idx)
        candidates = tl.where(offs == best_idx, float('-inf'), candidates)

    # Append blank
    tl.store(topk_vals_ptr + out_base + K, blank_log_prob)
    tl.store(topk_ids_ptr + out_base + K, blank_idx)`}
          </pre>

          <p>
            The entire vocabulary row is loaded once into registers. Temperature scaling, log-softmax,
            and top-K selection all happen in-register. No intermediate tensors, no global memory
            writes until the final K+1 results.
          </p>

          <p><strong style={{ color: "var(--foreground)" }}>Results</strong> (vocab_size=1025, beam_k=4, A100):</p>

          <div className="overflow-x-auto">
            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left py-2 pr-4">Streams</th>
                  <th className="text-left py-2 pr-4">Naive (loop)</th>
                  <th className="text-left py-2 pr-4">Batched PyTorch</th>
                  <th className="text-left py-2 pr-4">torch.compile</th>
                  <th className="text-left py-2">Triton Fused</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--foreground)" }}>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">1</td><td className="py-2 pr-4">0.241ms</td><td className="py-2 pr-4">0.172ms</td><td className="py-2 pr-4">0.271ms</td><td className="py-2"><strong>0.078ms</strong></td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">8</td><td className="py-2 pr-4">1.344ms</td><td className="py-2 pr-4">0.168ms</td><td className="py-2 pr-4">0.288ms</td><td className="py-2"><strong>0.077ms</strong></td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">32</td><td className="py-2 pr-4">5.091ms</td><td className="py-2 pr-4">0.169ms</td><td className="py-2 pr-4">0.396ms</td><td className="py-2"><strong>0.098ms</strong></td></tr>
                <tr style={{ borderBottom: "1px solid var(--border)" }}><td className="py-2 pr-4">64</td><td className="py-2 pr-4">10.713ms</td><td className="py-2 pr-4">0.196ms</td><td className="py-2 pr-4">0.294ms</td><td className="py-2"><strong>0.078ms</strong></td></tr>
                <tr><td className="py-2 pr-4">128</td><td className="py-2 pr-4">20.939ms</td><td className="py-2 pr-4">0.229ms</td><td className="py-2 pr-4">0.322ms</td><td className="py-2"><strong>0.087ms</strong></td></tr>
              </tbody>
            </table>
          </div>

          <p>
            <strong style={{ color: "var(--foreground)" }}>2.2x faster than batched PyTorch. 3.7x faster than torch.compile. 241x faster than naive.</strong>
          </p>

          <p>
            The Triton kernel stays nearly flat (~0.08ms) from 1 to 128 streams because each row is
            an independent program instance. The GPU processes them all in parallel.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The torch.compile Surprise
          </h2>

          <p>
            We expected <code>torch.compile(mode=&quot;reduce-overhead&quot;)</code> to help. It&apos;s designed to
            fuse operations and reduce kernel launch overhead. Instead, it was{" "}
            <strong style={{ color: "var(--foreground)" }}>consistently 1.5-2x slower</strong> than eager PyTorch.
          </p>

          <p>
            Why? It uses CUDA graphs under the hood, which record a fixed execution plan. But our
            batch size (N = number of active streams) changes every cycle. Each new N triggers a
            re-recording:
          </p>

          <pre className="bg-gray-50 rounded p-4 text-[13px] overflow-x-auto leading-relaxed" style={{ color: "var(--foreground)" }}>
{`[__cudagraphs] CUDAGraph supports dynamic shapes by recording a new graph
for each distinct input size. Recording too many CUDAGraphs may lead to
extra overhead. We have observed 9 distinct sizes.`}
          </pre>

          <p>
            <strong style={{ color: "var(--foreground)" }}>torch.compile isn&apos;t free.</strong> If your batch dimension is dynamic, which it always is in streaming inference, the CUDA graph overhead can negate the fusion benefits.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            What We Didn&apos;t Touch
          </h2>

          <p>
            <strong style={{ color: "var(--foreground)" }}>The encoder</strong> (Conformer attention +
            convolution + FFN): This is a full transformer. Writing it in Triton means reimplementing
            multi-head attention, convolution modules, and feed-forward layers. Use TensorRT or{" "}
            <code>torch.compile</code> with static shapes instead.
          </p>

          <p>
            <strong style={{ color: "var(--foreground)" }}>The decoder LSTM</strong> (prediction
            network): Sequential by nature. Each token depends on the previous hidden state. Triton
            excels at data-parallel work, not sequential recurrence.
          </p>

          <p>
            These components dominate cycle time (10-50ms), but the right tools for them are TensorRT
            export and batched inference, not hand-written kernels.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            Takeaways
          </h2>

          <ol className="list-decimal list-inside space-y-3">
            <li>
              <strong style={{ color: "var(--foreground)" }}>Eliminate data movement first.</strong>{" "}
              The biggest win (40x) came from batching CPU→GPU transfers. No custom kernels needed.
              Just stop doing N separate copies.
            </li>
            <li>
              <strong style={{ color: "var(--foreground)" }}>Fusion helps when memory bandwidth is the bottleneck.</strong>{" "}
              The joint scoring kernel wins because it reads the vocab tensor once instead of six
              times, not because it does less math.
            </li>
            <li>
              <strong style={{ color: "var(--foreground)" }}>torch.compile has hidden costs with dynamic shapes.</strong>{" "}
              In streaming inference where batch size varies every cycle, CUDA graph re-recording
              makes it slower than eager.
            </li>
            <li>
              <strong style={{ color: "var(--foreground)" }}>Know when to stop.</strong>{" "}
              The encoder and decoder are better served by existing tools (TensorRT, ONNX) than
              hand-written kernels. Engineering judgment is knowing what <em>not</em> to optimize.
            </li>
          </ol>

          <p className="mt-6 text-[13px] italic">
            All benchmarks run on NVIDIA A100 (PG509-210), PyTorch 2.12, Triton 3.x.
          </p>
        </article>
      </main>

      <footer className="w-full max-w-2xl mx-auto px-6 py-8">
        <hr className="border-t mb-6" style={{ borderColor: "var(--border)" }} />
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          Jashwanth Pedapudi
        </p>
      </footer>
    </div>
  );
}
