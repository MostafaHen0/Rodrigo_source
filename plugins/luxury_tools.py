import asyncio
from telethon import events
from deep_translator import GoogleTranslator
from __main__ import client

# --- [ م14: أوامر الزخرفة والترجمة ] ---

@client.on(events.NewMessage(pattern=r"\.زخرف (.*)", outgoing=True))
async def decorate(event):
    text = event.pattern_match.group(1)
    forms = [
        f"『 {text} 』",
        f"✨ {text} ✨",
        f"╰〔 {text} 〕╯",
        f"⚡️ {text} ⚡️",
        f" 𓆩 {text} 𓆪 "
    ]
    decorated = "\n".join(forms)
    await event.edit(f"**🎨 زخرفات لـ ({text}):**\n\n{decorated}")

@client.on(events.NewMessage(pattern=r"\.ترجم", outgoing=True))
async def translate_text(event):
    if not event.is_reply:
        return await event.edit("`رد على الكلمة اللي عايز تترجمها يا رودري!`")
    
    reply_msg = await event.get_reply_message()
    await event.edit("`جاري الترجمة (Deep Engine)... ✨`")
    
    try:
        # ترجمة من أي لغة للعربية
        translated = GoogleTranslator(source='auto', target='ar').translate(reply_msg.message)
        await event.edit(f"**🌐 الترجمة العربية:**\n\n`{translated}`")
    except Exception as e:
        await event.edit(f"❌ حدث خطأ: {e}")

# --- [ م7: أوامر الميمز والاختصارات ] ---

@client.on(events.NewMessage(pattern=r"\.ضحك", outgoing=True))
async def meme_animation(event):
    emojis = ["😂", "🤣", "💀", "😭", "🫠"]
    for emo in emojis:
        await event.edit(emo)
        await asyncio.sleep(0.3)
