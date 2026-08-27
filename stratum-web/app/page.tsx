import { SiteNavbar } from "@/components/stratum-ui/site-navbar"

const SECTIONS = [
  {
    id: "product",
    label: "Product",
    heading: "One workspace for the whole release",
    body: "Plan, review and ship from a single timeline. Every change carries its own context, so nobody has to reconstruct the story later.",
  },
  {
    id: "customers",
    label: "Customers",
    heading: "Teams that ship weekly",
    body: "Harbor Coffee, Cedar Labs and Northwind run their release process here. Median cycle time dropped by a third in the first quarter.",
  },
  {
    id: "pricing",
    label: "Pricing",
    heading: "Priced per released change",
    body: "No seat minimums and no upgrade gate on collaborators. You pay for what actually reaches production.",
  },
  {
    id: "docs",
    label: "Docs",
    heading: "Start in under five minutes",
    body: "Install the CLI, point it at a repository, and the first release timeline builds itself from your existing history.",
  },
]

export default function Page() {
  return (
    <div className="min-h-svh">
      <SiteNavbar />
      <main className="mx-auto max-w-[680px] px-5 pt-24 pb-10">
        {SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24 pb-16"
          >
            <p className="text-[12px] tracking-[0.08em] text-muted-foreground uppercase">
              {section.label}
            </p>
            <h1 className="mt-2 text-[28px] leading-[1.15] font-medium tracking-[-0.03em] text-foreground sm:text-[34px]">
              {section.heading}
            </h1>
            <p className="mt-3 max-w-[52ch] text-[14px] leading-relaxed text-muted-foreground">
              {section.body}
            </p>
            <div className="mt-6 space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-[110px] rounded-xl bg-muted" />
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}
