from pathlib import Path

source = Path("sakaker-official-app/app/src/main/java/co/sakaker/official/MainActivity.java")
text = source.read_text(encoding="utf-8")
needle = '        String js = "(function(){var id=\'sakaker-gold-silver-theme\';'
if needle not in text:
    raise SystemExit("Expected theme injection point was not found; refusing to patch.")

addition = r'''
        // App-only compact login window. The website remains unchanged.
        css += "#loginOverlay{box-sizing:border-box!important;padding:12px!important;align-items:center!important;justify-content:center!important;}"
                + "#loginBox{width:min(380px,calc(100vw - 28px))!important;max-width:calc(100vw - 28px)!important;"
                + "height:auto!important;min-height:0!important;max-height:calc(100dvh - 28px)!important;"
                + "overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;"
                + "-webkit-overflow-scrolling:touch!important;box-sizing:border-box!important;"
                + "border-radius:22px!important;padding:clamp(14px,4vw,22px)!important;}"
                + "#loginBox form{min-width:0!important;max-width:100%!important;}"
                + "#loginBox input,#loginBox select,#loginBox button{max-width:100%!important;box-sizing:border-box!important;}"
                + "@media(max-height:620px){#loginBox{max-height:calc(100dvh - 18px)!important;padding:12px!important;}}";
'''
text = text.replace(needle, addition + "\n" + needle, 1)
source.write_text(text, encoding="utf-8")
print("Installed app-only compact, vertically scrollable login CSS.")
