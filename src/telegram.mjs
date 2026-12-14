// İsteğe bağlı: TELEGRAM_BOT_TOKEN ve TELEGRAM_CHAT_ID varsa sonucu/hata alarmını gönderir.
export async function telegram(metin) {
  const { TELEGRAM_BOT_TOKEN: t, TELEGRAM_CHAT_ID: c } = process.env;
  if (!t || !c) return;
  try {
    await fetch(`https://api.telegram.org/bot${t}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: c, text: metin.slice(0, 4000), disable_web_page_preview: false })
    });
  } catch (e) {
    console.warn('Telegram bildirimi gönderilemedi:', e.message);
  }
}
