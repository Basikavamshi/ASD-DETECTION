"use client";

import {
  ChangeEvent,
  DragEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  FileCheck2,
  FileUp,
  LoaderCircle,
  ScanLine,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

import {
  getModels,
  predict,
  type ModelOption,
  type Prediction,
} from "@/lib/api";

function formatBytes(size: number) {
  return size < 1048576
    ? `${(size / 1024).toFixed(0)} KB`
    : `${(size / 1048576).toFixed(1)} MB`;
}

export function Analyzer() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [models, setModels] = useState<ModelOption[]>([]);
  const [model, setModel] = useState("logistic_regression");
  const [loadingModels, setLoadingModels] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Prediction | null>(null);
  
  useEffect(() => {
    
    getModels()
      .then((availableModels) => {
        setModels(availableModels);
        const firstAvailable = availableModels.find((item) => item.available);
        if (firstAvailable) {
          setModel(firstAvailable.id);
        }
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoadingModels(false));
  }, []);

  function pickFile(nextFile?: File) {
    setError("");
    setResult(null);

    if (!nextFile) {
      return;
    }

    const filename = nextFile.name.toLowerCase();
    if (!filename.endsWith(".nii") && !filename.endsWith(".nii.gz")) {
      setFile(null);
      setError("Please upload a NIfTI file (.nii or .nii.gz).");
      return;
    }

    if (nextFile.size > 200 * 1024 * 1024) {
      setFile(null);
      setError("File exceeds the 200 MB limit.");
      return;
    }

    setFile(nextFile);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    pickFile(event.target.files?.[0]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    pickFile(event.dataTransfer.files?.[0]);
  }

  async function runAnalysis() {
    if (!file || !model) {
      return;
    }

    setBusy(true);
    setError("");
    setResult(null);

    try {
      setResult(await predict(file, model));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Prediction request failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  const selectedModel = models.find((item) => item.id === model);
  const isAsdPrediction = result?.result.prediction === 1;

  return (
    <section
      id="analyzer"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8"
    >
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dce9df] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#39745b]">
            Analysis workspace
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-.055em] sm:text-4xl">
            Start an analysis
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#728078]">
            Upload a preprocessed resting-state fMRI scan, choose an available
            model, and run the research pipeline.
          </p>
        </div>
        <span className="flex items-center gap-2 text-[11px] font-medium text-[#819088]">
          <ShieldCheck size={15} className="text-[#4c9470]" />
          Processed by your research backend
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.12fr_.88fr]">
        <div className="glass rounded-[28px] p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <b className="text-sm text-[#20372c]">01 / Upload scan</b>
              <p className="mt-1 text-xs text-[#89958e]">
                NIfTI neuroimaging format
              </p>
            </div>
            <span className="rounded-xl bg-[#edf5ef] p-2.5 text-[#39775b]">
              <FileUp size={19} />
            </span>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".nii,.nii.gz,application/gzip"
            onChange={handleFileChange}
            className="hidden"
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`flex min-h-[235px] cursor-pointer flex-col items-center justify-center rounded-[22px] border-2 border-dashed px-5 py-8 text-center transition ${
              dragging
                ? "border-[#176b52] bg-[#f0f8f2]"
                : "border-[#d9e5dc] bg-[#fbfdfb] hover:border-[#8db79c] hover:bg-[#f5faf6]"
            }`}
          >
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf4ed] text-[#26704f]">
              <FileUp size={25} />
            </span>
            <b className="text-sm text-[#294238]">Drop your fMRI file here</b>
            <p className="mt-1.5 text-xs text-[#87938c]">
              or <span className="font-semibold text-[#176b52] underline">browse files</span>
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="rounded-md border border-[#e3eae4] bg-white px-2 py-1 text-[10px] font-semibold text-[#77857c]">
                .NII
              </span>
              <span className="rounded-md border border-[#e3eae4] bg-white px-2 py-1 text-[10px] font-semibold text-[#77857c]">
                .NII.GZ
              </span>
              <span className="text-[10px] text-[#9aa59e]">Max 200 MB</span>
            </div>
          </div>

          {file && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#dce9df] bg-[#f4faf5] p-3.5">
              <span className="rounded-xl bg-white p-2.5 text-[#39805d]">
                <FileCheck2 size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#294238]">
                  {file.name}
                </p>
                <p className="mt-1 text-[10px] text-[#849189]">
                  {formatBytes(file.size)} · Ready to upload
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setResult(null);
                }}
                aria-label="Remove file"
                className="p-2 text-[#819088]"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="mt-6 border-t border-[#edf1ed] pt-5">
            <div className="mb-3 flex items-center justify-between">
              <b className="text-sm text-[#20372c]">02 / Select model</b>
              <span className="text-[10px] text-[#8a978f]">Choose one model</span>
            </div>
            <div className="relative">
              <select
                value={model}
                onChange={(event) => {
                  setModel(event.target.value);
                  setResult(null);
                }}
                disabled={
                  loadingModels || !models.some((item) => item.available)
                }
                className="w-full appearance-none rounded-xl border border-[#dfe8e0] bg-white px-4 py-3.5 pr-10 text-sm font-semibold text-[#294238] outline-none focus:border-[#6ba483] disabled:opacity-60"
              >
                {models.length === 0 && (
                  <option value="">No models returned</option>
                )}
                {models.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                    disabled={!item.available}
                  >
                    {item.name}
                    {item.available ? "" : " — model file not installed"}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={17}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#819088]"
              />
            </div>
            {selectedModel && (
              <p className="mt-2 text-[10px] text-[#819088]">
                {selectedModel.available
                  ? "Model artifact detected by backend"
                  : "Add this trained model artifact to enable this option"}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={runAnalysis}
            disabled={
              !file ||
              !selectedModel?.available ||
              busy ||
              loadingModels
            }
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b52] px-5 py-4 text-sm font-semibold text-white hover:bg-[#10533f] disabled:cursor-not-allowed disabled:bg-[#a9bcb0]"
          >
            {busy ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Processing fMRI...
              </>
            ) : (
              <>
                Run analysis
                <ArrowRight size={17} />
              </>
            )}
          </button>
          <p className="mt-3 text-center text-[10px] leading-5 text-[#9aa59e]">
            Requires preprocessed 4D fMRI compatible with the Schaefer
            100-parcel atlas.
          </p>
        </div>

        <div className="glass rounded-[28px] p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <b className="text-sm text-[#20372c]">Analysis output</b>
              <p className="mt-1 text-xs text-[#89958e]">
                Your result will appear here
              </p>
            </div>
            <span className="rounded-xl bg-[#f0f4f0] p-2.5 text-[#668174]">
              <ScanLine size={19} />
            </span>
          </div>

          {!result && !error && !busy && (
            <div className="flex min-h-[290px] flex-col items-center justify-center rounded-[22px] border border-dashed border-[#e1e9e2] bg-[#fbfdfb] px-6 text-center">
              <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#eef5ef] text-[#6d9b7e]">
                <Sparkles size={25} />
              </span>
              <b className="text-sm text-[#496056]">Waiting for your scan</b>
              <p className="mt-2 max-w-[230px] text-xs leading-5 text-[#929e96]">
                Upload an fMRI file and run an analysis to view the model
                output and processing details.
              </p>
            </div>
          )}

          {busy && (
            <div className="flex min-h-[290px] flex-col items-center justify-center rounded-[22px] bg-[#f5faf6] text-center">
              <LoaderCircle
                size={34}
                className="animate-spin text-[#39805d]"
              />
              <b className="mt-4 text-sm text-[#385448]">
                Processing your fMRI scan
              </b>
              <p className="mt-2 text-xs text-[#8a9990]">
                Extracting ROI time series and functional connectivity...
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-[#f0d9d5] bg-[#fff8f6] p-4">
              <b className="flex items-center gap-2 text-sm text-[#9d4b40]">
                <AlertCircle size={17} />
                Unable to complete analysis
              </b>
              <p className="mt-2 text-xs leading-5 text-[#8d6862]">{error}</p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div
                className={`rounded-[22px] p-5 ${
                  isAsdPrediction ? "bg-[#fff5ef]" : "bg-[#eff8f1]"
                }`}
              >
                <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#829087]">
                  Predicted class
                </p>
                <p
                  className={`mt-2 text-3xl font-semibold tracking-[-.05em] ${
                    isAsdPrediction ? "text-[#a85a36]" : "text-[#24734d]"
                  }`}
                >
                  {result.result.prediction_label}
                </p>
                <p className="mt-2 text-xs text-[#829087]">
                  Model output ·{" "}
                  {result.selected_model.replaceAll("_", " ")}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#e8eee8] p-3">
                  <p className="text-[10px] text-[#8b9890]">ASD probability</p>
                  <p className="mt-1 text-xl font-semibold text-[#294238]">
                    {result.result.asd_probability === null
                      ? "Not provided"
                      : `${(result.result.asd_probability * 100).toFixed(1)}%`}
                  </p>
                </div>
                <div className="rounded-xl border border-[#e8eee8] p-3">
                  <p className="text-[10px] text-[#8b9890]">FC features</p>
                  <p className="mt-1 text-xl font-semibold text-[#294238]">
                    {result.processing.feature_count.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#f7faf7] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#839087]">
                  Processing summary
                </p>
                <p className="mt-2 text-xs text-[#52665b]">
                  Input shape: {result.processing.input_shape.join(" × ")}
                </p>
                <p className="mt-1 text-xs text-[#52665b]">
                  ROIs: {result.processing.roi_count} · Time points:{" "}
                  {result.processing.time_points}
                </p>
                <p className="mt-1 text-xs text-[#52665b]">
                  FC matrix: {result.processing.fc_shape.join(" × ")}
                </p>
              </div>
              <p className="text-[10px] leading-5 text-[#8a968e]">
                {result.notice}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-[22px] border border-[#e3ebe4] bg-[#edf4ee] p-4">
        <div className="flex gap-3">
          <ShieldCheck
            size={18}
            className="mt-0.5 shrink-0 text-[#528166]"
          />
          <div>
            <b className="text-xs text-[#42634f]">Research use only</b>
            <p className="mt-1 text-[11px] leading-5 text-[#75877b]">
              This prototype is for research and educational exploration. It is
              not a medical device and does not provide a clinical diagnosis.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
