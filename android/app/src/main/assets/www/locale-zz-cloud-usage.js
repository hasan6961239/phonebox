'use strict';
// PhoneBox interface translations for the Cloud usage widget and its settings (hasan6961239 fork; CloudUsage.cs).
// Loads after locale-zz-night.js and uses its deep merge, like locale-zz-websites.js.
window.PhoneBoxLocaleData = Object.assign(pbNightMerge(window.PhoneBoxLocaleData || {}, {
  "en": {
    "strings": {
      "w.cloud.title": "Cloud usage",
      "w.cloud.workers": "Workers requests today",
      "w.cloud.minutes": "Build minutes",
      "w.cloud.sites": "Sites",
      "w.cloud.resets": "resets {when}",
      "w.cloud.noToken": "Add a Cloudflare or Netlify token in Settings › General › Cloud usage",
      "s.cloud.title": "Cloud usage (Cloudflare and Netlify)",
      "s.cloud.hint": "Read every 10 minutes while a Cloud usage widget is on a page. The tokens stay on this computer: they go only to Cloudflare and Netlify, never to the phone. Netlify has no API for its credits, so build minutes and sites are shown.",
      "s.cloud.cfToken": "Cloudflare API token (permission: Account Analytics: Read)",
      "s.cloud.cfAccount": "Cloudflare account ID (empty: the first account)",
      "s.cloud.cfLimit": "Workers requests a day (100,000 on the free plan)",
      "s.cloud.nfToken": "Netlify personal access token",
      "s.cloud.nfAccount": "Netlify team (empty: the first team)",
      "s.cloud.remove": "Remove the saved token"
    }
  },
  "ar": {
    "strings": {
      "w.cloud.title": "استهلاك السحابة",
      "w.cloud.workers": "طلبات Workers اليوم",
      "w.cloud.minutes": "دقائق البناء",
      "w.cloud.sites": "المواقع",
      "w.cloud.resets": "يتجدد {when}",
      "w.cloud.noToken": "أضف مفتاح Cloudflare أو Netlify من الإعدادات ← عام ← استهلاك السحابة",
      "s.cloud.title": "استهلاك السحابة (Cloudflare وNetlify)",
      "s.cloud.hint": "يُقرأ كل 10 دقائق ما دام ويدجت استهلاك السحابة في صفحة. المفاتيح تبقى على هذا الكمبيوتر: تُرسل إلى Cloudflare وNetlify فقط، ولا تصل إلى الجوال أبدًا. Netlify ما عندهاش واجهة للكريدت، فتظهر دقائق البناء والمواقع.",
      "s.cloud.cfToken": "مفتاح Cloudflare API (الصلاحية: Account Analytics: Read)",
      "s.cloud.cfAccount": "معرّف حساب Cloudflare (فارغ: أول حساب)",
      "s.cloud.cfLimit": "طلبات Workers في اليوم (100,000 في الخطة المجانية)",
      "s.cloud.nfToken": "مفتاح الوصول الشخصي في Netlify",
      "s.cloud.nfAccount": "فريق Netlify (فارغ: أول فريق)",
      "s.cloud.remove": "احذف المفتاح المحفوظ"
    },
    "catalog": {
      "Cloud usage": "استهلاك السحابة",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "طلبات Cloudflare Workers اليوم ودقائق البناء في Netlify، مقارنة بحدود خطتك. أضف المفاتيح من الإعدادات ← عام ← استهلاك السحابة."
    }
  },
  "tr": {
    "strings": {
      "w.cloud.title": "Bulut kullanımı",
      "w.cloud.workers": "Bugünkü Workers istekleri",
      "w.cloud.minutes": "Derleme dakikaları",
      "w.cloud.sites": "Siteler",
      "w.cloud.resets": "{when} sıfırlanır",
      "w.cloud.noToken": "Ayarlar › Genel › Bulut kullanımı bölümüne bir Cloudflare veya Netlify belirteci ekleyin",
      "s.cloud.title": "Bulut kullanımı (Cloudflare ve Netlify)",
      "s.cloud.hint": "Bir sayfada Bulut kullanımı widget'ı varken her 10 dakikada okunur. Belirteçler bu bilgisayarda kalır: yalnızca Cloudflare ve Netlify'a gider, telefona asla gitmez. Netlify'ın kredileri için bir API'si yok; derleme dakikaları ve siteler gösterilir.",
      "s.cloud.cfToken": "Cloudflare API belirteci (izin: Account Analytics: Read)",
      "s.cloud.cfAccount": "Cloudflare hesap kimliği (boş: ilk hesap)",
      "s.cloud.cfLimit": "Günlük Workers istekleri (ücretsiz planda 100.000)",
      "s.cloud.nfToken": "Netlify kişisel erişim belirteci",
      "s.cloud.nfAccount": "Netlify ekibi (boş: ilk ekip)",
      "s.cloud.remove": "Kayıtlı belirteci kaldır"
    },
    "catalog": {
      "Cloud usage": "Bulut kullanımı",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Bugünkü Cloudflare Workers istekleri ve Netlify derleme dakikaları, planınızın sınırlarına göre. Belirteçleri Ayarlar › Genel › Bulut kullanımı bölümüne ekleyin."
    }
  },
  "de": {
    "strings": {
      "w.cloud.title": "Cloud-Nutzung",
      "w.cloud.workers": "Workers-Anfragen heute",
      "w.cloud.minutes": "Build-Minuten",
      "w.cloud.sites": "Websites",
      "w.cloud.resets": "setzt {when} zurück",
      "w.cloud.noToken": "Fügen Sie unter Einstellungen › Allgemein › Cloud-Nutzung ein Cloudflare- oder Netlify-Token hinzu",
      "s.cloud.title": "Cloud-Nutzung (Cloudflare und Netlify)",
      "s.cloud.hint": "Wird alle 10 Minuten gelesen, solange ein Cloud-Nutzung-Widget auf einer Seite ist. Die Tokens bleiben auf diesem Computer: Sie gehen nur an Cloudflare und Netlify, nie an das Telefon. Netlify bietet keine API für seine Credits, daher werden Build-Minuten und Websites gezeigt.",
      "s.cloud.cfToken": "Cloudflare-API-Token (Berechtigung: Account Analytics: Read)",
      "s.cloud.cfAccount": "Cloudflare-Konto-ID (leer: das erste Konto)",
      "s.cloud.cfLimit": "Workers-Anfragen pro Tag (100.000 im Free-Plan)",
      "s.cloud.nfToken": "Netlify-Zugriffstoken",
      "s.cloud.nfAccount": "Netlify-Team (leer: das erste Team)",
      "s.cloud.remove": "Gespeichertes Token entfernen"
    },
    "catalog": {
      "Cloud usage": "Cloud-Nutzung",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Cloudflare-Workers-Anfragen heute und Netlify-Build-Minuten im Verhältnis zu den Limits Ihres Plans. Tokens unter Einstellungen › Allgemein › Cloud-Nutzung hinzufügen."
    }
  },
  "fr": {
    "strings": {
      "w.cloud.title": "Utilisation du cloud",
      "w.cloud.workers": "Requêtes Workers aujourd’hui",
      "w.cloud.minutes": "Minutes de build",
      "w.cloud.sites": "Sites",
      "w.cloud.resets": "réinitialisé {when}",
      "w.cloud.noToken": "Ajoutez un jeton Cloudflare ou Netlify dans Réglages › Général › Utilisation du cloud",
      "s.cloud.title": "Utilisation du cloud (Cloudflare et Netlify)",
      "s.cloud.hint": "Lu toutes les 10 minutes tant qu’un widget Utilisation du cloud est sur une page. Les jetons restent sur cet ordinateur : ils ne vont qu’à Cloudflare et Netlify, jamais au téléphone. Netlify n’a pas d’API pour ses crédits : les minutes de build et les sites sont affichés.",
      "s.cloud.cfToken": "Jeton d’API Cloudflare (autorisation : Account Analytics: Read)",
      "s.cloud.cfAccount": "ID de compte Cloudflare (vide : le premier compte)",
      "s.cloud.cfLimit": "Requêtes Workers par jour (100 000 avec l’offre gratuite)",
      "s.cloud.nfToken": "Jeton d’accès personnel Netlify",
      "s.cloud.nfAccount": "Équipe Netlify (vide : la première équipe)",
      "s.cloud.remove": "Supprimer le jeton enregistré"
    },
    "catalog": {
      "Cloud usage": "Utilisation du cloud",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Les requêtes Cloudflare Workers du jour et les minutes de build Netlify, par rapport aux limites de votre offre. Ajoutez les jetons dans Réglages › Général › Utilisation du cloud."
    }
  },
  "es": {
    "strings": {
      "w.cloud.title": "Uso de la nube",
      "w.cloud.workers": "Solicitudes de Workers hoy",
      "w.cloud.minutes": "Minutos de compilación",
      "w.cloud.sites": "Sitios",
      "w.cloud.resets": "se reinicia {when}",
      "w.cloud.noToken": "Añade un token de Cloudflare o Netlify en Ajustes › General › Uso de la nube",
      "s.cloud.title": "Uso de la nube (Cloudflare y Netlify)",
      "s.cloud.hint": "Se lee cada 10 minutos mientras haya un widget Uso de la nube en una página. Los tokens se quedan en este ordenador: solo van a Cloudflare y Netlify, nunca al teléfono. Netlify no tiene API para sus créditos, así que se muestran los minutos de compilación y los sitios.",
      "s.cloud.cfToken": "Token de API de Cloudflare (permiso: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID de cuenta de Cloudflare (vacío: la primera cuenta)",
      "s.cloud.cfLimit": "Solicitudes de Workers al día (100.000 en el plan gratuito)",
      "s.cloud.nfToken": "Token de acceso personal de Netlify",
      "s.cloud.nfAccount": "Equipo de Netlify (vacío: el primer equipo)",
      "s.cloud.remove": "Quitar el token guardado"
    },
    "catalog": {
      "Cloud usage": "Uso de la nube",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Solicitudes de Cloudflare Workers de hoy y minutos de compilación de Netlify, frente a los límites de tu plan. Añade los tokens en Ajustes › General › Uso de la nube."
    }
  },
  "it": {
    "strings": {
      "w.cloud.title": "Uso del cloud",
      "w.cloud.workers": "Richieste Workers oggi",
      "w.cloud.minutes": "Minuti di build",
      "w.cloud.sites": "Siti",
      "w.cloud.resets": "si azzera {when}",
      "w.cloud.noToken": "Aggiungi un token Cloudflare o Netlify in Impostazioni › Generali › Uso del cloud",
      "s.cloud.title": "Uso del cloud (Cloudflare e Netlify)",
      "s.cloud.hint": "Letto ogni 10 minuti finché un widget Uso del cloud è su una pagina. I token restano su questo computer: vanno solo a Cloudflare e Netlify, mai al telefono. Netlify non ha un’API per i crediti, quindi vengono mostrati minuti di build e siti.",
      "s.cloud.cfToken": "Token API Cloudflare (permesso: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID account Cloudflare (vuoto: il primo account)",
      "s.cloud.cfLimit": "Richieste Workers al giorno (100.000 nel piano gratuito)",
      "s.cloud.nfToken": "Token di accesso personale Netlify",
      "s.cloud.nfAccount": "Team Netlify (vuoto: il primo team)",
      "s.cloud.remove": "Rimuovi il token salvato"
    },
    "catalog": {
      "Cloud usage": "Uso del cloud",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Le richieste Cloudflare Workers di oggi e i minuti di build Netlify, rispetto ai limiti del tuo piano. Aggiungi i token in Impostazioni › Generali › Uso del cloud."
    }
  },
  "pt": {
    "strings": {
      "w.cloud.title": "Uso da nuvem",
      "w.cloud.workers": "Pedidos Workers hoje",
      "w.cloud.minutes": "Minutos de compilação",
      "w.cloud.sites": "Sites",
      "w.cloud.resets": "reinicia {when}",
      "w.cloud.noToken": "Adicione um token Cloudflare ou Netlify em Definições › Geral › Uso da nuvem",
      "s.cloud.title": "Uso da nuvem (Cloudflare e Netlify)",
      "s.cloud.hint": "Lido a cada 10 minutos enquanto houver um widget Uso da nuvem numa página. Os tokens ficam neste computador: vão só para a Cloudflare e a Netlify, nunca para o telefone. A Netlify não tem API para os créditos, por isso mostram-se os minutos de compilação e os sites.",
      "s.cloud.cfToken": "Token de API Cloudflare (permissão: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID da conta Cloudflare (vazio: a primeira conta)",
      "s.cloud.cfLimit": "Pedidos Workers por dia (100 000 no plano gratuito)",
      "s.cloud.nfToken": "Token de acesso pessoal Netlify",
      "s.cloud.nfAccount": "Equipa Netlify (vazio: a primeira equipa)",
      "s.cloud.remove": "Remover o token guardado"
    },
    "catalog": {
      "Cloud usage": "Uso da nuvem",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Os pedidos Cloudflare Workers de hoje e os minutos de compilação Netlify, face aos limites do seu plano. Adicione os tokens em Definições › Geral › Uso da nuvem."
    }
  },
  "pt-BR": {
    "strings": {
      "w.cloud.title": "Uso da nuvem",
      "w.cloud.workers": "Solicitações Workers hoje",
      "w.cloud.minutes": "Minutos de build",
      "w.cloud.sites": "Sites",
      "w.cloud.resets": "reinicia {when}",
      "w.cloud.noToken": "Adicione um token do Cloudflare ou da Netlify em Configurações › Geral › Uso da nuvem",
      "s.cloud.title": "Uso da nuvem (Cloudflare e Netlify)",
      "s.cloud.hint": "Lido a cada 10 minutos enquanto houver um widget Uso da nuvem em uma página. Os tokens ficam neste computador: vão só para o Cloudflare e a Netlify, nunca para o celular. A Netlify não tem API para os créditos, então são mostrados os minutos de build e os sites.",
      "s.cloud.cfToken": "Token de API do Cloudflare (permissão: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID da conta Cloudflare (vazio: a primeira conta)",
      "s.cloud.cfLimit": "Solicitações Workers por dia (100.000 no plano gratuito)",
      "s.cloud.nfToken": "Token de acesso pessoal da Netlify",
      "s.cloud.nfAccount": "Equipe da Netlify (vazio: a primeira equipe)",
      "s.cloud.remove": "Remover o token salvo"
    },
    "catalog": {
      "Cloud usage": "Uso da nuvem",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "As solicitações do Cloudflare Workers de hoje e os minutos de build da Netlify, em relação aos limites do seu plano. Adicione os tokens em Configurações › Geral › Uso da nuvem."
    }
  },
  "nl": {
    "strings": {
      "w.cloud.title": "Cloudgebruik",
      "w.cloud.workers": "Workers-verzoeken vandaag",
      "w.cloud.minutes": "Buildminuten",
      "w.cloud.sites": "Sites",
      "w.cloud.resets": "reset {when}",
      "w.cloud.noToken": "Voeg een Cloudflare- of Netlify-token toe in Instellingen › Algemeen › Cloudgebruik",
      "s.cloud.title": "Cloudgebruik (Cloudflare en Netlify)",
      "s.cloud.hint": "Elke 10 minuten gelezen zolang er een Cloudgebruik-widget op een pagina staat. De tokens blijven op deze computer: ze gaan alleen naar Cloudflare en Netlify, nooit naar de telefoon. Netlify heeft geen API voor zijn credits, dus buildminuten en sites worden getoond.",
      "s.cloud.cfToken": "Cloudflare-API-token (recht: Account Analytics: Read)",
      "s.cloud.cfAccount": "Cloudflare-account-ID (leeg: het eerste account)",
      "s.cloud.cfLimit": "Workers-verzoeken per dag (100.000 bij het gratis plan)",
      "s.cloud.nfToken": "Persoonlijk Netlify-toegangstoken",
      "s.cloud.nfAccount": "Netlify-team (leeg: het eerste team)",
      "s.cloud.remove": "Opgeslagen token verwijderen"
    },
    "catalog": {
      "Cloud usage": "Cloudgebruik",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "De Cloudflare Workers-verzoeken van vandaag en de Netlify-buildminuten, ten opzichte van de limieten van je plan. Voeg de tokens toe in Instellingen › Algemeen › Cloudgebruik."
    }
  },
  "pl": {
    "strings": {
      "w.cloud.title": "Użycie chmury",
      "w.cloud.workers": "Żądania Workers dzisiaj",
      "w.cloud.minutes": "Minuty budowania",
      "w.cloud.sites": "Witryny",
      "w.cloud.resets": "reset {when}",
      "w.cloud.noToken": "Dodaj token Cloudflare lub Netlify w Ustawienia › Ogólne › Użycie chmury",
      "s.cloud.title": "Użycie chmury (Cloudflare i Netlify)",
      "s.cloud.hint": "Odczytywane co 10 minut, gdy widżet Użycie chmury jest na stronie. Tokeny zostają na tym komputerze: trafiają tylko do Cloudflare i Netlify, nigdy na telefon. Netlify nie ma API dla kredytów, więc pokazywane są minuty budowania i witryny.",
      "s.cloud.cfToken": "Token API Cloudflare (uprawnienie: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID konta Cloudflare (puste: pierwsze konto)",
      "s.cloud.cfLimit": "Żądania Workers dziennie (100 000 w planie darmowym)",
      "s.cloud.nfToken": "Osobisty token dostępu Netlify",
      "s.cloud.nfAccount": "Zespół Netlify (puste: pierwszy zespół)",
      "s.cloud.remove": "Usuń zapisany token"
    },
    "catalog": {
      "Cloud usage": "Użycie chmury",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Dzisiejsze żądania Cloudflare Workers i minuty budowania Netlify w stosunku do limitów planu. Dodaj tokeny w Ustawienia › Ogólne › Użycie chmury."
    }
  },
  "ru": {
    "strings": {
      "w.cloud.title": "Облачные ресурсы",
      "w.cloud.workers": "Запросы Workers сегодня",
      "w.cloud.minutes": "Минуты сборки",
      "w.cloud.sites": "Сайты",
      "w.cloud.resets": "сброс {when}",
      "w.cloud.noToken": "Добавьте токен Cloudflare или Netlify в Настройки › Общие › Облачные ресурсы",
      "s.cloud.title": "Облачные ресурсы (Cloudflare и Netlify)",
      "s.cloud.hint": "Читается каждые 10 минут, пока виджет «Облачные ресурсы» есть на странице. Токены остаются на этом компьютере: уходят только в Cloudflare и Netlify и никогда на телефон. У Netlify нет API для кредитов, поэтому показываются минуты сборки и сайты.",
      "s.cloud.cfToken": "Токен API Cloudflare (право: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID аккаунта Cloudflare (пусто: первый аккаунт)",
      "s.cloud.cfLimit": "Запросов Workers в день (100 000 на бесплатном плане)",
      "s.cloud.nfToken": "Личный токен доступа Netlify",
      "s.cloud.nfAccount": "Команда Netlify (пусто: первая команда)",
      "s.cloud.remove": "Удалить сохранённый токен"
    },
    "catalog": {
      "Cloud usage": "Облачные ресурсы",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Запросы Cloudflare Workers за сегодня и минуты сборки Netlify относительно лимитов тарифа. Добавьте токены в Настройки › Общие › Облачные ресурсы."
    }
  },
  "el": {
    "strings": {
      "w.cloud.title": "Χρήση cloud",
      "w.cloud.workers": "Αιτήματα Workers σήμερα",
      "w.cloud.minutes": "Λεπτά build",
      "w.cloud.sites": "Ιστότοποι",
      "w.cloud.resets": "μηδενίζεται {when}",
      "w.cloud.noToken": "Προσθέστε ένα token Cloudflare ή Netlify στις Ρυθμίσεις › Γενικά › Χρήση cloud",
      "s.cloud.title": "Χρήση cloud (Cloudflare και Netlify)",
      "s.cloud.hint": "Διαβάζεται κάθε 10 λεπτά όσο υπάρχει widget Χρήση cloud σε μια σελίδα. Τα token μένουν σε αυτόν τον υπολογιστή: πηγαίνουν μόνο στο Cloudflare και στο Netlify, ποτέ στο τηλέφωνο. Το Netlify δεν έχει API για τα credits του, οπότε εμφανίζονται λεπτά build και ιστότοποι.",
      "s.cloud.cfToken": "Token API Cloudflare (δικαίωμα: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID λογαριασμού Cloudflare (κενό: ο πρώτος λογαριασμός)",
      "s.cloud.cfLimit": "Αιτήματα Workers την ημέρα (100.000 στο δωρεάν πρόγραμμα)",
      "s.cloud.nfToken": "Προσωπικό token πρόσβασης Netlify",
      "s.cloud.nfAccount": "Ομάδα Netlify (κενό: η πρώτη ομάδα)",
      "s.cloud.remove": "Αφαίρεση του αποθηκευμένου token"
    },
    "catalog": {
      "Cloud usage": "Χρήση cloud",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Τα σημερινά αιτήματα Cloudflare Workers και τα λεπτά build του Netlify, σε σχέση με τα όρια του προγράμματός σας. Προσθέστε τα token στις Ρυθμίσεις › Γενικά › Χρήση cloud."
    }
  },
  "vi": {
    "strings": {
      "w.cloud.title": "Mức dùng đám mây",
      "w.cloud.workers": "Yêu cầu Workers hôm nay",
      "w.cloud.minutes": "Phút build",
      "w.cloud.sites": "Trang web",
      "w.cloud.resets": "đặt lại {when}",
      "w.cloud.noToken": "Thêm token Cloudflare hoặc Netlify trong Cài đặt › Chung › Mức dùng đám mây",
      "s.cloud.title": "Mức dùng đám mây (Cloudflare và Netlify)",
      "s.cloud.hint": "Được đọc mỗi 10 phút khi có widget Mức dùng đám mây trên một trang. Token ở lại máy tính này: chỉ gửi tới Cloudflare và Netlify, không bao giờ tới điện thoại. Netlify không có API cho tín dụng, nên hiển thị phút build và trang web.",
      "s.cloud.cfToken": "Token API Cloudflare (quyền: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID tài khoản Cloudflare (trống: tài khoản đầu tiên)",
      "s.cloud.cfLimit": "Yêu cầu Workers mỗi ngày (100.000 ở gói miễn phí)",
      "s.cloud.nfToken": "Token truy cập cá nhân Netlify",
      "s.cloud.nfAccount": "Nhóm Netlify (trống: nhóm đầu tiên)",
      "s.cloud.remove": "Xóa token đã lưu"
    },
    "catalog": {
      "Cloud usage": "Mức dùng đám mây",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Yêu cầu Cloudflare Workers hôm nay và phút build Netlify so với giới hạn gói của bạn. Thêm token trong Cài đặt › Chung › Mức dùng đám mây."
    }
  },
  "zh": {
    "strings": {
      "w.cloud.title": "云用量",
      "w.cloud.workers": "今日 Workers 请求",
      "w.cloud.minutes": "构建分钟数",
      "w.cloud.sites": "站点",
      "w.cloud.resets": "{when} 重置",
      "w.cloud.noToken": "请在设置 › 通用 › 云用量中添加 Cloudflare 或 Netlify 令牌",
      "s.cloud.title": "云用量（Cloudflare 和 Netlify）",
      "s.cloud.hint": "页面上有云用量小组件时每 10 分钟读取一次。令牌留在这台电脑上：只发送给 Cloudflare 和 Netlify，绝不发送到手机。Netlify 没有额度的 API，因此显示构建分钟数和站点。",
      "s.cloud.cfToken": "Cloudflare API 令牌（权限：Account Analytics: Read）",
      "s.cloud.cfAccount": "Cloudflare 账户 ID（留空：第一个账户）",
      "s.cloud.cfLimit": "每日 Workers 请求数（免费计划为 100,000）",
      "s.cloud.nfToken": "Netlify 个人访问令牌",
      "s.cloud.nfAccount": "Netlify 团队（留空：第一个团队）",
      "s.cloud.remove": "删除已保存的令牌"
    },
    "catalog": {
      "Cloud usage": "云用量",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "今日 Cloudflare Workers 请求数和 Netlify 构建分钟数，对照你的计划限额。请在设置 › 通用 › 云用量中添加令牌。"
    }
  },
  "ja": {
    "strings": {
      "w.cloud.title": "クラウド使用量",
      "w.cloud.workers": "今日の Workers リクエスト",
      "w.cloud.minutes": "ビルド時間（分）",
      "w.cloud.sites": "サイト",
      "w.cloud.resets": "{when} にリセット",
      "w.cloud.noToken": "設定 › 一般 › クラウド使用量 で Cloudflare または Netlify のトークンを追加してください",
      "s.cloud.title": "クラウド使用量（Cloudflare と Netlify）",
      "s.cloud.hint": "クラウド使用量ウィジェットがページにある間、10 分ごとに読み取ります。トークンはこのコンピューターに残り、Cloudflare と Netlify にだけ送られ、スマホには送られません。Netlify にはクレジットの API がないため、ビルド時間とサイトを表示します。",
      "s.cloud.cfToken": "Cloudflare API トークン（権限: Account Analytics: Read）",
      "s.cloud.cfAccount": "Cloudflare アカウント ID（空欄: 最初のアカウント）",
      "s.cloud.cfLimit": "1 日の Workers リクエスト数（無料プランは 100,000）",
      "s.cloud.nfToken": "Netlify パーソナルアクセストークン",
      "s.cloud.nfAccount": "Netlify チーム（空欄: 最初のチーム）",
      "s.cloud.remove": "保存したトークンを削除"
    },
    "catalog": {
      "Cloud usage": "クラウド使用量",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "今日の Cloudflare Workers リクエストと Netlify のビルド時間を、プランの上限と比べて表示します。トークンは 設定 › 一般 › クラウド使用量 で追加します。"
    }
  },
  "ko": {
    "strings": {
      "w.cloud.title": "클라우드 사용량",
      "w.cloud.workers": "오늘 Workers 요청",
      "w.cloud.minutes": "빌드 시간(분)",
      "w.cloud.sites": "사이트",
      "w.cloud.resets": "{when} 초기화",
      "w.cloud.noToken": "설정 › 일반 › 클라우드 사용량에서 Cloudflare 또는 Netlify 토큰을 추가하세요",
      "s.cloud.title": "클라우드 사용량(Cloudflare 및 Netlify)",
      "s.cloud.hint": "페이지에 클라우드 사용량 위젯이 있는 동안 10분마다 읽습니다. 토큰은 이 컴퓨터에 남고 Cloudflare와 Netlify로만 전송되며 휴대폰으로는 절대 가지 않습니다. Netlify에는 크레딧 API가 없어 빌드 시간과 사이트를 표시합니다.",
      "s.cloud.cfToken": "Cloudflare API 토큰(권한: Account Analytics: Read)",
      "s.cloud.cfAccount": "Cloudflare 계정 ID(비우면 첫 번째 계정)",
      "s.cloud.cfLimit": "하루 Workers 요청 수(무료 요금제 100,000)",
      "s.cloud.nfToken": "Netlify 개인 액세스 토큰",
      "s.cloud.nfAccount": "Netlify 팀(비우면 첫 번째 팀)",
      "s.cloud.remove": "저장된 토큰 삭제"
    },
    "catalog": {
      "Cloud usage": "클라우드 사용량",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "오늘의 Cloudflare Workers 요청과 Netlify 빌드 시간을 요금제 한도와 비교해 보여 줍니다. 설정 › 일반 › 클라우드 사용량에서 토큰을 추가하세요."
    }
  },
  "id": {
    "strings": {
      "w.cloud.title": "Penggunaan cloud",
      "w.cloud.workers": "Permintaan Workers hari ini",
      "w.cloud.minutes": "Menit build",
      "w.cloud.sites": "Situs",
      "w.cloud.resets": "direset {when}",
      "w.cloud.noToken": "Tambahkan token Cloudflare atau Netlify di Pengaturan › Umum › Penggunaan cloud",
      "s.cloud.title": "Penggunaan cloud (Cloudflare dan Netlify)",
      "s.cloud.hint": "Dibaca setiap 10 menit selama widget Penggunaan cloud ada di halaman. Token tetap di komputer ini: hanya dikirim ke Cloudflare dan Netlify, tidak pernah ke ponsel. Netlify tidak punya API untuk kreditnya, jadi menit build dan situs yang ditampilkan.",
      "s.cloud.cfToken": "Token API Cloudflare (izin: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID akun Cloudflare (kosong: akun pertama)",
      "s.cloud.cfLimit": "Permintaan Workers per hari (100.000 pada paket gratis)",
      "s.cloud.nfToken": "Token akses pribadi Netlify",
      "s.cloud.nfAccount": "Tim Netlify (kosong: tim pertama)",
      "s.cloud.remove": "Hapus token tersimpan"
    },
    "catalog": {
      "Cloud usage": "Penggunaan cloud",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Permintaan Cloudflare Workers hari ini dan menit build Netlify dibandingkan batas paket Anda. Tambahkan token di Pengaturan › Umum › Penggunaan cloud."
    }
  },
  "th": {
    "strings": {
      "w.cloud.title": "การใช้งานคลาวด์",
      "w.cloud.workers": "คำขอ Workers วันนี้",
      "w.cloud.minutes": "นาทีการบิลด์",
      "w.cloud.sites": "เว็บไซต์",
      "w.cloud.resets": "รีเซ็ต {when}",
      "w.cloud.noToken": "เพิ่มโทเค็น Cloudflare หรือ Netlify ใน การตั้งค่า › ทั่วไป › การใช้งานคลาวด์",
      "s.cloud.title": "การใช้งานคลาวด์ (Cloudflare และ Netlify)",
      "s.cloud.hint": "อ่านทุก 10 นาทีขณะที่มีวิดเจ็ตการใช้งานคลาวด์อยู่บนหน้า โทเค็นอยู่บนคอมพิวเตอร์เครื่องนี้ ส่งไปที่ Cloudflare และ Netlify เท่านั้น ไม่ส่งไปที่โทรศัพท์ Netlify ไม่มี API สำหรับเครดิต จึงแสดงนาทีการบิลด์และเว็บไซต์",
      "s.cloud.cfToken": "โทเค็น API ของ Cloudflare (สิทธิ์: Account Analytics: Read)",
      "s.cloud.cfAccount": "รหัสบัญชี Cloudflare (ว่าง: บัญชีแรก)",
      "s.cloud.cfLimit": "คำขอ Workers ต่อวัน (100,000 ในแพ็กเกจฟรี)",
      "s.cloud.nfToken": "โทเค็นการเข้าถึงส่วนตัวของ Netlify",
      "s.cloud.nfAccount": "ทีม Netlify (ว่าง: ทีมแรก)",
      "s.cloud.remove": "ลบโทเค็นที่บันทึกไว้"
    },
    "catalog": {
      "Cloud usage": "การใช้งานคลาวด์",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "คำขอ Cloudflare Workers วันนี้และนาทีการบิลด์ของ Netlify เทียบกับขีดจำกัดของแพ็กเกจ เพิ่มโทเค็นใน การตั้งค่า › ทั่วไป › การใช้งานคลาวด์"
    }
  },
  "uk": {
    "strings": {
      "w.cloud.title": "Використання хмари",
      "w.cloud.workers": "Запити Workers сьогодні",
      "w.cloud.minutes": "Хвилини збірки",
      "w.cloud.sites": "Сайти",
      "w.cloud.resets": "скидання {when}",
      "w.cloud.noToken": "Додайте токен Cloudflare або Netlify у Налаштування › Загальні › Використання хмари",
      "s.cloud.title": "Використання хмари (Cloudflare і Netlify)",
      "s.cloud.hint": "Читається кожні 10 хвилин, поки віджет «Використання хмари» є на сторінці. Токени лишаються на цьому комп’ютері: надсилаються лише до Cloudflare і Netlify, ніколи на телефон. Netlify не має API для кредитів, тому показуються хвилини збірки та сайти.",
      "s.cloud.cfToken": "Токен API Cloudflare (дозвіл: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID облікового запису Cloudflare (порожньо: перший)",
      "s.cloud.cfLimit": "Запитів Workers на день (100 000 у безкоштовному плані)",
      "s.cloud.nfToken": "Особистий токен доступу Netlify",
      "s.cloud.nfAccount": "Команда Netlify (порожньо: перша команда)",
      "s.cloud.remove": "Видалити збережений токен"
    },
    "catalog": {
      "Cloud usage": "Використання хмари",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Сьогоднішні запити Cloudflare Workers і хвилини збірки Netlify відносно лімітів вашого плану. Додайте токени в Налаштування › Загальні › Використання хмари."
    }
  },
  "hi": {
    "strings": {
      "w.cloud.title": "क्लाउड उपयोग",
      "w.cloud.workers": "आज के Workers अनुरोध",
      "w.cloud.minutes": "बिल्ड मिनट",
      "w.cloud.sites": "साइटें",
      "w.cloud.resets": "{when} रीसेट",
      "w.cloud.noToken": "सेटिंग्स › सामान्य › क्लाउड उपयोग में Cloudflare या Netlify टोकन जोड़ें",
      "s.cloud.title": "क्लाउड उपयोग (Cloudflare और Netlify)",
      "s.cloud.hint": "जब तक किसी पेज पर क्लाउड उपयोग विजेट है, हर 10 मिनट में पढ़ा जाता है। टोकन इसी कंप्यूटर पर रहते हैं: सिर्फ़ Cloudflare और Netlify को जाते हैं, फ़ोन पर कभी नहीं। Netlify के क्रेडिट का कोई API नहीं है, इसलिए बिल्ड मिनट और साइटें दिखती हैं।",
      "s.cloud.cfToken": "Cloudflare API टोकन (अनुमति: Account Analytics: Read)",
      "s.cloud.cfAccount": "Cloudflare खाता ID (खाली: पहला खाता)",
      "s.cloud.cfLimit": "प्रतिदिन Workers अनुरोध (मुफ़्त प्लान में 100,000)",
      "s.cloud.nfToken": "Netlify व्यक्तिगत एक्सेस टोकन",
      "s.cloud.nfAccount": "Netlify टीम (खाली: पहली टीम)",
      "s.cloud.remove": "सहेजा गया टोकन हटाएँ"
    },
    "catalog": {
      "Cloud usage": "क्लाउड उपयोग",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "आज के Cloudflare Workers अनुरोध और Netlify बिल्ड मिनट, आपके प्लान की सीमाओं के सामने। टोकन सेटिंग्स › सामान्य › क्लाउड उपयोग में जोड़ें।"
    }
  },
  "cs": {
    "strings": {
      "w.cloud.title": "Využití cloudu",
      "w.cloud.workers": "Dnešní požadavky Workers",
      "w.cloud.minutes": "Minuty sestavení",
      "w.cloud.sites": "Weby",
      "w.cloud.resets": "vynuluje se {when}",
      "w.cloud.noToken": "Přidejte token Cloudflare nebo Netlify v Nastavení › Obecné › Využití cloudu",
      "s.cloud.title": "Využití cloudu (Cloudflare a Netlify)",
      "s.cloud.hint": "Čte se každých 10 minut, dokud je na stránce widget Využití cloudu. Tokeny zůstávají v tomto počítači: jdou jen do Cloudflare a Netlify, nikdy do telefonu. Netlify nemá API pro kredity, proto se zobrazují minuty sestavení a weby.",
      "s.cloud.cfToken": "API token Cloudflare (oprávnění: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID účtu Cloudflare (prázdné: první účet)",
      "s.cloud.cfLimit": "Požadavky Workers za den (100 000 v bezplatném plánu)",
      "s.cloud.nfToken": "Osobní přístupový token Netlify",
      "s.cloud.nfAccount": "Tým Netlify (prázdné: první tým)",
      "s.cloud.remove": "Odebrat uložený token"
    },
    "catalog": {
      "Cloud usage": "Využití cloudu",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Dnešní požadavky Cloudflare Workers a minuty sestavení Netlify vůči limitům vašeho plánu. Tokeny přidáte v Nastavení › Obecné › Využití cloudu."
    }
  },
  "fa": {
    "strings": {
      "w.cloud.title": "مصرف ابری",
      "w.cloud.workers": "درخواست‌های Workers امروز",
      "w.cloud.minutes": "دقیقه‌های ساخت",
      "w.cloud.sites": "سایت‌ها",
      "w.cloud.resets": "بازنشانی {when}",
      "w.cloud.noToken": "در تنظیمات › عمومی › مصرف ابری یک توکن Cloudflare یا Netlify اضافه کنید",
      "s.cloud.title": "مصرف ابری (Cloudflare و Netlify)",
      "s.cloud.hint": "تا وقتی ویجت مصرف ابری در صفحه‌ای باشد، هر ۱۰ دقیقه خوانده می‌شود. توکن‌ها روی همین رایانه می‌مانند: فقط به Cloudflare و Netlify فرستاده می‌شوند و هرگز به گوشی نمی‌رسند. Netlify برای اعتبارها API ندارد، پس دقیقه‌های ساخت و سایت‌ها نشان داده می‌شوند.",
      "s.cloud.cfToken": "توکن API کلادفلر (مجوز: Account Analytics: Read)",
      "s.cloud.cfAccount": "شناسه حساب Cloudflare (خالی: اولین حساب)",
      "s.cloud.cfLimit": "درخواست‌های Workers در روز (۱۰۰٬۰۰۰ در طرح رایگان)",
      "s.cloud.nfToken": "توکن دسترسی شخصی Netlify",
      "s.cloud.nfAccount": "تیم Netlify (خالی: اولین تیم)",
      "s.cloud.remove": "حذف توکن ذخیره‌شده"
    },
    "catalog": {
      "Cloud usage": "مصرف ابری",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "درخواست‌های امروز Cloudflare Workers و دقیقه‌های ساخت Netlify در برابر محدودیت‌های طرح شما. توکن‌ها را در تنظیمات › عمومی › مصرف ابری اضافه کنید."
    }
  },
  "ro": {
    "strings": {
      "w.cloud.title": "Utilizare cloud",
      "w.cloud.workers": "Cereri Workers azi",
      "w.cloud.minutes": "Minute de build",
      "w.cloud.sites": "Site-uri",
      "w.cloud.resets": "se resetează {when}",
      "w.cloud.noToken": "Adaugă un token Cloudflare sau Netlify în Setări › General › Utilizare cloud",
      "s.cloud.title": "Utilizare cloud (Cloudflare și Netlify)",
      "s.cloud.hint": "Se citește la fiecare 10 minute cât timp un widget Utilizare cloud e pe o pagină. Tokenurile rămân pe acest computer: merg doar la Cloudflare și Netlify, niciodată la telefon. Netlify nu are API pentru credite, așa că se afișează minutele de build și site-urile.",
      "s.cloud.cfToken": "Token API Cloudflare (permisiune: Account Analytics: Read)",
      "s.cloud.cfAccount": "ID cont Cloudflare (gol: primul cont)",
      "s.cloud.cfLimit": "Cereri Workers pe zi (100.000 în planul gratuit)",
      "s.cloud.nfToken": "Token de acces personal Netlify",
      "s.cloud.nfAccount": "Echipa Netlify (gol: prima echipă)",
      "s.cloud.remove": "Elimină tokenul salvat"
    },
    "catalog": {
      "Cloud usage": "Utilizare cloud",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "Cererile Cloudflare Workers de azi și minutele de build Netlify, față de limitele planului tău. Adaugă tokenurile în Setări › General › Utilizare cloud."
    }
  },
  "zh-Hant": {
    "strings": {
      "w.cloud.title": "雲端用量",
      "w.cloud.workers": "今日 Workers 請求",
      "w.cloud.minutes": "建置分鐘數",
      "w.cloud.sites": "網站",
      "w.cloud.resets": "{when} 重設",
      "w.cloud.noToken": "請在設定 › 一般 › 雲端用量中加入 Cloudflare 或 Netlify 權杖",
      "s.cloud.title": "雲端用量（Cloudflare 與 Netlify）",
      "s.cloud.hint": "頁面上有雲端用量小工具時每 10 分鐘讀取一次。權杖留在這台電腦上：只傳送給 Cloudflare 和 Netlify，絕不傳到手機。Netlify 沒有額度的 API，因此顯示建置分鐘數和網站。",
      "s.cloud.cfToken": "Cloudflare API 權杖（權限：Account Analytics: Read）",
      "s.cloud.cfAccount": "Cloudflare 帳戶 ID（留空：第一個帳戶）",
      "s.cloud.cfLimit": "每日 Workers 請求數（免費方案為 100,000）",
      "s.cloud.nfToken": "Netlify 個人存取權杖",
      "s.cloud.nfAccount": "Netlify 團隊（留空：第一個團隊）",
      "s.cloud.remove": "移除已儲存的權杖"
    },
    "catalog": {
      "Cloud usage": "雲端用量",
      "Cloudflare Workers requests today and Netlify build minutes, against your plan's limits. Add the tokens in Settings › General › Cloud usage.": "今日 Cloudflare Workers 請求數與 Netlify 建置分鐘數，對照你的方案限額。請在設定 › 一般 › 雲端用量中加入權杖。"
    }
  }
}));
