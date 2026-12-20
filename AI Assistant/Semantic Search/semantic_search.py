import json
from pathlib import Path

import faiss

from embeddings import create_embedding


INDEX_PATH = Path(__file__).with_name("supplier.index")
ID_MAP_PATH = Path(__file__).with_name("supplier_ids.json")

# Load the FAISS index and the mapping from FAISS row IDs to database IDs.
with INDEX_PATH.open("rb") as index_file:
    index_reader = faiss.PyCallbackIOReader(index_file.read)
    index = faiss.read_index(index_reader)
with ID_MAP_PATH.open(encoding="utf-8") as id_map_file:
    original_ids = json.load(id_map_file)


def semantic_search(question, top_k=5):

    # 1. Convert question to embedding
    query_embedding = create_embedding(
        question,
        is_query=True
    )

    # 2. Search in FAISS
    scores, note_ids = index.search(
        query_embedding.reshape(1, -1),
        top_k
    )

    results = []

    # 3. Convert each FAISS row ID back to its original database ID.
    for score, note_id in zip(scores[0], note_ids[0]):

        if note_id == -1:
            continue

        results.append({
            "id": original_ids[int(note_id)],
            "score": float(score)
        })

    return results

from database import get_all_supplier_notes


def retrieve_semantic_notes(question, top_k=5):

    search_results = semantic_search(
        question,
        top_k
    )

    all_notes = get_all_supplier_notes()

    notes_by_id = {
        note["id"]: note
        for note in all_notes
    }

    results = []

    for item in search_results:

        note = notes_by_id.get(item["id"])

        if note:
            results.append({
                "id": note["id"],
                "text": note["text"],
                "score": item["score"]
            })

    return results