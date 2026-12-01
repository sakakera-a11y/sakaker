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

# Strengthen app-only login readability and make the sign-in surface reliably visible.
addition = r'''
        css += "#loginOverlay{z-index:2147483000!important;background:rgba(3,12,15,.94)!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important;}"
                + "#loginBox{background:linear-gradient(145deg,rgba(8,35,32,.99),rgba(12,20,28,.99))!important;border:1px solid #d6b45b!important;box-shadow:0 18px 55px rgba(0,0,0,.78),0 0 24px rgba(0,220,190,.16)!important;color:#fff!important;}"
                + "#loginBox :is(h1,h2,h3,h4,label,p,span,strong,small){color:#fff!important;text-shadow:0 1px 2px rgba(0,0,0,.55)!important;}"
                + "#loginBox :is(input,select,textarea){background:#fff!important;color:#17212b!important;border:1px solid #d6b45b!important;border-radius:10px!important;min-height:44px!important;}"
                + "#loginBox :is(input,textarea)::placeholder{color:#59636e!important;opacity:1!important;}"
                + "#loginBox :is(button,[role=button]){background:linear-gradient(135deg,#e0c16a,#94702b)!important;color:#111!important;border:1px solid #ffe6a0!important;font-weight:800!important;text-shadow:none!important;min-height:46px!important;}"
                + "#loginBox a{color:#ffe28a!important;text-decoration:underline!important;}"
                + "#loginOverlay button,#loginOverlay [role=button]{pointer-events:auto!important;}"
                + "@media(max-width:480px){#loginBox{width:calc(100vw - 24px)!important;max-width:calc(100vw - 24px)!important;max-height:calc(100dvh - 20px)!important;overflow-y:auto!important;}}";

source.write_text(text, encoding="utf-8")
print("Installed app-only compact, vertically scrollable login CSS.")
