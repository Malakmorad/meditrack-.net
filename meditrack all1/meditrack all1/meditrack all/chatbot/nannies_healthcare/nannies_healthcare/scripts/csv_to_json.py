import pandas as pd          # مكتبة لقراءة CSV وتنظيف البيانات
import json                  # مكتبة لحفظ البيانات في JSON
from pathlib import Path     # مكتبة للتعامل مع المسارات (paths)

# دالة لتحويل CSV → JSON
def csv_to_json(csv_path, json_path, id_field=None):
    df = pd.read_csv(csv_path)  # قراءة ملف CSV في DataFrame
    if id_field and id_field in df.columns:  
        df = df.set_index(id_field)  # لو عايزة العمود id يبقى index
    records = df.to_dict(orient='records')  # تحويل كل صف لسجل Dictionary
    Path(json_path).parent.mkdir(parents=True, exist_ok=True)  # إنشاء فولدر الوجهة لو مش موجود
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(records, f, ensure_ascii=False, indent=2)  # كتابة JSON بشكل منسق
