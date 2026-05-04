import asyncio
from telethon import events
from telethon.tl.functions.channels import EditBannedRequest
from telethon.tl.types import ChatBannedRights
from __main__ import client

# --- [ م4: أوامر المجموعة والسيطرة ] ---

@client.on(events.NewMessage(pattern=r"\.طرد", outgoing=True))
async def kick_user(event):
    if not event.is_reply:
        return await event.edit("`⚠️ رد على اللي عايز تكرشه يا هندسة!`")
    
    reply_msg = await event.get_reply_message()
    await event.edit("`جاري الكرش... 👞`")
    try:
        await client.kick_participant(event.chat_id, reply_msg.sender_id)
        await event.edit(f"**✅ طار في الدواهي! تم الطرد بنجاح.**")
    except Exception as e:
        await event.edit(f"❌ **فشل الطرد:** تأكد إنك أدمن.\n`{e}`")

@client.on(events.NewMessage(pattern=r"\.كتم", outgoing=True))
async def mute_user(event):
    if not event.is_reply:
        return await event.edit("`⚠️ رد على الشخص لكتمه!`")
    
    reply_msg = await event.get_reply_message()
    # كتم بإلغاء صلاحية إرسال الرسائل
    rights = ChatBannedRights(until_date=None, send_messages=True)
    try:
        await client(EditBannedRequest(event.chat_id, reply_msg.sender_id, rights))
        await event.edit("**✅ تم إلقام الضحية حجراً (كتم) 🤫**")
    except Exception as e:
        await event.edit(f"❌ **فشل الكتم:** `{e}`")

@client.on(events.NewMessage(pattern=r"\.الغاء_كتم", outgoing=True))
async def unmute_user(event):
    if not event.is_reply:
        return await event.edit("`⚠️ رد على الشخص لفك كتمه!`")
    
    reply_msg = await event.get_reply_message()
    # فك الكتم بإرجاع صلاحية إرسال الرسائل (send_messages=False تعني لا تمنعه)
    rights = ChatBannedRights(until_date=None, send_messages=False)
    try:
        await client(EditBannedRequest(event.chat_id, reply_msg.sender_id, rights))
        await event.edit("**✅ تم فك الكتم.. خليه يتكلم براحته! 🗣️**")
    except Exception as e:
        await event.edit(f"❌ **فشل فك الكتم:** `{e}`")

@client.on(events.NewMessage(pattern=r"\.تثبيت", outgoing=True))
async def pin_message(event):
    if not event.is_reply:
        return await event.edit("`⚠️ رد على رسالة لتثبيتها!`")
    
    reply_msg = await event.get_reply_message()
    try:
        await reply_msg.pin()
        await event.edit("**📌 تم تثبيت الرسالة بنجاح يا رودري.**")
    except Exception as e:
        await event.edit(f"❌ **فشل التثبيت:** `{e}`")

# --- [ م6: أوامر المسح والتنظيف ] ---

@client.on(events.NewMessage(pattern=r"\.مسح (\d+)", outgoing=True))
async def purge_messages(event):
    count = int(event.pattern_match.group(1))
    await event.delete() # حذف كلمة ".مسح" من الشات
    
    deleted = 0
    # بيمسح رسايلك إنت بس عشان يحافظ على أمان حسابك
    async for msg in client.iter_messages(event.chat_id, limit=count, from_user='me'):
        await msg.delete()
        deleted += 1
    
    temp = await event.respond(f"🧹 **تم تنظيف {deleted} رسالة من رسائلك.**")
    await asyncio.sleep(3)
    await temp.delete()

@client.on(events.NewMessage(pattern=r"\.تنظيف", outgoing=True))
async def clear_chat(event):
    # أمر لمسح الشات بالكامل (لو إنت أدمن)
    await event.edit("`جاري تنظيف الشات بالكامل... 🧼`")
    try:
        async for msg in client.iter_messages(event.chat_id):
            await msg.delete()
    except Exception as e:
        await event.edit(f"❌ **فشل التنظيف الشامل:** `{e}`")
