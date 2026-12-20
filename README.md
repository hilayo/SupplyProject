# מערכת ניהול הזמנות מספקים

פרויקט לדוגמה לניהול הזמנות רכש וקבלת החלטות מבוססות נתונים. המערכת מורכבת מ־frontend ב־React, backend ב־ASP.NET Core עם SQLite, ואסיסטנט Python לצ'אט וחיפוש הערות ספקים.
<img width="1562" height="847" alt="image" src="https://github.com/user-attachments/assets/185c1de0-dbd8-4e57-a54a-ebe5d6716103" />

## ארכיטקטורת המערכת

- **Frontend:** React 19 + TypeScript + Vite. מציג הזמנות, מסננים לפי סטטוס ומדפדף בין תוצאות.
- **Backend:** ASP.NET Core .NET 10. מספק API לקריאת הזמנות ולעדכון הזמנה שסופקה.
- **Database:** SQLite. נתונים על הזמנות וספקים נשמרים בקובץ `SupplyDB.db`.
- **AI Assistant:** שימוש ב Gemini API וחיפוש  Hybrid Search= Keyword Search+ Semantic 
- **Delivery Log:** סקריפט Python נפרד לבדיקה וחישוב אחוז אספקה בזמן לפי רשימת משלוחים.

## מבנה הקבצים

```text
frontend/                     ממשק משתמש React
backend/SupplyBackend/         API .NET ושכבות BL/DAL
AI Assistant/                  אסיסטנט חיפוש הערות ספקים ב־Python
SupplyDB.db                    מסד הנתונים הראשי
- deliveryLog.py                דוח משלוחים וסקריפט בדיקות עצמאי
```


## הגדרת והרצת ה־Backend

1. ודאו שמסד הנתונים קיים והנתיב ל־SQLite מוגדר בקובץ:

```text
backend/SupplyBackend/SupplyBackend/appsettings.json
```

ברירת המחדל היא נתיב מוחלט ל־`SupplyDB.db`. במחשב אחר יש לשנות את `Database:Path` לנתיב המתאים או להגדיר משתנה סביבה:

```powershell
$env:Database__Path="D:\נתיב\אל\SupplyDB.db"
```

2. הריצו את ה־API:

```powershell
cd backend/SupplyBackend/SupplyBackend
dotnet run --launch-profile http
```

ה־API יאותחל בכתובת `http://localhost:5021`.

Endpoints עיקריים:

- `GET /api/orders?page=1&pageSize=10&status=open`
- `GET /api/orders?supplierId=12`
- `POST /api/orders/{id}/deliver`

## הגדרת והרצת ה־Frontend

```powershell
cd frontend
npm install
npm run dev
```

פתחו את כתובת Vite שמודפסת בטרמינל, בדרך כלל `http://localhost:5173`.

אם ה־backend אינו רץ באותו origin, הגדירו בקובץ `frontend/.env.local`:

```text
VITE_API_BASE_URL=http://localhost:5021
```

בנייה לבדיקה:

```powershell
npm run build
npm run lint
```

## הגדרת והרצת אסיסטנט ה־AI

השתמשו ב־PowerShell מקליד ה־Gemini API:

```powershell
cd "AI Assistant"
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install openai python-dotenv faiss-cpu numpy sentence-transformers
```

הגדירו מפתח API והמודל האופציונלי:

```powershell
$env:GEMINI_API_KEY="your-api-key"
$env:GEMINI_MODEL="gemini-3.5-flash-lite"
```

או הגדירו `GOOGLE_API_KEY` במקום `GEMINI_API_KEY`. הריצו את דוגמת השאלות:

```powershell
python main.py
```



האפליקציה מחפשת הערות ב־SQLite, משלבת keyword search וחיפוש סמנטי עם RRF, ומשליחה למודל רק את חמש ההערות המובילות. התשובה חייבת להיות מבוססת על ההערות ומחזירה IDs של מקורות תומכים.

### בניית אינדקס FAISS

אינדקס הסמנטיקה הקיים כבר נמצא בתיקייה `AI Assistant/Semantic Search`. לאחר שינוי הערות או שינוי מסד הנתונים יש לבנות אותו מחדש:

```powershell
cd "AI Assistant"
python "Semantic Search/build_index.py"
```

וודאו שה־DB שמוגדר ב־`AI Assistant/database.py` הוא מסד הנתונים הנכון.

## הרצת דוח משלוחים לבדיקה

`deliveryLog.py` מכיל דוגמת נתונים ובדיקות יחידה לבדיקה של תאריכים, משלוחים pending ומעקב אחוזים לפי ספק:

```powershell
python deliveryLog.py
python -m unittest -v deliveryLog.py
```

## הרצת בדיקות Backend

```powershell
cd backend/SupplyBackend
dotnet test
```

## ההחלטות וההנחות העיקריות

- **SQLite נבחר** כמסד קל להפעלה מקומית ולפרויקט מדמה, בלי תשתית שרת חיצונית.
- **Repository/Service Architecture** נבחר ב־backend כדי להפריד קריאות נתונים, לוגיקה עסקית ו־HTTP controller.
- **Pagination ופילטרים** נעשו בצד ה־API כדי למנוע טעינת כל ההזמנות ל־frontend.
- ה־frontend בנוי כממשק RTL בעברית ומניח ש־status יגיע אחד הערכים `open`, `delivered`, `cancelled`.
- ה־backend מאפשר רק הזמנה בסטטוס `open` לעבור ל־`delivered`; לא מסירים הזמנות ומאפשרים delivery כפול.
- האסיסטנט מחזיר תשובות באנגלית בהתאם למימוש הנוכחי, וגם מגביל את המקורות ל־IDs שנשלפו בפועל.
- אם אין התאמות חיפוש או המודל מציין שאין מספיק מידע, המערכת אינה ממציאה תשובה ומחזירה מקורות ריקים.
- המסד מתוחזק כ־SQLite קיים; `EnsureCreatedAsync` מיועד לאתחול מסד ללא seed/migrations קיימים.
- המשתנה `GEMINI_API_KEY` נשמר בסביבה ולא בקוד או ב־Git.

## מה הייתי משפרים אם היה לנו יום נוסף

1. **חיבור מלא בין האסיסטנט לממשק:** יצירת API או עטיפה קיימת עבור אסיסטנט ה־Python והצגת צ'אט בתוך ה־frontend.
2. **העברתו למיגרציות ו־seed עקבי:** שימוש ב־EF Core migrations וטעינת נתוני דוגמה בתהליך הנחיה אחיד, כדי למנוע תלות בנתיב מוחלט ובמסד קיים.
3. **הגדרות סביבת הרצה מאוחדות:** קובץ `.env.example`, Docker Compose והרצות backend/frontend בפקודה אחת.
4. **בדיקות מקיפות יותר:** הוספת integration tests ל־controller ול־SQLite, בדיקות frontend לטעינה/סינון ושגיאות, ובדיקות AI עם fallback אמיתי.
5. **אופטימיזציה לביצועים:** Cache לאינדקס/מודל embeddings, שימוש ב־ASGI או שירות AI מופרד, ו־pagination עקבי בין כל שכבות הממשק.
6. **שיפורי אבטחה וניהול כשל:** Rate limiting, authentication/authorization, timeout ו־retry למודל, והסתרת פרטי שגיאה בסביבת production.
7. **שיפורי אמינות חיפוש:** מדידות retrieval, הערכת quality למחרוזות מקור, חלון context גדול יותר ומניעת החזרת מקור שסותר את התשובה.
8. **ניקוי קונפיגורציות:** החלפת נתיבים מוחלטים ב־configuration, איחוד שם הקובץ עם מסד האסיסטנט והוספת Health Checks.
