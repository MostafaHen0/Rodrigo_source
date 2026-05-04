import os
import sys
import asyncio
import importlib.util
import glob
from telethon import TelegramClient, events

# بياناتك الجديدة
API_ID = 28855546
API_HASH = "95938b298b7ed2bf204220f57d034998"

# تعريف العميل (Client) كمتغير عالمي
client = TelegramClient("RodrigoSession", API_ID, API_HASH)

def load_plugins():
    path = "plugins/*.py"
    files = glob.glob(path)
    for file in files:
        name = os.path.splitext(os.path.basename(file))[0]
        try:
            spec = importlib.util.spec_from_file_location(name, file)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            print(f"✅ تم تفعيل ترسانة: {name}")
        except Exception as e:
            print(f"❌ خطأ في تحميل {name}: {e}")

@client.on(events.NewMessage(pattern=r"\.فحص", outgoing=True))
async def ping(event):
    await event.edit("**⚡ RODRIGO Online & Plugins Loaded ⚡**")

async def main():
    print("--- [ إيقاظ وحش الـ 200 ألف سطر ] ---")
    await client.start()
    if not os.path.exists("plugins"):
        os.makedirs("plugins")
    load_plugins()
    print("💎 السورس شغال.. جرب الأوامر الآن")
    await client.run_until_disconnected()

if __name__ == "__main__":
    client.loop.run_until_complete(main())
