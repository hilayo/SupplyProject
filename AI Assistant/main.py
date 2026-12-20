#from ai_service import ask
from ai_service_gimini import ask


questions = [
    "Why were Gamma Plastics deliveries late?",
    "What is the current lead time of Alpha Components?",
    "What are the payment terms of Delta Electronics?",
    "Were there any quality issues with Beta Logistics?"
]


if __name__ == "__main__":

    for question in questions:

        print("\nQuestion:", question)

        result = ask(question)

        print("Answer:", result["answer"])

        print(
            "Source Notes:",
            result["source_note_ids"]
        )