from telethon import events
from __main__ import client  # السطر ده هو السر

@client.on(events.NewMessage(pattern=r"\.ايديني", outgoing=True))
async def get_info(event):
    me = await client.get_me()
    await event.edit(f"**👤 بياناتك يا هندسة:**\n**— — — — — —**\n**• الايدي:** `{me.id}`\n**• اليوزر:** @{me.username}")

@client.on(events.NewMessage(pattern=r"\.وقت", outgoing=True))
async def tell_time(event):
    from datetime import datetime
    now = datetime.now().strftime("%H:%M:%S")
    await event.edit(f"**🕒 الساعة دلوقتي:** `{now}`")
