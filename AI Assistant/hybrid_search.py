from collections import defaultdict

from Keyword_Search import retrieve_relevant_notes
from semantic_search import retrieve_semantic_notes
from database import get_all_supplier_notes

def hybrid_search(question, top_k=5):

    # 1. Keyword Search
    keyword_results = retrieve_relevant_notes(
        question,
        top_k=20
    )

    # 2. Semantic Search
    semantic_results = retrieve_semantic_notes(
        question,
        top_k=20
    )

    # 3. Combine rankings using RRF
    scores = defaultdict(float)

    k = 60

    for results in [keyword_results, semantic_results]:

        for rank, note in enumerate(results, start=1):

            note_id = note["id"]

            scores[note_id] += 1 / (k + rank)

    # 4. Sort by combined score
    ranked_ids = sorted(
        scores,
        key=scores.get,
        reverse=True
    )

    # 5. Retrieve original note content
    all_notes = {
        note["id"]: note
        for note in get_all_supplier_notes()
    }

    final_results = []

    for note_id in ranked_ids[:top_k]:

        note = all_notes.get(note_id)

        if note:
            final_results.append({
                "id": note_id,
                "text": note["text"],
                "score": scores[note_id]
            })

    return final_results