# Nannies & Healthcare API - دليل الاستخدام

## نظرة عامة
هذا API يوفر وصولاً منظمًا لبيانات الرعاية الصحية للمربيات، بما في ذلك:
- **Chat**: بيانات المحادثات والاستفسارات
- **Tasks**: المهام اليومية والروتينية
- **Emergency**: بروتوكولات الطوارئ
- **First Aid**: إجراءات الإسعافات الأولية

## تشغيل الـ API

### 1. تفعيل البيئة الافتراضية (Virtual Environment)
```bash
# على Windows
.\venv\Scripts\activate

# على Linux/Mac
source venv/bin/activate
```

### 2. تشغيل الخادم
```bash
cd nannies_healthcare
uvicorn app.main:app --reload
```

الـ API سيكون متاحًا على: `http://localhost:8000`

## الوثائق التفاعلية

- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## Endpoints المتاحة

### 1. Chat Endpoints
- `GET /chat/` - الحصول على جميع بيانات المحادثات
- `GET /chat/{item_id}` - الحصول على محادثة محددة بالـ ID

### 2. Tasks Endpoints
- `GET /tasks/` - الحصول على جميع المهام
- `GET /tasks/{item_id}` - الحصول على مهمة محددة بالـ ID

### 3. Emergency Endpoints
- `GET /emergency/` - الحصول على جميع بروتوكولات الطوارئ
- `GET /emergency/{item_id}` - الحصول على بروتوكول طوارئ محدد بالـ ID

### 4. First Aid Endpoints
- `GET /first_aid/` - الحصول على جميع إجراءات الإسعافات الأولية
- `GET /first_aid/{item_id}` - الحصول على إجراء محدد بالـ ID

## أمثلة الاستخدام

### مثال 1: الحصول على جميع بيانات المحادثات
```bash
curl http://localhost:8000/chat/
```

### مثال 2: الحصول على محادثة محددة
```bash
curl http://localhost:8000/chat/chat_001
```

### مثال 3: الحصول على بروتوكول طوارئ
```bash
curl http://localhost:8000/emergency/emergency_001
```

## بنية البيانات (Data Schema)

كل عنصر في البيانات يحتوي على:
- `id`: المعرف الفريد
- `question`: السؤال أو العنوان
- `summary`: ملخص مختصر
- `keywords`: الكلمات المفتاحية
- `severity`: مستوى الخطورة (low, medium, high, critical)
- `steps`: خطوات الإجراء
- `source`: المصدر

## ملاحظات

- جميع ملفات JSON موجودة في `app/data/`
- يمكنك إضافة أو تعديل البيانات مباشرة في ملفات JSON
- الـ API يقرأ البيانات مباشرة من الملفات عند كل طلب

