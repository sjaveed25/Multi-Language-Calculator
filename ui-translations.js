(function (global) {
  'use strict';

  const keys = [
    'language', 'history', 'clear', 'empty', 'emptyHint', 'speak', 'copy',
    'hints', 'historyToggle', 'theme', 'divZero', 'calcError', 'overflow',
    'maxDigits', 'copied', 'copyFail', 'noSpeech', 'speaking', 'historyLoaded',
    'historyCleared'
  ];

  const translations = {
    en: [
      'Language', 'History', 'Clear', 'No calculations yet', 'Calculations will appear here',
      'Speak result', 'Copy result', 'Toggle digit hints', 'Toggle history', 'Toggle theme',
      'Cannot divide by zero', 'Calculation error', 'Result out of range', 'Maximum 12 digits',
      'Copied', 'Copy failed', 'No speech voice is available for this language', 'Speaking', 'History loaded',
      'History cleared'
    ],
    am: [
      'ቋንቋ', 'ታሪክ', 'አጽዳ', 'እስካሁን ምንም ስሌት የለም', 'ስሌቶች እዚህ ይታያሉ',
      'ውጤቱን አንብብ', 'ውጤቱን ቅዳ', 'የቁልፍ አሃዞችን አሳይ', 'ታሪክን ቀያይር', 'ገጽታን ቀያይር',
      'በዜሮ ማካፈል አይቻልም', 'የስሌት ስህተት', 'ውጤቱ ከክልል ውጭ ነው', 'ከፍተኛው 12 አሃዞች',
      'ተቀድቷል', 'መቅዳት አልተሳካም', 'የድምጽ ድጋፍ የለም', 'በማንበብ ላይ', 'ታሪክ ተጭኗል',
      'ታሪክ ተሰርዟል'
    ],
    ar: [
      'اللغة', 'السجل', 'مسح', 'لا توجد حسابات بعد', 'ستظهر الحسابات هنا',
      'نطق النتيجة', 'نسخ النتيجة', 'إظهار تلميحات الأرقام', 'تبديل السجل', 'تبديل المظهر',
      'لا يمكن القسمة على صفر', 'خطأ في الحساب', 'النتيجة خارج النطاق', 'الحد الأقصى 12 رقمًا',
      'تم النسخ', 'فشل النسخ', 'النطق غير مدعوم', 'جارٍ النطق', 'تم تحميل السجل',
      'تم مسح السجل'
    ],
    az: [
      'Dil', 'Tarixçə', 'Təmizlə', 'Hələ hesablamalar yoxdur', 'Hesablamalar burada görünəcək',
      'Nəticəni səsləndir', 'Nəticəni kopyala', 'Rəqəm ipuclarını göstər', 'Tarixçəni dəyiş', 'Mövzunu dəyiş',
      'Sıfıra bölmək olmaz', 'Hesablama xətası', 'Nəticə diapazondan kənardadır', 'Maksimum 12 rəqəm',
      'Kopyalandı', 'Kopyalama alınmadı', 'Səsləndirmə dəstəklənmir', 'Səsləndirilir', 'Tarixçə yükləndi',
      'Tarixçə təmizləndi'
    ],
    bn: [
      'ভাষা', 'ইতিহাস', 'মুছুন', 'এখনও কোনো হিসাব নেই', 'হিসাবগুলো এখানে দেখা যাবে',
      'ফলাফল বলুন', 'ফলাফল কপি করুন', 'অঙ্কের ইঙ্গিত দেখান', 'ইতিহাস টগল করুন', 'থিম টগল করুন',
      'শূন্য দিয়ে ভাগ করা যায় না', 'হিসাবের ত্রুটি', 'ফলাফল সীমার বাইরে', 'সর্বোচ্চ ১২টি অঙ্ক',
      'কপি হয়েছে', 'কপি করা যায়নি', 'কথা বলার সুবিধা নেই', 'বলছে', 'ইতিহাস লোড হয়েছে',
      'ইতিহাস মুছে ফেলা হয়েছে'
    ],
    cs: [
      'Jazyk', 'Historie', 'Vymazat', 'Zatím žádné výpočty', 'Výpočty se zobrazí zde',
      'Přehrát výsledek', 'Kopírovat výsledek', 'Zobrazit nápovědu číslic', 'Přepnout historii', 'Přepnout motiv',
      'Nulou nelze dělit', 'Chyba výpočtu', 'Výsledek je mimo rozsah', 'Maximálně 12 číslic',
      'Zkopírováno', 'Kopírování se nezdařilo', 'Řeč není podporována', 'Přehrávání', 'Historie načtena',
      'Historie vymazána'
    ],
    da: [
      'Sprog', 'Historik', 'Ryd', 'Ingen beregninger endnu', 'Beregninger vises her',
      'Læs resultatet op', 'Kopiér resultat', 'Vis cifferhint', 'Skift historik', 'Skift tema',
      'Kan ikke dividere med nul', 'Beregningsfejl', 'Resultatet er uden for området', 'Maksimalt 12 cifre',
      'Kopieret', 'Kopiering mislykkedes', 'Tale understøttes ikke', 'Læser op', 'Historik indlæst',
      'Historik ryddet'
    ],
    de: [
      'Sprache', 'Verlauf', 'Löschen', 'Noch keine Berechnungen', 'Berechnungen erscheinen hier',
      'Ergebnis vorlesen', 'Ergebnis kopieren', 'Ziffernhinweise umschalten', 'Verlauf umschalten', 'Design umschalten',
      'Division durch null ist nicht möglich', 'Berechnungsfehler', 'Ergebnis außerhalb des Wertebereichs', 'Maximal 12 Ziffern',
      'Kopiert', 'Kopieren fehlgeschlagen', 'Sprachausgabe nicht verfügbar', 'Wird vorgelesen', 'Verlauf geladen',
      'Verlauf gelöscht'
    ],
    el: [
      'Γλώσσα', 'Ιστορικό', 'Εκκαθάριση', 'Δεν υπάρχουν ακόμη υπολογισμοί', 'Οι υπολογισμοί θα εμφανίζονται εδώ',
      'Εκφώνηση αποτελέσματος', 'Αντιγραφή αποτελέσματος', 'Εναλλαγή υποδείξεων ψηφίων', 'Εναλλαγή ιστορικού', 'Εναλλαγή θέματος',
      'Δεν επιτρέπεται διαίρεση με το μηδέν', 'Σφάλμα υπολογισμού', 'Το αποτέλεσμα είναι εκτός ορίων', 'Έως 12 ψηφία',
      'Αντιγράφηκε', 'Η αντιγραφή απέτυχε', 'Η εκφώνηση δεν υποστηρίζεται', 'Εκφώνηση σε εξέλιξη', 'Το ιστορικό φορτώθηκε',
      'Το ιστορικό διαγράφηκε'
    ],
    es: [
      'Idioma', 'Historial', 'Borrar', 'Aún no hay cálculos', 'Los cálculos aparecerán aquí',
      'Leer resultado', 'Copiar resultado', 'Mostrar pistas de dígitos', 'Mostrar historial', 'Cambiar tema',
      'No se puede dividir entre cero', 'Error de cálculo', 'Resultado fuera de rango', 'Máximo 12 dígitos',
      'Copiado', 'No se pudo copiar', 'La voz no está disponible', 'Reproduciendo', 'Historial cargado',
      'Historial borrado'
    ],
    eu: [
      'Hizkuntza', 'Historia', 'Garbitu', 'Oraindik ez dago kalkulurik', 'Kalkuluak hemen agertuko dira',
      'Emaitza entzun', 'Emaitza kopiatu', 'Digituen laguntzak erakutsi', 'Historia txandakatu', 'Gaia txandakatu',
      'Ezin da zeroz zatitu', 'Kalkulu-errorea', 'Emaitza barrutitik kanpo dago', 'Gehienez 12 digitu',
      'Kopiatuta', 'Ezin izan da kopiatu', 'Ahotsa ez dago erabilgarri', 'Irakurtzen', 'Historia kargatu da',
      'Historia garbitu da'
    ],
    fa: [
      'زبان', 'تاریخچه', 'پاک کردن', 'هنوز محاسبه‌ای وجود ندارد', 'محاسبات اینجا نمایش داده می‌شوند',
      'خواندن نتیجه', 'کپی نتیجه', 'نمایش راهنمای رقم‌ها', 'تغییر تاریخچه', 'تغییر پوسته',
      'تقسیم بر صفر ممکن نیست', 'خطای محاسبه', 'نتیجه خارج از محدوده است', 'حداکثر ۱۲ رقم',
      'کپی شد', 'کپی ناموفق بود', 'گفتار پشتیبانی نمی‌شود', 'در حال خواندن', 'تاریخچه بارگذاری شد',
      'تاریخچه پاک شد'
    ],
    fi: [
      'Kieli', 'Historia', 'Tyhjennä', 'Ei laskutoimituksia vielä', 'Laskutoimitukset näkyvät tässä',
      'Lue tulos ääneen', 'Kopioi tulos', 'Näytä numerovihjeet', 'Vaihda historia', 'Vaihda teema',
      'Nollalla ei voi jakaa', 'Laskuvirhe', 'Tulos on sallitun alueen ulkopuolella', 'Enintään 12 numeroa',
      'Kopioitu', 'Kopiointi epäonnistui', 'Puhe ei ole tuettu', 'Luetaan ääneen', 'Historia ladattu',
      'Historia tyhjennetty'
    ],
    fil: [
      'Wika', 'Kasaysayan', 'I-clear', 'Wala pang mga kalkulasyon', 'Lalabas dito ang mga kalkulasyon',
      'Bigkasin ang resulta', 'Kopyahin ang resulta', 'Ipakita ang mga gabay sa digit', 'I-toggle ang kasaysayan', 'I-toggle ang tema',
      'Hindi maaaring hatiin sa zero', 'Error sa kalkulasyon', 'Lampas sa saklaw ang resulta', 'Pinakamataas na 12 digit',
      'Nakopya', 'Hindi nakopya', 'Hindi suportado ang pagsasalita', 'Binibigkas', 'Na-load ang kasaysayan',
      'Na-clear ang kasaysayan'
    ],
    fr: [
      'Langue', 'Historique', 'Effacer', 'Aucun calcul pour le moment', 'Les calculs apparaîtront ici',
      'Énoncer le résultat', 'Copier le résultat', 'Afficher les repères des chiffres', 'Afficher l’historique', 'Changer le thème',
      'Impossible de diviser par zéro', 'Erreur de calcul', 'Résultat hors limites', '12 chiffres maximum',
      'Copié', 'Échec de la copie', 'La synthèse vocale n’est pas disponible', 'Lecture en cours', 'Historique chargé',
      'Historique effacé'
    ],
    gu: [
      'ભાષા', 'ઇતિહાસ', 'સાફ કરો', 'હજુ કોઈ ગણતરી નથી', 'ગણતરીઓ અહીં દેખાશે',
      'પરિણામ બોલો', 'પરિણામ કૉપિ કરો', 'અંકના સંકેતો બતાવો', 'ઇતિહાસ ટૉગલ કરો', 'થીમ ટૉગલ કરો',
      'શૂન્યથી ભાગી શકાય નહીં', 'ગણતરીની ભૂલ', 'પરિણામ મર્યાદાની બહાર છે', 'વધુમાં વધુ ૧૨ અંક',
      'કૉપિ થયું', 'કૉપિ નિષ્ફળ', 'વાણી સપોર્ટ ઉપલબ્ધ નથી', 'બોલાઈ રહ્યું છે', 'ઇતિહાસ લોડ થયો',
      'ઇતિહાસ સાફ થયો'
    ],
    ha: [
      'Harshe', 'Tarihi', 'Share', 'Babu lissafi tukuna', 'Lissafi za su bayyana a nan',
      'Karanta sakamako', 'Kwafi sakamako', 'Nuna alamun lambobi', 'Canza tarihi', 'Canza jigo',
      'Ba za a iya raba da sifili ba', 'Kuskuren lissafi', 'Sakamako ya wuce iyaka', 'Matsakaicin lambobi 12',
      'An kwafa', 'Kwafi ya kasa', 'Ba a tallafa wa magana ba', 'Ana karantawa', 'An loda tarihi',
      'An share tarihi'
    ],
    he: [
      'שפה', 'היסטוריה', 'נקה', 'אין עדיין חישובים', 'החישובים יופיעו כאן',
      'הקראת התוצאה', 'העתקת התוצאה', 'הצגת רמזי ספרות', 'הצגת היסטוריה', 'החלפת ערכת נושא',
      'לא ניתן לחלק באפס', 'שגיאת חישוב', 'התוצאה מחוץ לטווח', 'עד 12 ספרות',
      'הועתק', 'ההעתקה נכשלה', 'הקראה קולית אינה נתמכת', 'מקריא', 'ההיסטוריה נטענה',
      'ההיסטוריה נוקתה'
    ],
    hi: [
      'भाषा', 'इतिहास', 'मिटाएँ', 'अभी तक कोई गणना नहीं', 'गणनाएँ यहाँ दिखाई देंगी',
      'परिणाम बोलें', 'परिणाम कॉपी करें', 'अंक संकेत दिखाएँ', 'इतिहास टॉगल करें', 'थीम टॉगल करें',
      'शून्य से भाग नहीं कर सकते', 'गणना त्रुटि', 'परिणाम सीमा से बाहर है', 'अधिकतम १२ अंक',
      'कॉपी किया गया', 'कॉपी विफल', 'वाणी समर्थित नहीं है', 'बोला जा रहा है', 'इतिहास लोड हुआ',
      'इतिहास मिटाया गया'
    ],
    hr: [
      'Jezik', 'Povijest', 'Očisti', 'Još nema izračuna', 'Izračuni će se prikazati ovdje',
      'Izgovori rezultat', 'Kopiraj rezultat', 'Prikaži pomoć za znamenke', 'Uključi povijest', 'Promijeni temu',
      'Nije moguće dijeliti s nulom', 'Pogreška izračuna', 'Rezultat je izvan raspona', 'Najviše 12 znamenki',
      'Kopirano', 'Kopiranje nije uspjelo', 'Govorna funkcija nije podržana', 'Izgovara se', 'Povijest učitana',
      'Povijest očišćena'
    ],
    hu: [
      'Nyelv', 'Előzmények', 'Törlés', 'Még nincs számítás', 'A számítások itt jelennek meg',
      'Eredmény felolvasása', 'Eredmény másolása', 'Számjegytippek megjelenítése', 'Előzmények váltása', 'Téma váltása',
      'Nullával nem lehet osztani', 'Számítási hiba', 'Az eredmény kívül esik a tartományon', 'Legfeljebb 12 számjegy',
      'Másolva', 'A másolás nem sikerült', 'A beszéd nem támogatott', 'Felolvasás', 'Előzmények betöltve',
      'Előzmények törölve'
    ],
    id: [
      'Bahasa', 'Riwayat', 'Hapus', 'Belum ada perhitungan', 'Perhitungan akan muncul di sini',
      'Bacakan hasil', 'Salin hasil', 'Tampilkan petunjuk angka', 'Alihkan riwayat', 'Alihkan tema',
      'Tidak dapat membagi dengan nol', 'Kesalahan perhitungan', 'Hasil di luar rentang', 'Maksimal 12 angka',
      'Disalin', 'Gagal menyalin', 'Ucapan tidak didukung', 'Sedang membacakan', 'Riwayat dimuat',
      'Riwayat dihapus'
    ],
    it: [
      'Lingua', 'Cronologia', 'Cancella', 'Nessun calcolo ancora', 'I calcoli appariranno qui',
      'Leggi il risultato', 'Copia il risultato', 'Mostra suggerimenti sulle cifre', 'Mostra cronologia', 'Cambia tema',
      'Impossibile dividere per zero', 'Errore di calcolo', 'Risultato fuori intervallo', 'Massimo 12 cifre',
      'Copiato', 'Copia non riuscita', 'Sintesi vocale non supportata', 'Lettura in corso', 'Cronologia caricata',
      'Cronologia cancellata'
    ],
    ja: [
      '言語', '履歴', '消去', '計算履歴はありません', '計算結果がここに表示されます',
      '結果を読み上げる', '結果をコピー', '数字のヒントを切り替え', '履歴を切り替え', 'テーマを切り替え',
      'ゼロで割ることはできません', '計算エラー', '結果が範囲外です', '最大12桁です',
      'コピーしました', 'コピーに失敗しました', '音声読み上げに対応していません', '読み上げ中', '履歴を読み込みました',
      '履歴を消去しました'
    ],
    ka: [
      'ენა', 'ისტორია', 'გასუფთავება', 'გამოთვლები ჯერ არ არის', 'გამოთვლები აქ გამოჩნდება',
      'შედეგის გახმოვანება', 'შედეგის კოპირება', 'ციფრების მინიშნებების ჩვენება', 'ისტორიის გადართვა', 'თემის გადართვა',
      'ნულზე გაყოფა შეუძლებელია', 'გამოთვლის შეცდომა', 'შედეგი დიაპაზონს სცილდება', 'მაქსიმუმ 12 ციფრი',
      'კოპირებულია', 'კოპირება ვერ მოხერხდა', 'მეტყველება მხარდაჭერილი არ არის', 'იკითხება', 'ისტორია ჩაიტვირთა',
      'ისტორია გასუფთავდა'
    ],
    kk: [
      'Тіл', 'Тарих', 'Тазалау', 'Әзірге есептеулер жоқ', 'Есептеулер осында көрсетіледі',
      'Нәтижені дыбыстау', 'Нәтижені көшіру', 'Сан ишараларын көрсету', 'Тарихты ауыстыру', 'Тақырыпты ауыстыру',
      'Нөлге бөлуге болмайды', 'Есептеу қатесі', 'Нәтиже ауқымнан тыс', 'Ең көбі 12 сан',
      'Көшірілді', 'Көшіру сәтсіз аяқталды', 'Сөйлеу қолжетімді емес', 'Дыбысталып жатыр', 'Тарих жүктелді',
      'Тарих тазартылды'
    ],
    kn: [
      'ಭಾಷೆ', 'ಇತಿಹಾಸ', 'ಅಳಿಸಿ', 'ಇನ್ನೂ ಯಾವುದೇ ಲೆಕ್ಕಾಚಾರಗಳಿಲ್ಲ', 'ಲೆಕ್ಕಾಚಾರಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ',
      'ಫಲಿತಾಂಶವನ್ನು ಓದಿ', 'ಫಲಿತಾಂಶವನ್ನು ನಕಲಿಸಿ', 'ಅಂಕಿ ಸೂಚನೆಗಳನ್ನು ತೋರಿಸಿ', 'ಇತಿಹಾಸ ಬದಲಿಸಿ', 'ಥೀಮ್ ಬದಲಿಸಿ',
      'ಶೂನ್ಯದಿಂದ ಭಾಗಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ', 'ಲೆಕ್ಕಾಚಾರದ ದೋಷ', 'ಫಲಿತಾಂಶ ಮಿತಿಯನ್ನು ಮೀರಿದೆ', 'ಗರಿಷ್ಠ 12 ಅಂಕಿಗಳು',
      'ನಕಲಿಸಲಾಗಿದೆ', 'ನಕಲು ವಿಫಲವಾಗಿದೆ', 'ಧ್ವನಿ ಬೆಂಬಲಿತವಲ್ಲ', 'ಓದಲಾಗುತ್ತಿದೆ', 'ಇತಿಹಾಸ ಲೋಡ್ ಆಗಿದೆ',
      'ಇತಿಹಾಸ ಅಳಿಸಲಾಗಿದೆ'
    ],
    ko: [
      '언어', '기록', '지우기', '아직 계산 내역이 없습니다', '계산 내역이 여기에 표시됩니다',
      '결과 읽기', '결과 복사', '숫자 힌트 표시', '기록 전환', '테마 전환',
      '0으로 나눌 수 없습니다', '계산 오류', '결과가 범위를 벗어났습니다', '최대 12자리',
      '복사됨', '복사 실패', '음성 기능을 지원하지 않습니다', '읽는 중', '기록을 불러왔습니다',
      '기록을 지웠습니다'
    ],
    lt: [
      'Kalba', 'Istorija', 'Išvalyti', 'Skaičiavimų dar nėra', 'Skaičiavimai bus rodomi čia',
      'Perskaityti rezultatą', 'Kopijuoti rezultatą', 'Rodyti skaitmenų užuominas', 'Perjungti istoriją', 'Perjungti temą',
      'Negalima dalyti iš nulio', 'Skaičiavimo klaida', 'Rezultatas nepatenka į intervalą', 'Daugiausia 12 skaitmenų',
      'Nukopijuota', 'Nepavyko nukopijuoti', 'Kalbos funkcija nepalaikoma', 'Skaitoma', 'Istorija įkelta',
      'Istorija išvalyta'
    ],
    lv: [
      'Valoda', 'Vēsture', 'Notīrīt', 'Aprēķinu vēl nav', 'Aprēķini tiks parādīti šeit',
      'Nolasīt rezultātu', 'Kopēt rezultātu', 'Rādīt ciparu norādes', 'Pārslēgt vēsturi', 'Pārslēgt motīvu',
      'Ar nulli dalīt nedrīkst', 'Aprēķina kļūda', 'Rezultāts ir ārpus diapazona', 'Maksimums 12 cipari',
      'Nokopēts', 'Kopēšana neizdevās', 'Runas funkcija netiek atbalstīta', 'Lasa priekšā', 'Vēsture ielādēta',
      'Vēsture notīrīta'
    ],
    mr: [
      'भाषा', 'इतिहास', 'पुसून टाका', 'अद्याप कोणतीही गणना नाही', 'गणना येथे दिसतील',
      'निकाल वाचा', 'निकाल कॉपी करा', 'अंक सूचना दाखवा', 'इतिहास बदला', 'थीम बदला',
      'शून्याने भागता येत नाही', 'गणनेत त्रुटी', 'निकाल मर्यादेबाहेर आहे', 'जास्तीत जास्त १२ अंक',
      'कॉपी केले', 'कॉपी अयशस्वी', 'आवाज समर्थित नाही', 'वाचत आहे', 'इतिहास लोड झाला',
      'इतिहास पुसला'
    ],
    ms: [
      'Bahasa', 'Sejarah', 'Kosongkan', 'Belum ada pengiraan', 'Pengiraan akan dipaparkan di sini',
      'Sebut hasil', 'Salin hasil', 'Tunjukkan petunjuk digit', 'Togol sejarah', 'Togol tema',
      'Tidak boleh bahagi dengan sifar', 'Ralat pengiraan', 'Hasil di luar julat', 'Maksimum 12 digit',
      'Disalin', 'Gagal menyalin', 'Pertuturan tidak disokong', 'Sedang menyebut', 'Sejarah dimuatkan',
      'Sejarah dikosongkan'
    ],
    nb: [
      'Språk', 'Historikk', 'Tøm', 'Ingen beregninger ennå', 'Beregningene vises her',
      'Les opp resultatet', 'Kopier resultatet', 'Vis siffertips', 'Vis historikk', 'Bytt tema',
      'Kan ikke dele på null', 'Beregningsfeil', 'Resultatet er utenfor området', 'Maksimalt 12 sifre',
      'Kopiert', 'Kopiering mislyktes', 'Tale støttes ikke', 'Leser opp', 'Historikk lastet',
      'Historikk tømt'
    ],
    nl: [
      'Taal', 'Geschiedenis', 'Wissen', 'Nog geen berekeningen', 'Berekeningen verschijnen hier',
      'Resultaat uitspreken', 'Resultaat kopiëren', 'Cijferhulp weergeven', 'Geschiedenis omschakelen', 'Thema omschakelen',
      'Delen door nul is niet mogelijk', 'Rekenfout', 'Resultaat buiten bereik', 'Maximaal 12 cijfers',
      'Gekopieerd', 'Kopiëren mislukt', 'Spraak wordt niet ondersteund', 'Wordt uitgesproken', 'Geschiedenis geladen',
      'Geschiedenis gewist'
    ],
    pa: [
      'ਭਾਸ਼ਾ', 'ਇਤਿਹਾਸ', 'ਸਾਫ਼ ਕਰੋ', 'ਹਾਲੇ ਕੋਈ ਗਣਨਾ ਨਹੀਂ', 'ਗਣਨਾਵਾਂ ਇੱਥੇ ਦਿਖਾਈ ਦੇਣਗੀਆਂ',
      'ਨਤੀਜਾ ਬੋਲੋ', 'ਨਤੀਜਾ ਕਾਪੀ ਕਰੋ', 'ਅੰਕ ਸੰਕੇਤ ਦਿਖਾਓ', 'ਇਤਿਹਾਸ ਬਦਲੋ', 'ਥੀਮ ਬਦਲੋ',
      'ਜ਼ੀਰੋ ਨਾਲ ਭਾਗ ਨਹੀਂ ਕਰ ਸਕਦੇ', 'ਗਣਨਾ ਵਿੱਚ ਗਲਤੀ', 'ਨਤੀਜਾ ਸੀਮਾ ਤੋਂ ਬਾਹਰ ਹੈ', 'ਵੱਧ ਤੋਂ ਵੱਧ 12 ਅੰਕ',
      'ਕਾਪੀ ਹੋ ਗਿਆ', 'ਕਾਪੀ ਅਸਫਲ', 'ਬੋਲੀ ਸਮਰਥਿਤ ਨਹੀਂ', 'ਬੋਲਿਆ ਜਾ ਰਿਹਾ ਹੈ', 'ਇਤਿਹਾਸ ਲੋਡ ਹੋਇਆ',
      'ਇਤਿਹਾਸ ਸਾਫ਼ ਕੀਤਾ'
    ],
    pl: [
      'Język', 'Historia', 'Wyczyść', 'Brak obliczeń', 'Obliczenia pojawią się tutaj',
      'Odczytaj wynik', 'Kopiuj wynik', 'Pokaż podpowiedzi cyfr', 'Przełącz historię', 'Zmień motyw',
      'Nie można dzielić przez zero', 'Błąd obliczeń', 'Wynik poza zakresem', 'Maksymalnie 12 cyfr',
      'Skopiowano', 'Kopiowanie nie powiodło się', 'Mowa nie jest obsługiwana', 'Odczytywanie', 'Historia wczytana',
      'Historia wyczyszczona'
    ],
    pt: [
      'Idioma', 'Histórico', 'Limpar', 'Ainda não há cálculos', 'Os cálculos aparecerão aqui',
      'Falar resultado', 'Copiar resultado', 'Mostrar dicas dos dígitos', 'Alternar histórico', 'Alternar tema',
      'Não é possível dividir por zero', 'Erro de cálculo', 'Resultado fora do intervalo', 'Máximo de 12 dígitos',
      'Copiado', 'Falha ao copiar', 'Fala não suportada', 'A falar', 'Histórico carregado',
      'Histórico limpo'
    ],
    ro: [
      'Limbă', 'Istoric', 'Șterge', 'Nu există încă operații', 'Operațiile vor apărea aici',
      'Rostește rezultatul', 'Copiază rezultatul', 'Afișează indicii pentru cifre', 'Comută istoricul', 'Comută tema',
      'Nu se poate împărți la zero', 'Eroare de calcul', 'Rezultatul este în afara intervalului', 'Maximum 12 cifre',
      'Copiat', 'Copierea a eșuat', 'Vorbirea nu este acceptată', 'Se rostește', 'Istoric încărcat',
      'Istoric șters'
    ],
    ru: [
      'Язык', 'История', 'Очистить', 'Пока нет вычислений', 'Вычисления появятся здесь',
      'Озвучить результат', 'Копировать результат', 'Показывать подсказки цифр', 'Переключить историю', 'Сменить тему',
      'Деление на ноль невозможно', 'Ошибка вычисления', 'Результат вне диапазона', 'Не более 12 цифр',
      'Скопировано', 'Не удалось скопировать', 'Синтез речи не поддерживается', 'Воспроизведение', 'История загружена',
      'История очищена'
    ],
    sr: [
      'Jezik', 'Istorija', 'Obriši', 'Još nema izračunavanja', 'Izračunavanja će se prikazati ovde',
      'Izgovori rezultat', 'Kopiraj rezultat', 'Prikaži pomoć za cifre', 'Uključi istoriju', 'Promeni temu',
      'Nije moguće deliti nulom', 'Greška u računanju', 'Rezultat je van opsega', 'Najviše 12 cifara',
      'Kopirano', 'Kopiranje nije uspelo', 'Govor nije podržan', 'Izgovara se', 'Istorija je učitana',
      'Istorija je obrisana'
    ],
    sv: [
      'Språk', 'Historik', 'Rensa', 'Inga beräkningar ännu', 'Beräkningar visas här',
      'Läs upp resultatet', 'Kopiera resultatet', 'Visa siffertips', 'Växla historik', 'Byt tema',
      'Det går inte att dividera med noll', 'Beräkningsfel', 'Resultatet är utanför intervallet', 'Högst 12 siffror',
      'Kopierat', 'Kopieringen misslyckades', 'Tal stöds inte', 'Läser upp', 'Historik har lästs in',
      'Historiken har rensats'
    ],
    sw: [
      'Lugha', 'Historia', 'Futa', 'Bado hakuna hesabu', 'Hesabu zitaonekana hapa',
      'Soma matokeo', 'Nakili matokeo', 'Onyesha vidokezo vya tarakimu', 'Badili historia', 'Badili mandhari',
      'Haiwezekani kugawanya kwa sifuri', 'Hitilafu ya hesabu', 'Matokeo yako nje ya kiwango', 'Tarakimu zisizozidi 12',
      'Imenakiliwa', 'Imeshindwa kunakili', 'Usemi wa sauti hautumiki', 'Inasomwa', 'Historia imepakiwa',
      'Historia imefutwa'
    ],
    ta: [
      'மொழி', 'வரலாறு', 'அழி', 'கணக்கீடுகள் எதுவும் இல்லை', 'கணக்கீடுகள் இங்கே தோன்றும்',
      'முடிவைக் கேள்', 'முடிவை நகலெடு', 'இலக்கக் குறிப்புகளைக் காட்டு', 'வரலாற்றை மாற்று', 'தோற்றத்தை மாற்று',
      'பூஜ்யத்தால் வகுக்க இயலாது', 'கணக்கீட்டுப் பிழை', 'முடிவு வரம்பிற்கு வெளியே உள்ளது', 'அதிகபட்சம் 12 இலக்கங்கள்',
      'நகலெடுக்கப்பட்டது', 'நகலெடுக்க இயலவில்லை', 'ஒலி ஆதரவு இல்லை', 'வாசிக்கப்படுகிறது', 'வரலாறு ஏற்றப்பட்டது',
      'வரலாறு அழிக்கப்பட்டது'
    ],
    te: [
      'భాష', 'చరిత్ర', 'తొలగించు', 'ఇంకా లెక్కలు లేవు', 'లెక్కలు ఇక్కడ కనిపిస్తాయి',
      'ఫలితాన్ని చదవండి', 'ఫలితాన్ని కాపీ చేయండి', 'అంకెల సూచనలు చూపించు', 'చరిత్రను మార్చు', 'థీమ్‌ను మార్చు',
      'సున్నాతో భాగించలేరు', 'గణన లోపం', 'ఫలితం పరిధి దాటింది', 'గరిష్ఠంగా 12 అంకెలు',
      'కాపీ అయింది', 'కాపీ చేయడం విఫలమైంది', 'మాట్లాడే సౌకర్యం లేదు', 'చదువుతోంది', 'చరిత్ర లోడ్ అయింది',
      'చరిత్ర తొలగించబడింది'
    ],
    th: [
      'ภาษา', 'ประวัติ', 'ล้าง', 'ยังไม่มีการคำนวณ', 'การคำนวณจะแสดงที่นี่',
      'อ่านผลลัพธ์', 'คัดลอกผลลัพธ์', 'แสดงคำใบ้ตัวเลข', 'สลับประวัติ', 'สลับธีม',
      'หารด้วยศูนย์ไม่ได้', 'ข้อผิดพลาดในการคำนวณ', 'ผลลัพธ์อยู่นอกช่วง', 'สูงสุด 12 หลัก',
      'คัดลอกแล้ว', 'คัดลอกไม่สำเร็จ', 'ไม่รองรับเสียงพูด', 'กำลังอ่าน', 'โหลดประวัติแล้ว',
      'ล้างประวัติแล้ว'
    ],
    tr: [
      'Dil', 'Geçmiş', 'Temizle', 'Henüz hesaplama yok', 'Hesaplamalar burada görünecek',
      'Sonucu seslendir', 'Sonucu kopyala', 'Rakam ipuçlarını göster', 'Geçmişi aç/kapat', 'Temayı değiştir',
      'Sıfıra bölünemez', 'Hesaplama hatası', 'Sonuç aralık dışında', 'En fazla 12 rakam',
      'Kopyalandı', 'Kopyalama başarısız', 'Konuşma desteklenmiyor', 'Seslendiriliyor', 'Geçmiş yüklendi',
      'Geçmiş temizlendi'
    ],
    uk: [
      'Мова', 'Історія', 'Очистити', 'Обчислень поки немає', 'Обчислення з’являться тут',
      'Озвучити результат', 'Копіювати результат', 'Показувати підказки цифр', 'Перемкнути історію', 'Змінити тему',
      'Ділити на нуль не можна', 'Помилка обчислення', 'Результат поза діапазоном', 'Не більше 12 цифр',
      'Скопійовано', 'Не вдалося скопіювати', 'Мовлення не підтримується', 'Відтворення', 'Історію завантажено',
      'Історію очищено'
    ],
    ur: [
      'زبان', 'سرگزشت', 'صاف کریں', 'ابھی کوئی حساب نہیں', 'حساب یہاں دکھائے جائیں گے',
      'نتیجہ سنائیں', 'نتیجہ نقل کریں', 'ہندسوں کے اشارے دکھائیں', 'سرگزشت تبدیل کریں', 'تھیم تبدیل کریں',
      'صفر سے تقسیم نہیں کیا جا سکتا', 'حساب کی خرابی', 'نتیجہ حد سے باہر ہے', 'زیادہ سے زیادہ 12 ہندسے',
      'نقل ہو گیا', 'نقل ناکام ہوئی', 'آواز کی سہولت دستیاب نہیں', 'سنایا جا رہا ہے', 'سرگزشت لوڈ ہو گئی',
      'سرگزشت صاف ہو گئی'
    ],
    vi: [
      'Ngôn ngữ', 'Lịch sử', 'Xóa', 'Chưa có phép tính', 'Các phép tính sẽ xuất hiện ở đây',
      'Đọc kết quả', 'Sao chép kết quả', 'Hiện gợi ý chữ số', 'Bật/tắt lịch sử', 'Bật/tắt giao diện',
      'Không thể chia cho 0', 'Lỗi tính toán', 'Kết quả nằm ngoài phạm vi', 'Tối đa 12 chữ số',
      'Đã sao chép', 'Sao chép thất bại', 'Không hỗ trợ giọng nói', 'Đang đọc', 'Đã tải lịch sử',
      'Đã xóa lịch sử'
    ],
    yo: [
      'Èdè', 'Ìtàn', 'Pa rẹ́', 'Kò sí ìṣirò kankan síbẹ̀', 'Àwọn ìṣirò yóò hàn níbí',
      'Ka èsì sókè', 'Da èsì kọ', 'Fi àwọn ìtọ́kasí nọ́ńbà hàn', 'Yí ìtàn padà', 'Yí àkòrí padà',
      'A kò le pín pẹ̀lú òdo', 'Àṣìṣe ìṣirò', 'Èsì kọjá ààlà', 'Nọ́ńbà 12 péré jùlọ',
      'A ti da kọ', 'Da kọ kò ṣiṣẹ́', 'A kò ṣe àtìlẹ́yìn fún ohùn', 'Ó ń kà', 'A ti ṣí ìtàn',
      'A ti pa ìtàn rẹ́'
    ],
    zh: [
      '语言', '历史记录', '清除', '暂无计算记录', '计算记录会显示在这里',
      '朗读结果', '复制结果', '切换数字提示', '切换历史记录', '切换主题',
      '不能除以零', '计算错误', '结果超出范围', '最多12位数字',
      '已复制', '复制失败', '不支持语音', '正在朗读', '已加载历史记录',
      '已清除历史记录'
    ]
  };

  const calculatorNameTranslations = {
    am: 'ባለብዙ ቋንቋ ማስያ',
    ar: 'آلة حاسبة متعددة اللغات',
    az: 'Çoxdilli kalkulyator',
    bn: 'বহুভাষিক ক্যালকুলেটর',
    cs: 'Vícejazyčná kalkulačka',
    da: 'Flersproget lommeregner',
    de: 'Mehrsprachiger Taschenrechner',
    el: 'Πολύγλωσση αριθμομηχανή',
    en: 'Multi - Language Calculator',
    es: 'Calculadora multilingüe',
    eu: 'Hizkuntza anitzeko kalkulagailua',
    fa: 'ماشین‌حساب چندزبانه',
    fi: 'Monikielinen laskin',
    fil: 'Multilinggwal na calculator',
    fr: 'Calculatrice multilingue',
    gu: 'બહુભાષી કેલ્ક્યુલેટર',
    ha: 'Na’urar lissafi mai harsuna da yawa',
    he: 'מחשבון רב־לשוני',
    hi: 'बहुभाषी कैलकुलेटर',
    hr: 'Višejezični kalkulator',
    hu: 'Többnyelvű számológép',
    id: 'Kalkulator multibahasa',
    it: 'Calcolatrice multilingue',
    ja: '多言語電卓',
    ka: 'მრავალენოვანი კალკულატორი',
    kk: 'Көптілді калькулятор',
    kn: 'ಬಹುಭಾಷಾ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
    ko: '다국어 계산기',
    lt: 'Daugiakalbis skaičiuotuvas',
    lv: 'Daudzvalodu kalkulators',
    mr: 'बहुभाषिक कॅल्क्युलेटर',
    ms: 'Kalkulator berbilang bahasa',
    nb: 'Flerspråklig kalkulator',
    nl: 'Meertalige rekenmachine',
    pa: 'ਬਹੁ-ਭਾਸ਼ਾਈ ਕੈਲਕੁਲੇਟਰ',
    pl: 'Kalkulator wielojęzyczny',
    pt: 'Calculadora multilíngue',
    ro: 'Calculator multilingv',
    ru: 'Многоязычный калькулятор',
    sr: 'Višejezični kalkulator',
    sv: 'Flerspråkig miniräknare',
    sw: 'Kikokotoo cha lugha nyingi',
    ta: 'பல்மொழி கணிப்பான்',
    te: 'బహుభాషా కాలిక్యులేటర్',
    th: 'เครื่องคิดเลขหลายภาษา',
    tr: 'Çok dilli hesap makinesi',
    uk: 'Багатомовний калькулятор',
    ur: 'کثیر لسانی کیلکولیٹر',
    vi: 'Máy tính đa ngôn ngữ',
    yo: 'Ẹ̀rọ ìṣírò oní èdè púpọ̀',
    zh: '多语言计算器',
    'sr-Cyrl': 'Вишејезични калкулатор',
    'zh-Hant': '多語言計算機'
  };

  const english = Object.fromEntries(keys.map((key, index) => [key, translations.en[index]]));
  const scriptVariants = {
    'sr-Cyrl': [
      'Језик', 'Историја', 'Обриши', 'Још нема израчунавања', 'Израчунавања ће се приказати овде',
      'Изговори резултат', 'Копирај резултат', 'Прикажи помоћ за цифре', 'Укључи историју', 'Промени тему',
      'Није могуће делити нулом', 'Грешка у рачунању', 'Резултат је ван опсега', 'Највише 12 цифара',
      'Копирано', 'Копирање није успело', 'Говор није подржан', 'Изговара се', 'Историја је учитана',
      'Историја је обрисана'
    ],
    'zh-Hant': [
      '語言', '歷史紀錄', '清除', '目前沒有計算紀錄', '計算結果會顯示在這裡',
      '朗讀結果', '複製結果', '切換數字提示', '切換歷史紀錄', '切換主題',
      '無法除以零', '計算錯誤', '結果超出範圍', '最多 12 位數',
      '已複製', '複製失敗', '不支援語音', '正在朗讀', '已載入歷史紀錄',
      '已清除歷史紀錄'
    ]
  };

  global.CalculatorUI = {
    get(locale, key) {
      const variant = locale.startsWith('sr-Cyrl') ? 'sr-Cyrl'
        : locale.startsWith('zh-Hant') ? 'zh-Hant'
          : null;
      const base = locale.toLowerCase().split('-')[0];
      const values = (variant && scriptVariants[variant]) || translations[base];
      if (!values) return english[key] || key;
      const index = keys.indexOf(key);
      return index < 0 ? english[key] || key : values[index] || english[key] || key;
    },
    getAppName(locale) {
      const variant = locale.startsWith('sr-Cyrl') ? 'sr-Cyrl'
        : locale.startsWith('zh-Hant') ? 'zh-Hant'
          : null;
      const base = locale.toLowerCase().split('-')[0];
      return calculatorNameTranslations[variant] || calculatorNameTranslations[base]
        || calculatorNameTranslations.en;
    }
  };
})(window);
