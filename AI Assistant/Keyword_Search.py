"""Retrieve supplier notes using weighted keyword and synonym matching."""

from __future__ import annotations

import re

from database import get_all_supplier_notes


STOP_WORDS = {
	"why", "were", "was", "are", "is",
	"the", "a", "an", "of", "for",
	"what", "current", "any", "there",
	"how", "many", "do", "does",
	"did", "and", "or", "on", "in",
	"to", "with", "about",
}

SYNONYMS = {
	"late": ["delay", "delayed", "overdue"],
	"deliveries": ["delivery", "shipment"],
	"delivery": ["deliveries", "shipment"],
	"lead": ["leadtime"],
	"payment": ["terms", "invoice"],
	"quality": ["defect", "damaged", "inspection"],
	"issues": ["problem", "failure", "defect"],
}


def extract_keywords(question: str) -> tuple[set[str], set[str]]:
	"""Return the question's meaningful terms and their synonym expansion."""
	words = re.findall(r"[a-zA-Z0-9]+", question.lower())
	keywords = {word for word in words if word not in STOP_WORDS and len(word) > 1}
	expanded = set(keywords)

	for word in keywords:
		expanded.update(SYNONYMS.get(word, []))

	return keywords, expanded


def retrieve_relevant_notes(question: str, top_k: int = 5) -> list[dict]:
	"""Return the highest-scoring supplier notes for a question."""
	if top_k < 1:
		raise ValueError("top_k must be a positive integer")

	keywords, expanded = extract_keywords(question)
	notes = get_all_supplier_notes()
	results = []

	for note in notes:
		text = note["text"].lower()
		score = sum(2 for word in keywords if word in text)
		score += sum(1 for word in expanded - keywords if word in text)

		if score > 0:
			results.append({**note, "score": score})

	results.sort(key=lambda item: item["score"], reverse=True)
	return results[:top_k]
