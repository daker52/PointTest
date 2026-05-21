import { ScanForm } from "@/components/ScanForm";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <section>
        <p className="text-sm font-medium uppercase tracking-wider text-sky-400">
          Web link &amp; button tester
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-white">
          Click through your site before your users do
        </h1>
        <p className="mt-4 max-w-xl text-lg text-zinc-400">
          Enter a URL and PointTest will crawl pages on the same domain, validate
          links, and safely test buttons — then report broken, redirected, or
          skipped actions.
        </p>
      </section>

      <section className="rounded-2xl border border-amber-500/30 bg-amber-950/20 px-5 py-4 text-sm text-amber-100/90">
        <strong className="text-amber-300">Authorization required.</strong> Only
        scan websites you own or have written permission to test.
      </section>

      <ScanForm />

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Link validation",
            desc: "Checks HTTP status and redirect chains for anchors.",
          },
          {
            title: "Button probing",
            desc: "Clicks safe buttons; skips logout, pay, delete, and password forms.",
          },
          {
            title: "Same-origin crawl",
            desc: "Up to 30 pages, depth 3 — stays on your domain.",
          },
        ].map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
          >
            <h2 className="font-semibold text-sky-300">{item.title}</h2>
            <p className="mt-2 text-sm text-zinc-500">{item.desc}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
