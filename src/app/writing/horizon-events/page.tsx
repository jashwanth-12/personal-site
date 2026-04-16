import Link from "next/link";

export default function HorizonEvents() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-2xl mx-auto px-6 pt-12 pb-4">
        <Link href="/" className="text-[13px]">&larr; Back</Link>
      </header>
      <div className="w-full max-w-2xl mx-auto px-6">
        <hr className="border-t" style={{ borderColor: "var(--border)" }} />
      </div>
      <main className="w-full max-w-2xl mx-auto px-6 py-10 flex-1">
        <span className="text-[12px]" style={{ color: "var(--muted)" }}>December 2025</span>
        <h1 className="text-xl font-semibold mt-1 mb-2">
          Horizon Events — VR Experiences at Meta
        </h1>
        <p className="text-[13px] mb-8" style={{ color: "var(--muted)" }}>
          Building the game engine and orchestration layer for immersive VR concerts on Meta&apos;s
          Horizon platform.
        </p>

        <article className="space-y-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <p>
            Horizon Events lets up to 1,000 people attend a live concert together in VR. The
            experience needs to feel seamless — lighting reacts to the music, effects fire on cue,
            and all of it has to stay synchronized across a thousand headsets with different network
            conditions.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The Rendering Engine
          </h2>

          <p>
            The core of the experience runs on a C++ game engine. I worked on the real-time lighting
            and visual effects systems — the parts that make a VR concert feel like a concert and not
            a tech demo. This meant writing rendering code that had to hit frame-rate targets on
            Quest hardware while supporting dynamic lighting changes driven by live audio.
          </p>

          <p>
            The constraint that makes VR rendering different from traditional games: you&apos;re rendering
            two views (one per eye) at 72-90Hz with a hard latency budget. Miss a frame and the user
            feels it physically. There&apos;s no room for hitches.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            The Orchestration Layer
          </h2>

          <p>
            On top of the engine sits a TypeScript orchestration layer that coordinates the show.
            Think of it as the stage manager: it knows the setlist, triggers lighting cues, manages
            transitions between songs, and handles the state machine of a live event (pre-show,
            live, intermission, encore, post-show).
          </p>

          <p>
            The challenge was making this scriptable enough that a creative team could author
            experiences without touching C++, while keeping it deterministic enough that 1,000
            clients all see the same thing at the same time.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-3" style={{ color: "var(--foreground)" }}>
            What I Took Away
          </h2>

          <p>
            This was my first time working at the intersection of systems engineering and creative
            tooling. The technical problems (frame budgets, synchronization, state management) were
            familiar. What was new was designing APIs for non-engineers — making the system
            expressive enough for creative intent while keeping the implementation deterministic.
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
