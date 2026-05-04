import os
import asyncio
import yt_dlp
from gtts import gTTS
from telethon import events
from __main__ import client

# إعدادات عامة للمكتبة لتجنب الحظر وتحسين السرعة
YDL_OPTIONS_VIDEO = {
    'format': 'best[height<=480]/best', # جودة 480p لسرعة الرفع
    'outtmpl': 'video.mp4',
    'quiet': True,
    'no_warnings': True,
    'noplaylist': True,
    'default_search': 'ytsearch1',
}

YDL_OPTIONS_AUDIO = {
    'format': 'bestaudio/best',
    'outtmpl': 'audio.mp3',
    'quiet': True,
    'no_warnings': True,
    'noplaylist': True,
    'default_search': 'ytsearch1',
}

# --- [ 1. أوامر اليوتيوب - م1 ] ---

@client.on(events.NewMessage(pattern=r"\.تحميل (.*)", outgoing=True))
async def download_video(event):
    query = event.pattern_match.group(1)
    await event.edit(f"🎬 **جاري البحث والتحميل فيديو:** `{query}`...")
    
    try:
        if os.path.exists('video.mp4'): os.remove('video.mp4')
        with yt_dlp.YoutubeDL(YDL_OPTIONS_VIDEO) as ydl:
            info = ydl.extract_info(query, download=True)
            title = info['entries'][0]['title'] if 'entries' in info else info.get('title', 'Video')

        await event.edit(f"✅ **تم التحميل:** `{title}`\n**جاري الرفع... 📤**")
        await client.send_file(event.chat_id, 'video.mp4', caption=f"**🎬 العنوان:** `{title}`\n**⚡ RODRIGO V1**")
        os.remove('video.mp4')
        await event.delete()
    except Exception as e:
        await event.edit(f"❌ **خطأ في تحميل الفيديو:**\n`{str(e)[:100]}`")

@client.on(events.NewMessage(pattern=r"\.اغنية (.*)", outgoing=True))
async def download_audio(event):
    query = event.pattern_match.group(1)
    await event.edit(f"🎶 **جاري البحث والتحميل MP3:** `{query}`...")
    
    try:
        if os.path.exists('audio.mp3'): os.remove('audio.mp3')
        with yt_dlp.YoutubeDL(YDL_OPTIONS_AUDIO) as ydl:
            info = ydl.extract_info(query, download=True)
            title = info['entries'][0]['title'] if 'entries' in info else info.get('title', 'Audio')

        await event.edit(f"✅ **تم تحميل الصوت:** `{title}`\n**جاري الرفع... 📤**")
        await client.send_file(event.chat_id, 'audio.mp3', caption=f"**🎵 الأغنية:** `{title}`\n**⚡ RODRIGO V1**")
        os.remove('audio.mp3')
        await event.delete()
    except Exception as e:
        await event.edit(f"❌ **خطأ في تحميل الأغنية:**\n`{str(e)[:100]}`")

# --- [ 2. أوامر النطق والذكاء الاصطناعي - م15 & م2 ] ---

@client.on(events.NewMessage(pattern=r"\.انطق (.*)", outgoing=True))
async def text_to_speech(event):
    text = event.pattern_match.group(1)
    await event.edit("`🎙️ جاري تحويل النص لبصمة صوتية...`")
    try:
        tts = gTTS(text=text, lang='ar')
        tts.save("voice.mp3")
        await client.send_file(event.chat_id, "voice.mp3", voice_note=True)
        os.remove("voice.mp3")
        await event.delete()
    except Exception as e:
        await event.edit(f"❌ **خطأ في النطق:** {e}")

@client.on(events.NewMessage(pattern=r"\.اسال (.*)", outgoing=True))
async def ai_response(event):
    question = event.pattern_match.group(1)
    # رد ذكي مؤقت يوضح قوة السورس
    await event.edit(f"🤖 **RODRIGO AI:**\nلقد سألت عن: `{question}`\n\nأنا الآن أعمل بكفاءة عالية في قسم هندسة المنصورة CCE، وجاهز لتنفيذ أوامر الـ 200k سطر!")

@client.on(events.NewMessage(pattern=r"\.يوت (.*)", outgoing=True))
async def yt_search(event):
    query = event.pattern_match.group(1)
    url = f"https://www.youtube.com/results?search_query={query.replace(' ', '+')}"
    await event.edit(f"🔎 **نتائج البحث عن {query} على يوتيوب:**\n\n[اضغط هنا لفتح النتائج]({url})")

