from datetime import datetime
from collections import defaultdict
import unittest


delivery_log = [
    {
        "id": "D01",
        "supplier": "Alpha Components",
        "due": "2026-05-10",
        "delivered": "2026-05-09"
    },
    {
        "id": "D02",
        "supplier": "Alpha Components",
        "due": "2026-05-12",
        "delivered": "2026-05-12"
    },
    {
        "id": "D03",
        "supplier": "Alpha Components",
        "due": "2026-05-15",
        "delivered": None
    },
    {
        "id": "D04",
        "supplier": "Beta Electronics",
        "due": "2026-05-10",
        "delivered": "2026-05-11"
    },
    {
        "id": "D05",
        "supplier": "Beta Electronics",
        "due": "2026-05-15",
        "delivered": "2026-02-30"
    },
    {
        "id": "D06",
        "supplier": "Gamma Supplies",
        "due": "2026-05-10",
        "delivered": "2026-05-09"
    },
    {
        "id": "D07",
        "supplier": "Gamma Supplies",
        "due": "2026-05-12",
        "delivered": "2026-05-13"
    }
]

def delivery_report(delivery_log):

    suppliers = defaultdict(lambda: {
        "on_time": 0,
        "pending": 0,
        "total": 0,
        "rejected": []
    })

    for index, record in enumerate(delivery_log):

        supplier_id = record.get("supplier")

        # Missing supplier ID
        if supplier_id is None:
            continue

        result = suppliers[supplier_id]

        delivery_date = record.get("delivered")

        # Missing delivery date = pending
        if delivery_date is None:
            result["pending"] += 1
            continue

        due_date = record.get("due")

        # Validate delivered date, due date, and exact date format
        try:
            parsed_delivered = datetime.strptime(
                delivery_date, "%Y-%m-%d"
            ).date()

            parsed_due = datetime.strptime(
                due_date, "%Y-%m-%d"
            ).date()

            #עבור בדיקה של "2026-5-9" #
            if (parsed_delivered.isoformat() != delivery_date or
                    parsed_due.isoformat() != due_date):
                raise ValueError("Invalid date format")

        except (ValueError, TypeError):
            result["rejected"].append({
                "record_index": index,
                "record": record,
                "reason": "Invalid date format or date value"
            })
            continue

        # Count valid delivered records
        result["total"] += 1

        if parsed_delivered <= parsed_due:
            result["on_time"] += 1

    # Build report
    report = []

    for supplier_id, data in suppliers.items():

        percentage = (
            data["on_time"] / data["total"] * 100
            if data["total"] > 0 else 0
        )

        report.append({
            "supplier_id": supplier_id,
            "on_time": data["on_time"],
            "percentage": round(percentage, 2),
            "pending": data["pending"],
            "rejected": data["rejected"]
        })

    # Sort from lowest to highest
    report.sort(key=lambda x: x["percentage"])
    print(report)
    return report

#test
class DeliveryReportTests(unittest.TestCase):
    def test_delivery_report_for_sample_data(self):
        report = delivery_report(delivery_log)

        by_supplier = {item["supplier_id"]: item for item in report}

        self.assertEqual(by_supplier["Alpha Components"]["on_time"], 2)
        self.assertEqual(by_supplier["Alpha Components"]["percentage"], 100.0)
        self.assertEqual(by_supplier["Alpha Components"]["pending"], 1)

        self.assertEqual(by_supplier["Beta Electronics"]["percentage"], 0.0)
        self.assertEqual(len(by_supplier["Beta Electronics"]["rejected"]), 1)

        self.assertEqual(by_supplier["Gamma Supplies"]["percentage"], 50.0)

        self.assertEqual(
            [item["supplier_id"] for item in report],
            ["Beta Electronics", "Gamma Supplies", "Alpha Components"]
        )

    def test_invalid_dates_missing_suppliers_and_pending_deliveries(self):
        records = [
            {"id": "A", "supplier": "Test Supplier", "due": "2026-5-10", "delivered": "2026-05-09"},
            {"id": "B", "supplier": "Test Supplier", "due": "2026-05-10", "delivered": "2026-02-30"},
            {"id": "C", "supplier": "Test Supplier", "due": "2026-05-10", "delivered": None},
            {"id": "D", "due": "2026-05-10", "delivered": "2026-05-09"},
        ]

        report = delivery_report(records)

        self.assertEqual(len(report), 1)
        result = report[0]
        self.assertEqual(result["supplier_id"], "Test Supplier")
        self.assertEqual(result["on_time"], 0)
        self.assertEqual(result["percentage"], 0.0)
        self.assertEqual(result["pending"], 1)
        self.assertEqual(len(result["rejected"]), 2)


if __name__ == "__main__":
    unittest.main()


