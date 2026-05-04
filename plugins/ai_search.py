import asyncio
import requests
from telethon import events
from __main__ import client

# --- [ م15: أوامر البحث والذكاء ] ---

@client.on(events.NewMessage(pattern=r"\.بحث (.*)", outgoing=True))
async def web_search(event):
    query = event.pattern_match.group(1)
    await event.edit(f"🔍 **جاري البحث عن:** `{query}`...")
    # رابط بحث سريع في جوجل
    search_url = f"https://www.google.com/search?q={query.replace(' ', '+')}"
    await event.edit(f"**🌐 نتائج البحث عن ({query}):**\n\n[اضغط هنا لمشاهدة النتائج]({search_url})")

@client.on(events.NewMessage(pattern=r"\.ويكي (.*)", outgoing=True))
async def wiki_search(event):
    query = event.pattern_match.group(1)
    await event.edit(f"📚 **جاري جلب معلومات من ويكيبيديا عن:** `{query}`...")
    try:
        # رابط مبسط لجلب الملخص من ويكيبيديا
        response = requests.get(f"https://ar.wikipedia.org/api/rest_v1/page/summary/{query.replace(' ', '_')}")
        data = response.json()
        if 'extract' in data:
            summary = data['extract']
            await event.edit(f"📖 **ملخص ويكيبيديا ({query}):**\n\n{summary}")
        else:
            await event.edit("❌ **عذراً:** لم أجد معلومات كافية عن هذا الموضوع.")
    except Exception:
        await event.edit("❌ **حدث خطأ:** تأكد من كتابة الاسم بشكل صحيح.")

# --- [ م2: أوامر التواصل السريع ] ---

@client.on(events.NewMessage(pattern=r"\.بلغ (.*)", outgoing=True))
async def broadcast_msg(event):
    # أمر لإرسال رسالة لكل الجروبات اللي إنت فيها (استخدمه بحذر!)
    text = event.pattern_match.group(1)
    await event.edit("`📢 جاري الإذاعة في كافة الجروبات...`")
    count = 0
    async for dialog in client.iter_dialogs():
        if dialog.is_group or dialog.is_channel:
            try:
                await client.send_message(dialog.id, f"📢 **إعلان من رودريجو:**\n\n{text}")
                count += 1
                await asyncio.sleep(0.5)
            except:
                continue
    await event.edit(f"✅ **تم الإذاعة بنجاح في {count} مجموعة/قناة.**")
