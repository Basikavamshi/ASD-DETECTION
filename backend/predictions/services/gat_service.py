
from pathlib import Path
from functools import lru_cache

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from django.conf import settings
from torch_geometric.data import Data
from torch_geometric.nn import (
    GATv2Conv,
    global_mean_pool,
    global_max_pool,
)


class GATUnavailableError(Exception):
    pass


# -----------------------------------------
# 1. GAT MODEL ARCHITECTURE
# -----------------------------------------

class ASD_GAT(nn.Module):

    def __init__(
        self,
        input_dim=100,
        hidden_dim=32,
        heads=8,
        gat2_heads=4,
        dropout=0.55
    ):
        super().__init__()

        self.gat1 = GATv2Conv(
            in_channels=input_dim,
            out_channels=hidden_dim,
            heads=heads,
            dropout=dropout,
            edge_dim=1
        )

        self.gat2 = GATv2Conv(
            in_channels=hidden_dim * heads,
            out_channels=hidden_dim,
            heads=gat2_heads,
            concat=False,
            dropout=dropout,
            edge_dim=1
        )

        self.dropout = dropout

        self.classifier = nn.Sequential(
            nn.Linear(hidden_dim * 2, hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, 2)
        )

    def forward(self, data):

        x = data.x
        edge_index = data.edge_index
        edge_attr = data.edge_attr
        batch = data.batch

        x = self.gat1(x, edge_index, edge_attr)
        x = F.elu(x)

        x = F.dropout(
            x,
            p=self.dropout,
            training=self.training
        )

        x = self.gat2(x, edge_index, edge_attr)
        x = F.elu(x)

        mean_pool = global_mean_pool(x, batch)
        max_pool = global_max_pool(x, batch)

        x = torch.cat(
            [mean_pool, max_pool],
            dim=1
        )

        x = self.classifier(x)

        return x


# -----------------------------------------
# 2. FC MATRIX TO GRAPH
# -----------------------------------------

def fc_to_graph(fc_matrix, top_percent=15):

    num_nodes = fc_matrix.shape[0]

    if fc_matrix.shape != (100, 100):
        raise ValueError(
            f"Expected 100x100 FC matrix, got {fc_matrix.shape}"
        )

    fc = np.asarray(
        fc_matrix,
        dtype=np.float32
    ).copy()

    # Remove self connections
    np.fill_diagonal(fc, 0)

    # Node features
    x = torch.tensor(
        fc,
        dtype=torch.float32
    )

    # Calculate percentile threshold
    upper_idx = np.triu_indices(
        num_nodes,
        k=1
    )

    upper_values = np.abs(fc[upper_idx])

    threshold = np.percentile(
        upper_values,
        100 - top_percent
    )

    # Select strong connections
    rows, cols = np.where(
        np.abs(fc) >= threshold
    )

    # Remove diagonal connections
    mask = rows != cols

    rows = rows[mask]
    cols = cols[mask]

    edge_index = torch.tensor(
        np.vstack([rows, cols]),
        dtype=torch.long
    )

    # Absolute FC values as edge attributes
    edge_weight = np.abs(
        fc[rows, cols]
    )

    edge_attr = torch.tensor(
        edge_weight,
        dtype=torch.float32
    ).view(-1, 1)

    # Single graph: all 100 nodes belong to graph 0
    batch = torch.zeros(
        num_nodes,
        dtype=torch.long
    )

    graph = Data(
        x=x,
        edge_index=edge_index,
        edge_attr=edge_attr,
        batch=batch
    )

    return graph


# -----------------------------------------
# 3. LOAD FIVE FOLD MODELS
# -----------------------------------------

@lru_cache(maxsize=1)
def load_gat_ensemble():

    checkpoint_path = Path(
        settings.GAT_MODEL_PATH
    )

    if not checkpoint_path.exists():
        raise GATUnavailableError(
            f"GAT checkpoint not found: {checkpoint_path}"
        )

    try:

        checkpoint = torch.load(
            checkpoint_path,
            map_location="cpu",
            weights_only=False
        )

        fold_models = checkpoint["fold_models"]

        optimal_threshold = float(
            checkpoint["optimal_threshold"]
        )

        if len(fold_models) != 5:
            raise ValueError(
                f"Expected 5 fold models, found {len(fold_models)}"
            )

        models = []

        for state_dict in fold_models:

            model = ASD_GAT(
                input_dim=100,
                hidden_dim=32,
                heads=8,
                gat2_heads=4,
                dropout=0.55
            )

            model.load_state_dict(
                state_dict,
                strict=True
            )

            model.eval()

            models.append(model)

        return models, optimal_threshold

    except Exception as exc:

        raise GATUnavailableError(
            f"Could not load GAT ensemble: {exc}"
        ) from exc


# -----------------------------------------
# 4. GAT PREDICTION
# -----------------------------------------

def predict_with_gat(fc_matrix):

    try:

        models, threshold = load_gat_ensemble()

        graph = fc_to_graph(
            fc_matrix,
            top_percent=15
        )

        probabilities = []

        with torch.no_grad():

            for model in models:

                logits = model(graph)

                probs = torch.softmax(
                    logits,
                    dim=1
                )

                # Class 1 = ASD
                asd_probability = probs[0, 1].item()

                probabilities.append(
                    asd_probability
                )

        # Average probabilities of all 5 models
        final_probability = float(
            np.mean(probabilities)
        )

        # Apply notebook's optimal threshold
        prediction = int(
            final_probability >= threshold
        )

        return {
            "prediction": prediction,

            "prediction_label": (
                "ASD"
                if prediction == 1
                else "Typical Control"
            ),

            "asd_probability": final_probability,

            "classification_threshold": threshold,

            "ensemble_models": len(models),

            "graph_nodes": int(graph.num_nodes),

            "graph_edges": int(
                graph.edge_index.shape[1]
            )
        }

    except GATUnavailableError:
        raise

    except Exception as exc:

        raise GATUnavailableError(
            f"GAT prediction failed: {exc}"
        ) from exc


# -----------------------------------------
# 5. CHECK MODEL AVAILABILITY
# -----------------------------------------

def gat_is_available():

    checkpoint_path = Path(
        settings.GAT_MODEL_PATH
    )

    return checkpoint_path.is_file()
