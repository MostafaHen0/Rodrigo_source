import asyncio
from telethon import events, functions, types
from __main__ import client

# --- [ م30: التحكم في من يشوف صورتك ] ---
@client.on(events.NewMessage(pattern=r"\.صوري (الكل|جهات|لاحد)", outgoing=True))
async def profile_privacy(event):
    choice = event.pattern_match.group(1)
    if choice == "الكل":
        rule = types.InputPrivacyValueAllowAll()
    elif choice == "جهات":
        rule = types.InputPrivacyValueAllowContacts()
    else:
        rule = types.InputPrivacyValueDisallowAll()
    
    try:
        await client(functions.account.SetPrivacyRequest(
            key=types.InputPrivacyKeyProfilePhoto(),
            rules=[rule]
        ))
        await event.edit(f"**✅ تم تحديث خصوصية الصور لـ: {choice}**")
    except Exception as e:
        await event.edit(f"❌ خطأ: `{e}`")

# --- [ م31: قفل الخاص (PM Permit) - نسخة مبسطة ] ---
# ملاحظة: دي بتنبه الشخص اللي بيكلمك في الخاص لأول مرة
pm_users = []

@client.on(events.NewMessage(incoming=True, func=lambda e: e.is_private))
async def pm_guard(event):
    me = await client.get_me()
    if event.sender_id == me.id or event.chat_id in pm_users:
        return
    
    # لو أول مرة يبعت، ابعتله تنبيه
    await event.reply("`⚠️ أهلاً بك.. الخاص مغلق حالياً بأمر من رودري. انتظر رده!`")
    pm_users.append(event.chat_id)

@client.on(events.NewMessage(pattern=r"\.سماح", outgoing=True))
async def allow_pm(event):
    if not event.is_private:
        return await event.edit("`⚠️ استخدم الأمر في الخاص!`")
    pm_users.append(event.chat_id)
    await event.edit("`✅ تم السماح لهذا المستخدم بمراسلتي.`")

# --- [ م32: حذف الرسايل عند الطرفين ] ---
@client.on(events.NewMessage(pattern=r"\.تصفية", outgoing=True))
async def clear_chat(event):
    await event.edit("`🧹 جاري تنظيف الدردشة عند الطرفين...`")
    try:
        async for msg in client.iter_messages(event.chat_id, from_user='me'):
            await msg.delete(revoke=True)
    except Exception as e:
        await event.edit(f"❌ خطأ: `{e}`")
