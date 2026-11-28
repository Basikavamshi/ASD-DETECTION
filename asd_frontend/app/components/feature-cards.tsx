import {
  ChartNoAxesCombined,
  Microscope,
  Workflow,
} from "lucide-react";

const features = [
  {
    icon: Microscope,
    title: "Research-led pipeline",
    text: "A reproducible resting-state fMRI functional connectivity workflow.",
  },
  {
    icon: Workflow,
    title: "Model selection",
    text: "Choose from trained model artifacts made available by the backend.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Transparent output",
    text: "Review model output alongside input dimensions and processing details.",
  },
];

export function FeatureCards() {
  return (
    <section className="mx-auto grid max-w-7xl gap-4 px-5 py-16 sm:px-8 sm:grid-cols-3">
      {features.map(({ icon: Icon, title, text }) => (
        <article
          key={title}
          className="rounded-[22px] border border-[#e4ebe4] bg-white/75 p-6"
        >
          <span className="mb-5 inline-flex rounded-xl bg-[#edf5ef] p-3 text-[#4a8561]">
            <Icon size={20} />
          </span>
          <h3 className="text-sm font-semibold text-[#294238]">{title}</h3>
          <p className="mt-2 text-xs leading-6 text-[#7e8b83]">{text}</p>
        </article>
      ))}
    </section>
  );
}
