import json
import sys
from pathlib import Path

import faiss
import numpy as np

# This script can be launched directly from the "Semantic Search" directory.
PROJECT_ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = Path(__file__).with_name("supplier.index")
ID_MAP_PATH = Path(__file__).with_name("supplier_ids.json")
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from database import get_all_supplier_notes
from embeddings import create_embedding


def build_index():

    # 1. Get all supplier notes
    notes = get_all_supplier_notes()

    # 2. Extract texts
    texts = [note["text"] for note in notes]

    # 3. Create embeddings
    embeddings = [
        create_embedding(text)
        for text in texts
    ]

    # 4. Convert to numpy array
    vectors = np.array(
        embeddings,
        dtype="float32"
    )

    # 5. Create FAISS index
    dimension = vectors.shape[1]

    index = faiss.IndexIDMap(faiss.IndexFlatIP(dimension))

    # 6. Add vectors and their database IDs to the index
    # FAISS IDs must be int64, so use row positions and persist the original IDs.
    ids = np.arange(len(notes), dtype=np.int64)
    index.add_with_ids(vectors, ids)

    # 7. Save the index and the mapping back to the database's string IDs.
    # Use Python's Unicode-aware file handling; FAISS's native filename API can
    # fail on Windows when the full path contains non-ASCII characters.
    INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    with INDEX_PATH.open("wb") as index_file:
        writer = faiss.PyCallbackIOWriter(index_file.write)
        faiss.write_index(index, writer)

    with ID_MAP_PATH.open("w", encoding="utf-8") as id_map_file:
        json.dump([note["id"] for note in notes], id_map_file, ensure_ascii=False)

    print(f"Indexed {len(notes)} supplier notes")


if __name__ == "__main__":
    build_index()