# מענה לשאלות מתוך הערות ספקים

הפונקציה `ask(question)` מחפשת תחילה הערות רלוונטיות לפי מילות מפתח ב־SQLite, שולחת למודל רק את ההערות שנמצאו, ומחזירה תשובה יחד עם מזהי המקורות.

## דרישות

- Python 3.9 ומעלה
- SQLite עם טבלה בשם `supplier_notes` והשדות `id`, `date`, `text`
- מפתח OpenAI API והרשאה/קרדיט לשימוש במודל שנבחר

> חשוב: ChatGPT Free אינו כולל הבטחה לגישת API חינמית. השימוש ב־OpenAI API ובמודל ברירת המחדל עלול להיות כרוך בתשלום. בדקו את התמחור והגישה בחשבון לפני שימוש. אפשר לבחור דרך `OPENAI_MODEL` מודל אחר שהחשבון שלכם מורשה להשתמש בו.

## הגדרת SQLite

אם הטבלה עדיין לא קיימת, המבנה הנדרש הוא:

```sql
CREATE TABLE supplier_notes (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    text TEXT NOT NULL
);
```

הפונקציה אינה יוצרת DB או טבלה. היא משתמשת ב־`supplier_notes.db` בתיקייה הנוכחית כברירת מחדל, או בנתיב שמוגדר ב־`SUPPLIER_DB_PATH`.

## התקנה והגדרות

התקינו את החבילה מתוך `requirements.txt`, והגדירו את משתני הסביבה הבאים:

- `OPENAI_API_KEY` — מפתח ה־API; אין לשמור אותו בקוד או ב־Git.
- `SUPPLIER_DB_PATH` — נתיב אופציונלי לקובץ SQLite.
- `OPENAI_MODEL` — שם מודל אופציונלי. ברירת המחדל היא `gpt-4.1-mini`, שאינה מובטחת כחינמית.

## שימוש

```python
from supplier_qa import ask

result = ask("מה זמן האספקה של Alpha Components?")
print(result["answer"])
print(result["note_ids"])
```

התוצאה היא מילון בפורמט:

```json
{
  "answer": "זמן האספקה הסטנדרטי הוא 14 ימים.",
  "note_ids": ["N01"]
}
```

אפשר גם להעביר נתיב DB ומספר מרבי של הערות רלוונטיות: `ask(question, db_path="data/suppliers.db", top_k=5)`. אם אין התאמות, מוחזרת תשובה מקומית עם `note_ids` ריק, ללא קריאה למודל.

## בדיקות

הריצו `python -m unittest -v`. הבדיקות משתמשות ב־SQLite זמני ובמודל מדומה, ואינן מבצעות קריאות API.