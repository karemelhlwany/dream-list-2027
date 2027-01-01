"""يدمج الخطوط داخل app.html ويطلع ملف واحد يشتغل من غير إنترنت."""
import base64, pathlib, sys
src, fonts, out = map(pathlib.Path, sys.argv[1:4])
F = [("Lalezar","400","lalezar-arabic-400-normal","U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF"),
     ("Lalezar","400","lalezar-latin-400-normal","U+0000-00FF,U+2000-206F"),
     ("Readex Pro","160 700","readex-pro-arabic-wght-normal","U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF"),
     ("Readex Pro","160 700","readex-pro-latin-wght-normal","U+0000-00FF,U+2000-206F")]
css = "\n".join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;unicode-range:{u};src:url(data:font/woff2;base64,{base64.b64encode((fonts/(f+".woff2")).read_bytes()).decode()}) format("woff2")}}' for n,w,f,u in F)
html = src.read_text("utf-8"); assert html.count("/*FONTS*/") == 1
out.write_text(html.replace("/*FONTS*/", css), "utf-8"); print(out, out.stat().st_size)
