# Interface strings of the plan-v2 features (other than the feature switches' own labels, in features.py).
# key: {lang: text}. English, Arabic, Vietnamese, Brazilian Portuguese and Greek are required (tools/v2/build.py checks).
STRINGS = {
    's.features.title': {'en': 'Feature switches', 'ar': 'مفاتيح الميزات', 'vi': 'Công tắc tính năng', 'pt-BR': 'Chaves de recursos', 'el': 'Διακόπτες λειτουργιών'},
    's.features.hint': {
        'en': 'Every new feature has its own switch here. A feature that is off disappears from the phone and its settings; turning it on brings it back as it was.',
        'ar': 'كل ميزة جديدة عندها مفتاح هنا. اللي تطفيها تختفي من الجوال ومن إعداداتها، ولما تشغلها ترجع كيف كانت.',
        'vi': 'Mỗi tính năng mới có công tắc riêng ở đây. Tính năng bị tắt sẽ biến mất khỏi điện thoại và phần cài đặt; bật lại thì trở về như cũ.',
        'pt-BR': 'Cada recurso novo tem sua chave aqui. Um recurso desligado some do celular e das configurações; ligado de novo, volta como estava.',
        'el': 'Κάθε νέα λειτουργία έχει εδώ τον δικό της διακόπτη. Μια κλειστή λειτουργία εξαφανίζεται από το τηλέφωνο και τις ρυθμίσεις· όταν ανοίξει, επιστρέφει όπως ήταν.'},
    's.features.on': {'en': '{n} of {total} on', 'ar': '{n} من {total} شغالة', 'vi': 'Bật {n}/{total}', 'pt-BR': '{n} de {total} ligados', 'el': '{n} από {total} ανοιχτές'},
    's.features.new': {'en': 'New', 'ar': 'جديد', 'vi': 'Mới', 'pt-BR': 'Novo', 'el': 'Νέο'},
    's.features.allOn': {'en': 'Turn all on', 'ar': 'شغّل الكل', 'vi': 'Bật tất cả', 'pt-BR': 'Ligar todos', 'el': 'Άνοιγμα όλων'},
    's.features.defaults': {'en': 'Back to the defaults', 'ar': 'رجّع الافتراضي', 'vi': 'Về mặc định', 'pt-BR': 'Voltar ao padrão', 'el': 'Επαναφορά προεπιλογών'},
    # bedside mode (bedside.js)
    'v2.bed.title': {'en': 'Bedside', 'ar': 'جنب السرير'},
    'v2.bed.locked': {'en': 'Laptop locked since {time}', 'ar': 'اللابتوب مقفول من {time}'},
    'v2.bed.away': {'en': 'Laptop off or away since {time}', 'ar': 'اللابتوب طافي ولا بعيد من {time}'},
    'v2.bed.alarm': {'en': 'Alarm {time} · in {left}', 'ar': 'المنبه {time} · بعد {left}'},
    'v2.bed.hm': {'en': '{h} h {m} min', 'ar': '{h} س و{m} د'},
    'v2.bed.m': {'en': '{m} min', 'ar': '{m} د'},
    'v2.bed.nextPrayer': {'en': 'Next prayer', 'ar': 'الصلاة الجاية'},
    'v2.bed.in': {'en': 'in {left}', 'ar': 'بعد {left}'},
    'v2.bed.noWeather': {'en': 'Weather unavailable', 'ar': 'الطقس مش متوفر توا'},
    'v2.bed.loadingWeather': {'en': 'Loading the weather…', 'ar': 'نجيبوا في الطقس…'},
    'v2.bed.noPlace': {'en': 'Choose your city in Settings › Weather for the prayer times', 'ar': 'اختار مدينتك من الإعدادات ← الطقس باش تطلع مواقيت الصلاة'},
    'v2.bed.viewClock': {'en': 'Clock', 'ar': 'الساعة'},
    'v2.bed.viewSky': {'en': 'Weather and prayer', 'ar': 'الطقس والصلاة'},
}
