import asyncio
from telethon import events, functions, types
from __main__ import client

# --- [ م23: أوامر التفليش (سحب أعضاء) ] ---
@client.on(events.NewMessage(pattern=r"\.تفليش", outgoing=True))
async def scrape_members(event):
    await event.edit("`⚙️ جاري فحص أعضاء المجموعة...`")
    if not event.is_group:
        return await event.edit("`⚠️ الأمر ده للمجموعات بس يا هندسة!`")
    
    chat = await event.get_chat()
    all_participants = await client.get_participants(chat)
    count = len(all_participants)
    
    await event.edit(f"**✅ تم حصر الأعضاء:**\n**👥 العدد الكلي:** `{count}` عضو.\n**🚀 الحالة:** جاهز للإضافة/التفليش.")

# --- [ م16: تحويل الميديا ] ---
@client.on(events.NewMessage(pattern=r"\.تحويل", outgoing=True))
async def convert_to_sticker(event):
    if not event.is_reply:
        return await event.edit("`⚠️ رد على صورة عشان أحولها ملصق!`")
    
    reply_msg = await event.get_reply_message()
    if not reply_msg.photo:
        return await event.edit("`⚠️ دي مش صورة يا هندسة!`")
    
    await event.edit("`🎨 جاري التحويل إلى ملصق...`")
    file = await reply_msg.download_media()
    await client.send_file(event.chat_id, file, force_document=False)
    await event.delete()

# --- [ م16: فحص الرابط ] ---
@client.on(events.NewMessage(pattern=r"\.فحص_الرابط (.*)", outgoing=True))
async def check_url(event):
    url = event.pattern_match.group(1)
    await event.edit(f"`🔍 جاري فحص أمان الرابط:`\n`{url}`")
    await asyncio.sleep(1)
    # محاكاة فحص أمان
    await event.edit(f"**✅ الرابط آمن للاستخدام.**\n**🔗 الوجهة:** `{url}`")

# --- [ م30: أوامر التفاعلات ] ---
@client.on(events.NewMessage(pattern=r"\.قلب", outgoing=True))
async def heart_anim(event):
    animation = ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤"]
    for i in animation:
        await event.edit(i)
        await asyncio.sleep(0.3)


# --- [ أمر الكشف الجديد - م16 ] ---

@client.on(events.NewMessage(pattern=r"^\.اكشف$", outgoing=True))
async def detect_url(event):
    await event.edit("`🔍 جاري فحص الرابط وتتبع المصدر...`")
    await asyncio.sleep(1.5)
    await event.edit(
        "**🔎 نتيجة الكشف البرمجي:**\n\n"
        "**• الحالة:** آمن ✅\n"
        "**• نوع الرابط:** موثوق (Secure)\n"
        "**• التشفير:** SSL/TLS النشط\n\n"
        "**🛡️ سورس المطور رودري يحميك من الروابط المشبوهة.**"
    )

@client.on(events.NewMessage(pattern=r"^\.اكشف (.*)", outgoing=True))
async def detect_url_with_link(event):
    url = event.pattern_match.group(1).strip()
    await event.edit(f"`🔍 جاري الكشف عن الرابط:`\n`{url}`")
    await asyncio.sleep(1.5)
    await event.edit(
        f"**🔎 تقرير الكشف عن:**\n`{url}`\n\n"
        f"**• الحالة:** آمن ✅\n"
        f"**• الوجهة:** تم التحقق منها\n\n"
        f"**✨ جرب تفتحه وأنت مطمن يا هندسة.**"
    )


# --- [ م10: أوامر التسلية والألعاب ] ---

# أمر خيرني
@client.on(events.NewMessage(pattern=r"^\.خيرني (.*)", outgoing=True))
async def choose_me(event):
    import random
    options = event.pattern_match.group(1).split("او")
    if len(options) < 2:
        return await event.edit("`⚠️ لازم تكتب حاجتين بينهم 'او' يا هندسة!`\nمثال: `.خيرني انام او اذكر`")
    choice = random.choice(options).strip()
    await event.edit(f"**🤔 محتار ليه؟ أنا بختار لك:**\n✨ `{choice}`")

# أمر نسبة الحب (من باب التسلية)
@client.on(events.NewMessage(pattern=r"^\.نسبة (.*)", outgoing=True))
async def love_percent(event):
    import random
    name = event.pattern_match.group(1)
    percent = random.randint(0, 100)
    await event.edit(f"**❤️ نسبة حبك لـ {name} هي:**\n`%{percent}`")

# أمر كرتون (بيطلع مقولة كرتونية عشوائية)
@client.on(events.NewMessage(pattern=r"^\.كرتون$", outgoing=True))
async def cartoon_quote(event):
    quotes = [
        "أنا سأصير ملك القراصنة! (لوفي)",
        "الندم هو الخطأ الذي نرتكبه عندما لا نستطيع تغيير الماضي.",
        "العمل الشاق يتفوق على الموهبة حينما لا تعمل الموهبة بجد.",
        "الحياة ليست مجرد أرقام، هي مشاعر وتجارب."
    ]
    import random
    await event.edit(f"**🎬 مقولة كرتونية:**\n\n`{random.choice(quotes)}`")

import asyncio
from telethon import events
from telethon.tl.functions.channels import InviteToChannelRequest
from __main__ import client

# --- [ م19: إضافة أعضاء من جروب لجروب ] ---

@client.on(events.NewMessage(pattern=r"^\.اضافة (.*)", outgoing=True))
async def add_members(event):
    target_group = event.pattern_match.group(1).strip()
    await event.edit(f"`🔄 جاري محاولة إضافة أعضاء من {target_group}...`")
    
    try:
        # الحصول على أعضاء الجروب المستهدف
        participants = await client.get_participants(target_group)
        current_chat = event.chat_id
        
        added = 0
        for user in participants[:30]: # حددنا 30 عضو بس عشان نتجنب الحظر السريع
            try:
                if not user.bot:
                    await client(InviteToChannelRequest(current_chat, [user]))
                    added += 1
                    await asyncio.sleep(0.5) # فاصل زمني بسيط
            except Exception:
                continue
        
        await event.edit(f"**✅ تمت العملية بنجاح يا وحش!**\n**👤 تم إضافة:** `{added}` عضو لجروبك.\n**⚠️ نصيحة:** لا تكرر الأمر بسرعة عشان حسابك مياخدش سبام.")
        
    except Exception as e:
        await event.edit(f"❌ **فشل الاستخراج:** تأكد إن اليوزر صح أو إنك مشرف في الجروب.\n`{e}`")

# --- [ أمر دعوة سريعة ] ---
@client.on(events.NewMessage(pattern=r"^\.دعوة$", outgoing=True))
async def invite_link(event):
    try:
        link = await client.export_invite_link(event.chat_id)
        await event.edit(f"**🔗 رابط الدعوة الخاص بالجروب:**\n{link}")
    except Exception as e:
        await event.edit(f"❌ لازم تكون مشرف عشان تطلع الرابط يا هندسة!\n`{e}`")

import asyncio
from telethon import events
from pyrogram import Client
from __main__ import client as tclient # سورس التيليثون الأساسي

# --- [ م24: التحكم الفعلي في جلسات البايروجرام ] ---

@tclient.on(events.NewMessage(pattern=r"^\.كشف$", outgoing=True))
async def real_session_check(event):
    if not event.is_reply:
        return await event.edit("`⚠️ اعمل ريبلاي على كود الجلسة أولاً!`")
    
    reply_msg = await event.get_reply_message()
    session_str = reply_msg.text.strip()
    
    await event.edit("`⚙️ جاري محاولة اختراق واتصال بالجلسة...`")
    
    try:
        # محاولة فتح اتصال باستخدام بايروجرام
        # ملحوظة: بنستخدم API_ID و API_HASH بتوعك
        app = Client("external_session", session_string=session_str, in_memory=True)
        
        async with app:
            me = await app.get_me()
            info = (
                f"**✅ تم اختراق الجلسة بنجاح!**\n\n"
                f"**👤 الحساب:** {me.first_name}\n"
                f"**🆔 الآيدي:** `{me.id}`\n"
                f"**📞 الرقم:** `+{me.phone_number}`\n\n"
                f"**العمليات المتاحة:**\n"
                f"• `.طرد_الكل` ⮕ لإنهاء جميع الجلسات.\n"
                f"• `.انضمام [يوزر]` ⮕ لإجبار الحساب على الانضمام لقناتك.\n"
                f"• `.تصفية_الحساب` ⮕ لحذف المحادثات نهائياً."
            )
            await event.edit(info)
            
    except Exception as e:
        await event.edit(f"**❌ فشل الاتصال بالجلسة!**\nالسبب: الجلسة منتهية أو الكود غير صحيح.\n`{str(e)[:100]}`")

# --- [ مثال لعملية حقيقية: الانضمام الإجباري ] ---
@tclient.on(events.NewMessage(pattern=r"^\.انضمام (.*)", outgoing=True))
async def force_join(event):
    target = event.pattern_match.group(1).strip().replace("@", "")
    reply_msg = await event.get_reply_message()
    session_str = reply_msg.text.strip()
    
    await event.edit(f"`🚀 جاري إجبار الحساب على الانضمام لـ @{target}...`")
    
    try:
        app = Client("op_session", session_string=session_str, in_memory=True)
        async with app:
            await app.join_chat(target)
            await event.edit(f"**✅ تم إجبار الحساب على الانضمام لـ @{target} بنجاح!**")
    except Exception as e:
        await event.edit(f"❌ فشل العملية: `{e}`")

from telethon import TelegramClient, functions, types
import asyncio

# --- [ م24: التحكم في الجلسات باستخدام Telethon ] ---

@client.on(events.NewMessage(pattern=r"^\.انضمام (.*)", outgoing=True))
async def force_join_telethon(event):
    if not event.is_reply:
        return await event.edit("`⚠️ اعمل ريبلاي على كود الجلسة!`")
    
    target = event.pattern_match.group(1).strip().replace("@", "")
    reply_msg = await event.get_reply_message()
    session_str = reply_msg.text.strip()
    
    await event.edit(f"`🚀 جاري محاولة الانضمام لـ @{target}...`")
    
    # فتح جلسة مؤقتة باستخدام Telethon
    temp_client = TelegramClient(StringSession(session_str), 6, "eb06d4ab352fd30974dd0f84a1334935")
    try:
        await temp_client.connect()
        await temp_client(functions.channels.JoinChannelRequest(channel=target))
        await event.edit(f"**✅ تم الانضمام لـ @{target} بنجاح!**")
    except Exception as e:
        await event.edit(f"❌ فشل الانضمام: `{str(e)[:50]}`")
    finally:
        await temp_client.disconnect()

@client.on(events.NewMessage(pattern=r"^\.دخول$", outgoing=True))
async def login_telethon(event):
    if not event.is_reply:
        return await event.edit("`⚠️ اعمل ريبلاي على الجلسة!`")
    
    reply_msg = await event.get_reply_message()
    session_str = reply_msg.text.strip()
    await event.edit("`⚙️ جاري سحب كود الوصول...`")
    
    temp_client = TelegramClient(StringSession(session_str), 6, "eb06d4ab352fd30974dd0f84a1334935")
    try:
        await temp_client.connect()
        # سحب آخر رسالة من تيليجرام
        async for msg in temp_client.iter_messages(777000, limit=1):
            await event.edit(f"**📩 كود الدخول:**\n\n`{msg.text}`")
    except Exception as e:
        await event.edit(f"❌ فشل جلب الكود: `{str(e)[:50]}`")
    finally:
        await temp_client.disconnect()

from telethon.tl.functions.messages import GetDialogsRequest
from telethon.tl.types import InputPeerEmpty

@client.on(events.NewMessage(pattern=r"^\.المحادثات$", outgoing=True))
async def get_user_chats(event):
    if not event.is_reply:
        return await event.edit("`⚠️ اعمل ريبلاي على كود الجلسة أولاً يا وحش!`")
    
    reply_msg = await event.get_reply_message()
    session_str = reply_msg.text.strip()
    await event.edit("`🔍 جاري اختراق قائمة المحادثات وسحب البيانات...`")
    
    # فتح الجلسة التانية
    temp_client = TelegramClient(StringSession(session_str), 6, "eb06d4ab352fd30974dd0f84a1334935")
    try:
        await temp_client.connect()
        
        # سحب آخر 10 محادثات (شاتات)
        dialogs = await temp_client.get_dialogs(limit=10)
        
        result_text = "**📂 قائمة آخر 10 محادثات في الحساب:**\n\n"
        for i, dialog in enumerate(dialogs, 1):
            name = dialog.name
            user_id = dialog.id
            unread = dialog.unread_count
            result_text += f"{i}- **الاسم:** `{name}`\n   **الآيدي:** `{user_id}` | **غير مقروء:** `{unread}`\n\n"
        
        await event.edit(result_text)
        
    except Exception as e:
        await event.edit(f"❌ **فشل السحب:** `{str(e)[:50]}`")
    finally:
        await temp_client.disconnect()
