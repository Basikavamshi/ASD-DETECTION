import {
  ArrowUpRight,
  Brain,
  FileUp,
  Network,
  ShieldCheck,
} from "lucide-react";

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-24 border-y border-[#e6ece6] bg-white/65 py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#548365]">
            About the project
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-.055em]">
            A closer look at functional connectivity.
          </h2>
        </div>
        <div className="max-w-2xl">
          <p className="text-sm leading-7 text-[#718078]">
            NeuroLens is an academic research prototype exploring how functional
            connectivity features derived from resting-state fMRI can be used
            with machine-learning approaches for ASD-related research.
          </p>
          <p className="mt-4 text-sm leading-7 text-[#718078]">
            The current pipeline uses the Schaefer 2018 100-parcel atlas,
            extracts regional time series, and computes Pearson correlation
            connectivity. The selected trained model then produces its output
            from the extracted features.
          </p>
          <div className="mt-7 rounded-2xl border border-[#e1ebe2] bg-[#f5f9f5] p-5">
            <b className="flex items-center gap-2 text-xs text-[#41634e]">
              <ShieldCheck size={16} />
              Scope and limitations
            </b>
            <p className="mt-2 text-xs leading-6 text-[#7b8a80]">
              The backend expects preprocessed 4D fMRI compatible with the
              training pipeline. It does not automatically perform all raw-scan
              corrections or guarantee compatibility with arbitrary MRI data.
              Outputs are research-only and are not a clinical diagnosis.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const workflowSteps = [
  {
    number: "01",
    icon: FileUp,
    title: "Upload a scan",
    text: "Choose a compatible preprocessed resting-state fMRI file in NIfTI format.",
  },
  {
    number: "02",
    icon: Network,
    title: "Extract connectivity",
    text: "Extract regional time series and compute a 100 × 100 functional connectivity matrix.",
  },
  {
    number: "03",
    icon: Brain,
    title: "Run a model",
    text: "Select an available trained machine-learning model and review its output.",
  },
];

export function WorkflowSection() {
  return (
    <section id="workflow" className="scroll-mt-24 py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-xl">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#548365]">
            Simple workflow
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-.055em]">
            From scan to model output.
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#7a8880]">
            A clear sequence designed to make the research pipeline easier to
            explore.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {workflowSteps.map(({ number, icon: Icon, title, text }) => (
            <article
              key={number}
              className="rounded-[24px] border border-[#e2eae2] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-[#85a28e]">
                  {number}
                </span>
                <span className="rounded-xl bg-[#edf5ef] p-3 text-[#4b8561]">
                  <Icon size={20} />
                </span>
              </div>
              <h3 className="mt-8 text-lg font-semibold text-[#294238]">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#7d8a82]">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeedbackSection() {
  return (
    <section
      id="feedback"
      className="scroll-mt-24 bg-[#eaf2eb] py-16"
    >
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
        <div className="max-w-xl">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#548365]">
            Feedback
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-.05em]">
            Help improve the research experience.
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#718078]">
            Found an issue or have a suggestion about the interface or workflow?
            Share your feedback with the project team.
          </p>
        </div>
        <a
          href="mailto:?subject=NeuroLens%20project%20feedback"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#176b52] px-6 py-3.5 text-xs font-semibold text-white hover:bg-[#10533f]"
        >
          Send feedback
          <ArrowUpRight size={15} />
        </a>
      </div>
    </section>
  );
}
