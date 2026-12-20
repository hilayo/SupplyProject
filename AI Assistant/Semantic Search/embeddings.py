from sentence_transformers import SentenceTransformer

model = SentenceTransformer(
    "intfloat/multilingual-e5-small"
)


def create_embedding(text, is_query=False):

    if is_query:
        text = "query: " + text
    else:
        text = "passage: " + text

    embedding = model.encode(
        text,
        normalize_embeddings=True
    )

    return embedding