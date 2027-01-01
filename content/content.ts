/**
 * "Pulim ketdi" — barcha matnlar va telefon raqamlari shu faylda.
 *
 * QOIDA: raqam, havola yoki rasmiy tartib tasdiqlanmagan bo'lsa
 *   check: { status: "TEKSHIRILSIN", source: "" }
 * deb qoldiriladi. Tekshirgach: status: "TASDIQLANGAN" va source'ga
 * rasmiy manba havolasini yozing (masalan, vazirlik sayti sahifasi).
 * `npm test` TASDIQLANGAN yozuvda source bo'sh bo'lsa xato beradi.
 */

export const LANGS = ["uz", "ru"] as const;
export type Lang = (typeof LANGS)[number];
export type T = Record<Lang, string>;

export type Check = {
  status: "TEKSHIRILSIN" | "TASDIQLANGAN";
  /** Rasmiy manba havolasi yoki hujjat nomi. */
  source: string;
};

const TODO: Check = { status: "TEKSHIRILSIN", source: "" };

// ---------------------------------------------------------------- Kontaktlar

export type Contact = {
  label: T;
  /** Qo'ng'iroq raqami. Bo'sh = raqam foydalanuvchining o'zida (bank, operator). */
  tel: string;
  /** Havola (masalan, qo'llab-quvvatlash sahifasi). */
  url?: string;
  /** tel bo'sh bo'lsa ko'rsatiladigan izoh. */
  note?: T;
  check: Check;
};

export const contacts = {
  police: {
    label: { uz: "Ichki ishlar (militsiya)", ru: "Полиция (ОВД)" },
    tel: "102",
    check: { ...TODO },
  },
  bank: {
    label: { uz: "Bankingiz", ru: "Ваш банк" },
    tel: "",
    note: {
      uz: "Bank raqami kartangizning orqa tomonida yoki bank ilovasida yozilgan.",
      ru: "Номер банка указан на обратной стороне карты или в приложении банка.",
    },
    check: { ...TODO },
  },
  operator: {
    label: { uz: "Mobil operatoringiz", ru: "Ваш мобильный оператор" },
    tel: "",
    note: {
      uz: "Operator raqami SIM-karta qutisida yoki operator saytida yozilgan.",
      ru: "Номер оператора указан на упаковке SIM-карты или на сайте оператора.",
    },
    check: { ...TODO },
  },
  telegram: {
    label: { uz: "Telegram yordam xizmati", ru: "Поддержка Telegram" },
    tel: "",
    url: "https://telegram.org/support",
    check: { ...TODO },
  },
} satisfies Record<string, Contact>;

export type ContactId = keyof typeof contacts;

// ---------------------------------------------------------------- Holatlar

export type Step = {
  text: T;
  /** Qadam ostida qo'ng'iroq / havola tugmasi. */
  call?: ContactId;
  /** Qadam ostida ariza sahifasiga tugma. */
  ariza?: true;
  /** Qadam rasmiy tartibga tayansa, tekshirish holati. */
  check?: Check;
};

export type CaseId = "apk" | "karta" | "telegram";

export type Case = {
  id: CaseId;
  title: T;
  hint: T;
  /** Ariza matnidagi "nima bo'ldi" jumlasi. */
  arizaKind: T;
  steps: Step[];
};

export const cases: Case[] = [
  {
    id: "apk",
    title: { uz: "APK fayl ochdim", ru: "Открыл(а) APK-файл" },
    hint: {
      uz: "Notanish fayl yoki ilovani o'rnatdim",
      ru: "Установил(а) незнакомый файл или приложение",
    },
    arizaKind: {
      uz: "Menga yuborilgan notanish APK faylni telefonimga o'rnatdim.",
      ru: "Я установил(а) на телефон присланный мне незнакомый APK-файл.",
    },
    steps: [
      {
        text: {
          uz: "Telefonda Wi-Fi va mobil internetni darhol o'chiring.",
          ru: "Сразу отключите на телефоне Wi-Fi и мобильный интернет.",
        },
      },
      {
        text: {
          uz: "Boshqa telefondan bankka qo'ng'iroq qilib, kartalarni bloklating.",
          ru: "С другого телефона позвоните в банк и заблокируйте карты.",
        },
        call: "bank",
      },
      {
        text: {
          uz: "Boshqa qurilmadan hisobingizdagi oxirgi o'tkazmalarni tekshiring.",
          ru: "С другого устройства проверьте последние операции по счёту.",
        },
      },
      // Dalil ilova o'chirilishidan OLDIN saqlanadi: o'chirilgach, iz yo'qolishi mumkin.
      {
        text: {
          uz: "Chek, xabar va raqamlarning skrinshotlarini saqlab qo'ying.",
          ru: "Сохраните чеки и скриншоты сообщений и номеров.",
        },
      },
      {
        text: {
          uz: "Sozlamalar → Ilovalar bo'limidan notanish ilovani o'chiring.",
          ru: "Удалите незнакомое приложение в Настройки → Приложения.",
        },
      },
      {
        text: {
          uz: "Toza qurilmadan bank, pochta va Telegram parollarini almashtiring.",
          ru: "С чистого устройства смените пароли банка, почты и Telegram.",
        },
      },
      {
        text: {
          uz: "Ichki ishlar organlariga qo'ng'iroq qilib, voqeani xabar qiling.",
          ru: "Позвоните в полицию и сообщите о случившемся.",
        },
        call: "police",
        check: { ...TODO },
      },
      {
        text: {
          uz: "Ariza matnini tayyorlang va o'zingiz bilan olib boring.",
          ru: "Подготовьте текст заявления и возьмите его с собой.",
        },
        ariza: true,
      },
      {
        text: {
          uz: "Yaqinlaringizni ogohlantiring: nomingizdan pul so'rashlari mumkin.",
          ru: "Предупредите близких: от вашего имени могут просить деньги.",
        },
      },
    ],
  },
  {
    id: "karta",
    title: {
      uz: "Kod yoki karta ma'lumotini berdim",
      ru: "Сообщил(а) код или данные карты",
    },
    hint: {
      uz: "SMS-kod, karta raqami yoki muddati aytib yuborildi",
      ru: "Назвал(а) SMS-код, номер или срок карты",
    },
    arizaKind: {
      uz: "Noma'lum shaxsga bank kartam ma'lumotlari yoki SMS-kodni aytib qo'ydim.",
      ru: "Я сообщил(а) неизвестному лицу данные банковской карты или SMS-код.",
    },
    steps: [
      {
        text: {
          uz: "Darhol bankka qo'ng'iroq qilib, kartani bloklating.",
          ru: "Немедленно позвоните в банк и заблокируйте карту.",
        },
        call: "bank",
      },
      {
        text: {
          uz: "Bank ilovasida ham kartani bloklash tugmasini bosing.",
          ru: "Также нажмите «Заблокировать карту» в приложении банка.",
        },
      },
      {
        text: {
          uz: "Oxirgi o'tkazmalarni tekshiring va begona to'lovlarni bankka ayting.",
          ru: "Проверьте операции и сообщите банку о чужих платежах.",
        },
        check: { ...TODO },
      },
      {
        text: {
          uz: "Firibgar bilan boshqa gaplashmang, qayta qo'ng'iroqqa javob bermang.",
          ru: "Больше не общайтесь с мошенником и не отвечайте на звонки.",
        },
      },
      {
        text: {
          uz: "Bank ilovasi parolini almashtiring.",
          ru: "Смените пароль от приложения банка.",
        },
      },
      {
        text: {
          uz: "Chek, xabar va raqamlarning skrinshotlarini saqlab qo'ying.",
          ru: "Сохраните чеки и скриншоты сообщений и номеров.",
        },
      },
      {
        text: {
          uz: "Ichki ishlar organlariga qo'ng'iroq qilib, voqeani xabar qiling.",
          ru: "Позвоните в полицию и сообщите о случившемся.",
        },
        call: "police",
        check: { ...TODO },
      },
      {
        text: {
          uz: "Ariza matnini tayyorlang va o'zingiz bilan olib boring.",
          ru: "Подготовьте текст заявления и возьмите его с собой.",
        },
        ariza: true,
      },
    ],
  },
  {
    id: "telegram",
    title: { uz: "Telegram o'g'irlandi", ru: "Угнали Telegram" },
    hint: {
      uz: "Akkauntga kira olmayapman yoki begona kirgan",
      ru: "Не могу войти или в аккаунте чужой",
    },
    arizaKind: {
      uz: "Telegram akkauntimga begona shaxs kirib oldi.",
      ru: "Посторонний человек получил доступ к моему аккаунту Telegram.",
    },
    steps: [
      {
        text: {
          uz: "Kira olsangiz: Sozlamalar → Qurilmalar → boshqa seanslarni tugating.",
          ru: "Если можете войти: Настройки → Устройства → завершите другие сеансы.",
        },
      },
      {
        text: {
          uz: "Akkauntdan chiqarilgan bo'lsangiz, SMS-kod bilan qayta kiring va kodni hech kimga aytmang.",
          ru: "Если вас выкинуло из аккаунта, войдите снова по SMS-коду и никому его не сообщайте.",
        },
      },
      {
        text: {
          uz: "Yaqinlaringizga boshqa yo'l bilan yozing: mendan pul so'rasa, bermang.",
          ru: "Другим способом напишите близким: если попросят денег — не давать.",
        },
      },
      {
        text: {
          uz: "Sozlamalar → Maxfiylik bo'limida ikki bosqichli tasdiqlashni yoqing.",
          ru: "Включите двухэтапную аутентификацию в Настройки → Конфиденциальность.",
        },
      },
      {
        text: {
          uz: "Kira olmasangiz, Telegram yordam xizmatiga yozing.",
          ru: "Если войти не получается, напишите в поддержку Telegram.",
        },
        call: "telegram",
        check: { ...TODO },
      },
      {
        text: {
          uz: "Operatorga qo'ng'iroq qilib, SIM-kartangiz qayta chiqarilmaganini so'rang.",
          ru: "Позвоните оператору и уточните, не перевыпускали ли вашу SIM-карту.",
        },
        call: "operator",
      },
      {
        text: {
          uz: "Telegram orqali karta ulangan bo'lsa, bankka qo'ng'iroq qiling.",
          ru: "Если через Telegram была привязана карта, позвоните в банк.",
        },
        call: "bank",
      },
      {
        text: {
          uz: "Ichki ishlar organlariga qo'ng'iroq qilib, voqeani xabar qiling.",
          ru: "Позвоните в полицию и сообщите о случившемся.",
        },
        call: "police",
        check: { ...TODO },
      },
      {
        text: {
          uz: "Ariza matnini tayyorlang va o'zingiz bilan olib boring.",
          ru: "Подготовьте текст заявления и возьмите его с собой.",
        },
        ariza: true,
      },
    ],
  },
];

// ---------------------------------------------------------------- Ariza

/**
 * Ariza shabloni. O'rinbosarlar: {addressee} {date} {time} {kind} {amount} {desc}
 * Qabul qiluvchi organ nomi va ariza shakli — rasmiy tartib, tekshirilishi kerak.
 */
export const ariza = {
  addressee: {
    uz: "[Ariza qabul qiluvchi organ nomi — TEKSHIRILSIN]",
    ru: "[Название органа, принимающего заявление — TEKSHIRILSIN]",
  },
  template: {
    uz: `{addressee}

Fuqaro: ______________________
Manzil: ______________________
Telefon: _____________________

ARIZA

{date} kuni soat {time} da men firibgarlik qurboni bo'ldim. {kind}
{amount}
Voqea tavsifi: {desc}

Ushbu holat yuzasidan tekshiruv o'tkazib, aybdorlarni aniqlashingizni so'rayman.

Ilova: o'tkazma cheklari va yozishmalar skrinshotlari.

Sana: ____________    Imzo: ____________`,
    ru: `{addressee}

Гражданин(ка): ______________________
Адрес: ______________________________
Телефон: ____________________________

ЗАЯВЛЕНИЕ

{date} в {time} я стал(а) жертвой мошенничества. {kind}
{amount}
Описание события: {desc}

Прошу провести проверку по данному факту и установить виновных.

Приложение: чеки переводов и скриншоты переписки.

Дата: ____________    Подпись: ____________`,
  } satisfies T,
  amountLine: {
    uz: "Natijada hisobimdan {amount} so'm yechib olindi.",
    ru: "В результате с моего счёта списано {amount} сум.",
  } satisfies T,
  noAmount: {
    uz: "Yechib olingan summa hozircha aniq emas.",
    ru: "Списанная сумма пока не уточнена.",
  } satisfies T,
  check: { ...TODO } as Check,
};

// ---------------------------------------------------------------- Interfeys

export const ui = {
  appName: { uz: "Pulim ketdi", ru: "Pulim ketdi" },
  appDescription: {
    uz: "Firibgarlikka uchraganda birinchi 30 daqiqada nima qilish kerak.",
    ru: "Что делать в первые 30 минут, если вас обманули мошенники.",
  },
  chooseLang: { uz: "Tilni tanlang", ru: "Выберите язык" },
  question: { uz: "Nima bo'ldi?", ru: "Что случилось?" },
  questionHint: {
    uz: "Holatingizni tanlang. Birinchi 30 daqiqa eng muhim.",
    ru: "Выберите, что произошло. Первые 30 минут — самые важные.",
  },
  privacyTitle: { uz: "Xavfsiz", ru: "Безопасно" },
  privacy: {
    uz: "Bu ilova karta raqami, SMS-kod, PIN yoki parol so'ramaydi. Hech narsa internetga yuborilmaydi.",
    ru: "Приложение не спрашивает номер карты, SMS-код, PIN или пароль. Ничего не отправляется в интернет.",
  },
  offline: {
    uz: "Internet bo'lmasa ham ishlaydi.",
    ru: "Работает без интернета.",
  },
  arizaLink: { uz: "Ariza matnini tayyorlash", ru: "Подготовить заявление" },
  home: { uz: "Bosh sahifa", ru: "Главная" },
  calm: {
    uz: "Tinchlaning. Qadamlarni tartib bilan bajaring va har birini belgilang.",
    ru: "Спокойно. Выполняйте шаги по порядку и отмечайте каждый.",
  },
  progress: { uz: "{done} / {total} bajarildi", ru: "Выполнено {done} из {total}" },
  allDone: {
    uz: "Barcha qadamlar bajarildi. Ariza bilan ichki ishlar organiga boring.",
    ru: "Все шаги выполнены. Идите с заявлением в полицию.",
  },
  stepDone: { uz: "Bajarildi", ru: "Выполнено" },
  call: { uz: "Qo'ng'iroq: {tel}", ru: "Позвонить: {tel}" },
  open: { uz: "Ochish", ru: "Открыть" },
  needsCheck: { uz: "TEKSHIRILSIN", ru: "TEKSHIRILSIN" },
  needsCheckHint: {
    uz: "Bu ma'lumot hali rasmiy manba bilan tekshirilmagan.",
    ru: "Эти сведения ещё не сверены с официальным источником.",
  },
  resetSteps: { uz: "Belgilarni tozalash", ru: "Сбросить отметки" },
  // Ariza sahifasi
  arizaTitle: { uz: "Ariza matni", ru: "Текст заявления" },
  arizaIntro: {
    uz: "Maydonlarni to'ldiring — matn pastda tayyor bo'ladi. Uni nusxalab, qog'ozga yozing yoki chop eting.",
    ru: "Заполните поля — текст будет готов ниже. Скопируйте его, перепишите или распечатайте.",
  },
  fDate: { uz: "Sana", ru: "Дата" },
  fTime: { uz: "Vaqt", ru: "Время" },
  fAmount: { uz: "Summa (so'm)", ru: "Сумма (сум)" },
  fAmountHint: {
    uz: "Faqat raqam. Bilmasangiz, bo'sh qoldiring.",
    ru: "Только цифры. Если не знаете — оставьте пустым.",
  },
  fKind: { uz: "Nima bo'ldi", ru: "Что случилось" },
  fKindOther: { uz: "Boshqa", ru: "Другое" },
  fDesc: { uz: "Voqea tavsifi", ru: "Описание события" },
  fDescHint: {
    uz: "Kim, qaysi raqamdan, qanday yozdi yoki qo'ng'iroq qildi.",
    ru: "Кто, с какого номера, как писал или звонил.",
  },
  sensitiveWarn: {
    uz: "Karta raqami, SMS-kod yoki PIN yozmang. Ular matndan olib tashlandi.",
    ru: "Не пишите номер карты, SMS-код или PIN. Они удалены из текста.",
  },
  redacted: { uz: "[O'CHIRILDI]", ru: "[УДАЛЕНО]" },
  result: { uz: "Tayyor matn", ru: "Готовый текст" },
  copy: { uz: "Nusxalash", ru: "Копировать" },
  copied: { uz: "Nusxalandi", ru: "Скопировано" },
  copyFail: {
    uz: "Nusxalab bo'lmadi. Matnni belgilab, qo'lda nusxalang.",
    ru: "Не удалось скопировать. Выделите текст и скопируйте вручную.",
  },
  clearAll: {
    uz: "Kiritilgan ma'lumotni o'chirish",
    ru: "Удалить введённые данные",
  },
  storedLocally: {
    uz: "Ma'lumot faqat shu telefonda saqlanadi.",
    ru: "Данные хранятся только на этом телефоне.",
  },
  notFound: { uz: "Sahifa topilmadi", ru: "Страница не найдена" },
} satisfies Record<string, T>;

export type UiKey = keyof typeof ui;
