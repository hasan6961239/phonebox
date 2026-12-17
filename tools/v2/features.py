# The fork's feature switches (docs/plan-v2): one on/off per feature, in one list.
# tools/v2/build.py turns this into the panel's features.js, the agent's FeatureSwitches.g.cs and the strings in
# locale-zz-v2.js, so the three never disagree. Every label and hint is in English, Arabic and the three languages whose
# dictionaries the UI tests keep complete (Vietnamese, Brazilian Portuguese, Greek); the others fall back to English.
# Defaults: on, except what needs Hasan's phone to be tried first (the wake word, the sunrise light), what acts on the
# laptop by voice, and the PIN (it asks him to make one). A widget's switch only shows it in the picker: nothing is
# fetched until the widget is on a page.

GROUPS = [
    ('look', {'en': 'Look and modes', 'ar': 'الشكل والأوضاع', 'vi': 'Giao diện và chế độ', 'pt-BR': 'Aparência e modos', 'el': 'Εμφάνιση και λειτουργίες'}),
    ('voice', {'en': 'Voice assistant', 'ar': 'المساعد الصوتي', 'vi': 'Trợ lý giọng nói', 'pt-BR': 'Assistente de voz', 'el': 'Φωνητικός βοηθός'}),
    ('work', {'en': 'Claude Code and work', 'ar': 'Claude Code والشغل', 'vi': 'Claude Code và công việc', 'pt-BR': 'Claude Code e trabalho', 'el': 'Claude Code και εργασία'}),
    ('pc', {'en': 'The computer', 'ar': 'الكمبيوتر', 'vi': 'Máy tính', 'pt-BR': 'O computador', 'el': 'Ο υπολογιστής'}),
    ('faith', {'en': 'Prayer and Quran', 'ar': 'الصلاة والقرآن', 'vi': 'Cầu nguyện và Kinh Qur’an', 'pt-BR': 'Oração e Alcorão', 'el': 'Προσευχή και Κοράνι'}),
    ('libya', {'en': 'Libya and weather', 'ar': 'ليبيا والطقس', 'vi': 'Libya và thời tiết', 'pt-BR': 'Líbia e clima', 'el': 'Λιβύη και καιρός'}),
    ('phone', {'en': 'Phone and safety', 'ar': 'الجوال والأمان', 'vi': 'Điện thoại và an toàn', 'pt-BR': 'Celular e segurança', 'el': 'Τηλέφωνο και ασφάλεια'}),
]

# (id, group, default, catalogue id, {lang: (label, hint)})
# Not here on purpose: reading WhatsApp and the phone's notifications aloud (Hasan has not decided; see the plan).
FEATURES = [
    ('lookV2', 'look', True, '', {
        'en': ('New look', 'The redesigned phone: a side rail, top pills or glass, by theme, with the new icons and motion'),
        'ar': ('الشكل الجديد', 'الجوال بالتصميم الجديد: شريط جانبي أو حبات فوق أو زجاج حسب الثيم، بالأيقونات والحركات الجديدة'),
        'vi': ('Giao diện mới', 'Điện thoại được thiết kế lại: thanh bên, nút trên cùng hoặc kính tùy chủ đề, với biểu tượng và chuyển động mới'),
        'pt-BR': ('Novo visual', 'O celular redesenhado: barra lateral, botões no topo ou vidro, conforme o tema, com os novos ícones e animações'),
        'el': ('Νέα εμφάνιση', 'Το ανανεωμένο τηλέφωνο: πλαϊνή μπάρα, κουμπιά επάνω ή γυαλί ανάλογα με το θέμα, με νέα εικονίδια και κίνηση')}),
    ('bedside', 'look', True, '', {
        'en': ('Bedside mode', 'Always on by the bed: the computer while it is on the same Wi-Fi, the clock and weather while it is off; swipe between them'),
        'ar': ('جنب السرير', 'الجوال شغال ديما جنب السرير: الكمبيوتر لما اللابتوب على نفس الواي فاي، والساعة والطقس لما يتقفل، وتسحب بيناتهم'),
        'vi': ('Chế độ đầu giường', 'Luôn bật cạnh giường: máy tính khi cùng Wi-Fi, đồng hồ và thời tiết khi máy tắt; vuốt để chuyển'),
        'pt-BR': ('Modo cabeceira', 'Sempre ligado ao lado da cama: o computador quando está no mesmo Wi-Fi, relógio e clima quando está desligado; deslize para trocar'),
        'el': ('Λειτουργία κομοδίνου', 'Πάντα ανοιχτό δίπλα στο κρεβάτι: ο υπολογιστής όταν είναι στο ίδιο Wi-Fi, ρολόι και καιρός όταν είναι κλειστός· σύρετε για εναλλαγή')}),
    ('roomLight', 'look', True, 'م-13', {
        'en': ('Brightness follows the room', 'The phone’s light sensor sets the screen brightness in bedside mode'),
        'ar': ('السطوع يتبع ضوء الغرفة', 'حساس الضوء في الجوال يظبط السطوع في وضع جنب السرير'),
        'vi': ('Độ sáng theo phòng', 'Cảm biến ánh sáng của điện thoại chỉnh độ sáng ở chế độ đầu giường'),
        'pt-BR': ('Brilho segue o ambiente', 'O sensor de luz do celular ajusta o brilho no modo cabeceira'),
        'el': ('Φωτεινότητα ανάλογα με το δωμάτιο', 'Ο αισθητήρας φωτός ρυθμίζει τη φωτεινότητα στη λειτουργία κομοδίνου')}),
    ('sunriseAlarm', 'look', False, 'م-12', {
        'en': ('Sunrise alarm', 'The screen brightens slowly for 15 minutes before the alarm'),
        'ar': ('منبه الشروق', 'الشاشة تنور شوية شوية 15 دقيقة قبل المنبه'),
        'vi': ('Báo thức bình minh', 'Màn hình sáng dần trong 15 phút trước giờ báo thức'),
        'pt-BR': ('Alarme nascer do sol', 'A tela clareia aos poucos por 15 minutos antes do alarme'),
        'el': ('Ξυπνητήρι ανατολής', 'Η οθόνη φωτίζει σιγά σιγά για 15 λεπτά πριν το ξυπνητήρι')}),
    ('sleepSounds', 'look', True, 'م-11', {
        'en': ('Sleep sounds', 'Rain, sea, wind or fan on the phone, fading out after a timer'),
        'ar': ('أصوات النوم', 'مطر، بحر، ريح ولا مروحة على الجوال، وتخفت بعد مؤقت'),
        'vi': ('Âm thanh ngủ', 'Mưa, biển, gió hoặc quạt trên điện thoại, nhỏ dần sau hẹn giờ'),
        'pt-BR': ('Sons para dormir', 'Chuva, mar, vento ou ventilador no celular, sumindo após um timer'),
        'el': ('Ήχοι ύπνου', 'Βροχή, θάλασσα, αέρας ή ανεμιστήρας στο τηλέφωνο, που σβήνουν μετά από χρονόμετρο')}),
    ('sleepLog', 'look', True, 'م-14', {
        'en': ('Sleep log', 'From the dim clock until the first touch in the morning, for the last 7 days'),
        'ar': ('سجل النوم', 'من الساعة الخافتة لين أول لمسة الصبح، لآخر 7 أيام'),
        'vi': ('Nhật ký ngủ', 'Từ đồng hồ mờ đến lần chạm đầu tiên buổi sáng, trong 7 ngày qua'),
        'pt-BR': ('Registro de sono', 'Do relógio escurecido até o primeiro toque da manhã, nos últimos 7 dias'),
        'el': ('Ημερολόγιο ύπνου', 'Από το αχνό ρολόι ως το πρώτο άγγιγμα το πρωί, για τις τελευταίες 7 μέρες')}),
    ('powerLog', 'look', True, 'م-15', {
        'en': ('Power cut log', 'The phone on its charger notes when the power went and came back'),
        'ar': ('سجل انقطاع الكهرباء', 'الجوال على الشاحن يسجّل امتى الكهرباء طفت وامتى رجعت'),
        'vi': ('Nhật ký mất điện', 'Điện thoại đang sạc ghi lại lúc mất điện và lúc có điện lại'),
        'pt-BR': ('Registro de quedas de energia', 'O celular no carregador anota quando a energia caiu e voltou'),
        'el': ('Καταγραφή διακοπών ρεύματος', 'Το τηλέφωνο στον φορτιστή σημειώνει πότε κόπηκε και πότε ήρθε το ρεύμα')}),
    ('easternDigits', 'look', True, 'م-39', {
        'en': ('Arabic-Indic digits', 'Show numbers as ٠١٢٣ instead of 0123'),
        'ar': ('الأرقام الهندية', 'الأرقام تطلع ٠١٢٣ بدل 0123'),
        'vi': ('Chữ số Ả Rập-Ấn', 'Hiện số dạng ٠١٢٣ thay vì 0123'),
        'pt-BR': ('Algarismos arábico-índicos', 'Mostrar números como ٠١٢٣ em vez de 0123'),
        'el': ('Αραβοϊνδικά ψηφία', 'Εμφάνιση αριθμών ως ٠١٢٣ αντί για 0123')}),
    ('wakeWord', 'voice', False, '', {
        'en': ('“Ya Claude” wake word', 'The phone listens for “Ya Claude” or “Hey Claude” on the phone itself, offline; nothing leaves before it'),
        'ar': ('كلمة التنبيه «يا كلود»', 'الجوال يسمع «يا كلود» ولا «هاي كلود» على الجوال نفسه بدون إنترنت، وما يطلع حتى صوت قبلها'),
        'vi': ('Từ đánh thức “Ya Claude”', 'Điện thoại nghe “Ya Claude” hoặc “Hey Claude” ngay trên máy, ngoại tuyến; không gửi gì trước đó'),
        'pt-BR': ('Palavra de ativação “Ya Claude”', 'O celular escuta “Ya Claude” ou “Hey Claude” no próprio aparelho, offline; nada sai antes disso'),
        'el': ('Λέξη αφύπνισης «Ya Claude»', 'Το τηλέφωνο ακούει «Ya Claude» ή «Hey Claude» στη συσκευή, χωρίς σύνδεση· τίποτα δεν φεύγει πριν')}),
    ('assistantApi', 'voice', True, '', {
        'en': ('Assistant without the laptop (API key)', 'With the key stored on the phone the assistant works while the laptop is off, within the monthly limit'),
        'ar': ('المساعد بدون اللابتوب (مفتاح API)', 'بالمفتاح المحفوظ على الجوال المساعد يخدم واللابتوب مقفول، في حدود الصرف الشهري'),
        'vi': ('Trợ lý không cần laptop (khóa API)', 'Với khóa lưu trên điện thoại, trợ lý hoạt động khi laptop tắt, trong giới hạn hằng tháng'),
        'pt-BR': ('Assistente sem o notebook (chave de API)', 'Com a chave salva no celular, o assistente funciona com o notebook desligado, dentro do limite mensal'),
        'el': ('Βοηθός χωρίς το laptop (κλειδί API)', 'Με το κλειδί στο τηλέφωνο ο βοηθός δουλεύει με κλειστό laptop, μέσα στο μηνιαίο όριο')}),
    ('voiceSessions', 'voice', True, '', {
        'en': ('Claude Code sessions by voice', '“What happened in the Al-Mutawassit session?”: a summary read aloud, and a spoken reply after you confirm it'),
        'ar': ('جلسات Claude Code بالصوت', '«شنو صار في جلسة المتوسط؟»: ملخص بالصوت، وترد بصوتك بعد ما تأكد'),
        'vi': ('Phiên Claude Code bằng giọng nói', '“Phiên Al-Mutawassit có gì mới?”: tóm tắt đọc to, và trả lời bằng giọng sau khi xác nhận'),
        'pt-BR': ('Sessões do Claude Code por voz', '“O que aconteceu na sessão Al-Mutawassit?”: um resumo falado e uma resposta por voz após confirmar'),
        'el': ('Συνεδρίες Claude Code με φωνή', '«Τι έγινε στη συνεδρία Al-Mutawassit;»: σύνοψη φωναχτά και φωνητική απάντηση αφού επιβεβαιώσετε')}),
    ('voiceReminders', 'voice', True, 'م-05', {
        'en': ('Reminders by voice', '“Remind me in an hour to call Ahmed”: the phone rings at that time'),
        'ar': ('تذكير بالصوت', '«فكّرني بعد ساعة نكلم أحمد»: الجوال يرن في الوقت'),
        'vi': ('Nhắc việc bằng giọng nói', '“Nhắc tôi gọi Ahmed sau một giờ”: điện thoại đổ chuông đúng lúc'),
        'pt-BR': ('Lembretes por voz', '“Me lembre em uma hora de ligar para o Ahmed”: o celular toca na hora'),
        'el': ('Υπενθυμίσεις με φωνή', '«Θύμισέ μου σε μια ώρα να πάρω τον Αχμέντ»: το τηλέφωνο χτυπά τότε')}),
    ('morningBrief', 'voice', True, 'م-01', {
        'en': ('Morning brief', 'After the alarm or “good morning”: weather and dust, prayer, the night’s Claude sessions, power cuts and the dinar, read aloud'),
        'ar': ('ملخص الصباح', 'بعد المنبه ولا «صباح الخير»: الطقس والغبار، الصلاة، جلسات Claude في الليل، الكهرباء والدينار، بالصوت'),
        'vi': ('Bản tin buổi sáng', 'Sau báo thức hoặc “chào buổi sáng”: thời tiết, bụi, giờ cầu nguyện, phiên Claude đêm qua, mất điện và tỷ giá, đọc to'),
        'pt-BR': ('Resumo da manhã', 'Após o alarme ou “bom dia”: clima e poeira, oração, as sessões do Claude da noite, quedas de energia e o dinar, em voz alta'),
        'el': ('Πρωινή ενημέρωση', 'Μετά το ξυπνητήρι ή «καλημέρα»: καιρός και σκόνη, προσευχή, οι νυχτερινές συνεδρίες Claude, διακοπές ρεύματος και το δηνάριο, φωναχτά')}),
    ('sessionDoneVoice', 'voice', True, 'م-02', {
        'en': ('Say when a session finishes', 'The phone says the name of a Claude Code session when it finishes'),
        'ar': ('يقول لما تخلص الجلسة', 'الجوال يقول اسم جلسة Claude Code لما تخلص'),
        'vi': ('Báo khi phiên kết thúc', 'Điện thoại đọc tên phiên Claude Code khi nó kết thúc'),
        'pt-BR': ('Avisar quando a sessão terminar', 'O celular diz o nome da sessão do Claude Code quando ela termina'),
        'el': ('Ανακοίνωση τέλους συνεδρίας', 'Το τηλέφωνο λέει το όνομα της συνεδρίας Claude Code όταν τελειώσει')}),
    ('voiceLog', 'voice', True, 'م-03', {
        'en': ('Voice command log', 'The last 20 things you said and the answers, deleted after a day'),
        'ar': ('سجل الأوامر الصوتية', 'آخر 20 حاجة قلتها والردود، تنمسح بعد يوم'),
        'vi': ('Nhật ký lệnh thoại', '20 câu gần nhất bạn nói và câu trả lời, xóa sau một ngày'),
        'pt-BR': ('Histórico de comandos de voz', 'As últimas 20 coisas que você disse e as respostas, apagadas após um dia'),
        'el': ('Ιστορικό φωνητικών εντολών', 'Τα τελευταία 20 που είπατε και οι απαντήσεις, διαγράφονται μετά από μια μέρα')}),
    ('voiceNotes', 'voice', True, 'م-06', {
        'en': ('Voice notes', 'Say an idea; it is saved as text in a file on the laptop'),
        'ar': ('ملاحظات صوتية', 'تقول الفكرة وتنحفظ نص في ملف على اللابتوب'),
        'vi': ('Ghi chú giọng nói', 'Nói một ý tưởng; nó được lưu thành văn bản trên laptop'),
        'pt-BR': ('Notas de voz', 'Diga uma ideia; ela é salva como texto num arquivo no notebook'),
        'el': ('Φωνητικές σημειώσεις', 'Πείτε μια ιδέα· αποθηκεύεται ως κείμενο σε αρχείο στο laptop')}),
    ('translate', 'voice', True, 'م-08', {
        'en': ('Spoken translation', '“Translate: …” Arabic ↔ English, written and spoken'),
        'ar': ('الترجمة بالصوت', '«ترجملي: …» عربي ↔ إنجليزي، مكتوب ومسموع'),
        'vi': ('Dịch bằng giọng nói', '“Dịch: …” Ả Rập ↔ Anh, viết và đọc'),
        'pt-BR': ('Tradução falada', '“Traduza: …” árabe ↔ inglês, escrito e falado'),
        'el': ('Φωνητική μετάφραση', '«Μετάφρασε: …» αραβικά ↔ αγγλικά, γραπτά και φωναχτά')}),
    ('voiceLaptop', 'voice', False, '', {
        'en': ('Control the laptop by voice', '“Lock the laptop”, “volume up” while it is on'),
        'ar': ('التحكم في اللابتوب بالصوت', '«قفّل اللابتوب»، «طلّع الصوت» لما يكون شغال'),
        'vi': ('Điều khiển laptop bằng giọng nói', '“Khóa laptop”, “tăng âm lượng” khi máy đang bật'),
        'pt-BR': ('Controlar o notebook por voz', '“Bloqueie o notebook”, “aumente o volume” enquanto ele está ligado'),
        'el': ('Έλεγχος laptop με φωνή', '«Κλείδωσε το laptop», «δυνάμωσε την ένταση» όταν είναι ανοιχτό')}),
    ('fullscreenApproval', 'work', True, '', {
        'en': ('Full-screen permission prompts', 'Claude Code’s requests cover the screen with big Allow and Deny, over any page'),
        'ar': ('الموافقة بملء الشاشة', 'طلبات Claude Code تغطي الشاشة بزرين كبار «اسمح» و«ارفض»، فوق أي صفحة'),
        'vi': ('Yêu cầu quyền toàn màn hình', 'Yêu cầu của Claude Code phủ màn hình với nút Cho phép và Từ chối lớn, trên mọi trang'),
        'pt-BR': ('Pedidos de permissão em tela cheia', 'Os pedidos do Claude Code cobrem a tela com botões grandes Permitir e Negar, sobre qualquer página'),
        'el': ('Αιτήματα άδειας σε πλήρη οθόνη', 'Τα αιτήματα του Claude Code καλύπτουν την οθόνη με μεγάλα Αποδοχή και Άρνηση, πάνω από κάθε σελίδα')}),
    ('approvalOverApps', 'work', True, '', {
        'en': ('Prompts over other apps', 'The permission prompt shows even when another app is open (asks for Android’s “display over other apps” once)'),
        'ar': ('الموافقة فوق التطبيقات التانية', 'طلب الموافقة يطلع حتى لو فيه تطبيق تاني مفتوح (يطلب إذن «الظهور فوق التطبيقات» مرة وحدة)'),
        'vi': ('Yêu cầu trên ứng dụng khác', 'Yêu cầu quyền hiện cả khi ứng dụng khác đang mở (xin quyền “hiển thị trên ứng dụng khác” một lần)'),
        'pt-BR': ('Pedidos sobre outros apps', 'O pedido aparece mesmo com outro app aberto (pede uma vez a permissão “sobrepor a outros apps”)'),
        'el': ('Αιτήματα πάνω από άλλες εφαρμογές', 'Το αίτημα εμφανίζεται ακόμη κι όταν είναι ανοιχτή άλλη εφαρμογή (ζητά μία φορά «εμφάνιση πάνω από άλλες εφαρμογές»)')}),
    ('waitingList', 'work', True, 'م-26', {
        'en': ('Waiting for you', 'Approvals, Claude’s questions, failed builds and down sites in one list'),
        'ar': ('يستنى منك', 'الموافقات وأسئلة Claude والبناء الفاشل والمواقع الطايحة في قائمة وحدة'),
        'vi': ('Đang chờ bạn', 'Phê duyệt, câu hỏi của Claude, bản dựng lỗi và trang web sập trong một danh sách'),
        'pt-BR': ('Aguardando você', 'Aprovações, perguntas do Claude, builds com falha e sites fora do ar numa lista só'),
        'el': ('Σας περιμένει', 'Εγκρίσεις, ερωτήσεις του Claude, αποτυχημένα builds και πεσμένοι ιστότοποι σε μία λίστα')}),
    ('usageAlerts', 'work', True, '', {
        'en': ('Usage alerts at 80 % and 95 %', 'A chime when Claude’s usage reaches 80 % and 95 %, with the time until it resets'),
        'ar': ('تنبيه الاستهلاك 80% و95%', 'رنة لما استهلاك Claude يوصل 80% و95%، وكم باقي لين يتجدد'),
        'vi': ('Cảnh báo mức dùng 80 % và 95 %', 'Chuông khi mức dùng Claude đạt 80 % và 95 %, kèm thời gian đến khi đặt lại'),
        'pt-BR': ('Alertas de uso em 80 % e 95 %', 'Um aviso quando o uso do Claude chega a 80 % e 95 %, com o tempo até reiniciar'),
        'el': ('Ειδοποιήσεις χρήσης στο 80 % και 95 %', 'Ήχος όταν η χρήση του Claude φτάσει 80 % και 95 %, με τον χρόνο ως την επαναφορά')}),
    ('claudeCost', 'work', True, 'م-19', {
        'en': ('Claude Code cost', 'Tokens and an estimated cost per day and project, read from Claude Code’s files on the laptop'),
        'ar': ('تكلفة Claude Code', 'التوكنز وتكلفة تقديرية لكل يوم ومشروع، من ملفات Claude Code على اللابتوب'),
        'vi': ('Chi phí Claude Code', 'Token và chi phí ước tính theo ngày và dự án, đọc từ tệp của Claude Code trên laptop'),
        'pt-BR': ('Custo do Claude Code', 'Tokens e custo estimado por dia e projeto, lidos dos arquivos do Claude Code no notebook'),
        'el': ('Κόστος Claude Code', 'Tokens και εκτιμώμενο κόστος ανά ημέρα και έργο, από τα αρχεία του Claude Code στο laptop')}),
    ('apkBuild', 'work', True, 'م-21', {
        'en': ('APK build with a QR code', 'When GitHub Actions finishes: passed or failed, and a QR code to download the APK'),
        'ar': ('بناء APK برمز QR', 'لما GitHub Actions يخلص: نجح ولا فشل، ورمز QR ينزّل منه الـ APK'),
        'vi': ('Bản dựng APK với mã QR', 'Khi GitHub Actions xong: thành công hay lỗi, và mã QR để tải APK'),
        'pt-BR': ('Build do APK com QR code', 'Quando o GitHub Actions termina: passou ou falhou, e um QR code para baixar o APK'),
        'el': ('Build APK με κωδικό QR', 'Όταν τελειώσει το GitHub Actions: επιτυχία ή αποτυχία, και QR για λήψη του APK')}),
    ('gitStatus', 'work', True, 'م-22', {
        'en': ('Projects in git', 'Projects with unsaved or unpushed changes'),
        'ar': ('المشاريع في git', 'المشاريع اللي فيها تعديلات ما تحفظتش ولا ما ترفعتش'),
        'vi': ('Dự án trong git', 'Dự án có thay đổi chưa lưu hoặc chưa đẩy lên'),
        'pt-BR': ('Projetos no git', 'Projetos com mudanças não salvas ou não enviadas'),
        'el': ('Έργα στο git', 'Έργα με αλλαγές που δεν αποθηκεύτηκαν ή δεν ανέβηκαν')}),
    ('sslExpiry', 'work', True, 'م-23', {
        'en': ('Domain and certificate expiry', 'A warning 14 days before a site’s domain or certificate ends'),
        'ar': ('انتهاء الدومين والشهادة', 'تنبيه قبل 14 يوم من انتهاء دومين ولا شهادة موقع'),
        'vi': ('Hết hạn tên miền và chứng chỉ', 'Cảnh báo 14 ngày trước khi tên miền hoặc chứng chỉ hết hạn'),
        'pt-BR': ('Vencimento de domínio e certificado', 'Um aviso 14 dias antes de o domínio ou certificado de um site vencer'),
        'el': ('Λήξη τομέα και πιστοποιητικού', 'Ειδοποίηση 14 ημέρες πριν λήξει τομέας ή πιστοποιητικό')}),
    ('deploys', 'work', True, 'م-24', {
        'en': ('Latest deploys', 'The last Netlify and Cloudflare Pages deploys and whether they passed'),
        'ar': ('النشر الأخير', 'آخر نشر في Netlify وCloudflare Pages ونجح ولا لا'),
        'vi': ('Lần triển khai gần nhất', 'Lần triển khai Netlify và Cloudflare Pages gần nhất và kết quả'),
        'pt-BR': ('Últimos deploys', 'Os últimos deploys no Netlify e no Cloudflare Pages e se passaram'),
        'el': ('Τελευταίες αναπτύξεις', 'Οι τελευταίες αναπτύξεις σε Netlify και Cloudflare Pages και αν πέτυχαν')}),
    ('dataUsage', 'pc', True, 'م-53', {
        'en': ('Internet bundle usage', 'How much internet the laptop used today and this month'),
        'ar': ('استهلاك باقة الإنترنت', 'قداش استهلك اللابتوب من الإنترنت اليوم والشهر'),
        'vi': ('Dung lượng internet đã dùng', 'Laptop đã dùng bao nhiêu dữ liệu hôm nay và tháng này'),
        'pt-BR': ('Uso do pacote de internet', 'Quanto de internet o notebook usou hoje e neste mês'),
        'el': ('Χρήση πακέτου ίντερνετ', 'Πόσα δεδομένα χρησιμοποίησε το laptop σήμερα και αυτόν τον μήνα')}),
    ('diskHealth', 'pc', True, 'م-27', {
        'en': ('Disk health', 'The disk’s health and temperature, with a warning before it fails'),
        'ar': ('صحة الهارد', 'حالة الهارد وحرارته، وتنبيه قبل ما يخرب'),
        'vi': ('Sức khỏe ổ đĩa', 'Tình trạng và nhiệt độ ổ đĩa, cảnh báo trước khi hỏng'),
        'pt-BR': ('Saúde do disco', 'Saúde e temperatura do disco, com aviso antes de falhar'),
        'el': ('Υγεία δίσκου', 'Η κατάσταση και η θερμοκρασία του δίσκου, με προειδοποίηση πριν χαλάσει')}),
    ('laptopBattery', 'pc', True, 'م-28', {
        'en': ('Laptop battery health', 'The battery’s real capacity against its design capacity'),
        'ar': ('صحة بطارية اللابتوب', 'السعة الحقيقية للبطارية مقارنة بالأصلية'),
        'vi': ('Sức khỏe pin laptop', 'Dung lượng thực của pin so với thiết kế'),
        'pt-BR': ('Saúde da bateria do notebook', 'A capacidade real da bateria frente à de fábrica'),
        'el': ('Υγεία μπαταρίας laptop', 'Η πραγματική χωρητικότητα της μπαταρίας σε σχέση με την αρχική')}),
    ('windowsUpdates', 'pc', True, 'م-31', {
        'en': ('Windows updates', 'Updates waiting and whether a restart is needed'),
        'ar': ('تحديثات ويندوز', 'فيه تحديثات تستنى؟ ولازم إعادة تشغيل؟'),
        'vi': ('Cập nhật Windows', 'Bản cập nhật đang chờ và có cần khởi động lại không'),
        'pt-BR': ('Atualizações do Windows', 'Atualizações pendentes e se é preciso reiniciar'),
        'el': ('Ενημερώσεις Windows', 'Ενημερώσεις σε αναμονή και αν χρειάζεται επανεκκίνηση')}),
    ('netQuality', 'pc', True, 'م-56', {
        'en': ('Internet quality', 'Ping and packet loss through the day'),
        'ar': ('جودة الإنترنت', 'البنق وضياع الحزم على مدار اليوم'),
        'vi': ('Chất lượng internet', 'Ping và mất gói trong ngày'),
        'pt-BR': ('Qualidade da internet', 'Ping e perda de pacotes ao longo do dia'),
        'el': ('Ποιότητα ίντερνετ', 'Ping και απώλεια πακέτων μέσα στη μέρα')}),
    ('fanSpeed', 'pc', True, 'م-34', {
        'en': ('Fan speed', 'The laptop’s fan speeds, when LibreHardwareMonitor reports them'),
        'ar': ('سرعة المراوح', 'سرعة مراوح اللابتوب، لما LibreHardwareMonitor يعطيها'),
        'vi': ('Tốc độ quạt', 'Tốc độ quạt laptop, khi LibreHardwareMonitor cung cấp'),
        'pt-BR': ('Velocidade das ventoinhas', 'As velocidades das ventoinhas, quando o LibreHardwareMonitor as informa'),
        'el': ('Ταχύτητα ανεμιστήρων', 'Οι στροφές των ανεμιστήρων, όταν τις δίνει το LibreHardwareMonitor')}),
    ('adhan', 'faith', True, 'م-40', {
        'en': ('Adhan and prayer reminders', 'The adhan at prayer time and a reminder before it'),
        'ar': ('الأذان وتذكير الصلاة', 'الأذان في وقت الصلاة وتذكير قبلها'),
        'vi': ('Adhan và nhắc giờ cầu nguyện', 'Tiếng adhan đúng giờ cầu nguyện và lời nhắc trước đó'),
        'pt-BR': ('Adhan e lembretes de oração', 'O adhan na hora da oração e um lembrete antes'),
        'el': ('Adhan και υπενθυμίσεις προσευχής', 'Το adhan την ώρα της προσευχής και υπενθύμιση πριν')}),
    ('adhkar', 'faith', True, 'م-41', {
        'en': ('Morning and evening adhkar', 'After Fajr and Asr, with a tap counter'),
        'ar': ('أذكار الصباح والمساء', 'بعد الفجر والعصر، مع عدّاد بلمسة'),
        'vi': ('Adhkar sáng và tối', 'Sau Fajr và Asr, với bộ đếm chạm'),
        'pt-BR': ('Adhkar da manhã e da noite', 'Depois do Fajr e do Asr, com contador de toques'),
        'el': ('Adhkar πρωινά και βραδινά', 'Μετά το Fajr και το Asr, με μετρητή αγγίγματος')}),
    ('ayahOfDay', 'faith', True, 'م-43', {
        'en': ('Verse of the day', 'A verse each day with its recitation (alquran.cloud)'),
        'ar': ('آية اليوم', 'آية كل يوم مع تلاوتها (alquran.cloud)'),
        'vi': ('Câu kinh trong ngày', 'Mỗi ngày một câu kinh kèm lời đọc (alquran.cloud)'),
        'pt-BR': ('Versículo do dia', 'Um versículo por dia com sua recitação (alquran.cloud)'),
        'el': ('Στίχος της ημέρας', 'Ένας στίχος κάθε μέρα με την απαγγελία του (alquran.cloud)')}),
    ('quranRadio', 'faith', True, 'م-42', {
        'en': ('Quran radio', 'Live Quran radio stations (mp3quran.net)'),
        'ar': ('إذاعة القرآن', 'إذاعات قرآن مباشرة (mp3quran.net)'),
        'vi': ('Đài Kinh Qur’an', 'Các đài Kinh Qur’an trực tiếp (mp3quran.net)'),
        'pt-BR': ('Rádio do Alcorão', 'Rádios do Alcorão ao vivo (mp3quran.net)'),
        'el': ('Ραδιόφωνο Κορανίου', 'Ζωντανοί σταθμοί Κορανίου (mp3quran.net)')}),
    ('hijriEvents', 'faith', True, 'م-44', {
        'en': ('Ramadan and Eid countdown', 'Days left to Ramadan, Eid and Arafah, by the Hijri calendar'),
        'ar': ('عدّاد رمضان والمناسبات', 'كم باقي على رمضان والعيد وعرفة، بالتقويم الهجري'),
        'vi': ('Đếm ngược Ramadan và Eid', 'Số ngày đến Ramadan, Eid và Arafah theo lịch Hijri'),
        'pt-BR': ('Contagem para o Ramadã e o Eid', 'Dias até o Ramadã, o Eid e Arafah, pelo calendário hijri'),
        'el': ('Αντίστροφη μέτρηση Ραμαζανιού και Eid', 'Μέρες ως το Ραμαζάνι, το Eid και την Arafah, με το ημερολόγιο Χίτζρα')}),
    ('dust', 'libya', True, 'م-45', {
        'en': ('Dust and ghibli alert', 'When desert dust is high where you are (Open-Meteo)'),
        'ar': ('تنبيه الغبار والقبلي', 'لما الغبار الجاي من الصحرا يكون عالي عندك (Open-Meteo)'),
        'vi': ('Cảnh báo bụi và gió ghibli', 'Khi bụi sa mạc cao ở nơi bạn ở (Open-Meteo)'),
        'pt-BR': ('Alerta de poeira e ghibli', 'Quando a poeira do deserto estiver alta onde você está (Open-Meteo)'),
        'el': ('Ειδοποίηση σκόνης και γκίμπλι', 'Όταν η σκόνη της ερήμου είναι υψηλή εκεί που είστε (Open-Meteo)')}),
    ('sea', 'libya', True, 'م-46', {
        'en': ('The sea today', 'Wave height today and tomorrow (Open-Meteo)'),
        'ar': ('البحر اليوم', 'ارتفاع الموج اليوم وبكرة (Open-Meteo)'),
        'vi': ('Biển hôm nay', 'Độ cao sóng hôm nay và ngày mai (Open-Meteo)'),
        'pt-BR': ('O mar hoje', 'Altura das ondas hoje e amanhã (Open-Meteo)'),
        'el': ('Η θάλασσα σήμερα', 'Ύψος κύματος σήμερα και αύριο (Open-Meteo)')}),
    ('lydRate', 'libya', True, 'م-47', {
        'en': ('Dinar exchange rate', 'The US dollar and euro against the Libyan dinar on the parallel market, several times a day'),
        'ar': ('سعر الدينار', 'الدولار واليورو مقابل الدينار في السوق الموازي، كذا مرة في اليوم'),
        'vi': ('Tỷ giá dinar', 'Tỷ giá chính thức đô la Mỹ và euro so với dinar Libya, mỗi ngày một lần'),
        'pt-BR': ('Câmbio do dinar', 'As cotações oficiais do dólar e do euro frente ao dinar líbio, uma vez por dia'),
        'el': ('Ισοτιμία δηναρίου', 'Οι επίσημες ισοτιμίες δολαρίου και ευρώ προς το λιβυκό δηνάριο, μία φορά τη μέρα')}),
    ('hideUnusedWidgets', 'phone', True, '', {
        'en': ('Hide unused widgets', 'Hides the 22 widgets that do not apply here (3D printers, Home Assistant, Plex…) from the widget list'),
        'ar': ('خبّي الأدوات اللي ما تلزمش', 'يخبّي الـ22 أداة اللي ما تنفعش هنا (طابعات 3D، Home Assistant، Plex…) من قائمة الأدوات'),
        'vi': ('Ẩn tiện ích không dùng', 'Ẩn 22 tiện ích không phù hợp (máy in 3D, Home Assistant, Plex…) khỏi danh sách'),
        'pt-BR': ('Ocultar widgets sem uso', 'Oculta da lista os 22 widgets que não se aplicam aqui (impressoras 3D, Home Assistant, Plex…)'),
        'el': ('Απόκρυψη αχρησιμοποίητων widgets', 'Κρύβει από τη λίστα τα 22 widgets που δεν ταιριάζουν εδώ (3D εκτυπωτές, Home Assistant, Plex…)')}),
    ('findPhone', 'phone', True, 'م-16', {
        'en': ('Find my phone', 'Ring the phone loudly from the laptop, even when it is silent'),
        'ar': ('لقّى جوالي', 'يرن الجوال بصوت عالي من اللابتوب حتى لو صامت'),
        'vi': ('Tìm điện thoại', 'Đổ chuông điện thoại thật to từ laptop, kể cả khi đang im lặng'),
        'pt-BR': ('Encontrar meu celular', 'Faz o celular tocar alto pelo notebook, mesmo no silencioso'),
        'el': ('Βρες το τηλέφωνο', 'Κάνει το τηλέφωνο να χτυπήσει δυνατά από το laptop, ακόμη και στο αθόρυβο')}),
    ('guestMode', 'phone', True, 'م-38', {
        'en': ('Guest mode', 'One tap hides sessions, notifications and messages while someone is around'),
        'ar': ('وضع الضيوف', 'لمسة وحدة تخبّي الجلسات والإشعارات والرسايل لما يكون فيه حد'),
        'vi': ('Chế độ khách', 'Một chạm ẩn phiên, thông báo và tin nhắn khi có người khác'),
        'pt-BR': ('Modo visitante', 'Um toque esconde sessões, notificações e mensagens quando há alguém por perto'),
        'el': ('Λειτουργία επισκέπτη', 'Ένα άγγιγμα κρύβει συνεδρίες, ειδοποιήσεις και μηνύματα όταν υπάρχει κάποιος')}),
    ('pinLock', 'phone', False, 'م-49', {
        'en': ('PIN for sensitive actions', 'Ask for a PIN before shutting the laptop down or risky approvals'),
        'ar': ('رمز سري للحاجات الحساسة', 'يطلب رمز قبل طفي اللابتوب والموافقات الخطيرة'),
        'vi': ('Mã PIN cho thao tác nhạy cảm', 'Hỏi mã PIN trước khi tắt laptop hoặc phê duyệt rủi ro'),
        'pt-BR': ('PIN para ações sensíveis', 'Pede um PIN antes de desligar o notebook ou de aprovações arriscadas'),
        'el': ('PIN για ευαίσθητες ενέργειες', 'Ζητά PIN πριν κλείσει το laptop ή πριν από επικίνδυνες εγκρίσεις')}),
    ('dailyBackup', 'phone', True, 'م-50', {
        'en': ('Daily settings backup', 'Keeps a copy of the settings each day for 14 days, on this computer'),
        'ar': ('نسخة احتياطية يومية للإعدادات', 'يحفظ نسخة من الإعدادات كل يوم لمدة 14 يوم، على الكمبيوتر هذا'),
        'vi': ('Sao lưu cài đặt hằng ngày', 'Giữ một bản sao cài đặt mỗi ngày trong 14 ngày, trên máy tính này'),
        'pt-BR': ('Backup diário das configurações', 'Guarda uma cópia das configurações por dia, por 14 dias, neste computador'),
        'el': ('Ημερήσιο αντίγραφο ρυθμίσεων', 'Κρατά αντίγραφο των ρυθμίσεων κάθε μέρα για 14 μέρες, σε αυτόν τον υπολογιστή')}),
    ('hijriCalendar', 'faith', True, '', {
        'en': ('Hijri calendar widget', 'A month view of the Hijri calendar with the Gregorian dates'),
        'ar': ('أداة التقويم الهجري', 'الشهر الهجري مع التاريخ الميلادي تحت كل يوم')}),
    ('hourlyWeather', 'libya', True, '', {
        'en': ('Weather by the hour', 'A 12-hour chart of the temperature and rain (Open-Meteo, from the phone)'),
        'ar': ('الطقس بالساعة', 'رسم 12 ساعة للحرارة والمطر (Open-Meteo، من الجوال)')}),
    ('cityStatus', 'libya', True, 'م-48', {
        'en': ('City status (Libya Streets)', 'A card that opens the live map of fuel, power and cash reports in your city'),
        'ar': ('حالة المدينة (شوارع ليبيا)', 'بطاقة تفتح خريطة بلاغات الوقود والكهرباء والكاش في مدينتك')}),
    ('todaySummary', 'work', True, 'م-20', {
        'en': ('Today’s work', 'The commits of the day in each project folder'),
        'ar': ('ملخص الشغل اليوم', 'الـcommits متاع اليوم في كل مجلد مشروع')}),
    ('uptimeKuma', 'work', True, '', {
        'en': ('Uptime Kuma', 'Shows the monitors of an Uptime Kuma status page'),
        'ar': ('Uptime Kuma', 'يعرض المراقبات من صفحة حالة Uptime Kuma')}),
    ('claudeSteps', 'work', True, 'م-54', {
        'en': ('Claude’s steps', 'The task list of the open Claude Code session'),
        'ar': ('خطوات Claude', 'قائمة مهام جلسة Claude Code المفتوحة')}),
    ('lanDevices', 'pc', True, 'م-29', {
        'en': ('Devices on the Wi-Fi', 'The computer lists the devices it sees on the network (its ARP table)'),
        'ar': ('الأجهزة على الواي فاي', 'الكمبيوتر يعرض الأجهزة اللي يشوفها على الشبكة (جدول ARP)')}),
    ('speedTest', 'pc', True, 'م-30', {
        'en': ('Internet speed test', 'Measures the download speed on request (about 10 MB from Cloudflare)'),
        'ar': ('قياس سرعة الإنترنت', 'يقيس سرعة التحميل لما تطلب (حوالي 10 ميجا من Cloudflare)')}),
    ('gaming', 'pc', True, 'م-33', {
        'en': ('Gaming card', 'The graphics card’s load and temperature while you play'),
        'ar': ('بطاقة الألعاب', 'حمل كرت الشاشة وحرارته وقت اللعب')}),
    ('sysMini', 'pc', True, '', {
        'en': ('System at a glance', 'A small system card for the bedside'),
        'ar': ('النظام في بطاقة', 'بطاقة صغيرة للنظام لجنب السرير')}),
    ('cleanup', 'pc', True, 'م-32', {
        'en': ('One-tap cleanup', 'Empties the computer’s temporary folder when you tap (asks first)'),
        'ar': ('تنظيف بضغطة', 'يفضي المجلد المؤقت في الكمبيوتر لما تضغط (يسألك قبل)')}),
    ('screenshot', 'pc', True, 'م-55', {
        'en': ('Screenshot from the phone', 'Takes a picture of the laptop’s screen when you tap; it stays on the computer'),
        'ar': ('لقطة شاشة من الجوال', 'يصوّر شاشة اللابتوب لما تضغط؛ الصورة تقعد في الكمبيوتر')}),
    ('weekGlance', 'look', True, '', {
        'en': ('The week at a glance', 'Seven days of weather, appointments and Friday prayer'),
        'ar': ('الأسبوع في نظرة', 'سبع أيام فيها الطقس والمواعيد وصلاة الجمعة')}),
    ('habits', 'phone', True, '', {
        'en': ('Daily habits', 'Tick habits each day; kept on the phone only'),
        'ar': ('العادات اليومية', 'علّم على العادات كل يوم؛ تتسجل في الجوال بس')}),
    ('expenses', 'phone', True, '', {
        'en': ('Expenses', 'Note spending in dinars; kept on the phone only'),
        'ar': ('المصاريف', 'سجّل المصروف بالدينار؛ يتسجل في الجوال بس')}),
    ('qrCode', 'phone', True, 'م-37', {
        'en': ('QR code', 'Shows a large QR code for a link or the Wi-Fi'),
        'ar': ('رمز QR', 'يعرض رمز QR كبير لرابط ولا للواي فاي')}),
    ('football', 'phone', True, '', {
        'en': ('Football matches', 'Results and fixtures from football-data.org (needs a free key)'),
        'ar': ('مباريات الكورة', 'النتايج والمواعيد من football-data.org (يحتاج مفتاح مجاني)')}),
    ('phoneAlarms', 'phone', True, '', {
        'en': ('Phone alarms', 'Shows the next alarm and opens the Clock app'),
        'ar': ('منبهات الجوال', 'يعرض المنبه الجاي ويفتح تطبيق الساعة')}),
    ('voiceLocal', 'voice', True, '', {
        'en': ('Answers on the phone', 'The time, the date, the next prayer and the weather answered at once on the phone, without Claude'),
        'ar': ('إجابات على الجوال', 'الساعة والتاريخ والصلاة الجاية والطقس يجاوب عليهم الجوال على طول، بدون Claude')}),
    ('voiceApprove', 'voice', True, '', {
        'en': ('Approve by voice', 'Saying "allow" or "deny" to the assistant answers the open Claude Code approval'),
        'ar': ('الموافقة بالصوت', 'لما تقول للمساعد «وافق» ولا «ارفض» يجاوب على طلب الموافقة المفتوح')}),
    ('voiceNewSession', 'voice', True, 'م-10', {
        'en': ('New Claude Code session by voice', '"Start a session in the shop project…": it asks first, then opens Claude Code in that folder'),
        'ar': ('جلسة Claude Code جديدة بالصوت', '«افتح جلسة في مشروع المحل…»: يسألك قبل، وبعدها يفتح Claude Code في مجلده')}),
    ('cloudAlerts', 'work', True, '', {
        'en': ('Cloud alerts at 80 % and 95 %', 'A chime when Cloudflare requests or Netlify build minutes reach 80 % and 95 % of the limit'),
        'ar': ('تنبيه السحابة 80% و95%', 'رنة لما طلبات Cloudflare ولا دقايق Netlify توصل 80% و95% من الحد')}),
    ('awayNotify', 'work', False, 'م-25', {
        'en': ('Notifications away from home (ntfy)', 'Sends "Claude finished", approvals and a site that went down to your ntfy topic, so they reach the phone anywhere'),
        'ar': ('إشعارات وانت برا الدار (ntfy)', 'يبعت «Claude خلص» والموافقات والموقع اللي طاح لموضوع ntfy متاعك، باش يوصلوا للجوال وين ما كنت')}),
    ('adhanClosed', 'faith', False, 'م-18', {
        'en': ('Call to prayer with the app closed', 'The phone schedules a notification with sound at each prayer time, even when PhoneBox is closed'),
        'ar': ('الأذان والتطبيق مسكّر', 'الجوال يحجز إشعار بصوت في وقت كل صلاة، حتى لو PhoneBox مسكّر')}),
    ('scrcpy', 'phone', True, 'م-36', {
        'en': ('The phone from the laptop (scrcpy)', 'A button in Settings that opens the phone’s screen on the laptop with scrcpy, when it is installed'),
        'ar': ('الجوال من اللابتوب (scrcpy)', 'زر في الإعدادات يفتح شاشة الجوال على اللابتوب بـ scrcpy، لو كان متثبت')}),
    ('bootStart', 'look', True, '', {
        'en': ('Start after the phone turns on', 'PhoneBox opens by itself after the phone restarts, after a power cut for example'),
        'ar': ('يفتح وحده لما يشتغل الجوال', 'PhoneBox يفتح وحده بعد ما الجوال يعاود يشتغل، بعد انقطاع الكهرباء مثلًا')}),
    ('batteryHeat', 'look', True, '', {
        'en': ('Battery heat alert', 'A chime when the phone gets hotter than 42 °C on its charger'),
        'ar': ('تنبيه حرارة البطارية', 'رنة لو الجوال سخن فوق 42° وهو على الشاحن')}),
    ('heroClock', 'look', True, '', {
        'en': ('Home clock', 'The big clock card of the new Home screen'),
        'ar': ('ساعة الرئيسية', 'بطاقة الساعة الكبيرة متاع الرئيسية الجديدة')}),
    ('phoneRadio', 'phone', True, '', {
        'en': ('Radio on the phone', 'Live radio stations by country (radio-browser.info), played on the phone itself, like the Dandana app'),
        'ar': ('الراديو على الجوال', 'إذاعات مباشرة حسب البلد (radio-browser.info) تشتغل على الجوال نفسه، زي تطبيق دندنة')}),
]
