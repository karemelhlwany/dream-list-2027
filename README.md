# Dream List 2027

تطبيق ويب عربي لمتابعة أمنيات 2027: خطوات صغيرة، عادة يومية، سلسلة التزام، مدرب، وعجلة مكافآت.

## التشغيل
نزّل `dream-list-2027.html` وافتحه في المتصفح. ملف واحد، يشتغل من غير إنترنت، والبيانات تتحفظ على المتصفح نفسه.

المساعد الذكي المباشر والحفظ في الحساب يشتغلوا في نسخة Claude بس. الملف فيه بديل: نسخ السؤال لأي مساعد ولصق الخطوات.

## التطوير
- `src/app.html`: الكود المصدري.
- `src/build.py`: يدمج الخطوط ويطلع الملف النهائي.
- `src/test.cjs`: اختبارات Playwright.

```bash
python3 src/build.py src/app.html src/fonts dream-list-2027.html
for p in main time mobile ai cloud audit; do node src/test.cjs $p; done
```

## الخطوط
Lalezar و Readex Pro، والتراخيص في `src/fonts`.
