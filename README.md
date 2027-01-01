# Dream List 2027

تطبيق ويب عربي لمتابعة أمنيات 2027: خطوات صغيرة، عادة يومية، سلسلة التزام، مدرب، وعجلة مكافآت.

## التشغيل
نزّل `dream-list-2027.html` وافتحه في المتصفح. ملف واحد، يشتغل من غير إنترنت، والبيانات تتحفظ على المتصفح نفسه.

## المساعد الذكي
من الإعدادات، الصق مفتاح Gemini مجاني من [Google AI Studio](https://aistudio.google.com/apikey). المفتاح بيتحفظ على متصفحك بس. **ما تحطش أي مفتاح في الكود أو في المستودع.**

من غير مفتاح: انسخ السؤال لأي مساعد والصق الخطوات. الحفظ في الحساب يشتغل في نسخة Claude بس.

## التطوير
- `src/app.html`: الكود المصدري.
- `src/build.py`: يدمج الخطوط ويطلع الملف النهائي.
- `src/test.cjs`: اختبارات Playwright.

```bash
python3 src/build.py src/app.html src/fonts dream-list-2027.html
for p in main time mobile ai cloud audit gemini; do node src/test.cjs $p; done
```

## الخطوط
Lalezar و Readex Pro، والتراخيص في `src/fonts`.
