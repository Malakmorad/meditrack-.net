# CareConnect – Face Recognition System
## دليل الإعداد الكامل

---

## 📁 هيكل المشروع

```
face_recognition_project/
├── backend/
│   ├── app.py                  ← Flask API (معدّل)
│   └── add_face_column.sql     ← SQL script (شغّله مرة واحدة)
└── frontend/
    └── src/app/face/
        ├── face.component.ts
        ├── face.component.html
        └── face.component.css
```

---

## 🗄️ خطوة 1 — إعداد SQL Server

### افتح SQL Server Management Studio وشغّل:
```sql
-- شغّل ملف: backend/add_face_column.sql
-- هيضيف عمود FaceEmbedding لجدول Employees الموجود
-- مش هيعدل أي حاجة تانية في الداتا بيز
```

---

## ⚙️ خطوة 2 — إعداد الـ Backend

### ثبّت المتطلبات:
```bash
pip install flask flask-cors opencv-python deepface pyodbc numpy
```

### عدّل إعدادات الداتا بيز في `app.py`:
```python
DB_CONFIG = {
    "server":   "localhost",        # ← غيّر لاسم السيرفر عندك
    "database": "CareConnect",      # ← اسم الداتا بيز
    "driver":   "ODBC Driver 17 for SQL Server",
    "trusted_connection": "yes",    # ← Windows Auth
    # لو SQL Login:
    # "username": "sa",
    # "password": "your_password",
}
```

### شغّل السيرفر:
```bash
cd backend
python app.py
```
السيرفر هيشتغل على: `http://localhost:5000`

---

## 🌐 خطوة 3 — إعداد الـ Angular Frontend

### افتح Angular proxy config (أو angular.json) وأضف:
```json
// src/proxy.conf.json
{
  "/api": {
    "target": "http://localhost:5000",
    "secure": false,
    "pathRewrite": { "^/api": "" }
  }
}
```

### في angular.json أضف:
```json
"serve": {
  "options": {
    "proxyConfig": "src/proxy.conf.json"
  }
}
```

### الملفات اللي هتستبدلها في مشروعك:
| ملف جديد                          | يحل محل                     |
|-----------------------------------|------------------------------|
| `frontend/.../face.component.ts`  | `src/app/face/face.component.ts`  |
| `frontend/.../face.component.html`| `src/app/face/face.component.html`|
| `frontend/.../face.component.css` | `src/app/face/face.component.css` |

### شغّل Angular:
```bash
ng serve --proxy-config src/proxy.conf.json
```

---

## 🔗 API Endpoints

| Method | Endpoint             | الوصف                          |
|--------|----------------------|-------------------------------|
| GET    | `/`                  | Health check                  |
| POST   | `/enroll`            | تسجيل وجه جديد               |
| POST   | `/verify`            | التحقق من هوية                |
| GET    | `/employees`         | كل الموظفين                  |
| GET    | `/employees/search?q=` | بحث بالاسم                 |
| GET    | `/health`            | حالة الاتصال بالداتا بيز     |

---

## 🧪 اختبار الـ API

```bash
# Health check
curl http://localhost:5000/health

# تسجيل موظف موجود (ID=5)
curl -X POST http://localhost:5000/enroll \
  -F "id=5" -F "image=@photo.jpg"

# تسجيل موظف جديد
curl -X POST http://localhost:5000/enroll \
  -F "name=Ahmed Ali" -F "image=@photo.jpg"

# التحقق
curl -X POST http://localhost:5000/verify \
  -F "id=5" -F "image=@photo.jpg"
```

---

## ❓ مشاكل شائعة

| المشكلة | الحل |
|---------|------|
| `pyodbc.Error: IM002` | ثبّت ODBC Driver 17 من Microsoft |
| `Login failed` | تأكد من DB_CONFIG صح |
| Camera blocked | افتح الإعدادات وسمح للمتصفح |
| Column not found | شغّل `add_face_column.sql` أولاً |
