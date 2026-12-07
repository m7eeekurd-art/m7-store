let allServices=[],curPlat='Instagram',curType='all',curSvc=null,userBalUsd=0,iqdRate=1700,creds={username:'',password:''};
let curRefillMethod='USDT';

const WALLETS={
  usdt:'TFNmJNgXNy8DUFUTqLGARuJJbA9dUgeyCS',
  ton:'UQA_Yhit1_XQi0Q8SdLL9tss4F7Vkkxi3M_wNm5BliZEqeZ1',
  ltc:'LTLXQsQnNkgNisMmkFitFPxjU9iEE6AHUC'
};

let lang='ar';
try{
  const saved=localStorage.getItem('m7_lang');
  lang=(saved==='ar'||saved==='en')?saved:'ar';
  localStorage.setItem('m7_lang',lang);
}catch(e){}

const tg=window.Telegram&&window.Telegram.WebApp;
if(tg){tg.ready();tg.expand();}

function getTgUser(){
  if(tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user&&tg.initDataUnsafe.user.id)return tg.initDataUnsafe.user;
  try{const r=new URLSearchParams(window.location.hash.slice(1)).get('tgWebAppData');if(r){const u=new URLSearchParams(r).get('user');if(u)return JSON.parse(u);}}catch(e){}
  return null;
}
const uObj=getTgUser();
const telegramId=uObj&&uObj.id?String(uObj.id):'';
const username=(uObj&&(uObj.username||uObj.first_name))||'User';
const firstName=(uObj&&uObj.first_name)||'M7 Store';
const setTxt=(id,v)=>{const el=document.getElementById(id);if(el)el.innerText=v;};
setTxt('userIdDisplay',telegramId?('ID: '+telegramId+' 📋'):'ID: Guest');
setTxt('userNameDisplay',firstName);

window.onclick=function(e){if(!e.target.closest('.lang-wrap')){const m=document.getElementById('langMenu');if(m)m.classList.remove('show');}};
function copyText(t,btn){if(!t)return;if(navigator.clipboard)navigator.clipboard.writeText(t.trim()).catch(()=>{});if(btn){const o=btn.innerText;btn.innerText='✅';setTimeout(()=>btn.innerText=o,1400);}}

function fmtUsd(n){
  const v=Math.max(0,parseFloat(n)||0);
  if(v===0)return'$0.00';
  if(v<0.01)return'$'+v.toFixed(4).replace(/0+$/,'').replace(/\.$/,'');
  return'$'+v.toFixed(2);
}
function fmtIqd(n){
  const v=Math.max(0,Math.round(parseFloat(n)||0));
  return v.toLocaleString('en-US')+' IQD';
}
function fmtUsdt(usd){
  const v=Math.max(0,parseFloat(usd)||0);
  return v.toFixed(2)+' USDT';
}
function updateWalletUI(usdVal){
  userBalUsd=Math.max(0,parseFloat(usdVal)||0);
  const iqdVal=Math.round(userBalUsd*iqdRate);
  setTxt('userBalanceIqd',fmtUsd(userBalUsd));
  setTxt('userBalanceUsdt',fmtIqd(iqdVal));
  const rateFmt=Math.round(iqdRate).toLocaleString('en-US');
  setTxt('ratePillUsdt','= '+rateFmt+' IQD');
  setTxt('ratePillIqdLabel',rateFmt+' IQD (QiCard / Mastercard / Asiacell)');
}

const T={
  ar:{
    lang:"العربية",dir:"rtl",bal:"محفظتك",ord:"طلب جديد ⚡",ref:"شحن رصيد 💳",his:"سجلاتي 🕒",
    selP:"اختر المنصة:",selT:"اختر نوع الخدمة:",srch:"🔍 ابحث باسم الخدمة أو الرقم...",
    cat:"القسم:",loadCat:"جاري التحميل...",loadSvc:"جاري التحميل...",
    oTit:"إنشاء طلب جديد",oSub:"اختر الخدمة واكتب الرابط الخاص بك",svc:"الخدمة:",
    lnk:"الرابط:",lnkPh:"ضع الرابط هنا \u200Ehttps://...\u200E",qty:"الكمية:",
    st:"البدء",stV:"فوري (0 - 15 د)",delLbl:"سرعة الوصول / التأخير:",
    delFast:"سريع • بدون تأخير",delMed:"متوسط • 1 - 6 ساعات",delSlow:"يتأخر قليلاً • جودة حقيقية / تدريجي",
    wr:"الضمان",yes:"متوفر",noW:"بدون ضمان",mm:"الحد الأدنى / الأقصى",tot:"الإجمالي",sub:"تأكيد الطلب ⚡",
    rTit:"شحن رصيد الحساب 💳",rSub:"اختر طريقة الشحن من الخيارات أدناه",
    badgeAuto:"تلقائي ⚡",badgeMan:"خاص 💬",rateTit:"💡 أسعار الشحن المعتمدة:",
    hintUsdt:"أرسل المبلغ (USDT - شبكة TRC20) إلى العنوان أعلاه، ثم اكتب المبلغ المرسل والصق رمز العملية (TXID) للشحن التلقائي.",
    hintTon:"أرسل عملة TON أو Gram إلى العنوان أعلاه، ثم اكتب الكمية المرسلة والصق رمز العملية (TX Hash أو رابط Tonviewer) للشحن التلقائي.",
    hintLtc:"أرسل عملة LTC (Litecoin) إلى العنوان أعلاه، ثم اكتب الكمية المرسلة والصق رمز العملية (TXID) للشحن التلقائي.",
    amtUsdt:"المبلغ المرسل (USDT):",amtTon:"الكمية المرسلة (TON / Gram):",amtLtc:"الكمية المرسلة (LTC):",
    chatSup:"💬 مراسلة الدعم",
    manHint:"اضغط أدناه لمراسلة الدعم في الخاص برسالة جاهزة لطلب رقم التحويل عبر QiCard أو Mastercard، وبعد التحويل أرسل صورة الإيصال ليتم شحن رصيدك فوراً:",
    manBtn:"💬 طلب رقم التحويل عبر الخاص (@M7support)",
    manHintAsia:"اضغط أدناه لمراسلة الدعم في الخاص برسالة جاهزة لطلب رقم آسيا سيل (Asiacell) للتحويل، وبعد تحويل الرصيد أرسل صورة الإيصال ليتم شحن حسابك فوراً:",
    manBtnAsia:"💬 طلب رقم آسيا سيل عبر الخاص (@M7support)",
    cpy:"📋 نسخ",note:"رمز العملية (TXID / Hash):",notePh:"الصق رمز التحويل (TXID / Hash) للتحقق التلقائي...",rBtn:"تحقق وشحن تلقائي 🚀",
    hEmp:"سجل الطلبات فارغ",hSub:"الطلبات التي تقوم بتثبيتها ستظهر هنا",
    tAll:"الكل",tFol:"متابعين",tLik:"لايكات",tViw:"مشاهدات",tCom:"تعليقات",
    pIg:"إنستغرام",pTt:"تيك توك",pTg:"تيليجرام",pYt:"يوتيوب",pFb:"فيسبوك",pSc:"سناب شات",pTw:"تويتر / X",pWa:"واتساب",pAl:"الكل / عام",
    errFill:"يرجى إدخال الرابط واختيار الخدمة!",okPend:"⏳ بانتظار الموافقة",okOrd:"✅ تم تنفيذ الطلب #",
    errFail:"فشل تنفيذ الطلب",errConn:"خطأ في الاتصال",okRef:"✅ تم الشحن بنجاح!",
    errAmt:"❌ يرجى إدخال المبلغ المرسل أولاً!",
    errRef:"❌ رمز العملية غير صحيح أو لم يتأكد بعد",
    stProg:"قيد التنفيذ",stPend:"بانتظار الموافقة",stDone:"مكتمل",stRef:"مسترجع ↩️"
  },
  en:{
    lang:"English",dir:"ltr",bal:"Wallet",ord:"New Order ⚡",ref:"Top Up 💳",his:"History 🕒",
    selP:"Select Platform:",selT:"Service Type:",srch:"🔍 Search service name or ID...",
    cat:"Category:",loadCat:"Loading...",loadSvc:"Loading...",
    oTit:"Create New Order",oSub:"Select a service and enter your link",svc:"Service:",
    lnk:"Link:",lnkPh:"Paste link here https://...",qty:"Quantity:",
    st:"Start",stV:"Instant (0 - 15m)",delLbl:"Delivery / Delay:",
    delFast:"Fast • No Delay",delMed:"Moderate • 1 - 6 Hours",delSlow:"Slight Delay • Real / Gradual",
    wr:"Guarantee",yes:"Available",noW:"No Refill",mm:"Min / Max",tot:"Total",sub:"Submit Order ⚡",
    rTit:"Top Up Balance 💳",rSub:"Select a payment method from the tabs below",
    badgeAuto:"Auto ⚡",badgeMan:"DM 💬",rateTit:"💡 Official Top-Up Rates:",
    hintUsdt:"Send USDT (TRC20) to the address above, then enter the amount sent and paste your TXID for automatic credit.",
    hintTon:"Send TON or Gram to the address above, then enter the amount sent and paste your TX Hash or Tonviewer link for automatic credit.",
    hintLtc:"Send LTC (Litecoin) to the address above, then enter the amount sent and paste your TXID for automatic credit.",
    amtUsdt:"Amount Sent (USDT):",amtTon:"Amount Sent (TON / Gram):",amtLtc:"Amount Sent (LTC):",
    chatSup:"💬 Message Support",
    manHint:"Tap below to message support in DM with a ready request for QiCard or Mastercard transfer details, then send your receipt for instant top-up:",
    manBtn:"💬 Request Transfer Number in DM (@M7support)",
    manHintAsia:"Tap below to message support in DM with a ready request for the Asiacell transfer number, then send your receipt for instant top-up:",
    manBtnAsia:"💬 Request Asiacell Number in DM (@M7support)",
    cpy:"📋 Copy",note:"Transaction Hash (TXID / Hash):",notePh:"Paste transaction hash (TXID / Hash) for auto credit...",rBtn:"Verify & Top Up 🚀",
    hEmp:"Order history is empty",hSub:"Your submitted orders will appear here",
    tAll:"All",tFol:"Followers",tLik:"Likes",tViw:"Views",tCom:"Comments",
    pIg:"Instagram",pTt:"TikTok",pTg:"Telegram",pYt:"YouTube",pFb:"Facebook",pSc:"Snapchat",pTw:"Twitter / X",pWa:"WhatsApp",pAl:"All / General",
    errFill:"Please enter link and select a service!",okPend:"⏳ Pending Approval",okOrd:"✅ Order #",
    errFail:"Order Failed",errConn:"Connection Error",okRef:"✅ Top-Up Credited!",
    errAmt:"❌ Please enter the amount sent first!",
    errRef:"❌ Invalid or unconfirmed transaction hash",
    stProg:"In Progress",stPend:"Pending Approval",stDone:"Completed",stRef:"Refunded ↩️"
  }
};

const PHRASES=[
  ["طفي زر مراجعة المتابعين قبل الطلب","Turn off follower review button before ordering","أوقف زر مراجعة المتابعين قبل الطلب"],
  ["اطفي زر مراجعة المتابعين قبل الطلب","Turn off follower review button before ordering","أوقف زر مراجعة المتابعين قبل الطلب"],
  ["اذا طلبت و الزر مفعل ف لا نستطيع اصلاح طلبك","If ordered while active we cannot fix your order","إذا طلبت والزر مفعل فلا نستطيع إصلاح طلبك"],
  ["اذا طلبت والزر مفعل فلا نستطيع اصلاح طلبك","If ordered while active we cannot fix your order","إذا طلبت والزر مفعل فلا نستطيع إصلاح طلبك"],
  ["يجب ان يكون الحساب عام","Account must be public","يجب أن يكون الحساب عاماً"],
  ["يجب ان تكون القناة عامة","Channel must be public","يجب أن تكون القناة عامة"],
  ["لا تضع اكثر من طلب لنفس الرابط","Do not place multiple orders for the same link","لا تضع أكثر من طلب لنفس الرابط"],
  ["لا تطلب لنفس الرابط قبل انتهاء الطلب","Do not order same link before completion","لا تطلب لنفس الرابط قبل انتهاء الطلب"],
  ["خدمات الدعم الممول","Sponsored Boost Services","خدمات الدعم الممول"],
  ["الدعم الممول","Sponsored Boost","الدعم الممول"],
  ["دعم ممول","Sponsored Boost","الدعم الممول"],
  ["خدمات مصغرة احترافية","Professional Micro Services","خدمات مصغرة احترافية"],
  ["المصغرة الاحترافية","Professional Micro","المصغرة الاحترافية"],
  ["خدمات احترافية","Professional Services","خدمات احترافية"],
  ["تثبيت تطبيقات الهاتف","Mobile App Installs","تثبيت تطبيقات الهاتف"],
  ["رفع حساب اكسبلور","Boost Account to Explore","رفع حساب إكسبلور"],
  ["الارخص مبيعا اليوم","Cheapest Best Sellers Today","الأرخص مبيعاً اليوم"],
  ["ارخص مبيعا اليوم","Cheapest Best Sellers Today","الأرخص مبيعاً اليوم"],
  ["الاكثر مبيعا اليوم","Best Sellers Today","الأكثر مبيعاً اليوم"],
  ["اكثر مبيعا اليوم","Best Sellers Today","الأكثر مبيعاً اليوم"],
  ["الاكثر مبيعا","Best Sellers","الأكثر مبيعاً"],
  ["اكثر مبيعا","Best Sellers","الأكثر مبيعاً"],
  ["الاكثر طلبا","Most Ordered","الأكثر طلباً"],
  ["اكثر طلبا","Most Ordered","الأكثر طلباً"],
  ["تعمل علي التحديث الجديد","Working After New Update","تعمل على التحديث الجديد"],
  ["يعمل علي التحديث الجديد","Working After New Update","يعمل على التحديث الجديد"],
  ["تعمل علي تحديث جديد","Working After New Update","تعمل على تحديث جديد"],
  ["يعمل علي تحديث جديد","Working After New Update","يعمل على تحديث جديد"],
  ["تعمل بعد التحديث","Working After Update","تعمل بعد التحديث"],
  ["يعمل بعد التحديث","Working After Update","يعمل بعد التحديث"],
  ["تعمل بعد تحديث","Working After Update","تعمل بعد تحديث"],
  ["يعمل بعد تحديث","Working After Update","يعمل بعد تحديث"],
  ["تعمل دائما","Always Working","تعمل دائماً"],
  ["يعمل دائما","Always Working","يعمل دائماً"],
  ["الضمان الذهبي","Golden Guarantee","الضمان الذهبي"],
  ["ضمان ذهبي","Golden Guarantee","ضمان ذهبي"],
  ["ضمان مدي الحياة","Lifetime Guarantee","ضمان مدى الحياة"],
  ["ضمان مدي حياة","Lifetime Guarantee","ضمان مدى الحياة"],
  ["مدي الحياة","Lifetime","مدى الحياة"],
  ["مدي حياة","Lifetime","مدى الحياة"],
  ["تعويض تلقائي","Auto Refill","تعويض تلقائي"],
  ["تعويض يدوي","Manual Refill","تعويض يدوي"],
  ["زر التعويض","Refill Button","زر التعويض"],
  ["زر تعويض","Refill Button","زر التعويض"],
  ["بدون ضمان","No Refill","بدون ضمان"],
  ["لا يوجد ضمان","No Refill","بدون ضمان"],
  ["بدون تعويض","No Refill","بدون ضمان"],
  ["لا يوجد تعويض","No Refill","بدون ضمان"],
  ["غير مضمون","No Refill","بدون ضمان"],
  ["غير مضمونة","No Refill","بدون ضمان"],
  ["بدون نقص","Non-Drop","بدون نقص"],
  ["بدون نزول","Non-Drop","بدون نقص"],
  ["بدون انخفاض","Non-Drop","بدون نقص"],
  ["بدون هبوط","Non-Drop","بدون نقص"],
  ["عدم نقص","Non-Drop","بدون نقص"],
  ["non drop","Non-Drop","بدون نقص"],
  ["no drop","Non-Drop","بدون نقص"],
  ["نقص قليل","Low Drop","نقص قليل"],
  ["نزول قليل","Low Drop","نقص قليل"],
  ["نقص متوسط","Medium Drop","نقص متوسط"],
  ["نقص عالي","High Drop","نقص عالي"],
  ["بدء فوري","Instant Start","بدء فوري"],
  ["بدء سريع","Fast Start","بدء سريع"],
  ["فائق السرعة","Super Fast","فائق السرعة"],
  ["سريع جدا","Super Fast","سريع جداً"],
  ["سريعة جدا","Super Fast","سريع جداً"],
  ["جودة عالية","High Quality","جودة عالية"],
  ["جودة ممتازة","Excellent Quality","جودة ممتازة"],
  ["جودة متوسطة","Medium Quality","جودة متوسطة"],
  ["جودة منخفضة","Low Quality","جودة منخفضة"],
  ["جودة حقيقية","Real Quality","جودة حقيقية"],
  ["مشاهدات بوست صورة","Photo Post Views","مشاهدات منشور صورة"],
  ["مشاهدات منشور صورة","Photo Post Views","مشاهدات منشور صورة"],
  ["مشاهدات ستوري","Story Views","مشاهدات ستوري"],
  ["مشاهدات ريلز","Reels Views","مشاهدات ريلز"],
  ["مشاهدات فيديو","Video Views","مشاهدات فيديو"],
  ["مشاهدات بث مباشر","Live Stream Views","مشاهدات بث مباشر"],
  ["بث مباشر","Live Stream","بث مباشر"],
  ["ساعات مشاهدة","Watch Hours","ساعات مشاهدة"],
  ["دقائق مشاهدة","Watch Minutes","دقائق مشاهدة"],
  ["لايكات صفحة","Page Likes","لايكات صفحة"],
  ["لايكات تعليق","Comment Likes","لايكات تعليق"],
  ["لايكات منشور","Post Likes","لايكات منشور"],
  ["اعضاء قناة","Channel Members","أعضاء قناة"],
  ["اعضاء مجموعة","Group Members","أعضاء مجموعة"],
  ["تعليقات مخصصة","Custom Comments","تعليقات مخصصة"],
  ["تعليقات عشوائية","Random Comments","تعليقات عشوائية"],
  ["تعليقات ايموجي","Emoji Comments","تعليقات إيموجي"],
  ["حسابات حقيقية","Real Accounts","حسابات حقيقية"],
  ["حسابات قديمة","Old Accounts","حسابات قديمة"],
  ["حسابات موثقة","Verified Accounts","حسابات موثقة"],
  ["زيارات ملف شخصي","Profile Visits","زيارات بروفايل"],
  ["حفظ منشور","Post Saves","حفظ المنشور"],
  ["عروض خاصة","Special Offers","عروض خاصة"],
  ["خدمات مجانية","Free Services","خدمات مجانية"],
  ["خدمات مسوقين","Marketers Services","خدمات المسوقين"],
  ["خدمات موزعين","Resellers Services","خدمات الموزعين"],
  ["بكجات منوعة","Mixed Packages","باقات متنوعة"],
  ["باقات متنوعة","Mixed Packages","باقات متنوعة"],
  ["تحقيق الربح","Monetization","تحقيق الربح"],
  ["تحقيق ربح","Monetization","تحقيق الربح"],
  ["انت تكتبها","You Write Them","أنت تكتبها"],
  ["في اليوم","Per Day","يومياً"],
  ["في الساعة","Per Hour","بالساعة"],
  ["تحديث جديد","New Update","تحديث جديد"],
  ["حركة اكسبلور","Explore Traffic","حركة الإكسبلور"],
  ["نقاط تحديثات","Update Points","نقاط التحديثات"],
  ["جوجل بلاي","Google Play","جوجل بلاي"],
  ["اب ستور","App Store","آب ستور"],
  ["خرائط جوجل","Google Maps","خرائط جوجل"],
  ["تفعيل الربح","Enable Monetization","تفعيل الربح"],
  ["توثيق حساب","Account Verification","توثيق حساب"],
  ["اعادة تعبئة","Refill","إعادة تعبئة"],
  ["بلا حدود","Unlimited","بلا حدود"],
  ["تلقائيا","Automatically","تلقائياً"],
  ["نسخ الرابط","Copy Link","نسخ الرابط"],
  ["الاكثر تفاعلا","Most Engaging","الأكثر تفاعلاً"]
];

const WORDS={
  "instagram":["Instagram","إنستغرام"],"انستقرام":["Instagram","إنستغرام"],"انستغرام":["Instagram","إنستغرام"],"انستجرام":["Instagram","إنستغرام"],
  "tiktok":["TikTok","تيك توك"],"تيك توك":["TikTok","تيك توك"],"تيكتوك":["TikTok","تيك توك"],
  "telegram":["Telegram","تيليجرام"],"تيليجرام":["Telegram","تيليجرام"],"تليجرام":["Telegram","تيليجرام"],"تلجرام":["Telegram","تيليجرام"],
  "youtube":["YouTube","يوتيوب"],"يوتيوب":["YouTube","يوتيوب"],
  "facebook":["Facebook","فيسبوك"],"فيسبوك":["Facebook","فيسبوك"],"فيس بوك":["Facebook","فيسبوك"],
  "snapchat":["Snapchat","سناب شات"],"سناب شات":["Snapchat","سناب شات"],"سنابشات":["Snapchat","سناب شات"],
  "twitter":["Twitter / X","تويتر / X"],"تويتر":["Twitter / X","تويتر / X"],"اكس":["Twitter / X","تويتر / X"],
  "whatsapp":["WhatsApp","واتساب"],"واتساب":["WhatsApp","واتساب"],"واتس اب":["WhatsApp","واتساب"],
  "threads":["Threads","ثريدز"],"ثريدز":["Threads","ثريدز"],
  "spotify":["Spotify","سبوتيفاي"],"سبوتيفاي":["Spotify","سبوتيفاي"],
  "discord":["Discord","ديسكورد"],"ديسكورد":["Discord","ديسكورد"],
  "twitch":["Twitch","تويتش"],"تويتش":["Twitch","تويتش"],
  "kwai":["Kwai","كواي"],"كواي":["Kwai","كواي"],
  "kick":["Kick","كيك"],"كيك":["Kick","كيك"],
  "jaco":["Jaco","جاكو"],"جاكو":["Jaco","جاكو"],
  "linkedin":["LinkedIn","لينكد إن"],"لينكد ان":["LinkedIn","لينكد إن"],
  "pinterest":["Pinterest","بنترست"],"بنترست":["Pinterest","بنترست"],
  "soundcloud":["SoundCloud","ساوند كلاود"],"ساوند كلاود":["SoundCloud","ساوند كلاود"],
  "clubhouse":["Clubhouse","كلوب هاوس"],"كلوب هاوس":["Clubhouse","كلوب هاوس"],
  "reddit":["Reddit","ريديت"],"ريديت":["Reddit","ريديت"],
  "likee":["Likee","لايكي"],"لايكي":["Likee","لايكي"],
  "google":["Google","جوجل"],"جوجل":["Google","جوجل"],"قوقل":["Google","جوجل"],
  "apple":["Apple","آبل"],"ابل":["Apple","آبل"],
  "followers":["Followers","متابعين"],"متابعين":["Followers","متابعين"],"متابع":["Followers","متابعين"],
  "subscribers":["Subscribers","مشتركين"],"مشتركين":["Subscribers","مشتركين"],"مشترك":["Subscribers","مشتركين"],
  "subscriptions":["Subscriptions","اشتراكات"],"اشتراكات":["Subscriptions","اشتراكات"],"اشتراك":["Subscription","اشتراك"],
  "members":["Members","أعضاء"],"اعضاء":["Members","أعضاء"],"عضو":["Members","أعضاء"],
  "likes":["Likes","لايكات"],"لايكات":["Likes","لايكات"],"لايك":["Likes","لايكات"],"اعجابات":["Likes","لايكات"],"اعجاب":["Likes","لايكات"],
  "views":["Views","مشاهدات"],"مشاهدات":["Views","مشاهدات"],"مشاهدة":["Views","مشاهدات"],
  "comments":["Comments","تعليقات"],"تعليقات":["Comments","تعليقات"],"تعليق":["Comments","تعليقات"],"كومنتات":["Comments","تعليقات"],"كومنت":["Comments","تعليقات"],
  "replies":["Replies","ردود"],"ردود":["Replies","ردود"],"رد":["Reply","رد"],
  "shares":["Shares","مشاركات"],"مشاركات":["Shares","مشاركات"],"مشاركة":["Shares","مشاركات"],"شير":["Shares","مشاركات"],
  "publish":["Publish","نشر"],"نشر":["Publish","نشر"],
  "repost":["Repost","إعادة نشر"],"ريبوست":["Repost","إعادة نشر"],
  "retweet":["Retweet","ريتويت"],"ريتويت":["Retweet","ريتويت"],
  "saves":["Saves","حفظ"],"حفظ":["Saves","حفظ"],"تخزين":["Saves","حفظ"],
  "bookmarks":["Bookmarks","إشارات مرجعية"],"بوك مارك":["Bookmarks","إشارات مرجعية"],
  "reactions":["Reactions","تفاعلات"],"تفاعلات":["Reactions","تفاعلات"],"تفاعل":["Reactions","تفاعلات"],"رياكشنات":["Reactions","تفاعلات"],"رياكشن":["Reactions","تفاعلات"],
  "stories":["Stories","ستوري"],"ستوري":["Stories","ستوري"],"استوري":["Stories","ستوري"],"قصص":["Stories","ستوري"],
  "reels":["Reels","ريلز"],"ريلز":["Reels","ريلز"],"ريل":["Reels","ريلز"],
  "shorts":["Shorts","شورتس"],"شورتس":["Shorts","شورتس"],
  "videos":["Videos","فيديوهات"],"فيديوهات":["Videos","فيديوهات"],"فيديو":["Videos","فيديوهات"],"مقاطع":["Videos","فيديوهات"],
  "posts":["Posts","منشورات"],"منشورات":["Posts","منشورات"],"منشور":["Posts","منشورات"],"بوستات":["Posts","منشورات"],"بوست":["Posts","منشورات"],
  "photos":["Photos","صور"],"صور":["Photos","صور"],"صورة":["Photo","صورة"],
  "live":["Live","بث مباشر"],"لايف":["Live","بث مباشر"],"بث":["Live","بث مباشر"],
  "impressions":["Impressions","انطباعات"],"انطباعات":["Impressions","انطباعات"],
  "reach":["Reach","وصول"],"وصول":["Reach","وصول"],
  "polls":["Polls","تصويتات"],"تصويتات":["Polls","تصويتات"],"تصويت":["Polls","تصويتات"],"استطلاعات":["Polls","تصويتات"],
  "votes":["Votes","أصوات"],"اصوات":["Votes","أصوات"],"صوت":["Vote","صوت"],
  "visits":["Visits","زيارات"],"زيارات":["Visits","زيارات"],"زيارة":["Visits","زيارات"],"زوار":["Visitors","زوار"],
  "traffic":["Traffic","زيارات"],"ترافيك":["Traffic","زيارات"],
  "clicks":["Clicks","نقرات"],"نقرات":["Clicks","نقرات"],
  "explore":["Explore","إكسبلور"],"اكسبلور":["Explore","إكسبلور"],
  "boost_up":["Boost","رفع"],"رفع":["Boost","رفع"],
  "trends":["Trends","ترند"],"ترند":["Trends","ترند"],
  "channel":["Channel","قناة"],"قناة":["Channel","قناة"],"قنوات":["Channels","قنوات"],
  "group":["Group","مجموعة"],"مجموعة":["Group","مجموعة"],"مجموعات":["Groups","مجموعات"],"جروب":["Group","مجموعة"],"كروب":["Group","مجموعة"],
  "page":["Page","صفحة"],"صفحة":["Page","صفحة"],"صفحات":["Pages","صفحات"],"بيج":["Page","صفحة"],
  "profile":["Profile","ملف شخصي"],"بروفايل":["Profile","ملف شخصي"],
  "account":["Account","حساب"],"حساب":["Account","حساب"],"حسابات":["Accounts","حسابات"],
  "users":["Users","مستخدمين"],"مستخدمين":["Users","مستخدمين"],
  "real":["Real","حقيقي"],"حقيقي":["Real","حقيقي"],"حقيقية":["Real","حقيقي"],"حقيقيين":["Real","حقيقي"],
  "active":["Active","نشط"],"نشط":["Active","نشط"],"نشطين":["Active","نشط"],"متفاعلين":["Active","نشط"],
  "bots":["Bots","وهمي"],"وهمي":["Bots","وهمي"],"وهمية":["Bots","وهمي"],"وهميين":["Bots","وهمي"],"بوتات":["Bots","وهمي"],"بوت":["Bots","وهمي"],
  "mixed":["Mixed","مختلط"],"مكس":["Mixed","مختلط"],"مختلط":["Mixed","مختلط"],"مختلطة":["Mixed","مختلط"],
  "female":["Female","بنات"],"بنات":["Female","بنات"],"نساء":["Female","بنات"],"اناث":["Female","بنات"],
  "male":["Male","شباب"],"شباب":["Male","شباب"],"رجال":["Male","شباب"],"ذكور":["Male","شباب"],
  "verified":["Verified","موثق"],"موثق":["Verified","موثق"],"موثقة":["Verified","موثق"],"توثيق":["Verification","توثيق"],
  "professional":["Professional","احترافية"],"احترافية":["Professional","احترافية"],"احترافي":["Professional","احترافي"],
  "always":["Always","دائماً"],"دائما":["Always","دائماً"],"دايما":["Always","دائماً"],
  "instant":["Instant","فوري"],"فوري":["Instant","فوري"],"فورية":["Instant","فوري"],
  "fast":["Fast","سريع"],"سريع":["Fast","سريع"],"سريعة":["Fast","سريع"],
  "slow":["Slow","بطيء"],"بطيء":["Slow","بطيء"],"بطيئة":["Slow","بطيء"],
  "stable":["Stable","ثابت"],"ثابت":["Stable","ثابت"],"ثابتة":["Stable","ثابت"],"مستقر":["Stable","مستقر"],
  "quality":["Quality","جودة"],"جودة":["Quality","جودة"],
  "high":["High","عالية"],"عالية":["High","عالية"],"عالي":["High","عالي"],
  "medium":["Medium","متوسطة"],"متوسطة":["Medium","متوسطة"],"متوسط":["Medium","متوسط"],
  "low":["Low","منخفضة"],"منخفضة":["Low","منخفضة"],"منخفض":["Low","منخفضة"],
  "refill":["Refill","ضمان"],"ضمان":["Refill","ضمان"],"تعويض":["Refill","تعويض"],"مضمون":["Guaranteed","مضمون"],"مضمونة":["Guaranteed","مضمونة"],
  "drop":["Drop","نقص"],"نقص":["Drop","نقص"],"نزول":["Drop","نقص"],"انخفاض":["Drop","انخفاض"],
  "cheapest":["Cheapest","الأرخص"],"ارخص":["Cheapest","الأرخص"],
  "best":["Best","الأفضل"],"افضل":["Best","الأفضل"],"ممتاز":["Best","ممتاز"],
  "top":["Top","قمة"],"قمة":["Top","قمة"],
  "new":["New","جديد"],"جديد":["New","جديد"],"جديدة":["New","جديد"],
  "old":["Old","قديم"],"قديم":["Old","قديم"],"قديمة":["Old","قديم"],
  "special":["Special","خاص"],"خاص":["Special","خاص"],"خاصة":["Special","خاص"],"مميز":["Featured","مميز"],"مميزة":["Featured","مميز"],
  "exclusive":["Exclusive","حصري"],"حصري":["Exclusive","حصري"],"حصرية":["Exclusive","حصري"],
  "free":["Free","مجاني"],"مجاني":["Free","مجاني"],"مجانية":["Free","مجاني"],"مجانا":["Free","مجاني"],
  "services":["Services","خدمات"],"خدمات":["Services","خدمات"],"خدمة":["Service","خدمة"],
  "packages":["Packages","باقات"],"باقات":["Packages","باقات"],"باقة":["Package","باقة"],"بكجات":["Packages","باقات"],
  "assorted":["Assorted","متنوعة"],"منوعة":["Assorted","متنوعة"],"متنوعة":["Assorted","متنوعة"],"منوع":["Assorted","متنوع"],
  "emergency":["Emergency","طوارئ"],"طواري":["Emergency","طوارئ"],"طوارئ":["Emergency","طوارئ"],
  "boost":["Boost","دعم"],"دعم":["Boost","دعم"],
  "sponsored":["Sponsored","ممول"],"ممول":["Sponsored","ممول"],"ممولة":["Sponsored","ممول"],
  "offers":["Offers","عروض"],"عروض":["Offers","عروض"],"عرض":["Offer","عرض"],
  "reviews":["Reviews","تقييمات"],"تقييمات":["Reviews","تقييمات"],"تقييم":["Review","تقييم"],
  "mentions":["Mentions","منشن"],"منشن":["Mentions","منشن"],
  "gifts":["Gifts","هدايا"],"هدايا":["Gifts","هدايا"],
  "reports":["Reports","بلاغات"],"بلاغات":["Reports","بلاغات"],
  "protection":["Protection","حماية"],"حماية":["Protection","حماية"],
  "enable":["Enable","تفعيل"],"تفعيل":["Enable","تفعيل"],
  "notifications":["Notifications","إشعارات"],"اشعارات":["Notifications","إشعارات"],
  "apps":["Apps","تطبيقات"],"تطبيقات":["Apps","تطبيقات"],
  "games":["Games","ألعاب"],"العاب":["Games","ألعاب"],
  "iraqi":["Iraqi","العراق"],"عراقي":["Iraqi","العراق"],"عراقية":["Iraqi","العراق"],"عراقيين":["Iraqi","العراق"],"عراق":["Iraq","العراق"],
  "saudi":["Saudi","السعودية"],"سعودي":["Saudi","السعودية"],"سعودية":["Saudi","السعودية"],"سعوديين":["Saudi","السعودية"],
  "uae":["UAE","الإمارات"],"اماراتي":["UAE","الإمارات"],"اماراتية":["UAE","الإمارات"],"امارات":["UAE","الإمارات"],
  "kuwait":["Kuwait","الكويت"],"كويتي":["Kuwait","الكويت"],"كويتية":["Kuwait","الكويت"],
  "qatar":["Qatar","قطر"],"قطري":["Qatar","قطر"],"قطرية":["Qatar","قطر"],
  "bahrain":["Bahrain","البحرين"],"بحريني":["Bahrain","البحرين"],"بحرينية":["Bahrain","البحرين"],
  "oman":["Oman","عمان"],"عماني":["Oman","عمان"],"عمانية":["Oman","عمان"],
  "jordan":["Jordan","الأردن"],"اردني":["Jordan","الأردن"],"اردنية":["Jordan","الأردن"],
  "lebanon":["Lebanon","لبنان"],"لبناني":["Lebanon","لبنان"],"لبنانية":["Lebanon","لبنان"],
  "syria":["Syria","سوريا"],"سوري":["Syria","سوريا"],"سورية":["Syria","سوريا"],
  "palestine":["Palestine","فلسطين"],"فلسطيني":["Palestine","فلسطين"],
  "yemen":["Yemen","اليمن"],"يمني":["Yemen","اليمن"],
  "egypt":["Egyptian","مصر"],"مصري":["Egyptian","مصر"],"مصرية":["Egyptian","مصر"],"مصريين":["Egyptian","مصر"],
  "morocco":["Morocco","المغرب"],"مغربي":["Morocco","المغرب"],"مغربية":["Morocco","المغرب"],
  "algeria":["Algeria","الجزائر"],"جزائري":["Algeria","الجزائر"],"جزائرية":["Algeria","الجزائر"],
  "tunisia":["Tunisia","تونس"],"تونسي":["Tunisia","تونس"],
  "libya":["Libya","ليبيا"],"ليبي":["Libya","ليبيا"],
  "sudan":["Sudan","السودان"],"سوداني":["Sudan","السودان"],
  "turkey":["Turkish","تركيا"],"تركي":["Turkish","تركيا"],"تركية":["Turkish","تركيا"],"اتراك":["Turkish","تركيا"],
  "iran":["Iran","إيران"],"ايراني":["Iran","إيران"],"ايرانية":["Iran","إيران"],
  "usa":["USA","أمريكي"],"امريكي":["USA","أمريكي"],"امريكية":["USA","أمريكي"],"امريكا":["USA","أمريكي"],
  "uk":["UK","بريطانيا"],"بريطاني":["UK","بريطانيا"],"بريطانيا":["UK","بريطانيا"],
  "germany":["Germany","ألمانيا"],"الماني":["Germany","ألمانيا"],"المانية":["Germany","ألمانيا"],
  "france":["France","فرنسا"],"فرنسي":["France","فرنسا"],"فرنسية":["France","فرنسا"],
  "russia":["Russia","روسيا"],"روسي":["Russia","روسيا"],"روسية":["Russia","روسيا"],
  "india":["India","الهند"],"هندي":["India","الهند"],"هندية":["India","الهند"],
  "brazil":["Brazil","البرازيل"],"برازيلي":["Brazil","البرازيل"],
  "korea":["Korea","كوريا"],"كوريا":["Korea","كوريا"],"كوري":["Korea","كوريا"],
  "japan":["Japan","اليابان"],"يابان":["Japan","اليابان"],"ياباني":["Japan","اليابان"],
  "china":["China","الصين"],"صين":["China","الصين"],"صيني":["China","الصين"],
  "europe":["Europe","أوروبا"],"اوروبي":["Europe","أوروبا"],"اوروبية":["Europe","أوروبا"],
  "gulf":["Gulf","خليجي"],"خليجي":["Gulf","خليجي"],"خليجيين":["Gulf","خليجي"],
  "arab":["Arab","عربي"],"عربي":["Arab","عربي"],"عربية":["Arab","عربي"],"عرب":["Arab","عربي"],
  "worldwide":["Worldwide","عالمي"],"عالمي":["Worldwide","عالمي"],"عالمية":["Worldwide","عالمي"],"عالميين":["Worldwide","عالمي"],"اجانب":["Foreign","أجانب"],
  "day":["Day","يوم"],"يوم":["Day","يوم"],"ايام":["Days","أيام"],"باليوم":["Per Day","يومياً"],
  "hour":["Hour","ساعة"],"ساعة":["Hour","ساعة"],"ساعات":["Hours","ساعات"],"بالساعة":["Per Hour","بالساعة"],
  "minute":["Minute","دقيقة"],"دقيقة":["Minute","دقيقة"],"دقائق":["Minutes","دقائق"],
  "month":["Month","شهر"],"شهر":["Month","شهر"],"اشهر":["Months","أشهر"],
  "year":["Year","سنة"],"سنة":["Year","سنة"],
  "only":["Only","فقط"],"فقط":["Only","فقط"],
  "working":["Working","شغال"],"شغال":["Working","شغال"],"شغالة":["Working","شغال"],"يعمل":["Working","شغال"],"تعمل":["Working","شغال"],
  "updated":["Updated","محدث"],"محدث":["Updated","محدث"],"تحديث":["Update","تحديث"],
  "custom":["Custom","مخصص"],"مخصص":["Custom","مخصص"],"مخصصة":["Custom","مخصص"],
  "random":["Random","عشوائي"],"عشوائي":["Random","عشوائي"],"عشوائية":["Random","عشوائي"],
  "direct":["Direct","مباشر"],"مباشر":["Direct","مباشر"],"مباشرة":["Direct","مباشر"],
  "auto":["Auto","تلقائي"],"تلقائي":["Auto","تلقائي"],"تلقائية":["Auto","تلقائي"],
  "manual":["Manual","يدوي"],"يدوي":["Manual","يدوي"],"يدوية":["Manual","يدوي"],
  "speed":["Speed","السرعة"],"سرعة":["Speed","السرعة"],
  "max":["Max","الحد الأقصى"],"min":["Min","الحد الأدنى"],
  "premium":["Premium","بريميوم"],"بريميوم":["Premium","بريميوم"],
  "stars":["Stars","نجوم"],"نجوم":["Stars","نجوم"],
  "boosts":["Boosts","تعزيزات"],"تعزيزات":["Boosts","تعزيزات"],
  "ads":["Ads","إعلانات"],"اعلانات":["Ads","إعلانات"],
  "marketers":["Marketers","المسوقين"],"مسوقين":["Marketers","المسوقين"],"مسوقيين":["Marketers","المسوقين"],
  "resellers":["Resellers","الموزعين"],"موزعين":["Resellers","الموزعين"],
  "general":["General","عام"],"عام":["General","عام"],"عامة":["General","عام"],
  "all":["All","الكل"],"الكل":["All","الكل"],"كل":["All","الكل"],
  "no":["No","بدون"],"بدون":["No","بدون"],"لا":["No","لا"],
  "with":["With","مع"],"مع":["With","مع"],
  "from":["From","من"],"من":["From","من"],
  "to":["To","إلى"],"الي":["To","إلى"],
  "in":["In","في"],"في":["In","في"],
  "on":["On","على"],"علي":["On","على"],
  "after":["After","بعد"],"بعد":["After","بعد"],
  "before":["Before","قبل"],"قبل":["Before","قبل"],
  "or":["Or","أو"],"او":["Or","أو"],
  "for":["For","لـ"],
  "and":["And","و"],
  "today":["Today","اليوم"],"اليوم":["Today","اليوم"],
  "a":["",""],"the":["",""],"of":["",""]
};

function normText(s){
  return String(s||'')
    .replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'')
    .replace(/\[?\(?\s*(?:kd1s(?:\.com)?|kd\s*1s|dripfeedpanel(?:\.com)?|dripfeed|dfp|s\d{1,2}|srv\s*\d*|api\s*\d*)\s*\)?\]?\s*[-:|•]?\s*/gi,' ')
    .replace(/\b20\d{2}[\/\-]\d{1,2}[\/\-]\d{1,2}\b/g,'')
    .replace(/(\d+)\s*ك(?=$|[^a-zA-Z0-9\u0600-\u06FF])/g,'$1K')
    .replace(/[أإآٱ]/g,'ا').replace(/[ىيیېئ]/g,'ي').replace(/[ةۀ]/g,'ة')
    .replace(/[كکڪګ]/g,'ك').replace(/[ووؤۆ]/g,'و').replace(/[ررڕ]/g,'ر').replace(/[للڵ]/g,'ل')
    .replace(/\s*\|\s*/g,' • ')
    .replace(/\s+/g,' ')
    .trim();
}

const FAST_WORDS={};
Object.keys(WORDS).forEach(k=>{
  const nk=normText(k).toLowerCase().replace(/^ال/,'');
  FAST_WORDS[nk]=WORDS[k];
});

const SORTED_PHRASES=PHRASES.map(p=>[normText(p[0]).toLowerCase(),p[1],p[2]]).sort((a,b)=>b[0].length-a[0].length);

function stripPrefix(w){
  return w.replace(/^(?:وال|بال|لل|فال|كال|ال)/,'');
}

function translateOne(raw,targetLang){
  if(!raw)return'';
  const idx=targetLang==='en'?0:1;
  let txt=normText(raw);
  let low=txt.toLowerCase();

  for(let i=0;i<SORTED_PHRASES.length;i++){
    const ph=SORTED_PHRASES[i][0];
    if(low.includes(ph)){
      const rep=SORTED_PHRASES[i][idx+1];
      let pos=low.indexOf(ph);
      while(pos!==-1){
        txt=txt.slice(0,pos)+rep+txt.slice(pos+ph.length);
        low=txt.toLowerCase();
        pos=low.indexOf(ph,pos+rep.length);
      }
    }
  }

  const tokens=txt.split(/(\s+|•|-|\(|\)|\[|\]|\/|:|,|\+)/);
  const out=[];
  for(let i=0;i<tokens.length;i++){
    const tok=tokens[i];
    if(!tok||/^[\s•\-()[\]/:,+]+$/.test(tok)){out.push(tok);continue;}
    if(i+2<tokens.length&&tokens[i+1]===' '){
      const two=stripPrefix((tok+' '+tokens[i+2]).toLowerCase());
      if(FAST_WORDS[two]){if(FAST_WORDS[two][idx])out.push(FAST_WORDS[two][idx]);i+=2;continue;}
    }
    const lowTok=tok.toLowerCase();
    const k=stripPrefix(lowTok);
    if(FAST_WORDS[lowTok]||FAST_WORDS[k]){
      const hit=FAST_WORDS[lowTok]||FAST_WORDS[k];
      if(hit[idx])out.push(hit[idx]);
      continue;
    }
    if(targetLang==='en'&&/[\u0600-\u06FF]/.test(tok))continue;
    if(targetLang!=='en'&&/[a-zA-Z]{2,}/.test(tok)&&!/^(VIP|USA|UK|UAE|USDT|TRC20|TON|GRAM|LTC|ID|M7|HD|4K|HQ|LQ|MQ|XL|CK|X|\d+[KMB])$/i.test(tok))continue;
    out.push(tok);
  }

  return out.join('')
    .replace(/\(\s*\)/g,'')
    .replace(/\[\s*\]/g,'')
    .replace(/\s+/g,' ')
    .replace(/(?:•\s*){2,}/g,'• ')
    .replace(/^[\s•\-:|+,]+|[\s•\-:|+,]+$/g,'')
    .trim()||raw;
}

function tr(s){
  if(!s)return'';
  return translateOne(s,lang);
}

function formatApiTime(raw){
  const s=String(raw||'').trim();
  if(!s||s==='-'||/not enough data/i.test(s))return'';
  const hm=s.match(/(\d+)\s*hours?\s*(?:(\d+)\s*minutes?)?/i);
  if(hm){
    const h=hm[1],m=hm[2];
    if(lang==='en')return m?`${h}h ${m}m`:`${h} Hours`;
    return m?`${h} ساعة و ${m} د`:`${h} ساعة`;
  }
  const mm=s.match(/(\d+)\s*minutes?/i);
  if(mm){
    if(lang==='en')return`${mm[1]} Min`;
    return`${mm[1]} دقيقة`;
  }
  return translateOne(s,lang);
}

function getServiceTiming(svc){
  const t=T[lang];
  if(!svc)return{start:t.stV,color:'var(--ok)',delivery:t.delFast,delColor:'#38bdf8'};

  const rawStart=svc.start_time||svc.startTime||'';
  const rawAvg=svc.average_time||svc.avg_time||'';
  const full=normText(svc.cleanName+' '+svc.cleanCat+' '+(svc.desc||svc.description||'')).toLowerCase();

  let startTxt='',color='#38bdf8',isDelayed=false;

  if(rawStart&&String(rawStart).trim()!=='-'){
    startTxt=formatApiTime(rawStart);
    isDelayed=/\b(6|12|24|48|72|hour|ساعة|slow|بطي)/i.test(rawStart);
    color=isDelayed?'#f59e0b':'var(--ok)';
  }else{
    const hrRange=full.match(/(\d+)\s*-\s*(\d+)\s*(?:h|hr|hrs|hour|hours|ساعة|ساعات)\b/);
    const minRange=full.match(/(\d+)\s*-\s*(\d+)\s*(?:m|min|mins|minute|minutes|دقيقة|دقائق|د)\b/);
    const singleHr=full.match(/\b(\d+)\s*(?:h|hr|hrs|hour|hours|ساعة|ساعات)\b/);

    if(hrRange){
      const hi=parseInt(hrRange[2],10);
      const rng=hrRange[1]+'-'+hrRange[2];
      isDelayed=hi>=6;
      color=isDelayed?'#f59e0b':'#38bdf8';
      startTxt=lang==='en'?(isDelayed?`Delayed (${rng}h)`:`${rng} Hours`):(isDelayed?`يتأخر (${rng} ساعة)`:`${rng} ساعة`);
    }else if(minRange){
      const rng=minRange[1]+'-'+minRange[2];
      color='var(--ok)';
      startTxt=lang==='en'?`${rng} Min`:`${rng} دقيقة`;
    }else if(singleHr){
      const hi=parseInt(singleHr[1],10);
      isDelayed=hi>=6;
      color=isDelayed?'#f59e0b':'#38bdf8';
      startTxt=lang==='en'?(isDelayed?`Delayed (0-${hi}h)`:`0-${hi} Hours`):(isDelayed?`يتأخر (0-${hi} ساعة)`:`0-${hi} ساعة`);
    }else if(full.includes('فوري')||full.includes('instant')||full.includes('فائق')){
      startTxt=t.stV;
      color='var(--ok)';
    }else if(full.includes('سريع')||full.includes('fast')){
      color='var(--ok)';
      startTxt=lang==='en'?'Fast (0 - 30m)':'سريع (0 - 30 د)';
    }else if(full.includes('بطي')||full.includes('slow')||full.includes('تدريجي')||full.includes('gradual')||full.includes('تاخير')||full.includes('delay')){
      isDelayed=true;
      color='#f59e0b';
      startTxt=lang==='en'?'Delayed (1 - 12h)':'يتأخر (1 - 12 ساعة)';
    }else if(full.includes('دعم ممول')||full.includes('ممول')||full.includes('sponsored')||full.includes('اعلان')||full.includes('ads')||full.includes('حقيقي')||full.includes('real')||full.includes('عراق')||full.includes('iraq')||full.includes('خليج')||full.includes('gulf')||full.includes('سعود')||full.includes('saudi')){
      isDelayed=true;
      color='#f59e0b';
      startTxt=lang==='en'?'Delayed (1 - 6h)':'يتأخر (1 - 6 ساعات)';
    }else{
      color='#38bdf8';
      startTxt=lang==='en'?'0 - 1 Hour':'0 - 1 ساعة';
    }
  }

  let delTxt='',delColor=isDelayed?'#f59e0b':'#10b981';
  const avgFmt=formatApiTime(rawAvg);
  const spdMatch=full.match(/(\d+(?:\.\d+)?\s*[km]?)\s*(?:\/|\s*في\s*|\s*بال|\s*per\s*)(?:day|d|يوم|اليوم|hour|h|ساعة|الساعة)/i);

  if(avgFmt){
    const prefix=isDelayed?(lang==='en'?'Delayed • ~':'يتأخر • ~'):(lang==='en'?'Avg: ~':'المتوسط: ~');
    delTxt=prefix+avgFmt;
  }else if(spdMatch){
    const rawSpd=spdMatch[0].replace(/في اليوم|باليوم|per day|\/day|\/d/i,lang==='en'?'/Day':'/يوم').replace(/في الساعة|بالساعة|per hour|\/hour|\/h/i,lang==='en'?'/Hr':'/ساعة');
    const statusTag=isDelayed?(lang==='en'?'Delayed • ':'يتأخر • '):(lang==='en'?'No Delay • ':'بدون تأخير • ');
    delTxt=statusTag+rawSpd;
  }else{
    delTxt=isDelayed?t.delSlow:(color==='var(--ok)'?t.delFast:t.delMed);
  }

  return{start:startTxt,color,delivery:delTxt,delColor};
}

function selectRefillMethod(method){
  curRefillMethod=method||'USDT';
  const t=T[lang];

  const tabMap={
    USDT:'tabPayUsdt',
    TON:'tabPayTon',
    LTC:'tabPayLtc',
    QiCard:'tabPayCard',
    Asiacell:'tabPayAsia'
  };
  Object.keys(tabMap).forEach(k=>{
    const el=document.getElementById(tabMap[k]);
    if(el)el.classList.toggle('active',k===curRefillMethod);
  });

  const autoBox=document.getElementById('autoRefillBox');
  const manBox=document.getElementById('manualSupportBox');
  const amtInp=document.getElementById('refillAmount');
  const msg=document.getElementById('refillMsg');
  if(msg)msg.innerText='';

  if(curRefillMethod==='QiCard'||curRefillMethod==='Asiacell'){
    if(autoBox)autoBox.style.display='none';
    if(manBox)manBox.style.display='block';
    setTxt('manualSupportTitle',curRefillMethod==='Asiacell'?'Asiacell (آسيا سيل)':'QiCard / Mastercard');
    setTxt('txtManualHint',curRefillMethod==='Asiacell'?t.manHintAsia:t.manHint);
    setTxt('txtManualSupportBtn',curRefillMethod==='Asiacell'?t.manBtnAsia:t.manBtn);
    return;
  }

  if(autoBox)autoBox.style.display='block';
  if(manBox)manBox.style.display='none';

  if(curRefillMethod==='USDT'){
    setTxt('autoWalletTitle','USDT (TRC20)');
    setTxt('displayAutoWallet',WALLETS.usdt);
    setTxt('autoPayHint',t.hintUsdt);
    setTxt('txtRefillLabel',t.amtUsdt);
    if(amtInp)amtInp.placeholder='10';
  }else if(curRefillMethod==='TON'){
    setTxt('autoWalletTitle','TON / Gram (TON Network)');
    setTxt('displayAutoWallet',WALLETS.ton);
    setTxt('autoPayHint',t.hintTon);
    setTxt('txtRefillLabel',t.amtTon);
    if(amtInp)amtInp.placeholder='5';
  }else if(curRefillMethod==='LTC'){
    setTxt('autoWalletTitle','LTC (Litecoin)');
    setTxt('displayAutoWallet',WALLETS.ltc);
    setTxt('autoPayHint',t.hintLtc);
    setTxt('txtRefillLabel',t.amtLtc);
    if(amtInp)amtInp.placeholder='0.15';
  }
}

function openSupportChat(){
  let text='';
  if(curRefillMethod==='Asiacell'){
    text=lang==='ar'
      ?'مرحباً، أريد شحن رصيدي عبر رصيد آسيا سيل (Asiacell)، ممكن ترسل لي الرقم للتحويل؟'
      :'Hello, I want to top up my balance via Asiacell transfer. Please send me the phone number.';
  }else{
    text=lang==='ar'
      ?'مرحباً، أريد شحن رصيدي عبر QiCard أو Mastercard، ممكن ترسل لي معلومات التحويل؟'
      :'Hello, I want to top up my balance via QiCard or Mastercard. Please send me the transfer details.';
  }
  const url='https://t.me/M7support?text='+encodeURIComponent(text);
  if(tg&&typeof tg.openTelegramLink==='function'){
    tg.openTelegramLink(url);
  }else{
    window.open(url,'_blank');
  }
}

function setLang(l){
  lang=T[l]?l:'ar';
  try{localStorage.setItem('m7_lang',lang);}catch(e){}
  const menu=document.getElementById('langMenu');if(menu)menu.classList.remove('show');
  const t=T[lang];
  const root=document.getElementById('htmlRoot');if(root){root.dir=t.dir;root.lang=lang;}
  setTxt('currentLangTitle',t.lang);
  setTxt('txtBalance',t.bal);
  setTxt('btnNewOrder',t.ord);
  setTxt('btnRefill',t.ref);
  setTxt('btnHistory',t.his);
  setTxt('txtSelectPlatform',t.selP);
  setTxt('txtSelectType',t.selT);
  const sr=document.getElementById('serviceSearch');if(sr)sr.placeholder=t.srch;
  setTxt('txtCategoryLabel',t.cat);
  setTxt('txtNewOrderTitle',t.oTit);
  setTxt('txtNewOrderSub',t.oSub);
  setTxt('txtServiceLabel',t.svc);
  setTxt('txtLinkLabel',t.lnk);
  const ol=document.getElementById('orderLink');if(ol)ol.placeholder=t.lnkPh;
  setTxt('txtQtyLabel',t.qty);
  setTxt('txtStart',t.st);
  setTxt('txtDeliveryLabel',t.delLbl);
  setTxt('txtWarranty',t.wr);
  setTxt('txtMinMax',t.mm);
  setTxt('submitBtnText',t.sub);
  setTxt('txtRefillTitle',t.rTit);
  setTxt('txtRefillSub',t.rSub);
  setTxt('badgeAuto1',t.badgeAuto);
  setTxt('badgeAuto2',t.badgeAuto);
  setTxt('badgeAuto3',t.badgeAuto);
  setTxt('badgeManual',t.badgeMan);
  setTxt('badgeManual2',t.badgeMan);
  setTxt('txtRateNoteTitle',t.rateTit);
  setTxt('txtChatSupportTop',t.chatSup);
  setTxt('txtManualHint',curRefillMethod==='Asiacell'?t.manHintAsia:t.manHint);
  setTxt('txtManualSupportBtn',curRefillMethod==='Asiacell'?t.manBtnAsia:t.manBtn);
  setTxt('txtRefillNoteLabel',t.note);
  const rn=document.getElementById('refillNote');if(rn)rn.placeholder=t.notePh;
  setTxt('txtRefillBtn',t.rBtn);
  document.querySelectorAll('.copy-btn').forEach(b=>{if(b.id!=='txtChatSupportTop')b.innerText=t.cpy;});
  setTxt('txtHistEmpty',t.hEmp);
  setTxt('txtHistSub',t.hSub);
  setTxt('pInsta',t.pIg);setTxt('pTiktok',t.pTt);setTxt('pTelegram',t.pTg);
  setTxt('pYoutube',t.pYt);setTxt('pFacebook',t.pFb);setTxt('pSnapchat',t.pSc);
  setTxt('pTwitter',t.pTw);setTxt('pWhatsapp',t.pWa);setTxt('pAll',t.pAl);
  updateWalletUI(userBalUsd);
  selectRefillMethod(curRefillMethod);
  renderPills();
  if(allServices.length)renderCats();
  else{setOpt(document.getElementById('categorySelect'),t.loadCat);setOpt(document.getElementById('serviceSelect'),t.loadSvc);updateInfo();}
}

function renderPills(){
  const t=T[lang],box=document.getElementById('typesContainer');if(!box)return;box.innerHTML='';
  [{id:'all',n:t.tAll},{id:'follower',n:t.tFol},{id:'like',n:t.tLik},{id:'view',n:t.tViw},{id:'comment',n:t.tCom}].forEach(x=>{
    const d=document.createElement('div');d.className='type-pill'+(curType===x.id?' selected':'');d.textContent=x.n;
    d.onclick=()=>{
      curType=x.id;
      renderPills();
      const cEl=document.getElementById('categorySelect');
      if(cEl&&x.id!=='all'&&Array.from(cEl.options).some(o=>o.value===x.id)){
        cEl.value=x.id;
        renderSvcs();
      }else{
        renderCats();
      }
    };
    box.appendChild(d);
  });
}

function switchTab(t){
  ['btnNewOrder','btnRefill','btnHistory'].forEach(i=>{const el=document.getElementById(i);if(el)el.classList.remove('active');});
  document.getElementById('orderSection').style.display=t==='order'?'block':'none';
  document.getElementById('refillSection').style.display=t==='refill'?'block':'none';
  document.getElementById('historySection').style.display=t==='history'?'block':'none';
  if(t==='order')document.getElementById('btnNewOrder').classList.add('active');
  if(t==='refill'){document.getElementById('btnRefill').classList.add('active');selectRefillMethod(curRefillMethod);}
  if(t==='history'){document.getElementById('btnHistory').classList.add('active');loadHistory();}
}

function selectPlatform(p,el){
  curPlat=p;
  curType='all';
  document.querySelectorAll('.platform-card').forEach(c=>c.classList.remove('selected'));
  el.classList.add('selected');
  renderPills();
  renderCats();
}

function matchPlatStr(str){
  const f=String(str||'').toLowerCase();
  if(/\binstagram\b|\big\b|انستقرام|انستغرام|إنستغرام|انستجرام|انستا/.test(f))return'Instagram';
  if(/\btiktok\b|\btik\s*tok\b|\btt\b|تيك\s*توك|تيكتوك/.test(f))return'TikTok';
  if(/\btelegram\b|\btg\b|تيليجرام|تليجرام|تلجرام/.test(f))return'Telegram';
  if(/\byoutube\b|\byt\b|يوتيوب/.test(f))return'YouTube';
  if(/\bfacebook\b|\bfb\b|فيسبوك|فيس\s*بوك/.test(f))return'Facebook';
  if(/\bsnapchat\b|\bsnap\b|\bsc\b|سناب\s*شات|سنابشات|سناب/.test(f))return'Snapchat';
  if(/\btwitter\b|\btweet\b|تويتر|twitter\s*\/\s*x|\bx\s*\(|\(\s*x\s*\)|\bx\s+(?:followers|likes|views|repost|retweet|comments|impressions|subscribers|space)/.test(f))return'Twitter';
  if(/\bwhatsapp\b|\bwa\b|واتساب|واتس\s*اب|واتساپ/.test(f))return'WhatsApp';
  return'';
}

function detPlat(c,n){
  return matchPlatStr(c)||matchPlatStr(n)||'Other';
}

function detectTypeFromStr(raw){
  const s=String(raw||'').toLowerCase();
  if(!s)return'';
  if(/\b(?:comment|comments|reel|reels|story|stories|video|videos|post|posts|photo|photos|short|shorts|live)\s*(?:likes?|reactions?)\b|لايك(?:ات)?\s*(?:تعليق|ستوري|ريلز|فيديو|منشور)|اعجاب(?:ات)?\s*(?:تعليق|ستوري|ريلز|فيديو|منشور)/.test(s))return'like';
  if(/\b(?:reel|reels|story|stories|video|videos|post|posts|photo|photos|short|shorts|live|stream)\s*(?:views?|impressions?|watch)\b|مشاهد(?:ات|ة)?\s*(?:ستوري|ريلز|فيديو|بث|منشور)/.test(s))return'view';
  if(/\b(?:reel|reels|story|stories|video|videos|post|posts|photo|photos|short|shorts|live)\s*(?:comments?|replies)\b|تعليق(?:ات)?\s*(?:ريلز|فيديو|منشور)|كومنت(?:ات)?\s*(?:ريلز|فيديو|منشور)/.test(s))return'comment';

  const core=s.replace(/\[[^\]]*\]|\([^)]*\)/g,' ');

  const checks=[
    ['follower',/\bfollowers?\b|\bsubscribers?\b|\bmembers?\b|متابع\S*|مشترك\S*|أعضاء|اعضاء|عضو/],
    ['like',/\blikes?\b|\breactions?\b|لايك\S*|اعجاب\S*|إعجاب\S*|تفاعل\S*/],
    ['view',/\bviews?\b|\bstor(?:y|ies)\b|\breels?\b|\bshorts?\b|\bwatch\b|\bimpressions?\b|مشاهد\S*|ستوري|ريلز/],
    ['comment',/\bcomments?\b|\brepl(?:y|ies)\b|تعليق\S*|كومنت\S*/]
  ];
  let bestTp='',bestIdx=1e9;
  for(let i=0;i<checks.length;i++){
    const m=core.match(checks[i][1]);
    if(m&&m.index<bestIdx){bestIdx=m.index;bestTp=checks[i][0];}
  }
  return bestTp;
}

function detType(c,n){
  return detectTypeFromStr(n)||detectTypeFromStr(c)||'other';
}

function getUnifiedCatLabel(plat,tp,l){
  const t=T[l];
  const pMap={Instagram:t.pIg,TikTok:t.pTt,Telegram:t.pTg,YouTube:t.pYt,Facebook:t.pFb,Snapchat:t.pSc,Twitter:t.pTw,WhatsApp:t.pWa,All:t.pAl};
  const pName=pMap[plat]||t.pAl;

  if(tp==='follower'){
    if(plat==='Telegram'){
      return l==='ar'?`${pName} • أعضاء ومشتركين (جميع الأنواع)`:`${pName} • Members & Subscribers (All Types)`;
    }
    if(plat==='YouTube'){
      return l==='ar'?`${pName} • مشتركين ومتابعين (جميع الأنواع)`:`${pName} • Subscribers & Followers (All Types)`;
    }
    return l==='ar'?`${pName} • متابعين (جميع الأنواع)`:`${pName} • Followers (All Types)`;
  }
  if(tp==='like'){
    return l==='ar'?`${pName} • لايكات (جميع الأنواع)`:`${pName} • Likes (All Types)`;
  }
  if(tp==='view'){
    return l==='ar'?`${pName} • مشاهدات، ريلز وستوري (جميع الأنواع)`:`${pName} • Views, Reels & Stories (All Types)`;
  }
  if(tp==='comment'){
    return l==='ar'?`${pName} • تعليقات (جميع الأنواع)`:`${pName} • Comments (All Types)`;
  }
  return l==='ar'?`${pName} • خدمات أخرى`:`${pName} • Other Services`;
}

function setOpt(el,txt){if(!el)return;el.innerHTML='';const o=document.createElement('option');o.value='';o.textContent=txt;el.appendChild(o);}

function mapServices(rawList){
  return rawList.map(s=>{
    const cat=String(s.category||'General');
    const name=String(s.name||'');
    const rateUsd=parseFloat(s.rate||0);
    const rateIqd=s.rateIqd?Number(s.rateIqd):Math.max(1,Math.round(rateUsd*iqdRate));
    return Object.assign({},s,{
      cleanCat:cat,
      cleanName:name,
      rateUsd,
      rateIqd,
      priority:Number(s.priority||99),
      trCat:{en:translateOne(cat,'en'),ar:translateOne(cat,'ar')},
      trName:{en:translateOne(name,'en'),ar:translateOne(name,'ar')},
      plat:detPlat(cat,name),
      tp:detType(cat,name)
    });
  });
}

try{
  localStorage.removeItem('m7_svcs_dfp_v5');
  const cachedSvcs=JSON.parse(localStorage.getItem('m7_svcs_dfp_v6')||'null');
  if(Array.isArray(cachedSvcs)&&cachedSvcs.length)allServices=mapServices(cachedSvcs);
}catch(e){}

async function fetchServices(){
  const sEl=document.getElementById('serviceSelect'),cEl=document.getElementById('categorySelect');
  try{
    const res=await fetch('/api/services');const txt=await res.text();let data;
    try{data=JSON.parse(txt);}catch(e){if(!allServices.length){setOpt(cEl,'API Error');setOpt(sEl,'API Error');}return;}
    if(!data||!data.success||!Array.isArray(data.services)){if(!allServices.length){const e=(data&&data.error)||'Failed';setOpt(cEl,e);setOpt(sEl,e);}return;}
    if(data.iqdRate){iqdRate=Number(data.iqdRate)||1700;updateWalletUI(userBalUsd);}
    try{localStorage.setItem('m7_svcs_dfp_v6',JSON.stringify(data.services));}catch(e){}
    allServices=mapServices(data.services);
    if(document.activeElement!==cEl&&document.activeElement!==sEl)renderCats();
  }catch(e){if(!allServices.length){setOpt(cEl,'Error: '+e.message);setOpt(sEl,'Error');}}
}

function getPlatformServices(){
  const q=document.getElementById('serviceSearch').value.trim().toLowerCase();
  return allServices.filter(s=>(curPlat==='All'||s.plat===curPlat)&&(!q||String(s.service||s.id).includes(q)||s.cleanName.toLowerCase().includes(q)||s.cleanCat.toLowerCase().includes(q)||(s.trName[lang]||'').toLowerCase().includes(q)||(s.trCat[lang]||'').toLowerCase().includes(q)));
}

function renderCats(){
  const cEl=document.getElementById('categorySelect'),prev=cEl.value,platSvcs=getPlatformServices();
  const typeOrder=['follower','like','view','comment','other'];
  const availableTypes=typeOrder.filter(tp=>platSvcs.some(s=>s.tp===tp));

  const frag=document.createDocumentFragment();
  if(!availableTypes.length){
    const o=document.createElement('option');o.value='';o.textContent='---';frag.appendChild(o);
  }else{
    availableTypes.forEach(tp=>{
      const o=document.createElement('option');
      o.value=tp;
      o.textContent=getUnifiedCatLabel(curPlat,tp,lang);
      frag.appendChild(o);
    });
  }
  cEl.innerHTML='';cEl.appendChild(frag);

  if(curType!=='all'&&availableTypes.includes(curType)){
    cEl.value=curType;
  }else if(availableTypes.includes(prev)){
    cEl.value=prev;
  }
  renderSvcs();
}

function renderSvcs(){
  const sEl=document.getElementById('serviceSelect'),prev=sEl.value,selTp=document.getElementById('categorySelect').value;
  const list=getPlatformServices().filter(s=>!selTp||s.tp===selTp);

  list.sort((a,b)=>((a.rateUsd||0)-(b.rateUsd||0))||(Number(a.service||a.id)-Number(b.service||b.id)));

  const frag=document.createDocumentFragment();
  if(!list.length){
    const o=document.createElement('option');o.value='';o.textContent='---';frag.appendChild(o);
  }else{
    list.forEach(s=>{
      const o=document.createElement('option');
      o.value=s.service||s.id;
      const pIqd=s.rateIqd||Math.max(1,Math.round((s.rateUsd||0)*iqdRate));
      o.textContent='\u200EM7-'+(s.service||s.id)+'\u200E • '+(s.trName[lang]||s.cleanName)+' • \u200E'+fmtUsd(s.rateUsd)+' ('+fmtIqd(pIqd)+')\u200E';
      frag.appendChild(o);
    });
  }
  sEl.innerHTML='';sEl.appendChild(frag);
  if(list.some(s=>String(s.service||s.id)===String(prev)))sEl.value=prev;
  updateInfo();
}

function updateInfo(){
  const id=document.getElementById('serviceSelect').value,t=T[lang];
  curSvc=allServices.find(s=>String(s.service||s.id)===String(id));
  const stEl=document.getElementById('infoStart'),delEl=document.getElementById('infoDelivery');
  if(curSvc){
    const tm=getServiceTiming(curSvc);
    if(stEl){stEl.innerText=tm.start;stEl.style.color=tm.color;}
    if(delEl){delEl.innerText=tm.delivery;delEl.style.color=tm.delColor;}
    setTxt('infoMinMax',(curSvc.min||50)+' - '+(curSvc.max||200000));
    document.getElementById('orderQuantity').value=curSvc.min||100;
    const low=(curSvc.cleanName+' '+curSvc.cleanCat).toLowerCase(),noW=curSvc.refill===false||low.includes('no refill')||low.includes('بدون ضمان')||low.includes('بدون تعويض')||low.includes('لا يوجد ضمان');
    const wEl=document.getElementById('txtYes');if(wEl){wEl.innerText=noW?t.noW:t.yes;wEl.style.color=noW?'#ef4444':'var(--ok)';}
  }else{
    if(stEl){stEl.innerText=t.stV;stEl.style.color='var(--ok)';}
    if(delEl){delEl.innerText=t.delFast;delEl.style.color='#38bdf8';}
  }
  calcTotal();
}

function calcTotal(){
  const w=T[lang].tot;
  if(!curSvc){setTxt('orderCost',w+': $0.00 (0 IQD)');return;}
  const q=Math.max(0,parseFloat(document.getElementById('orderQuantity').value)||0);
  const totalUsd=(q/1000)*(curSvc.rateUsd||0);
  const totalIqd=Math.round(totalUsd*iqdRate);
  setTxt('orderCost',w+': '+fmtUsd(totalUsd)+' ('+fmtIqd(totalIqd)+')');
}

async function syncUser(){
  if(!telegramId)return;
  try{
    const r=await fetch('/api/user',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telegramId,username,firstName})});
    const d=await r.json();
    if(d&&d.success){
      if(d.settings){
        if(d.settings.iqdRate)iqdRate=Number(d.settings.iqdRate)||1700;
        if(d.settings.usdt)WALLETS.usdt=d.settings.usdt;
        if(d.settings.ton)WALLETS.ton=d.settings.ton;
        if(d.settings.ltc)WALLETS.ltc=d.settings.ltc;
        selectRefillMethod(curRefillMethod);
      }
      updateWalletUI(d.balance||0);
    }
  }catch(e){}
}

async function submitOrder(){
  const link=document.getElementById('orderLink').value.trim(),quantity=parseInt(document.getElementById('orderQuantity').value,10),msg=document.getElementById('msg'),t=T[lang];
  if(!link||!curSvc){msg.style.color='#ef4444';msg.innerText=t.errFill;return;}
  msg.style.color='#38bdf8';msg.innerText='...';
  try{
    const r=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telegramId,username,serviceId:curSvc.service||curSvc.id,link,quantity})});
    const d=await r.json();
    if(d&&d.success){
      if(d.newBalance!==undefined)updateWalletUI(d.newBalance);
      msg.style.color='#10b981';
      msg.innerText=d.pending?t.okPend:(t.okOrd+(d.orderId||'')+' 🎉');
      document.getElementById('orderLink').value='';
    }
    else{msg.style.color='#ef4444';msg.innerText=(d&&d.error)||t.errFail;}
  }catch(e){msg.style.color='#ef4444';msg.innerText=t.errConn;}
}

async function submitRefill(){
  if(curRefillMethod==='QiCard'||curRefillMethod==='Asiacell'){openSupportChat();return;}
  const amount=parseFloat(document.getElementById('refillAmount').value)||0;
  const note=document.getElementById('refillNote').value.trim();
  const m=document.getElementById('refillMsg'),t=T[lang];
  if(amount<=0){m.style.color='#ef4444';m.innerText=t.errAmt;return;}
  if(!note){m.style.color='#ef4444';m.innerText=t.errRef;return;}
  m.style.color='#38bdf8';m.innerText='...';
  try{
    const r=await fetch('/api/refill-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telegramId,username,method:curRefillMethod,amount,note})});
    const d=await r.json();
    if(d&&d.success){
      m.style.color='#10b981';
      if(d.autoCredited&&d.newBalance!==undefined){
        updateWalletUI(d.newBalance);
        const addedUsdt=parseFloat(d.creditedAmount||amount)||0;
        const addedIqd=d.creditedIqd!==undefined?Number(d.creditedIqd):Math.round(addedUsdt*iqdRate);
        m.innerText=t.okRef+' (+'+fmtUsd(addedUsdt)+' / +'+fmtIqd(addedIqd)+')';
      }else{
        m.innerText=t.okRef;
      }
      document.getElementById('refillAmount').value='';
      document.getElementById('refillNote').value='';
    }else{
      m.style.color='#ef4444';
      m.innerText=(d&&d.error)||t.errRef;
    }
  }catch(e){m.style.color='#ef4444';m.innerText=t.errConn;}
}

async function loadHistory(){
  if(!telegramId)return;const t=T[lang];
  try{
    const r=await fetch('/api/orders/'+telegramId);
    const d=await r.json();
    if(d&&d.newBalance!==undefined)updateWalletUI(d.newBalance);
    const box=document.getElementById('historyBox');
    if(d&&d.orders&&d.orders.length)box.innerHTML=d.orders.map(o=>{
      const st=o.status==='Pending Approval'?t.stPend:(o.status==='Completed'?t.stDone:(o.status==='Refunded'?t.stRef:t.stProg));
      return'<div class="history-item"><b>#M7-'+(o.orderId||o.serviceId)+'</b>'+(o.serviceName?' ('+tr(o.serviceName)+')':'')+' - '+st+'<br><small>'+o.link+'</small></div>';
    }).join('');
  }catch(e){}
}

let clicks=0,clickTimer=null;
async function handleLogoClick(){
  clicks++;
  clearTimeout(clickTimer);
  clickTimer=setTimeout(()=>clicks=0,6000);
  if(clicks>=20){
    clicks=0;clearTimeout(clickTimer);
    const u=prompt('Admin User:'),p=prompt('Admin Pass:');if(!u||!p)return;
    const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,password:p})});const d=await r.json();
    if(d&&d.success){
      creds={username:u,password:p};
      if(d.settings){
        document.getElementById('adminProfitInput').value=d.settings.profitPercentage||40;
        document.getElementById('adminIqdRateInput').value=d.settings.iqdRate||1700;
        document.getElementById('adminQicardInput').value=d.settings.qicard||'';
        document.getElementById('adminUsdtInput').value=d.settings.usdt||WALLETS.usdt;
        document.getElementById('adminTonInput').value=d.settings.ton||WALLETS.ton;
        document.getElementById('adminLtcInput').value=d.settings.ltc||WALLETS.ltc;
        document.getElementById('adminBotTokenInput').value=d.settings.botToken||'';
        document.getElementById('adminChatIdInput').value=d.settings.adminChatId||telegramId;
        document.getElementById('adminApprovalMode').value=d.settings.approvalMode||'auto';
      }
      document.getElementById('adminModal').style.display='flex';
    }else alert('Wrong login');
  }
}

async function adminAddBalance(){
  const targetTelegramId=document.getElementById('targetUserId').value.trim(),amountIqd=parseFloat(document.getElementById('addBalanceAmount').value);
  if(!targetTelegramId||!amountIqd)return alert('Enter User ID and IQD amount');
  const r=await fetch('/api/admin/add-balance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({},creds,{targetTelegramId,amountIqd}))});const d=await r.json();
  if(d&&d.success){
    alert('Added! New Balance: '+fmtUsd(d.newBalance)+' ('+fmtIqd(d.newBalanceIqd)+')');
    syncUser();
  }else alert('Failed');
}

async function saveAdminSettings(){
  const payload=Object.assign({},creds,{
    profitPercentage:parseFloat(document.getElementById('adminProfitInput').value),
    iqdRate:parseFloat(document.getElementById('adminIqdRateInput').value)||1700,
    qicard:document.getElementById('adminQicardInput').value.trim(),
    usdt:document.getElementById('adminUsdtInput').value.trim()||WALLETS.usdt,
    ton:document.getElementById('adminTonInput').value.trim()||WALLETS.ton,
    ltc:document.getElementById('adminLtcInput').value.trim()||WALLETS.ltc,
    botToken:document.getElementById('adminBotTokenInput').value.trim(),
    adminChatId:document.getElementById('adminChatIdInput').value.trim(),
    approvalMode:document.getElementById('adminApprovalMode').value
  });
  const r=await fetch('/api/admin/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const d=await r.json();
  if(d&&d.success){
    iqdRate=payload.iqdRate;
    WALLETS.usdt=payload.usdt;
    WALLETS.ton=payload.ton;
    WALLETS.ltc=payload.ltc;
    selectRefillMethod(curRefillMethod);
    updateWalletUI(userBalUsd);
    document.getElementById('adminModal').style.display='none';
    fetchServices();
  }
}

setLang(lang);syncUser();fetchServices();
// END_M7
