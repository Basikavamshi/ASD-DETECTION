import axios, { AxiosError } from "axios";

export type ModelOption = {
  id: string;
  name: string;
  available: boolean;
};

export type Prediction = {
  status: string;
  filename: string;
  selected_model: string;
  processing: {
    input_shape: number[];
    time_points: number;
    roi_count: number;
    fc_shape: number[];
    feature_count: number;
  };
  result: {
    prediction: number;
    prediction_label: string;
    asd_probability: number | null;
  };
  notice: string;
};

type ApiErrorResponse = {
  message?: string;
  errors?: {
    fmri_file?: string[];
    model_name?: string[];
  };
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Cache-Control": "no-store",
  },
});

export async function getModels(): Promise<ModelOption[]> {
  try {
    const response = await api.get<{ models?: ModelOption[] }>(
      "/api/models/",
    );
    return response.data.models || [];
  } catch {
    throw new Error(
      "Could not load model list. Check the Django backend.",
    );
  }
}

export async function predict(
  file: File,
  model: string,
): Promise<Prediction> {
  const formData = new FormData();
  formData.append("fmri_file", file);
  formData.append("model_name", model);

  try {
    const response = await api.post<Prediction>(
      "/api/predict/",
      formData,
    );
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const data = error.response?.data as ApiErrorResponse | undefined;
      throw new Error(
        data?.message ||
          data?.errors?.fmri_file?.[0] ||
          data?.errors?.model_name?.[0] ||
          "Prediction failed.",
      );
    }

    throw new Error("Prediction failed.");
  }
}
