'use strict';
// PhoneBox interface translations for the Assistant widget and its settings (hasan6961239 fork; Assistant.cs).
// Loads after locale-zz-night.js and uses its deep merge, like locale-zz-websites.js.
window.PhoneBoxLocaleData = Object.assign(pbNightMerge(window.PhoneBoxLocaleData || {}, {
  "en": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Clear",
      "w.assist.placeholder": "Type or tap the mic…",
      "w.assist.send": "Send",
      "w.assist.thinking": "Thinking…",
      "w.assist.alarm": "Alarm set for {time}",
      "w.assist.empty": "Ask Claude anything. Claude Code on your computer or your API key answers.",
      "w.assist.finished": "{name} finished",
      "s.assist.title": "Assistant",
      "s.assist.hint": "The Assistant widget chats with Claude from the phone. Claude Code answers with your own plan (its tools ask for permission on the phone as usual); an API key is paid per use. The key stays on this computer and goes only to Anthropic.",
      "s.assist.backend": "Answers from",
      "s.assist.code": "Claude Code on this computer (your plan)",
      "s.assist.api": "Anthropic API key (pay per use)",
      "s.assist.key": "Anthropic API key",
      "s.assist.remove": "Remove the saved key",
      "s.assist.model": "Model for the API key",
      "s.assist.dir": "Folder Claude Code works in (empty: your home folder)"
    }
  },
  "ar": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "مسح",
      "w.assist.placeholder": "اكتب أو اضغط على المايك…",
      "w.assist.send": "إرسال",
      "w.assist.thinking": "يفكر…",
      "w.assist.alarm": "تم ضبط منبه الساعة {time}",
      "w.assist.empty": "اسأل Claude أي حاجة. يجاوبك Claude Code على الكمبيوتر أو مفتاح الـ API.",
      "w.assist.finished": "{name} خلص",
      "s.assist.title": "المساعد",
      "s.assist.hint": "ويدجت المساعد يخليك تكلّم Claude من الجوال. Claude Code يجاوب بخطتك الخاصة (أدواته تطلب الإذن على الجوال كالعادة)؛ مفتاح الـ API يندفع حسب الاستخدام. المفتاح يبقى على هذا الكمبيوتر ويُرسل إلى Anthropic فقط.",
      "s.assist.backend": "الردود من",
      "s.assist.code": "Claude Code على هذا الكمبيوتر (خطتك)",
      "s.assist.api": "مفتاح Anthropic API (الدفع حسب الاستخدام)",
      "s.assist.key": "مفتاح Anthropic API",
      "s.assist.remove": "احذف المفتاح المحفوظ",
      "s.assist.model": "النموذج لمفتاح الـ API",
      "s.assist.dir": "المجلد اللي يشتغل فيه Claude Code (فارغ: مجلد المستخدم)"
    },
    "catalog": {
      "Assistant": "المساعد",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "كلّم Claude من الجوال بالكتابة أو بالمايك. الردود من Claude Code على هذا الكمبيوتر (خطتك) أو من مفتاح Anthropic API، وتبدّل بينهم من أعلى الويدجت. اضبطه من الإعدادات ← عام ← المساعد.",
      "Read the answers aloud": "اقرأ الردود بصوت عالٍ",
      "Say when a Claude Code session finishes": "قل لما تخلص جلسة Claude Code",
      "Speech language (empty: the phone's)": "لغة الكلام (فارغ: لغة الجوال)",
      "Offline speech recognition": "التعرف على الكلام بدون إنترنت"
    }
  },
  "tr": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Temizle",
      "w.assist.placeholder": "Yazın veya mikrofona dokunun…",
      "w.assist.send": "Gönder",
      "w.assist.thinking": "Düşünüyor…",
      "w.assist.alarm": "Alarm {time} için kuruldu",
      "w.assist.empty": "Claude'a her şeyi sorun. Bilgisayarınızdaki Claude Code veya API anahtarınız yanıtlar.",
      "w.assist.finished": "{name} bitti",
      "s.assist.title": "Asistan",
      "s.assist.hint": "Asistan widget'ı telefondan Claude ile sohbet eder. Claude Code kendi planınızla yanıtlar (araçları her zamanki gibi telefonda izin ister); API anahtarı kullanım başına ücretlidir. Anahtar bu bilgisayarda kalır ve yalnızca Anthropic'e gider.",
      "s.assist.backend": "Yanıtlar",
      "s.assist.code": "Bu bilgisayardaki Claude Code (planınız)",
      "s.assist.api": "Anthropic API anahtarı (kullanım başına ücret)",
      "s.assist.key": "Anthropic API anahtarı",
      "s.assist.remove": "Kayıtlı anahtarı kaldır",
      "s.assist.model": "API anahtarı için model",
      "s.assist.dir": "Claude Code'un çalıştığı klasör (boş: ev klasörünüz)"
    },
    "catalog": {
      "Assistant": "Asistan",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Telefondan yazarak veya mikrofonla Claude ile sohbet edin. Yanıtlar bu bilgisayardaki Claude Code'dan (planınız) veya bir Anthropic API anahtarından gelir; widget'ın üstünden değiştirilir. Ayarlar › Genel › Asistan bölümünden kurun.",
      "Read the answers aloud": "Yanıtları sesli oku",
      "Say when a Claude Code session finishes": "Bir Claude Code oturumu bitince söyle",
      "Speech language (empty: the phone's)": "Konuşma dili (boş: telefonun dili)",
      "Offline speech recognition": "Çevrimdışı konuşma tanıma"
    }
  },
  "de": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Leeren",
      "w.assist.placeholder": "Tippen oder Mikrofon antippen…",
      "w.assist.send": "Senden",
      "w.assist.thinking": "Denkt nach…",
      "w.assist.alarm": "Wecker für {time} gestellt",
      "w.assist.empty": "Fragen Sie Claude alles. Claude Code auf Ihrem Computer oder Ihr API-Schlüssel antwortet.",
      "w.assist.finished": "{name} ist fertig",
      "s.assist.title": "Assistent",
      "s.assist.hint": "Das Assistent-Widget chattet vom Telefon aus mit Claude. Claude Code antwortet mit Ihrem eigenen Plan (seine Werkzeuge fragen wie gewohnt auf dem Telefon nach Erlaubnis); ein API-Schlüssel kostet pro Nutzung. Der Schlüssel bleibt auf diesem Computer und geht nur an Anthropic.",
      "s.assist.backend": "Antworten von",
      "s.assist.code": "Claude Code auf diesem Computer (Ihr Plan)",
      "s.assist.api": "Anthropic-API-Schlüssel (Bezahlung pro Nutzung)",
      "s.assist.key": "Anthropic-API-Schlüssel",
      "s.assist.remove": "Gespeicherten Schlüssel entfernen",
      "s.assist.model": "Modell für den API-Schlüssel",
      "s.assist.dir": "Ordner, in dem Claude Code arbeitet (leer: Ihr Benutzerordner)"
    },
    "catalog": {
      "Assistant": "Assistent",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Chatten Sie vom Telefon aus mit Claude, per Tippen oder Mikrofon. Die Antworten kommen von Claude Code auf diesem Computer (Ihr Plan) oder von einem Anthropic-API-Schlüssel, oben im Widget umschaltbar. Einrichten unter Einstellungen › Allgemein › Assistent.",
      "Read the answers aloud": "Antworten vorlesen",
      "Say when a Claude Code session finishes": "Ansagen, wenn eine Claude-Code-Sitzung fertig ist",
      "Speech language (empty: the phone's)": "Sprache für Sprache (leer: die des Telefons)",
      "Offline speech recognition": "Offline-Spracherkennung"
    }
  },
  "fr": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Effacer",
      "w.assist.placeholder": "Écrivez ou touchez le micro…",
      "w.assist.send": "Envoyer",
      "w.assist.thinking": "Réflexion…",
      "w.assist.alarm": "Alarme réglée à {time}",
      "w.assist.empty": "Demandez n’importe quoi à Claude. Claude Code sur votre ordinateur ou votre clé d’API répond.",
      "w.assist.finished": "{name} a terminé",
      "s.assist.title": "Assistant",
      "s.assist.hint": "Le widget Assistant discute avec Claude depuis le téléphone. Claude Code répond avec votre propre abonnement (ses outils demandent l’autorisation sur le téléphone comme d’habitude) ; une clé d’API est payée à l’usage. La clé reste sur cet ordinateur et ne va qu’à Anthropic.",
      "s.assist.backend": "Réponses de",
      "s.assist.code": "Claude Code sur cet ordinateur (votre abonnement)",
      "s.assist.api": "Clé d’API Anthropic (paiement à l’usage)",
      "s.assist.key": "Clé d’API Anthropic",
      "s.assist.remove": "Supprimer la clé enregistrée",
      "s.assist.model": "Modèle pour la clé d’API",
      "s.assist.dir": "Dossier de travail de Claude Code (vide : votre dossier personnel)"
    },
    "catalog": {
      "Assistant": "Assistant",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Discutez avec Claude depuis le téléphone, au clavier ou au micro. Les réponses viennent de Claude Code sur cet ordinateur (votre abonnement) ou d’une clé d’API Anthropic, au choix en haut du widget. À configurer dans Réglages › Général › Assistant.",
      "Read the answers aloud": "Lire les réponses à voix haute",
      "Say when a Claude Code session finishes": "Annoncer la fin d’une session Claude Code",
      "Speech language (empty: the phone's)": "Langue de la parole (vide : celle du téléphone)",
      "Offline speech recognition": "Reconnaissance vocale hors ligne"
    }
  },
  "es": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Borrar",
      "w.assist.placeholder": "Escribe o toca el micrófono…",
      "w.assist.send": "Enviar",
      "w.assist.thinking": "Pensando…",
      "w.assist.alarm": "Alarma puesta a las {time}",
      "w.assist.empty": "Pregúntale a Claude lo que quieras. Responde Claude Code en tu ordenador o tu clave de API.",
      "w.assist.finished": "{name} ha terminado",
      "s.assist.title": "Asistente",
      "s.assist.hint": "El widget Asistente chatea con Claude desde el teléfono. Claude Code responde con tu propio plan (sus herramientas piden permiso en el teléfono como siempre); una clave de API se paga por uso. La clave se queda en este ordenador y solo va a Anthropic.",
      "s.assist.backend": "Respuestas de",
      "s.assist.code": "Claude Code en este ordenador (tu plan)",
      "s.assist.api": "Clave de API de Anthropic (pago por uso)",
      "s.assist.key": "Clave de API de Anthropic",
      "s.assist.remove": "Quitar la clave guardada",
      "s.assist.model": "Modelo para la clave de API",
      "s.assist.dir": "Carpeta en la que trabaja Claude Code (vacío: tu carpeta personal)"
    },
    "catalog": {
      "Assistant": "Asistente",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Chatea con Claude desde el teléfono, escribiendo o con el micrófono. Las respuestas vienen de Claude Code en este ordenador (tu plan) o de una clave de API de Anthropic, a elegir arriba del widget. Configúralo en Ajustes › General › Asistente.",
      "Read the answers aloud": "Leer las respuestas en voz alta",
      "Say when a Claude Code session finishes": "Avisar cuando termine una sesión de Claude Code",
      "Speech language (empty: the phone's)": "Idioma de voz (vacío: el del teléfono)",
      "Offline speech recognition": "Reconocimiento de voz sin conexión"
    }
  },
  "it": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Cancella",
      "w.assist.placeholder": "Scrivi o tocca il microfono…",
      "w.assist.send": "Invia",
      "w.assist.thinking": "Sto pensando…",
      "w.assist.alarm": "Sveglia impostata alle {time}",
      "w.assist.empty": "Chiedi qualsiasi cosa a Claude. Risponde Claude Code sul computer o la tua chiave API.",
      "w.assist.finished": "{name} ha finito",
      "s.assist.title": "Assistente",
      "s.assist.hint": "Il widget Assistente chatta con Claude dal telefono. Claude Code risponde con il tuo piano (i suoi strumenti chiedono il permesso sul telefono come sempre); una chiave API si paga a consumo. La chiave resta su questo computer e va solo ad Anthropic.",
      "s.assist.backend": "Risposte da",
      "s.assist.code": "Claude Code su questo computer (il tuo piano)",
      "s.assist.api": "Chiave API Anthropic (pagamento a consumo)",
      "s.assist.key": "Chiave API Anthropic",
      "s.assist.remove": "Rimuovi la chiave salvata",
      "s.assist.model": "Modello per la chiave API",
      "s.assist.dir": "Cartella in cui lavora Claude Code (vuota: la tua cartella utente)"
    },
    "catalog": {
      "Assistant": "Assistente",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Chatta con Claude dal telefono, scrivendo o con il microfono. Le risposte arrivano da Claude Code su questo computer (il tuo piano) o da una chiave API Anthropic, da scegliere in cima al widget. Configuralo in Impostazioni › Generali › Assistente.",
      "Read the answers aloud": "Leggi le risposte ad alta voce",
      "Say when a Claude Code session finishes": "Avvisa quando finisce una sessione di Claude Code",
      "Speech language (empty: the phone's)": "Lingua del parlato (vuota: quella del telefono)",
      "Offline speech recognition": "Riconoscimento vocale offline"
    }
  },
  "pt": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Limpar",
      "w.assist.placeholder": "Escreva ou toque no microfone…",
      "w.assist.send": "Enviar",
      "w.assist.thinking": "A pensar…",
      "w.assist.alarm": "Alarme definido para as {time}",
      "w.assist.empty": "Pergunte o que quiser ao Claude. Responde o Claude Code no computador ou a sua chave de API.",
      "w.assist.finished": "{name} terminou",
      "s.assist.title": "Assistente",
      "s.assist.hint": "O widget Assistente conversa com o Claude a partir do telefone. O Claude Code responde com o seu próprio plano (as ferramentas pedem permissão no telefone como sempre); uma chave de API é paga por utilização. A chave fica neste computador e só vai para a Anthropic.",
      "s.assist.backend": "Respostas de",
      "s.assist.code": "Claude Code neste computador (o seu plano)",
      "s.assist.api": "Chave de API da Anthropic (pagamento por utilização)",
      "s.assist.key": "Chave de API da Anthropic",
      "s.assist.remove": "Remover a chave guardada",
      "s.assist.model": "Modelo para a chave de API",
      "s.assist.dir": "Pasta em que o Claude Code trabalha (vazio: a sua pasta pessoal)"
    },
    "catalog": {
      "Assistant": "Assistente",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Converse com o Claude a partir do telefone, por escrito ou com o microfone. As respostas vêm do Claude Code neste computador (o seu plano) ou de uma chave de API da Anthropic, escolhida no topo do widget. Configure em Definições › Geral › Assistente.",
      "Read the answers aloud": "Ler as respostas em voz alta",
      "Say when a Claude Code session finishes": "Avisar quando uma sessão do Claude Code terminar",
      "Speech language (empty: the phone's)": "Idioma da fala (vazio: o do telefone)",
      "Offline speech recognition": "Reconhecimento de voz offline"
    }
  },
  "pt-BR": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Limpar",
      "w.assist.placeholder": "Digite ou toque no microfone…",
      "w.assist.send": "Enviar",
      "w.assist.thinking": "Pensando…",
      "w.assist.alarm": "Alarme definido para {time}",
      "w.assist.empty": "Pergunte qualquer coisa ao Claude. Responde o Claude Code no computador ou sua chave de API.",
      "w.assist.finished": "{name} terminou",
      "s.assist.title": "Assistente",
      "s.assist.hint": "O widget Assistente conversa com o Claude pelo celular. O Claude Code responde com seu próprio plano (as ferramentas pedem permissão no celular como sempre); uma chave de API é paga por uso. A chave fica neste computador e só vai para a Anthropic.",
      "s.assist.backend": "Respostas de",
      "s.assist.code": "Claude Code neste computador (seu plano)",
      "s.assist.api": "Chave de API da Anthropic (pagamento por uso)",
      "s.assist.key": "Chave de API da Anthropic",
      "s.assist.remove": "Remover a chave salva",
      "s.assist.model": "Modelo para a chave de API",
      "s.assist.dir": "Pasta em que o Claude Code trabalha (vazio: sua pasta pessoal)"
    },
    "catalog": {
      "Assistant": "Assistente",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Converse com o Claude pelo celular, digitando ou pelo microfone. As respostas vêm do Claude Code neste computador (seu plano) ou de uma chave de API da Anthropic, escolhida no topo do widget. Configure em Configurações › Geral › Assistente.",
      "Read the answers aloud": "Ler as respostas em voz alta",
      "Say when a Claude Code session finishes": "Avisar quando uma sessão do Claude Code terminar",
      "Speech language (empty: the phone's)": "Idioma da fala (vazio: o do celular)",
      "Offline speech recognition": "Reconhecimento de voz offline"
    }
  },
  "nl": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Wissen",
      "w.assist.placeholder": "Typ of tik op de microfoon…",
      "w.assist.send": "Verstuur",
      "w.assist.thinking": "Denkt na…",
      "w.assist.alarm": "Wekker gezet op {time}",
      "w.assist.empty": "Vraag Claude wat je wilt. Claude Code op je computer of je API-sleutel antwoordt.",
      "w.assist.finished": "{name} is klaar",
      "s.assist.title": "Assistent",
      "s.assist.hint": "De Assistent-widget chat vanaf de telefoon met Claude. Claude Code antwoordt met je eigen abonnement (de tools vragen zoals gewoonlijk toestemming op de telefoon); een API-sleutel betaal je per gebruik. De sleutel blijft op deze computer en gaat alleen naar Anthropic.",
      "s.assist.backend": "Antwoorden van",
      "s.assist.code": "Claude Code op deze computer (je abonnement)",
      "s.assist.api": "Anthropic-API-sleutel (betalen per gebruik)",
      "s.assist.key": "Anthropic-API-sleutel",
      "s.assist.remove": "Opgeslagen sleutel verwijderen",
      "s.assist.model": "Model voor de API-sleutel",
      "s.assist.dir": "Map waarin Claude Code werkt (leeg: je thuismap)"
    },
    "catalog": {
      "Assistant": "Assistent",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Chat vanaf de telefoon met Claude, typend of met de microfoon. Antwoorden komen van Claude Code op deze computer (je abonnement) of van een Anthropic-API-sleutel, te kiezen bovenaan de widget. Instellen in Instellingen › Algemeen › Assistent.",
      "Read the answers aloud": "Antwoorden voorlezen",
      "Say when a Claude Code session finishes": "Melden wanneer een Claude Code-sessie klaar is",
      "Speech language (empty: the phone's)": "Spraaktaal (leeg: die van de telefoon)",
      "Offline speech recognition": "Offline spraakherkenning"
    }
  },
  "pl": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Wyczyść",
      "w.assist.placeholder": "Pisz lub dotknij mikrofonu…",
      "w.assist.send": "Wyślij",
      "w.assist.thinking": "Myślę…",
      "w.assist.alarm": "Budzik ustawiony na {time}",
      "w.assist.empty": "Zapytaj Claude o cokolwiek. Odpowiada Claude Code na komputerze lub Twój klucz API.",
      "w.assist.finished": "{name} zakończono",
      "s.assist.title": "Asystent",
      "s.assist.hint": "Widżet Asystent rozmawia z Claude z telefonu. Claude Code odpowiada w ramach Twojego planu (jego narzędzia proszą o zgodę na telefonie jak zwykle); klucz API jest płatny za użycie. Klucz zostaje na tym komputerze i trafia tylko do Anthropic.",
      "s.assist.backend": "Odpowiedzi z",
      "s.assist.code": "Claude Code na tym komputerze (Twój plan)",
      "s.assist.api": "Klucz API Anthropic (płatność za użycie)",
      "s.assist.key": "Klucz API Anthropic",
      "s.assist.remove": "Usuń zapisany klucz",
      "s.assist.model": "Model dla klucza API",
      "s.assist.dir": "Folder, w którym pracuje Claude Code (puste: folder domowy)"
    },
    "catalog": {
      "Assistant": "Asystent",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Rozmawiaj z Claude z telefonu, pisząc lub mikrofonem. Odpowiedzi pochodzą z Claude Code na tym komputerze (Twój plan) lub z klucza API Anthropic, przełączane u góry widżetu. Skonfiguruj w Ustawienia › Ogólne › Asystent.",
      "Read the answers aloud": "Czytaj odpowiedzi na głos",
      "Say when a Claude Code session finishes": "Powiedz, gdy sesja Claude Code się skończy",
      "Speech language (empty: the phone's)": "Język mowy (puste: język telefonu)",
      "Offline speech recognition": "Rozpoznawanie mowy offline"
    }
  },
  "ru": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Очистить",
      "w.assist.placeholder": "Напишите или нажмите на микрофон…",
      "w.assist.send": "Отправить",
      "w.assist.thinking": "Думаю…",
      "w.assist.alarm": "Будильник на {time} поставлен",
      "w.assist.empty": "Спросите Claude о чём угодно. Отвечает Claude Code на компьютере или ваш API-ключ.",
      "w.assist.finished": "{name}: готово",
      "s.assist.title": "Ассистент",
      "s.assist.hint": "Виджет «Ассистент» общается с Claude с телефона. Claude Code отвечает в рамках вашего тарифа (его инструменты, как обычно, спрашивают разрешение на телефоне); API-ключ оплачивается по использованию. Ключ остаётся на этом компьютере и уходит только в Anthropic.",
      "s.assist.backend": "Ответы от",
      "s.assist.code": "Claude Code на этом компьютере (ваш тариф)",
      "s.assist.api": "API-ключ Anthropic (оплата по использованию)",
      "s.assist.key": "API-ключ Anthropic",
      "s.assist.remove": "Удалить сохранённый ключ",
      "s.assist.model": "Модель для API-ключа",
      "s.assist.dir": "Папка, где работает Claude Code (пусто: домашняя папка)"
    },
    "catalog": {
      "Assistant": "Ассистент",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Общайтесь с Claude с телефона, текстом или голосом. Ответы дают Claude Code на этом компьютере (ваш тариф) или API-ключ Anthropic — переключатель вверху виджета. Настройка: Настройки › Общие › Ассистент.",
      "Read the answers aloud": "Читать ответы вслух",
      "Say when a Claude Code session finishes": "Сообщать, когда сеанс Claude Code закончен",
      "Speech language (empty: the phone's)": "Язык речи (пусто: язык телефона)",
      "Offline speech recognition": "Распознавание речи офлайн"
    }
  },
  "el": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Καθαρισμός",
      "w.assist.placeholder": "Γράψτε ή πατήστε το μικρόφωνο…",
      "w.assist.send": "Αποστολή",
      "w.assist.thinking": "Σκέφτεται…",
      "w.assist.alarm": "Ξυπνητήρι στις {time}",
      "w.assist.empty": "Ρωτήστε τον Claude ό,τι θέλετε. Απαντά το Claude Code στον υπολογιστή ή το κλειδί API σας.",
      "w.assist.finished": "Το {name} τελείωσε",
      "s.assist.title": "Βοηθός",
      "s.assist.hint": "Το widget Βοηθός συνομιλεί με τον Claude από το τηλέφωνο. Το Claude Code απαντά με το δικό σας πρόγραμμα (τα εργαλεία του ζητούν άδεια στο τηλέφωνο ως συνήθως)· ένα κλειδί API χρεώνεται ανά χρήση. Το κλειδί μένει σε αυτόν τον υπολογιστή και πηγαίνει μόνο στην Anthropic.",
      "s.assist.backend": "Απαντήσεις από",
      "s.assist.code": "Claude Code σε αυτόν τον υπολογιστή (το πρόγραμμά σας)",
      "s.assist.api": "Κλειδί Anthropic API (χρέωση ανά χρήση)",
      "s.assist.key": "Κλειδί Anthropic API",
      "s.assist.remove": "Αφαίρεση του αποθηκευμένου κλειδιού",
      "s.assist.model": "Μοντέλο για το κλειδί API",
      "s.assist.dir": "Φάκελος εργασίας του Claude Code (κενό: ο προσωπικός σας φάκελος)"
    },
    "catalog": {
      "Assistant": "Βοηθός",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Συνομιλήστε με τον Claude από το τηλέφωνο, γράφοντας ή με το μικρόφωνο. Οι απαντήσεις έρχονται από το Claude Code σε αυτόν τον υπολογιστή (το πρόγραμμά σας) ή από ένα κλειδί Anthropic API, με επιλογή στο πάνω μέρος. Ρύθμιση στις Ρυθμίσεις › Γενικά › Βοηθός.",
      "Read the answers aloud": "Ανάγνωση απαντήσεων φωναχτά",
      "Say when a Claude Code session finishes": "Ειδοποίηση όταν τελειώνει μια συνεδρία Claude Code",
      "Speech language (empty: the phone's)": "Γλώσσα ομιλίας (κενό: του τηλεφώνου)",
      "Offline speech recognition": "Αναγνώριση ομιλίας χωρίς σύνδεση"
    }
  },
  "vi": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Xóa",
      "w.assist.placeholder": "Gõ hoặc chạm vào micrô…",
      "w.assist.send": "Gửi",
      "w.assist.thinking": "Đang nghĩ…",
      "w.assist.alarm": "Đã đặt báo thức lúc {time}",
      "w.assist.empty": "Hỏi Claude bất cứ điều gì. Claude Code trên máy tính hoặc khóa API của bạn sẽ trả lời.",
      "w.assist.finished": "{name} đã xong",
      "s.assist.title": "Trợ lý",
      "s.assist.hint": "Widget Trợ lý trò chuyện với Claude từ điện thoại. Claude Code trả lời bằng gói của bạn (công cụ của nó vẫn xin phép trên điện thoại như thường); khóa API trả tiền theo mức dùng. Khóa ở lại máy tính này và chỉ gửi tới Anthropic.",
      "s.assist.backend": "Câu trả lời từ",
      "s.assist.code": "Claude Code trên máy tính này (gói của bạn)",
      "s.assist.api": "Khóa API Anthropic (trả theo mức dùng)",
      "s.assist.key": "Khóa API Anthropic",
      "s.assist.remove": "Xóa khóa đã lưu",
      "s.assist.model": "Mô hình cho khóa API",
      "s.assist.dir": "Thư mục Claude Code làm việc (trống: thư mục cá nhân)"
    },
    "catalog": {
      "Assistant": "Trợ lý",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Trò chuyện với Claude từ điện thoại, bằng cách gõ hoặc dùng micrô. Câu trả lời đến từ Claude Code trên máy tính này (gói của bạn) hoặc từ khóa API Anthropic, chuyển ở đầu widget. Thiết lập trong Cài đặt › Chung › Trợ lý.",
      "Read the answers aloud": "Đọc to câu trả lời",
      "Say when a Claude Code session finishes": "Báo khi một phiên Claude Code xong",
      "Speech language (empty: the phone's)": "Ngôn ngữ giọng nói (trống: của điện thoại)",
      "Offline speech recognition": "Nhận dạng giọng nói ngoại tuyến"
    }
  },
  "zh": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "清空",
      "w.assist.placeholder": "输入文字或点麦克风…",
      "w.assist.send": "发送",
      "w.assist.thinking": "思考中…",
      "w.assist.alarm": "已设定 {time} 的闹钟",
      "w.assist.empty": "问 Claude 任何问题。由电脑上的 Claude Code 或你的 API 密钥回答。",
      "w.assist.finished": "{name} 已完成",
      "s.assist.title": "助手",
      "s.assist.hint": "助手小组件让你在手机上和 Claude 聊天。Claude Code 使用你自己的套餐回答（它的工具照常在手机上请求许可）；API 密钥按用量付费。密钥留在这台电脑上，只发送给 Anthropic。",
      "s.assist.backend": "回答来自",
      "s.assist.code": "这台电脑上的 Claude Code（你的套餐）",
      "s.assist.api": "Anthropic API 密钥（按用量付费）",
      "s.assist.key": "Anthropic API 密钥",
      "s.assist.remove": "删除已保存的密钥",
      "s.assist.model": "API 密钥使用的模型",
      "s.assist.dir": "Claude Code 的工作文件夹（留空：你的主文件夹）"
    },
    "catalog": {
      "Assistant": "助手",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "在手机上用文字或麦克风和 Claude 聊天。回答来自这台电脑上的 Claude Code（你的套餐）或 Anthropic API 密钥，在小组件顶部切换。在设置 › 通用 › 助手中设置。",
      "Read the answers aloud": "朗读回答",
      "Say when a Claude Code session finishes": "Claude Code 会话完成时提示",
      "Speech language (empty: the phone's)": "语音语言（留空：手机的语言）",
      "Offline speech recognition": "离线语音识别"
    }
  },
  "ja": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "クリア",
      "w.assist.placeholder": "入力するかマイクをタップ…",
      "w.assist.send": "送信",
      "w.assist.thinking": "考え中…",
      "w.assist.alarm": "{time} にアラームを設定しました",
      "w.assist.empty": "Claude に何でも聞いてください。PC の Claude Code か API キーが答えます。",
      "w.assist.finished": "{name} が完了しました",
      "s.assist.title": "アシスタント",
      "s.assist.hint": "アシスタントウィジェットはスマホから Claude とチャットします。Claude Code はご自身のプランで答えます（ツールはいつも通りスマホで許可を求めます）。API キーは従量課金です。キーはこの PC に残り、Anthropic にだけ送られます。",
      "s.assist.backend": "回答元",
      "s.assist.code": "この PC の Claude Code（ご自身のプラン）",
      "s.assist.api": "Anthropic API キー（従量課金）",
      "s.assist.key": "Anthropic API キー",
      "s.assist.remove": "保存したキーを削除",
      "s.assist.model": "API キーで使うモデル",
      "s.assist.dir": "Claude Code の作業フォルダー（空欄: ホームフォルダー）"
    },
    "catalog": {
      "Assistant": "アシスタント",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "スマホから文字やマイクで Claude とチャット。回答はこの PC の Claude Code（ご自身のプラン）か Anthropic API キーから。ウィジェット上部で切り替えます。設定 › 一般 › アシスタント で設定します。",
      "Read the answers aloud": "回答を読み上げる",
      "Say when a Claude Code session finishes": "Claude Code のセッション完了を知らせる",
      "Speech language (empty: the phone's)": "音声の言語（空欄: スマホの言語）",
      "Offline speech recognition": "オフライン音声認識"
    }
  },
  "ko": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "지우기",
      "w.assist.placeholder": "입력하거나 마이크를 누르세요…",
      "w.assist.send": "보내기",
      "w.assist.thinking": "생각 중…",
      "w.assist.alarm": "{time} 알람을 설정했어요",
      "w.assist.empty": "Claude에게 무엇이든 물어보세요. 컴퓨터의 Claude Code나 API 키가 답합니다.",
      "w.assist.finished": "{name} 완료",
      "s.assist.title": "어시스턴트",
      "s.assist.hint": "어시스턴트 위젯은 휴대폰에서 Claude와 채팅합니다. Claude Code는 내 요금제로 답하고(도구는 평소처럼 휴대폰에서 권한을 묻습니다), API 키는 사용량만큼 요금이 듭니다. 키는 이 컴퓨터에 남고 Anthropic으로만 전송됩니다.",
      "s.assist.backend": "답변 출처",
      "s.assist.code": "이 컴퓨터의 Claude Code(내 요금제)",
      "s.assist.api": "Anthropic API 키(사용량 과금)",
      "s.assist.key": "Anthropic API 키",
      "s.assist.remove": "저장된 키 삭제",
      "s.assist.model": "API 키에 쓸 모델",
      "s.assist.dir": "Claude Code 작업 폴더(비우면 홈 폴더)"
    },
    "catalog": {
      "Assistant": "어시스턴트",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "휴대폰에서 입력이나 마이크로 Claude와 채팅하세요. 답변은 이 컴퓨터의 Claude Code(내 요금제)나 Anthropic API 키에서 오며 위젯 위쪽에서 전환합니다. 설정 › 일반 › 어시스턴트에서 설정하세요.",
      "Read the answers aloud": "답변 소리 내어 읽기",
      "Say when a Claude Code session finishes": "Claude Code 세션이 끝나면 알리기",
      "Speech language (empty: the phone's)": "음성 언어(비우면 휴대폰 언어)",
      "Offline speech recognition": "오프라인 음성 인식"
    }
  },
  "id": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Hapus",
      "w.assist.placeholder": "Ketik atau ketuk mikrofon…",
      "w.assist.send": "Kirim",
      "w.assist.thinking": "Berpikir…",
      "w.assist.alarm": "Alarm diatur pukul {time}",
      "w.assist.empty": "Tanyakan apa saja ke Claude. Claude Code di komputer atau kunci API Anda yang menjawab.",
      "w.assist.finished": "{name} selesai",
      "s.assist.title": "Asisten",
      "s.assist.hint": "Widget Asisten mengobrol dengan Claude dari ponsel. Claude Code menjawab dengan paket Anda sendiri (alatnya tetap meminta izin di ponsel); kunci API dibayar per pemakaian. Kunci tetap di komputer ini dan hanya dikirim ke Anthropic.",
      "s.assist.backend": "Jawaban dari",
      "s.assist.code": "Claude Code di komputer ini (paket Anda)",
      "s.assist.api": "Kunci API Anthropic (bayar per pemakaian)",
      "s.assist.key": "Kunci API Anthropic",
      "s.assist.remove": "Hapus kunci tersimpan",
      "s.assist.model": "Model untuk kunci API",
      "s.assist.dir": "Folder kerja Claude Code (kosong: folder pribadi Anda)"
    },
    "catalog": {
      "Assistant": "Asisten",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Mengobrol dengan Claude dari ponsel, mengetik atau lewat mikrofon. Jawaban datang dari Claude Code di komputer ini (paket Anda) atau dari kunci API Anthropic, diganti di atas widget. Atur di Pengaturan › Umum › Asisten.",
      "Read the answers aloud": "Bacakan jawaban",
      "Say when a Claude Code session finishes": "Beri tahu saat sesi Claude Code selesai",
      "Speech language (empty: the phone's)": "Bahasa suara (kosong: bahasa ponsel)",
      "Offline speech recognition": "Pengenalan suara offline"
    }
  },
  "th": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "ล้าง",
      "w.assist.placeholder": "พิมพ์หรือแตะไมค์…",
      "w.assist.send": "ส่ง",
      "w.assist.thinking": "กำลังคิด…",
      "w.assist.alarm": "ตั้งปลุกเวลา {time} แล้ว",
      "w.assist.empty": "ถาม Claude ได้ทุกเรื่อง Claude Code บนคอมพิวเตอร์หรือคีย์ API ของคุณจะตอบ",
      "w.assist.finished": "{name} เสร็จแล้ว",
      "s.assist.title": "ผู้ช่วย",
      "s.assist.hint": "วิดเจ็ตผู้ช่วยแชตกับ Claude จากโทรศัพท์ Claude Code ตอบด้วยแพ็กเกจของคุณเอง (เครื่องมือยังขออนุญาตบนโทรศัพท์ตามปกติ) ส่วนคีย์ API คิดเงินตามการใช้งาน คีย์อยู่บนคอมพิวเตอร์เครื่องนี้และส่งไปที่ Anthropic เท่านั้น",
      "s.assist.backend": "คำตอบจาก",
      "s.assist.code": "Claude Code บนคอมพิวเตอร์เครื่องนี้ (แพ็กเกจของคุณ)",
      "s.assist.api": "คีย์ Anthropic API (จ่ายตามการใช้งาน)",
      "s.assist.key": "คีย์ Anthropic API",
      "s.assist.remove": "ลบคีย์ที่บันทึกไว้",
      "s.assist.model": "โมเดลสำหรับคีย์ API",
      "s.assist.dir": "โฟลเดอร์ที่ Claude Code ทำงาน (ว่าง: โฟลเดอร์ส่วนตัว)"
    },
    "catalog": {
      "Assistant": "ผู้ช่วย",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "แชตกับ Claude จากโทรศัพท์ด้วยการพิมพ์หรือไมค์ คำตอบมาจาก Claude Code บนคอมพิวเตอร์เครื่องนี้ (แพ็กเกจของคุณ) หรือคีย์ Anthropic API สลับได้ที่ด้านบนของวิดเจ็ต ตั้งค่าใน การตั้งค่า › ทั่วไป › ผู้ช่วย",
      "Read the answers aloud": "อ่านคำตอบออกเสียง",
      "Say when a Claude Code session finishes": "แจ้งเมื่อเซสชัน Claude Code เสร็จ",
      "Speech language (empty: the phone's)": "ภาษาเสียงพูด (ว่าง: ภาษาของโทรศัพท์)",
      "Offline speech recognition": "การจดจำเสียงแบบออฟไลน์"
    }
  },
  "uk": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Очистити",
      "w.assist.placeholder": "Напишіть або торкніться мікрофона…",
      "w.assist.send": "Надіслати",
      "w.assist.thinking": "Думаю…",
      "w.assist.alarm": "Будильник на {time} встановлено",
      "w.assist.empty": "Запитайте Claude про будь-що. Відповідає Claude Code на комп’ютері або ваш API-ключ.",
      "w.assist.finished": "{name}: готово",
      "s.assist.title": "Асистент",
      "s.assist.hint": "Віджет «Асистент» спілкується з Claude з телефона. Claude Code відповідає за вашим планом (його інструменти, як завжди, просять дозволу на телефоні); API-ключ оплачується за використання. Ключ лишається на цьому комп’ютері й надсилається лише до Anthropic.",
      "s.assist.backend": "Відповіді від",
      "s.assist.code": "Claude Code на цьому комп’ютері (ваш план)",
      "s.assist.api": "API-ключ Anthropic (оплата за використання)",
      "s.assist.key": "API-ключ Anthropic",
      "s.assist.remove": "Видалити збережений ключ",
      "s.assist.model": "Модель для API-ключа",
      "s.assist.dir": "Тека, де працює Claude Code (порожньо: домашня тека)"
    },
    "catalog": {
      "Assistant": "Асистент",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Спілкуйтеся з Claude з телефона текстом або голосом. Відповіді дає Claude Code на цьому комп’ютері (ваш план) або API-ключ Anthropic — перемикач угорі віджета. Налаштування: Налаштування › Загальні › Асистент.",
      "Read the answers aloud": "Читати відповіді вголос",
      "Say when a Claude Code session finishes": "Повідомляти, коли сеанс Claude Code завершено",
      "Speech language (empty: the phone's)": "Мова мовлення (порожньо: мова телефона)",
      "Offline speech recognition": "Розпізнавання мовлення офлайн"
    }
  },
  "hi": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "साफ़ करें",
      "w.assist.placeholder": "टाइप करें या माइक दबाएँ…",
      "w.assist.send": "भेजें",
      "w.assist.thinking": "सोच रहा है…",
      "w.assist.alarm": "{time} का अलार्म लगा दिया",
      "w.assist.empty": "Claude से कुछ भी पूछें। जवाब आपके कंप्यूटर का Claude Code या आपकी API कुंजी देगी।",
      "w.assist.finished": "{name} पूरा हुआ",
      "s.assist.title": "सहायक",
      "s.assist.hint": "सहायक विजेट फ़ोन से Claude से चैट करता है। Claude Code आपके अपने प्लान से जवाब देता है (उसके टूल हमेशा की तरह फ़ोन पर अनुमति माँगते हैं); API कुंजी का भुगतान उपयोग के हिसाब से होता है। कुंजी इसी कंप्यूटर पर रहती है और सिर्फ़ Anthropic को जाती है।",
      "s.assist.backend": "जवाब किससे",
      "s.assist.code": "इस कंप्यूटर पर Claude Code (आपका प्लान)",
      "s.assist.api": "Anthropic API कुंजी (उपयोग के हिसाब से भुगतान)",
      "s.assist.key": "Anthropic API कुंजी",
      "s.assist.remove": "सहेजी गई कुंजी हटाएँ",
      "s.assist.model": "API कुंजी के लिए मॉडल",
      "s.assist.dir": "वह फ़ोल्डर जिसमें Claude Code काम करे (खाली: आपका होम फ़ोल्डर)"
    },
    "catalog": {
      "Assistant": "सहायक",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "फ़ोन से टाइप करके या माइक से Claude से चैट करें। जवाब इस कंप्यूटर के Claude Code (आपका प्लान) या Anthropic API कुंजी से आते हैं, विजेट के ऊपर से बदलें। सेटिंग्स › सामान्य › सहायक में सेट करें।",
      "Read the answers aloud": "जवाब पढ़कर सुनाएँ",
      "Say when a Claude Code session finishes": "Claude Code सत्र पूरा होने पर बताएँ",
      "Speech language (empty: the phone's)": "बोली की भाषा (खाली: फ़ोन की भाषा)",
      "Offline speech recognition": "ऑफ़लाइन वाक् पहचान"
    }
  },
  "cs": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Vymazat",
      "w.assist.placeholder": "Pište nebo klepněte na mikrofon…",
      "w.assist.send": "Odeslat",
      "w.assist.thinking": "Přemýšlím…",
      "w.assist.alarm": "Budík nastaven na {time}",
      "w.assist.empty": "Zeptejte se Claude na cokoli. Odpoví Claude Code v počítači nebo váš klíč API.",
      "w.assist.finished": "{name} je hotovo",
      "s.assist.title": "Asistent",
      "s.assist.hint": "Widget Asistent chatuje s Claude z telefonu. Claude Code odpovídá v rámci vašeho plánu (jeho nástroje žádají o povolení na telefonu jako obvykle); klíč API se platí podle použití. Klíč zůstává v tomto počítači a jde jen do Anthropic.",
      "s.assist.backend": "Odpovědi od",
      "s.assist.code": "Claude Code v tomto počítači (váš plán)",
      "s.assist.api": "Klíč API Anthropic (platba podle použití)",
      "s.assist.key": "Klíč API Anthropic",
      "s.assist.remove": "Odebrat uložený klíč",
      "s.assist.model": "Model pro klíč API",
      "s.assist.dir": "Složka, ve které Claude Code pracuje (prázdné: domovská složka)"
    },
    "catalog": {
      "Assistant": "Asistent",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Chatujte s Claude z telefonu psaním nebo mikrofonem. Odpovědi přicházejí od Claude Code v tomto počítači (váš plán) nebo z klíče API Anthropic, přepínání nahoře ve widgetu. Nastavíte v Nastavení › Obecné › Asistent.",
      "Read the answers aloud": "Číst odpovědi nahlas",
      "Say when a Claude Code session finishes": "Oznámit dokončení relace Claude Code",
      "Speech language (empty: the phone's)": "Jazyk řeči (prázdné: jazyk telefonu)",
      "Offline speech recognition": "Rozpoznávání řeči offline"
    }
  },
  "fa": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "پاک کردن",
      "w.assist.placeholder": "بنویسید یا میکروفون را بزنید…",
      "w.assist.send": "ارسال",
      "w.assist.thinking": "در حال فکر…",
      "w.assist.alarm": "زنگ برای {time} تنظیم شد",
      "w.assist.empty": "هر چیزی از Claude بپرسید. Claude Code روی رایانه یا کلید API شما پاسخ می‌دهد.",
      "w.assist.finished": "{name} تمام شد",
      "s.assist.title": "دستیار",
      "s.assist.hint": "ویجت دستیار از روی گوشی با Claude گفتگو می‌کند. Claude Code با طرح خود شما پاسخ می‌دهد (ابزارهایش مثل همیشه روی گوشی اجازه می‌گیرند)؛ کلید API بر اساس مصرف هزینه دارد. کلید روی همین رایانه می‌ماند و فقط به Anthropic فرستاده می‌شود.",
      "s.assist.backend": "پاسخ‌ها از",
      "s.assist.code": "Claude Code روی این رایانه (طرح شما)",
      "s.assist.api": "کلید API Anthropic (پرداخت بر اساس مصرف)",
      "s.assist.key": "کلید API Anthropic",
      "s.assist.remove": "حذف کلید ذخیره‌شده",
      "s.assist.model": "مدل برای کلید API",
      "s.assist.dir": "پوشه‌ای که Claude Code در آن کار می‌کند (خالی: پوشه خانگی)"
    },
    "catalog": {
      "Assistant": "دستیار",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "از روی گوشی با نوشتن یا میکروفون با Claude گفتگو کنید. پاسخ‌ها از Claude Code روی این رایانه (طرح شما) یا کلید API Anthropic می‌آیند و بالای ویجت عوض می‌شوند. در تنظیمات › عمومی › دستیار تنظیم کنید.",
      "Read the answers aloud": "خواندن پاسخ‌ها با صدا",
      "Say when a Claude Code session finishes": "اعلام پایان یک جلسه Claude Code",
      "Speech language (empty: the phone's)": "زبان گفتار (خالی: زبان گوشی)",
      "Offline speech recognition": "تشخیص گفتار آفلاین"
    }
  },
  "ro": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "Șterge",
      "w.assist.placeholder": "Scrie sau atinge microfonul…",
      "w.assist.send": "Trimite",
      "w.assist.thinking": "Mă gândesc…",
      "w.assist.alarm": "Alarmă setată la {time}",
      "w.assist.empty": "Întreabă-l pe Claude orice. Răspunde Claude Code de pe computer sau cheia ta API.",
      "w.assist.finished": "{name} s-a terminat",
      "s.assist.title": "Asistent",
      "s.assist.hint": "Widgetul Asistent discută cu Claude de pe telefon. Claude Code răspunde cu planul tău (instrumentele lui cer permisiunea pe telefon ca de obicei); o cheie API se plătește după utilizare. Cheia rămâne pe acest computer și merge doar la Anthropic.",
      "s.assist.backend": "Răspunsuri de la",
      "s.assist.code": "Claude Code pe acest computer (planul tău)",
      "s.assist.api": "Cheie API Anthropic (plată după utilizare)",
      "s.assist.key": "Cheie API Anthropic",
      "s.assist.remove": "Elimină cheia salvată",
      "s.assist.model": "Model pentru cheia API",
      "s.assist.dir": "Dosarul în care lucrează Claude Code (gol: dosarul tău personal)"
    },
    "catalog": {
      "Assistant": "Asistent",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "Discută cu Claude de pe telefon, scriind sau cu microfonul. Răspunsurile vin de la Claude Code de pe acest computer (planul tău) sau de la o cheie API Anthropic, comutate sus în widget. Configurează în Setări › General › Asistent.",
      "Read the answers aloud": "Citește răspunsurile cu voce tare",
      "Say when a Claude Code session finishes": "Anunță când se termină o sesiune Claude Code",
      "Speech language (empty: the phone's)": "Limba vorbirii (gol: cea a telefonului)",
      "Offline speech recognition": "Recunoaștere vocală offline"
    }
  },
  "zh-Hant": {
    "strings": {
      "w.assist.title": "Claude",
      "w.assist.code": "Claude Code",
      "w.assist.api": "API",
      "w.assist.clear": "清除",
      "w.assist.placeholder": "輸入文字或點麥克風…",
      "w.assist.send": "傳送",
      "w.assist.thinking": "思考中…",
      "w.assist.alarm": "已設定 {time} 的鬧鐘",
      "w.assist.empty": "問 Claude 任何問題。由電腦上的 Claude Code 或你的 API 金鑰回答。",
      "w.assist.finished": "{name} 已完成",
      "s.assist.title": "助理",
      "s.assist.hint": "助理小工具讓你在手機上和 Claude 聊天。Claude Code 使用你自己的方案回答（它的工具照常在手機上請求許可）；API 金鑰依用量付費。金鑰留在這台電腦上，只傳送給 Anthropic。",
      "s.assist.backend": "回答來自",
      "s.assist.code": "這台電腦上的 Claude Code（你的方案）",
      "s.assist.api": "Anthropic API 金鑰（依用量付費）",
      "s.assist.key": "Anthropic API 金鑰",
      "s.assist.remove": "移除已儲存的金鑰",
      "s.assist.model": "API 金鑰使用的模型",
      "s.assist.dir": "Claude Code 的工作資料夾（留空：你的主資料夾）"
    },
    "catalog": {
      "Assistant": "助理",
      "Chat with Claude from the phone, by typing or with the mic. Answers come from Claude Code on this computer (your plan) or from an Anthropic API key, switched at the top of the widget. Set it up in Settings › General › Assistant.": "在手機上用文字或麥克風和 Claude 聊天。回答來自這台電腦上的 Claude Code（你的方案）或 Anthropic API 金鑰，在小工具頂部切換。在設定 › 一般 › 助理中設定。",
      "Read the answers aloud": "朗讀回答",
      "Say when a Claude Code session finishes": "Claude Code 工作階段完成時提示",
      "Speech language (empty: the phone's)": "語音語言（留空：手機的語言）",
      "Offline speech recognition": "離線語音辨識"
    }
  }
}));
