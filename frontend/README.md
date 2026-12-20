# מסך הזמנות רכש

מסך React + TypeScript בעברית ובכיווניות RTL, המציג הזמנות מה־`GET /api/orders` עם סינון סטטוס, דפדוף עמודים ומצבי טעינה, שגיאה ותוצאה ריקה.

## הפעלה

1. התקנת חבילות: `npm install`
2. הרצת סביבת פיתוח: `npm run dev`
3. בדיקת build: `npm run build`

ברירת המחדל היא קריאות API לאותו origin. כאשר ה־API רץ בכתובת אחרת, הגדירו `VITE_API_BASE_URL` בקובץ `.env.local` (לדוגמה `http://localhost:5000`). השרת צריך לאפשר CORS עבור כתובת ה־frontend.

הבקשה כוללת `page` ו־`pageSize=10`; כאשר נבחר סטטוס נוסף גם `status`. המסך קורא רשומות ממאפיין `items`, `orders`, `data` או `results` ותומך במטא־נתונים נפוצים כגון `totalCount`, `totalPages` ו־`hasNextPage`.
