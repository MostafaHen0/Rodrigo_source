import os
from telethon import events
from telethon.tl.functions.photos import UploadProfilePhotoRequest
from telethon.tl.functions.account import UpdateProfileRequest
from telethon.tl.functions.users import GetFullUserRequest
from __main__ import client

# متغيرات التخزين
MY_NAME = ""
MY_BIO = ""

@client.on(events.NewMessage(pattern=r"\.انتحل", outgoing=True))
async def start_impersonate(event):
    global MY_NAME, MY_BIO
    if not event.is_reply:
        return await event.edit("`⚠️ رد على اللي عايز تنتحله يا هندسة!`")
    
    await event.edit("`🕵️ جاري سحب الهوية...`")
    reply_msg = await event.get_reply_message()
    user_id = reply_msg.sender_id
    
    try:
        # 1. حفظ بياناتك الأصلية (لو أول مرة)
        me = await client.get_me()
        if not MY_NAME:
            MY_NAME = me.first_name
            me_full = await client(GetFullUserRequest(me.id))
            MY_BIO = me_full.full_user.about or ""

        # 2. جلب بيانات الضحية
        user_info = await client.get_entity(user_id)
        full_user_data = await client(GetFullUserRequest(user_id))

        # 3. تغيير الصورة (مع معالجة ذكية للخطأ)
        try:
            photo = await client.download_profile_photo(user_id)
            if photo: # لو فيه صورة فعلاً
                file_handle = await client.upload_file(photo)
                await client(UploadProfilePhotoRequest(file=file_handle))
                os.remove(photo)
        except Exception:
            pass # لو مفيش صورة كمل عادي متوقفش الكود

        # 4. تغيير الاسم والنبذة
        new_name = user_info.first_name
        new_bio = full_user_data.full_user.about or ""
        await client(UpdateProfileRequest(first_name=new_name, about=new_bio))
        
        await event.edit(f"**✅ انتحلت شخصية `{new_name}` بنجاح!**")
        
    except Exception as e:
        await event.edit(f"❌ **حدث خطأ:** `{e}`")

@client.on(events.NewMessage(pattern=r"\.رجوع_لهويتي", outgoing=True))
async def restore_identity(event):
    global MY_NAME, MY_BIO
    if not MY_NAME:
        return await event.edit("`أنت هويتك الأصلية موجودة يا رودري!`")
    
    await event.edit("`♻️ جاري استعادة اسمك ونبذتك...`")
    try:
        await client(UpdateProfileRequest(first_name=MY_NAME, about=MY_BIO))
        await event.edit(f"**✅ رجعت يا باشمهندس {MY_NAME}!**\n*(الصورة غيرها يدوي للأمان)*")
    except Exception as e:
        await event.edit(f"❌ **خطأ:** `{e}`")
