let mongoose;
try { mongoose = require('mongoose'); } catch (_) {}

const DEFAULT_WALLETS = {
  usdt: 'TFNmJNgXNy8DUFUTqLGARuJJbA9dUgeyCS',
  ltc: 'LTLXQsQnNkgNisMmkFitFPxjU9iEE6AHUC',
  ton: 'UQA_Yhit1_XQi0Q8SdLL9tss4F7Vkkxi3M_wNm5BliZEqeZ1'
};

let models = null;
async function connectDB() {
  const uri = (process.env.MONGO_URI || '').trim();
  if (!mongoose || !uri) return null;
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  }
  if (!models) {
    models = {
      User: mongoose.models.User || mongoose.model('User', new mongoose.Schema({
        telegramId: { type: String, unique: true },
        username: String,
        firstName: String,
        balance: { type: Number, default: 0 }
      })),
      Settings: mongoose.models.Settings || mongoose.model('Settings', new mongoose.Schema({
        key: { type: String, unique: true },
        profitPercentage: { type: Number, default: 40 },
        iqdRate: { type: Number, default: 1700 },
        qicard: { type: String, default: '' },
        usdt: { type: String, default: DEFAULT_WALLETS.usdt },
        ton: { type: String, default: DEFAULT_WALLETS.ton },
        ltc: { type: String, default: DEFAULT_WALLETS.ltc },
        botToken: { type: String, default: '' },
        adminChatId: { type: String, default: '' },
        approvalMode: { type: String, default: 'auto' }
      })),
      Order: mongoose.models.Order || mongoose.model('Order', new mongoose.Schema({
        telegramId: String,
        username: String,
        orderId: String,
        serviceId: String,
        serviceName: String,
        link: String,
        quantity: Number,
        cost: Number,
        status: { type: String, default: 'In Progress' },
        createdAt: { type: Date, default: Date.now }
      })),
      Refill: mongoose.models.Refill || mongoose.model('Refill', new mongoose.Schema({
        telegramId: String,
        username: String,
        method: String,
        amount: Number,
        note: String,
        txid: { type: String, sparse: true },
        status: { type: String, default: 'Pending' },
        createdAt: { type: Date, default: Date.now }
      }))
    };
  }
  return models;
}

function resolveWallets(settings) {
  const s = settings || {};
  const validAddr = (v) => v && !String(v).startsWith('TYourAdmin') && String(v).trim().length > 10 ? String(v).trim() : '';
  return {
    usdt: validAddr(s.usdt) || validAddr(process.env.USDT_WALLET) || DEFAULT_WALLETS.usdt,
    ton: validAddr(s.ton) || validAddr(process.env.TON_WALLET) || DEFAULT_WALLETS.ton,
    ltc: validAddr(s.ltc) || validAddr(process.env.LTC_WALLET) || DEFAULT_WALLETS.ltc,
    qicard: String(s.qicard || process.env.QICARD_NUMBER || '').trim()
  };
}

function getApiKey() {
  return (process.env.KD1S_API_KEY || '').trim();
}

async function smmPost(params) {
  const apiUrl = (process.env.KD1S_API_URL || 'https://kd1s.com/api/v2').trim();
  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString()
  });
  const text = await res.text();
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed.error === 'string') {
      parsed.error = parsed.error.replace(/kd1s(\.com)?/gi, 'M7');
    }
    return parsed;
  } catch (_) {
    return { error: 'Service temporarily unavailable' };
  }
}

function beautifyText(raw) {
  if (!raw) return '';
  const text = String(raw)
    .replace(/\p{Extended_Pictographic}|\p{Emoji_Presentation}|\uFE0F|\u200D|\uFFFD/gu, '')
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/kd1s(\.com)?|peakerr|dripfeed|smm\s*panel/gi, 'M7')
    .replace(/[\[\(]\s*(server|srv|s|provider|api)\s*#?\d*\s*[\]\)]/gi, '')
    .replace(/\b(server|srv)\s*#?\d+\b/gi, '')
    .replace(/سيرفر\s*#?\d+/g, '')
    .replace(/[\[\]\(\)~|]/g, ' • ')
    .replace(/\s+\/\s+/g, ' • ')
    .replace(/\s+-\s+/g, ' • ')
    .replace(/[•·]+/g, ' • ')
    .replace(/(\s*•\s*)+/g, ' • ')
    .replace(/^[\s•\-:,.]+|[\s•\-:,.]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const parts = text
    .split('•')
    .map(p => p.replace(/^[\s\-:,.]+|[\s\-:,.]+$/g, '').trim())
    .filter(p => p.length > 0 && /[\p{L}\p{N}]/u.test(p));

  return parts.join(' • ');
}

function buildDedupSignature(cleanName, rateIqd) {
  const normalized = cleanName
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, '');
  return `${normalized}||${rateIqd}`;
}

function getPlatformOrder(text) {
  const t = text.toLowerCase();
  if (/instagram|انستغرام|انستقرام|إنستغرام|إنستقرام/.test(t)) return 1;
  if (/tiktok|تيك\s*توك|تيكتوك/.test(t)) return 2;
  if (/telegram|تليجرام|تيليجرام|تليغرام/.test(t)) return 3;
  if (/youtube|يوتيوب/.test(t)) return 4;
  if (/facebook|فيسبوك|فيس\s*بوك/.test(t)) return 5;
  if (/snapchat|سناب/.test(t)) return 6;
  if (/twitter|تويتر|\bx\b/.test(t)) return 7;
  return 8;
}

// ب تنێ خزمەتگوزاریێن ژ 5,000 IQD کێمتر، ب تەسەلسول و بێی دووبارەبوون
function filterAndRankServices(rawList, profit, iqdRate) {
  const disabledRegex = /\b(disabled|test\s*service)\b/i;
  const guaranteeRegex = /\b(refill|30\s*d|30\s*day|60\s*d|90\s*d|365\s*d|lifetime|non[\s-]*drop|no\s*drop|guaranteed)\b|ضمان|تعويض|بدون\s*نقص/i;
  const noGuaranteeRegex = /\b(no\s*refill|without\s*refill|non\s*refill)\b|بدون\s*ضمان|بدون\s*تعويض|لا\s*يوجد\s*ضمان/i;

  const filtered = [];
  const seenSignatures = new Set();

  for (const s of rawList) {
    const baseRate = parseFloat(s.rate || 0);
    if (!baseRate || baseRate <= 0) continue;

    // 1$ د Kd1s دا = 1,000 دینارێ عیراقی (IQD)
    const baseIqd = baseRate * 1000;
    const rateIqd = Math.max(1, Math.round(baseIqd * (1 + profit)));

    if (rateIqd > 5000) continue;

    // دابەشی 1,700 دکەین دا ببیتە دولارێ درست ($)
    const sellUsd = parseFloat((rateIqd / iqdRate).toFixed(4));

    const rawFull = `${s.name || ''} ${s.category || ''}`;
    if (disabledRegex.test(rawFull)) continue;

    const cleanCat = beautifyText(s.category) || 'General Services';
    let cleanName = beautifyText(s.name);
    if (!cleanName || !/[\p{L}\p{N}]/u.test(cleanName)) {
      cleanName = cleanCat;
    }
    const cleanDesc = beautifyText(s.desc || s.description || '');

    const sig = buildDedupSignature(cleanName, rateIqd);
    if (seenSignatures.has(sig)) continue;
    seenSignatures.add(sig);

    const hasGuarantee = !noGuaranteeRegex.test(rawFull) && (s.refill === true || guaranteeRegex.test(rawFull));
    const platformRank = getPlatformOrder(`${cleanCat} ${cleanName}`);

    filtered.push({
      service: s.service,
      name: cleanName,
      category: cleanCat,
      type: s.type || 'Default',
      rate: sellUsd.toFixed(4),
      rateIqd,
      min: s.min,
      max: s.max,
      refill: hasGuarantee,
      dripfeed: Boolean(s.dripfeed),
      cancel: Boolean(s.cancel),
      platformRank,
      average_time: beautifyText(s.average_time || s.avg_time || ''),
      start_time: beautifyText(s.start_time || ''),
      desc: cleanDesc
    });
  }

  filtered.sort((a, b) =>
    (a.platformRank - b.platformRank) ||
    a.category.localeCompare(b.category) ||
    (a.rateIqd - b.rateIqd) ||
    (Number(b.refill) - Number(a.refill)) ||
    (Number(a.service) - Number(b.service))
  );

  return filtered;
}

async function sendAlert(db, text) {
  try {
    const s = db ? await db.Settings.findOne({ key: 'main' }) : null;
    const token = (process.env.BOT_TOKEN || (s && s.botToken) || '').trim();
    const chatId = (process.env.ADMIN_CHAT_ID || (s && s.adminChatId) || '').trim();
    if (!token || !chatId) return;
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
    });
  } catch (_) {}
}

async function syncUserOrders(db, tid) {
  const orders = await db.Order.find({ telegramId: tid }).sort({ createdAt: -1 }).limit(20);
  const apiKey = getApiKey();
  const activeIds = orders.filter(o => o.orderId && o.status === 'In Progress').map(o => o.orderId);
  let newBalance;

  if (apiKey && activeIds.length > 0) {
    try {
      const stData = await smmPost({ key: apiKey, action: 'status', orders: activeIds.join(',') });
      if (stData && typeof stData === 'object' && !stData.error) {
        let refundTotal = 0;
        for (const o of orders) {
          const info = stData[o.orderId];
          if (!info || !info.status) continue;
          const stLow = String(info.status).toLowerCase();
          if (stLow === 'completed') {
            o.status = 'Completed';
            await o.save();
          } else if (stLow === 'canceled' || stLow === 'refunded') {
            o.status = 'Refunded';
            await o.save();
            refundTotal += parseFloat(o.cost || 0);
          } else if (stLow === 'partial' && o.quantity > 0) {
            const remains = Math.min(o.quantity, Math.max(0, parseFloat(info.remains || 0)));
            o.status = 'Refunded';
            await o.save();
            refundTotal += parseFloat(((remains / o.quantity) * (o.cost || 0)).toFixed(4));
          }
        }
        if (refundTotal > 0) {
          const user = await db.User.findOne({ telegramId: tid });
          if (user) {
            user.balance = parseFloat((user.balance + refundTotal).toFixed(4));
            await user.save();
            newBalance = user.balance;
          }
        }
      }
    } catch (_) {}
  }
  return { orders, newBalance };
}

async function getCryptoUsdPrice(symbol) {
  const sym = String(symbol || '').toUpperCase();
  try {
    if (sym === 'LTC' || sym === 'TON') {
      const r = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${sym}USDT`);
      if (r.ok) {
        const d = await r.json();
        const p = parseFloat(d && d.price);
        if (p > 0) return p;
      }
    }
    if (sym === 'GRAM') {
      const r = await fetch('https://tonapi.io/v2/rates?tokens=GRAM&currencies=usd');
      if (r.ok) {
        const d = await r.json();
        const p = parseFloat(d && d.rates && d.rates.GRAM && d.rates.GRAM.prices && d.rates.GRAM.prices.USD);
        if (p > 0) return p;
      }
    }
    const cgId = sym === 'LTC' ? 'litecoin' : sym === 'TON' ? 'the-open-network' : 'gram-2';
    const cg = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${cgId}&vs_currencies=usd`);
    if (cg.ok) {
      const d = await cg.json();
      const p = parseFloat(d && d[cgId] && d[cgId].usd);
      if (p > 0) return p;
    }
  } catch (_) {}
  return 0;
}

async function verifyUsdtTrc20(txid, expectedWallet) {
  try {
    const cleanWallet = String(expectedWallet || '').trim();
    if (!cleanWallet) return null;
    const res = await fetch(`https://apilist.tronscanapi.com/api/transaction-info?hash=${txid}`);
    if (!res.ok) return null;
    const info = await res.json();
    if (!info || info.contractRet !== 'SUCCESS' || !info.confirmed) return { valid: false, reason: 'Transaction not confirmed yet' };

    const transfers = Array.isArray(info.trc20TransferInfo) ? info.trc20TransferInfo : [];
    const usdtContract = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
    const match = transfers.find(t =>
      String(t.contract_address || '') === usdtContract &&
      String(t.to_address || '').toLowerCase() === cleanWallet.toLowerCase()
    );
    if (!match) return { valid: false, reason: 'Wallet address or USDT token mismatch' };

    const decimals = Number(match.decimals || 6);
    const amountUsdt = parseFloat(match.amount_str || '0') / Math.pow(10, decimals);
    if (!amountUsdt || amountUsdt <= 0) return { valid: false, reason: 'Invalid amount' };
    return { valid: true, amountUsd: parseFloat(amountUsdt.toFixed(4)), nativeText: `${amountUsdt} USDT` };
  } catch (_) {
    return null;
  }
}

async function verifyLtcTx(txid, expectedWallet) {
  try {
    const cleanWallet = String(expectedWallet || '').trim();
    if (!cleanWallet) return null;
    const res = await fetch(`https://litecoinspace.org/api/tx/${txid}`);
    if (!res.ok) return { valid: false, reason: 'LTC TXID not found' };
    const tx = await res.json();
    if (!tx || !tx.status || !tx.status.confirmed) {
      return { valid: false, reason: 'LTC transaction not confirmed yet' };
    }

    const vouts = Array.isArray(tx.vout) ? tx.vout : [];
    let totalLitoshis = 0;
    for (const out of vouts) {
      if (String(out.scriptpubkey_address || '').trim() === cleanWallet) {
        totalLitoshis += Number(out.value || 0);
      }
    }
    if (totalLitoshis <= 0) return { valid: false, reason: 'LTC wallet mismatch' };

    const amountLtc = totalLitoshis / 1e8;
    const ltcPrice = await getCryptoUsdPrice('LTC');
    if (!ltcPrice) return { valid: false, reason: 'Price feed unavailable' };

    const amountUsd = parseFloat((amountLtc * ltcPrice).toFixed(4));
    return { valid: true, amountUsd, nativeText: `${parseFloat(amountLtc.toFixed(6))} LTC` };
  } catch (_) {
    return null;
  }
}

async function verifyTonOrGramTx(rawNote, expectedWallet) {
  try {
    const cleanWallet = String(expectedWallet || '').trim();
    if (!cleanWallet) return null;

    const input = String(rawNote || '').trim();
    const urlMatch = input.match(/transaction\/([a-fA-F0-9]{64}|[A-Za-z0-9_-]{43,48})/);
    const hexMatch = input.match(/[a-fA-F0-9]{64}/);
    const txHash = urlMatch ? urlMatch[1] : (hexMatch ? hexMatch[0] : input);
    if (!txHash || txHash.length < 32) return { valid: false, reason: 'Invalid TON/Gram TX Hash' };

    let canonicalAdmin = cleanWallet.toLowerCase();
    try {
      const accRes = await fetch(`https://tonapi.io/v2/accounts/${encodeURIComponent(cleanWallet)}`);
      if (accRes.ok) {
        const acc = await accRes.json();
        if (acc && acc.address) canonicalAdmin = String(acc.address).toLowerCase();
      }
    } catch (_) {}

    const evRes = await fetch(`https://tonapi.io/v2/events/${encodeURIComponent(txHash)}`);
    if (!evRes.ok) return { valid: false, reason: 'TON/Gram transaction not found yet' };
    const ev = await evRes.json();
    if (!ev || ev.in_progress) return { valid: false, reason: 'Transaction still pending' };

    const actions = Array.isArray(ev.actions) ? ev.actions : [];
    for (const act of actions) {
      if (act.status !== 'ok') continue;

      if (act.type === 'TonTransfer' && act.TonTransfer) {
        const rec = String((act.TonTransfer.recipient && act.TonTransfer.recipient.address) || '').toLowerCase();
        if (rec === canonicalAdmin) {
          const amountTon = Number(act.TonTransfer.amount || 0) / 1e9;
          if (amountTon > 0) {
            const tonPrice = await getCryptoUsdPrice('TON');
            if (!tonPrice) return { valid: false, reason: 'TON price unavailable' };
            const amountUsd = parseFloat((amountTon * tonPrice).toFixed(4));
            return { valid: true, txKey: txHash, amountUsd, nativeText: `${parseFloat(amountTon.toFixed(4))} TON` };
          }
        }
      }

      if (act.type === 'JettonTransfer' && act.JettonTransfer) {
        const rec = String((act.JettonTransfer.recipient && act.JettonTransfer.recipient.address) || '').toLowerCase();
        const symbol = String((act.JettonTransfer.jetton && act.JettonTransfer.jetton.symbol) || '').toUpperCase();
        if (rec === canonicalAdmin && symbol === 'GRAM') {
          const decimals = Number((act.JettonTransfer.jetton && act.JettonTransfer.jetton.decimals) || 9);
          const amountGram = Number(act.JettonTransfer.amount || 0) / Math.pow(10, decimals);
          if (amountGram > 0) {
            const gramPrice = await getCryptoUsdPrice('GRAM');
            if (!gramPrice) return { valid: false, reason: 'GRAM price unavailable' };
            const amountUsd = parseFloat((amountGram * gramPrice).toFixed(4));
            return { valid: true, txKey: txHash, amountUsd, nativeText: `${parseFloat(amountGram.toFixed(2))} GRAM` };
          }
        }
      }
    }

    return { valid: false, reason: 'Wallet or coin (TON/GRAM) mismatch' };
  } catch (_) {
    return null;
  }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const path = (req.url || '').split('?')[0];
  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }

  try {
    if (path === '/api/telegram-webhook') {
      const msg = body && body.message;
      if (msg && msg.text && msg.text.trim().startsWith('/start')) {
        const db = await connectDB();
        const s = db ? await db.Settings.findOne({ key: 'main' }) : null;
        const token = (process.env.BOT_TOKEN || (s && s.botToken) || '').trim();
        const miniAppUrl = (process.env.MINI_APP_URL || 'https://m7-com.vercel.app/').trim();
        if (token && msg.chat && msg.chat.id) {
          const fname = (msg.from && msg.from.first_name) || 'User';
          await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: msg.chat.id,
              text: `👋 Welcome <b>${fname}</b> to <b>M7 Growth</b>!`,
              parse_mode: 'HTML',
              reply_markup: {
                inline_keyboard: [[{ text: 'Open App', web_app: { url: miniAppUrl } }]]
              }
            })
          });
        }
      }
      return res.status(200).json({ ok: true });
    }

    if (path === '/api/services') {
      const apiKey = getApiKey();
      if (!apiKey) return res.status(200).json({ success: false, error: 'Services unavailable' });

      let profit = 0.40;
      let iqdRate = 1700;
      try {
        const db = await connectDB();
        if (db) {
          const s = await db.Settings.findOne({ key: 'main' });
          if (s) {
            if (typeof s.profitPercentage === 'number') profit = s.profitPercentage / 100;
            if (typeof s.iqdRate === 'number' && s.iqdRate > 0) iqdRate = s.iqdRate;
          }
        }
      } catch (_) {}

      const data = await smmPost({ key: apiKey, action: 'services' });
      if (!Array.isArray(data)) return res.status(200).json({ success: false, error: (data && data.error) || 'Services unavailable' });

      const services = filterAndRankServices(data, profit, iqdRate);
      return res.status(200).json({ success: true, iqdRate, services });
    }

    const db = await connectDB();
    if (!db) return res.status(200).json({ success: false, error: 'DB Error' });

    if (path === '/api/user') {
      const { telegramId, username, firstName } = body;
      if (!telegramId) return res.status(200).json({ success: false });
      let user = await db.User.findOne({ telegramId });
      if (!user) user = await db.User.create({ telegramId, username: username || 'NoUsername', firstName: firstName || 'User', balance: 0 });
      else if (username && user.username !== username) { user.username = username; await user.save(); }

      const syncRes = await syncUserOrders(db, telegramId);
      const finalBalance = syncRes.newBalance !== undefined ? syncRes.newBalance : user.balance;

      let settings = await db.Settings.findOne({ key: 'main' });
      if (!settings) settings = await db.Settings.create({ key: 'main' });

      const wallets = resolveWallets(settings);
      const mergedSettings = {
        ...settings.toObject(),
        ...wallets
      };

      return res.status(200).json({ success: true, balance: finalBalance, settings: mergedSettings });
    }

    if (path === '/api/order') {
      const { telegramId, username, serviceId, link, quantity } = body;
      const user = await db.User.findOne({ telegramId });
      if (!user) return res.status(200).json({ success: false, error: 'User not found' });

      const apiKey = getApiKey();
      const list = await smmPost({ key: apiKey, action: 'services' });
      const svc = Array.isArray(list) ? list.find(s => String(s.service || s.id) === String(serviceId)) : null;
      if (!svc) return res.status(200).json({ success: false, error: 'Service not found' });

      const cleanSvcName = beautifyText(svc.name) || `Service #${serviceId}`;
      const settings = await db.Settings.findOne({ key: 'main' });
      const profit = settings ? (settings.profitPercentage / 100) : 0.40;
      const iqdRate = (settings && settings.iqdRate) ? settings.iqdRate : 1700;

      // 1$ د Kd1s دا = 1,000 دینارێ عیراقی
      const baseIqdPer1k = parseFloat(svc.rate || 0) * 1000;
      const sellIqdPer1k = baseIqdPer1k * (1 + profit);
      const rawCostIqd = (quantity / 1000) * sellIqdPer1k;
      const costIqd = Math.max(1, Math.round(rawCostIqd));
      const cost = Math.max(0.0001, parseFloat((rawCostIqd / iqdRate).toFixed(4)));

      if (user.balance < cost) return res.status(200).json({ success: false, error: 'Insufficient balance!' });

      const uTag = username ? `@${username}` : 'No Username';
      const uIdStr = telegramId || 'Unknown ID';

      if (((settings && settings.approvalMode) || 'auto') === 'manual') {
        const p = await db.Order.create({ telegramId, username, serviceId, serviceName: cleanSvcName, link, quantity, cost, status: 'Pending Approval' });
        await sendAlert(db, `⏳ <b>داواکارییا په‌ندینگ #${p._id}</b>\n👤 <b>ناڤ:</b> ${uTag}\n🆔 <b>ئایدی:</b> <code>${uIdStr}</code>\n📦 <b>خزمەتگوزاری:</b> #${serviceId} (${cleanSvcName})\n🔗 <b>لینک:</b> ${link}\n🔢 <b>چەنداتی:</b> ${quantity}\n💰 <b>کوژمە:</b> ${costIqd.toLocaleString()} IQD (${cost.toFixed(2)} USDT)`);
        return res.status(200).json({ success: true, pending: true });
      }

      const orderRes = await smmPost({ key: apiKey, action: 'add', service: serviceId, link, quantity });
      if (orderRes && orderRes.order) {
        user.balance = Math.max(0, parseFloat((user.balance - cost).toFixed(4)));
        await user.save();
        const remIqd = Math.round(user.balance * iqdRate);

        await db.Order.create({ telegramId, username, orderId: String(orderRes.order), serviceId, serviceName: cleanSvcName, link, quantity, cost, status: 'In Progress' });
        await sendAlert(db, `✅ <b>داواکارییا سه‌رکه‌فتی #${orderRes.order}</b>\n👤 <b>ناڤ:</b> ${uTag}\n🆔 <b>ئایدی:</b> <code>${uIdStr}</code>\n📦 <b>خزمەتگوزاری:</b> #${serviceId} (${cleanSvcName})\n🔗 <b>لینک:</b> ${link}\n🔢 <b>چەنداتی:</b> ${quantity}\n💸 <b>کوژمە:</b> ${costIqd.toLocaleString()} IQD (${cost.toFixed(2)} USDT)\n💳 <b>ماوەیا باڵانسی:</b> ${remIqd.toLocaleString()} IQD (${user.balance.toFixed(2)} USDT)`);
        return res.status(200).json({ success: true, orderId: orderRes.order, newBalance: user.balance });
      }
      return res.status(200).json({ success: false, error: (orderRes && orderRes.error) || 'Order failed' });
    }

    if (path.startsWith('/api/orders/')) {
      const tid = path.split('/').pop();
      const syncRes = await syncUserOrders(db, tid);
      const resp = { success: true, orders: syncRes.orders };
      if (syncRes.newBalance !== undefined) resp.newBalance = syncRes.newBalance;
      return res.status(200).json(resp);
    }

    if (path === '/api/refill-request') {
      const { telegramId, username, method, note } = body;
      const m = String(method || '').toUpperCase();
      const uTag = username ? `@${username}` : 'No Username';
      const uIdStr = telegramId || 'Unknown ID';

      const settings = await db.Settings.findOne({ key: 'main' });
      const iqdRate = (settings && settings.iqdRate) ? settings.iqdRate : 1700;
      const wallets = resolveWallets(settings);

      if (m === 'USDT' || m === 'LTC' || m === 'TON' || m === 'GRAM') {
        if (!note) return res.status(200).json({ success: false, error: 'Please enter TXID / Hash!' });

        let uniqueTxKey = '';
        let check = null;

        if (m === 'USDT') {
          const txMatch = String(note).match(/[a-fA-F0-9]{64}/);
          if (!txMatch) return res.status(200).json({ success: false, error: 'Invalid USDT TXID!' });
          const txid = txMatch[0].toLowerCase();
          uniqueTxKey = `usdt_${txid}`;
          const existing = await db.Refill.findOne({ txid: uniqueTxKey });
          if (existing) return res.status(200).json({ success: false, error: 'TXID already used!' });
          check = await verifyUsdtTrc20(txid, wallets.usdt);
        } else if (m === 'LTC') {
          const txMatch = String(note).match(/[a-fA-F0-9]{64}/);
          if (!txMatch) return res.status(200).json({ success: false, error: 'Invalid LTC TXID!' });
          const txid = txMatch[0].toLowerCase();
          uniqueTxKey = `ltc_${txid}`;
          const existing = await db.Refill.findOne({ txid: uniqueTxKey });
          if (existing) return res.status(200).json({ success: false, error: 'TXID already used!' });
          check = await verifyLtcTx(txid, wallets.ltc);
        } else {
          check = await verifyTonOrGramTx(note, wallets.ton);
          if (check && check.valid) {
            uniqueTxKey = `ton_${check.txKey.toLowerCase()}`;
            const existing = await db.Refill.findOne({ txid: uniqueTxKey });
            if (existing) return res.status(200).json({ success: false, error: 'Transaction already used!' });
          }
        }

        if (check && check.valid && check.amountUsd > 0) {
          const user = await db.User.findOne({ telegramId });
          if (user) {
            const creditedAmount = parseFloat(check.amountUsd.toFixed(4));
            const creditedIqd = Math.round(creditedAmount * iqdRate);
            user.balance = parseFloat((user.balance + creditedAmount).toFixed(4));
            await user.save();

            await db.Refill.create({ telegramId, username, method: m, amount: creditedAmount, note, txid: uniqueTxKey, status: 'Approved' });
            await sendAlert(db, `✅ <b>شەحنکرنا ئۆتۆماتیکی (${m})!</b>\n👤 <b>ناڤ:</b> ${uTag}\n🆔 <b>ئایدی:</b> <code>${uIdStr}</code>\n🪙 <b>کوژمێ گەهشتی:</b> ${check.nativeText} ($${creditedAmount})\n💵 <b>ب دیناری (×${iqdRate}):</b> ${creditedIqd.toLocaleString()} IQD\n🔗 <b>TX:</b> <code>${uniqueTxKey}</code>`);
            return res.status(200).json({ success: true, autoCredited: true, creditedAmount, creditedIqd, newBalance: user.balance });
          }
        }
        return res.status(200).json({ success: false, error: (check && check.reason) || 'Transaction not confirmed or invalid!' });
      }

      return res.status(200).json({ success: true });
    }

    const adminU = process.env.ADMIN_USER || 'admin';
    const adminP = process.env.ADMIN_PASS || 'admin';

    if (path === '/api/admin/login') {
      if (body.username === adminU && body.password === adminP) {
        const settings = await db.Settings.findOne({ key: 'main' });
        return res.status(200).json({ success: true, settings });
      }
      return res.status(200).json({ success: false });
    }

    if (path === '/api/admin/add-balance') {
      if (body.username !== adminU || body.password !== adminP) return res.status(200).json({ success: false });
      const settings = await db.Settings.findOne({ key: 'main' });
      const iqdRate = (settings && settings.iqdRate) ? settings.iqdRate : 1700;
      const amountIqd = parseFloat(body.amountIqd || body.amount || 0);
      const amountUsd = parseFloat((amountIqd / iqdRate).toFixed(4));

      let user = await db.User.findOne({ telegramId: body.targetTelegramId });
      if (!user) user = await db.User.create({ telegramId: body.targetTelegramId, balance: 0 });
      user.balance = parseFloat((user.balance + amountUsd).toFixed(4));
      await user.save();
      const newBalanceIqd = Math.round(user.balance * iqdRate);
      return res.status(200).json({ success: true, newBalance: user.balance, newBalanceIqd });
    }

    if (path === '/api/admin/settings') {
      if (body.username !== adminU || body.password !== adminP) return res.status(200).json({ success: false });
      let s = await db.Settings.findOne({ key: 'main' });
      if (!s) s = new db.Settings({ key: 'main' });
      Object.assign(s, {
        profitPercentage: body.profitPercentage,
        iqdRate: Number(body.iqdRate) || 1700,
        qicard: body.qicard,
        usdt: body.usdt || DEFAULT_WALLETS.usdt,
        ton: body.ton || DEFAULT_WALLETS.ton,
        ltc: body.ltc || DEFAULT_WALLETS.ltc,
        botToken: body.botToken,
        adminChatId: body.adminChatId,
        approvalMode: body.approvalMode
      });
      await s.save();
      return res.status(200).json({ success: true });
    }

    return res.status(200).json({ success: false, error: 'Route not found' });
  } catch (err) {
    return res.status(200).json({ success: false, error: err.message });
  }
};
