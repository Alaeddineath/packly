/* Packly translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PacklyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      tagline: 'Pack without forgetting',
      skipLink: 'Skip to content',
      language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',
      close: 'Close', cancel: 'Cancel', undo: 'Undo', save: 'Save', remove: 'Remove',

      yourTrips: 'Your trips', newTrip: 'New trip',
      comingUp: 'Coming up', pastTrips: 'Past trips',
      emptyTitle: 'Where are you off to?',
      emptyHint: 'Tell Packly about your trip: dates, weather, how you travel and what you’ll do. It writes the packing list for you, with the right number of socks.',
      tripCard: 'Open {name}',
      untitled: 'Trip',
      nightsN: { one: '{n} night', other: '{n} nights' },
      dayTrip: 'Day trip',
      inDays: { one: 'in {n} day', other: 'in {n} days' },
      tomorrow: 'Tomorrow', leavingToday: 'Leaving today',
      daysLeft: { one: 'Away, {n} day left', other: 'Away, {n} days left' },
      lastDay: 'Last day', daysAgo: { one: '{n} day ago', other: '{n} days ago' },
      packedShort: '{d}/{t} packed',

      editTrip: 'Edit trip', tripName: 'Trip name', tripNamePh: 'Summer in Béjaïa',
      destination: 'Destination', destinationPh: 'City or country',
      from: 'From', to: 'To', people: 'People',
      weather: 'Weather', climate_hot: 'Hot', climate_mild: 'Mild', climate_cold: 'Cold',
      rain: 'Rain likely',
      gettingThere: 'Getting there', tr_plane: 'Plane', tr_train: 'Train', tr_bus: 'Coach', tr_car: 'Car',
      abroad: 'Going abroad', laundry: 'I can do laundry there',
      plans: 'What you’ll do',
      act_beach: 'Beach', act_hiking: 'Hiking', act_camping: 'Camping', act_business: 'Work', act_formal: 'Wedding or event',
      act_gym: 'Sport', act_snow: 'Snow', act_umrah: 'Umrah', act_baby: 'With a baby',
      previewN: { one: 'Makes a list of {n} item', other: 'Makes a list of {n} items' },
      createList: 'Make my list', saveChanges: 'Save changes',
      endBeforeStart: 'The trip can’t end before it starts.',
      deleteTrip: 'Delete trip', tripDeleted: 'Deleted {name}',
      listUpdated: 'List updated for the new trip details',

      allTrips: 'All trips', edit: 'Edit',
      packedOf: '{d} of {t} packed',
      allPacked: 'All packed. Have a good trip!',
      show: 'Show', f_all: 'All', f_todo: 'To pack', f_done: 'Packed',
      groupBy: 'Group by', g_cat: 'Category', g_bag: 'Bag',
      addItem: 'Add an item', addItemPh: 'Add something else…', add: 'Add', category: 'Category',
      cat_docs: 'Documents and money', cat_clothes: 'Clothes', cat_toiletries: 'Toiletries', cat_health: 'Health',
      cat_tech: 'Tech', cat_beach: 'Beach', cat_outdoor: 'Outdoors', cat_snow: 'Snow', cat_work: 'Work and events',
      cat_faith: 'Umrah', cat_baby: 'Baby', cat_misc: 'Odds and ends', cat_leave: 'Before you leave',
      bag_hand: 'Hand luggage', bag_main: 'Main bag', bag_wear: 'Wearing',
      bagNone: 'To do',
      groupCount: '{d}/{t}',
      packItem: 'Packed: {name}', doneItem: 'Done: {name}',
      fewer: 'One fewer', more: 'One more',
      moveBag: 'In: {bag}. Tap to move.',
      removeItem: 'Remove {name}', itemRemoved: 'Removed {name}',
      staleTag: 'not needed any more', mineTag: 'always',
      nothingHere: 'Nothing here.', allDoneHere: 'Everything here is packed.',
      restoreN: { one: 'Bring back {n} removed item', other: 'Bring back {n} removed items' },
      restored: 'Removed items are back',

      weightTitle: 'Estimated weight',
      weightOf: '{w} of {l}',
      overBy: 'Over by {w}',
      wearingNote: 'Wearing: {w}, not counted',
      weightHint: 'A rough guide from typical weights, without the bags themselves.',
      kg: 'kg',

      share: 'Share list', copied: 'List copied',
      print: 'Print', duplicate: 'Copy trip', copyOf: '{name} (copy)', duplicated: 'Trip copied',
      repack: 'Unpack all', repackHint: 'Untick everything, for packing on the way home.',
      repackConfirm: 'Untick every item on this list?', repacked: 'Everything unticked',

      alwaysPack: 'Always pack',
      alwaysPackHint: 'Things you take on every trip. Packly adds them to each new list.',
      alwaysPackPh: 'Glasses, prayer beads, chess set…', alwaysEmpty: 'Nothing yet.',
      addToCurrent: 'Also add to this trip',
      bagLimits: 'Bag limits',
      bagLimitsHint: 'Check your ticket: hand luggage is often 7 to 10 kg and a checked bag 20 to 23 kg.',
      theme: 'Theme', theme_system: 'Same as device', theme_light: 'Light', theme_dark: 'Dark',
      backup: 'Backup', exportData: 'Save a backup', importData: 'Restore a backup',
      importedN: { one: 'Restored {n} trip', other: 'Restored {n} trips' },
      importFailed: 'That file isn’t a Packly backup.',
      eraseAll: 'Erase everything', eraseConfirm: 'Erase all trips and settings on this device? This can’t be undone.', erased: 'Everything erased',
      privacy: 'Your trips stay on this device. Nothing is sent anywhere.',
      keys: 'Keys: N new trip, / add an item, Esc close.',
      offlineReady: 'Ready to use offline',
      storageFull: 'Couldn’t save: this browser’s storage is full.'
    },

    fr: {
      tagline: 'Faire sa valise sans rien oublier',
      skipLink: 'Aller au contenu',
      language: 'Langue', toggleTheme: 'Mode clair ou sombre', settings: 'Réglages',
      close: 'Fermer', cancel: 'Annuler', undo: 'Annuler', save: 'Enregistrer', remove: 'Retirer',

      yourTrips: 'Vos voyages', newTrip: 'Nouveau voyage',
      comingUp: 'À venir', pastTrips: 'Voyages passés',
      emptyTitle: 'Vous partez où ?',
      emptyHint: 'Décrivez votre voyage : dates, météo, transport et programme. Packly prépare la liste pour vous, avec le bon nombre de chaussettes.',
      tripCard: 'Ouvrir {name}',
      untitled: 'Voyage',
      nightsN: { one: '{n} nuit', other: '{n} nuits' },
      dayTrip: 'Aller-retour dans la journée',
      inDays: { one: 'dans {n} jour', other: 'dans {n} jours' },
      tomorrow: 'Demain', leavingToday: 'Départ aujourd’hui',
      daysLeft: { one: 'En voyage, encore {n} jour', other: 'En voyage, encore {n} jours' },
      lastDay: 'Dernier jour', daysAgo: { one: 'il y a {n} jour', other: 'il y a {n} jours' },
      packedShort: '{d}/{t} prêts',

      editTrip: 'Modifier le voyage', tripName: 'Nom du voyage', tripNamePh: 'Été à Béjaïa',
      destination: 'Destination', destinationPh: 'Ville ou pays',
      from: 'Du', to: 'Au', people: 'Personnes',
      weather: 'Météo', climate_hot: 'Chaud', climate_mild: 'Doux', climate_cold: 'Froid',
      rain: 'Pluie probable',
      gettingThere: 'Transport', tr_plane: 'Avion', tr_train: 'Train', tr_bus: 'Car', tr_car: 'Voiture',
      abroad: 'À l’étranger', laundry: 'Je peux faire une lessive sur place',
      plans: 'Au programme',
      act_beach: 'Plage', act_hiking: 'Randonnée', act_camping: 'Camping', act_business: 'Travail', act_formal: 'Mariage ou événement',
      act_gym: 'Sport', act_snow: 'Neige', act_umrah: 'Omra', act_baby: 'Avec un bébé',
      previewN: { one: 'Liste de {n} élément', other: 'Liste de {n} éléments' },
      createList: 'Créer ma liste', saveChanges: 'Enregistrer',
      endBeforeStart: 'Le voyage ne peut pas finir avant de commencer.',
      deleteTrip: 'Supprimer le voyage', tripDeleted: '{name} supprimé',
      listUpdated: 'Liste mise à jour selon le voyage',

      allTrips: 'Tous les voyages', edit: 'Modifier',
      packedOf: '{d} sur {t} dans la valise',
      allPacked: 'Tout est prêt. Bon voyage !',
      show: 'Afficher', f_all: 'Tout', f_todo: 'À prendre', f_done: 'Pris',
      groupBy: 'Trier par', g_cat: 'Catégorie', g_bag: 'Sac',
      addItem: 'Ajouter un élément', addItemPh: 'Ajouter autre chose…', add: 'Ajouter', category: 'Catégorie',
      cat_docs: 'Papiers et argent', cat_clothes: 'Vêtements', cat_toiletries: 'Toilette', cat_health: 'Santé',
      cat_tech: 'Électronique', cat_beach: 'Plage', cat_outdoor: 'Plein air', cat_snow: 'Neige', cat_work: 'Travail et événements',
      cat_faith: 'Omra', cat_baby: 'Bébé', cat_misc: 'Divers', cat_leave: 'Avant de partir',
      bag_hand: 'Bagage cabine', bag_main: 'Valise', bag_wear: 'Porté sur soi',
      bagNone: 'À faire',
      groupCount: '{d}/{t}',
      packItem: 'Pris : {name}', doneItem: 'Fait : {name}',
      fewer: 'Un de moins', more: 'Un de plus',
      moveBag: 'Dans : {bag}. Touchez pour déplacer.',
      removeItem: 'Retirer {name}', itemRemoved: '{name} retiré',
      staleTag: 'plus nécessaire', mineTag: 'toujours',
      nothingHere: 'Rien ici.', allDoneHere: 'Tout ce qui est ici est pris.',
      restoreN: { one: 'Remettre {n} élément retiré', other: 'Remettre {n} éléments retirés' },
      restored: 'Les éléments retirés sont revenus',

      weightTitle: 'Poids estimé',
      weightOf: '{w} sur {l}',
      overBy: '{w} de trop',
      wearingNote: 'Porté : {w}, non compté',
      weightHint: 'Une estimation à partir de poids courants, sans les sacs eux-mêmes.',
      kg: 'kg',

      share: 'Partager la liste', copied: 'Liste copiée',
      print: 'Imprimer', duplicate: 'Copier le voyage', copyOf: '{name} (copie)', duplicated: 'Voyage copié',
      repack: 'Tout décocher', repackHint: 'Tout décocher, pour refaire la valise au retour.',
      repackConfirm: 'Décocher tous les éléments de cette liste ?', repacked: 'Tout est décoché',

      alwaysPack: 'Toujours emporter',
      alwaysPackHint: 'Ce que vous prenez à chaque voyage. Packly l’ajoute à chaque nouvelle liste.',
      alwaysPackPh: 'Lunettes, chapelet, jeu d’échecs…', alwaysEmpty: 'Rien pour l’instant.',
      addToCurrent: 'Ajouter aussi à ce voyage',
      bagLimits: 'Poids autorisé',
      bagLimitsHint: 'Vérifiez votre billet : souvent 7 à 10 kg en cabine et 20 à 23 kg en soute.',
      theme: 'Thème', theme_system: 'Comme l’appareil', theme_light: 'Clair', theme_dark: 'Sombre',
      backup: 'Sauvegarde', exportData: 'Enregistrer une sauvegarde', importData: 'Restaurer une sauvegarde',
      importedN: { one: '{n} voyage restauré', other: '{n} voyages restaurés' },
      importFailed: 'Ce fichier n’est pas une sauvegarde Packly.',
      eraseAll: 'Tout effacer', eraseConfirm: 'Effacer tous les voyages et réglages de cet appareil ? C’est définitif.', erased: 'Tout a été effacé',
      privacy: 'Vos voyages restent sur cet appareil. Rien n’est envoyé.',
      keys: 'Touches : N nouveau voyage, / ajouter un élément, Échap fermer.',
      offlineReady: 'Prêt à fonctionner hors ligne',
      storageFull: 'Enregistrement impossible : le stockage du navigateur est plein.'
    },

    ar: {
      tagline: 'جهّز حقيبتك دون أن تنسى شيئًا',
      skipLink: 'انتقل إلى المحتوى',
      language: 'اللغة', toggleTheme: 'الوضع الفاتح أو الداكن', settings: 'الإعدادات',
      close: 'إغلاق', cancel: 'إلغاء', undo: 'تراجع', save: 'حفظ', remove: 'حذف',

      yourTrips: 'رحلاتك', newTrip: 'رحلة جديدة',
      comingUp: 'القادمة', pastTrips: 'رحلات سابقة',
      emptyTitle: 'إلى أين وجهتك؟',
      emptyHint: 'أخبر Packly عن رحلتك: التواريخ والطقس ووسيلة السفر وما ستفعله. سيكتب لك قائمة الأغراض بالعدد المناسب من الجوارب.',
      tripCard: 'فتح {name}',
      untitled: 'رحلة',
      nightsN: { zero: '{n} ليلة', one: 'ليلة واحدة', two: 'ليلتان', few: '{n} ليالٍ', many: '{n} ليلة', other: '{n} ليلة' },
      dayTrip: 'رحلة يوم واحد',
      inDays: { zero: 'بعد {n} يوم', one: 'بعد يوم واحد', two: 'بعد يومين', few: 'بعد {n} أيام', many: 'بعد {n} يومًا', other: 'بعد {n} يوم' },
      tomorrow: 'غدًا', leavingToday: 'السفر اليوم',
      daysLeft: { zero: 'في السفر، بقي {n} يوم', one: 'في السفر، بقي يوم واحد', two: 'في السفر، بقي يومان', few: 'في السفر، بقيت {n} أيام', many: 'في السفر، بقي {n} يومًا', other: 'في السفر، بقي {n} يوم' },
      lastDay: 'اليوم الأخير',
      daysAgo: { zero: 'منذ {n} يوم', one: 'منذ يوم واحد', two: 'منذ يومين', few: 'منذ {n} أيام', many: 'منذ {n} يومًا', other: 'منذ {n} يوم' },
      packedShort: '{d}/{t} جاهز',

      editTrip: 'تعديل الرحلة', tripName: 'اسم الرحلة', tripNamePh: 'صيف في بجاية',
      destination: 'الوجهة', destinationPh: 'مدينة أو بلد',
      from: 'من', to: 'إلى', people: 'الأشخاص',
      weather: 'الطقس', climate_hot: 'حار', climate_mild: 'معتدل', climate_cold: 'بارد',
      rain: 'أمطار محتملة',
      gettingThere: 'وسيلة السفر', tr_plane: 'طائرة', tr_train: 'قطار', tr_bus: 'حافلة', tr_car: 'سيارة',
      abroad: 'السفر إلى الخارج', laundry: 'يمكنني غسل الملابس هناك',
      plans: 'ماذا ستفعل',
      act_beach: 'الشاطئ', act_hiking: 'المشي الجبلي', act_camping: 'التخييم', act_business: 'العمل', act_formal: 'عرس أو مناسبة',
      act_gym: 'الرياضة', act_snow: 'الثلج', act_umrah: 'العمرة', act_baby: 'مع رضيع',
      previewN: { zero: 'قائمة من {n} غرض', one: 'قائمة من غرض واحد', two: 'قائمة من غرضين', few: 'قائمة من {n} أغراض', many: 'قائمة من {n} غرضًا', other: 'قائمة من {n} غرض' },
      createList: 'أنشئ قائمتي', saveChanges: 'حفظ التغييرات',
      endBeforeStart: 'لا يمكن أن تنتهي الرحلة قبل أن تبدأ.',
      deleteTrip: 'حذف الرحلة', tripDeleted: 'تم حذف {name}',
      listUpdated: 'تم تحديث القائمة حسب تفاصيل الرحلة',

      allTrips: 'كل الرحلات', edit: 'تعديل',
      packedOf: '{d} من {t} في الحقيبة',
      allPacked: 'كل شيء جاهز. رحلة سعيدة!',
      show: 'عرض', f_all: 'الكل', f_todo: 'لم يُجهّز', f_done: 'جاهز',
      groupBy: 'التجميع حسب', g_cat: 'الفئة', g_bag: 'الحقيبة',
      addItem: 'إضافة غرض', addItemPh: 'أضف شيئًا آخر…', add: 'إضافة', category: 'الفئة',
      cat_docs: 'الوثائق والمال', cat_clothes: 'الملابس', cat_toiletries: 'أدوات النظافة', cat_health: 'الصحة',
      cat_tech: 'الأجهزة', cat_beach: 'الشاطئ', cat_outdoor: 'الهواء الطلق', cat_snow: 'الثلج', cat_work: 'العمل والمناسبات',
      cat_faith: 'العمرة', cat_baby: 'الرضيع', cat_misc: 'متفرقات', cat_leave: 'قبل المغادرة',
      bag_hand: 'حقيبة اليد', bag_main: 'الحقيبة الكبيرة', bag_wear: 'ترتديه',
      bagNone: 'مهام',
      groupCount: '{d}/{t}',
      packItem: 'جاهز: {name}', doneItem: 'تم: {name}',
      fewer: 'واحد أقل', more: 'واحد أكثر',
      moveBag: 'في: {bag}. انقر للنقل.',
      removeItem: 'حذف {name}', itemRemoved: 'تم حذف {name}',
      staleTag: 'لم يعد ضروريًا', mineTag: 'دائمًا',
      nothingHere: 'لا شيء هنا.', allDoneHere: 'كل ما هنا جاهز.',
      restoreN: { zero: 'إعادة {n} غرض محذوف', one: 'إعادة غرض محذوف', two: 'إعادة غرضين محذوفين', few: 'إعادة {n} أغراض محذوفة', many: 'إعادة {n} غرضًا محذوفًا', other: 'إعادة {n} غرض محذوف' },
      restored: 'عادت الأغراض المحذوفة',

      weightTitle: 'الوزن التقديري',
      weightOf: '{w} من {l}',
      overBy: 'زيادة {w}',
      wearingNote: 'ما ترتديه: {w}، غير محسوب',
      weightHint: 'تقدير تقريبي من أوزان شائعة، دون وزن الحقائب نفسها.',
      kg: 'كغ',

      share: 'مشاركة القائمة', copied: 'تم نسخ القائمة',
      print: 'طباعة', duplicate: 'نسخ الرحلة', copyOf: '{name} (نسخة)', duplicated: 'تم نسخ الرحلة',
      repack: 'إلغاء تحديد الكل', repackHint: 'إلغاء تحديد كل شيء لتجهيز الحقيبة في طريق العودة.',
      repackConfirm: 'إلغاء تحديد كل أغراض هذه القائمة؟', repacked: 'تم إلغاء تحديد الكل',

      alwaysPack: 'آخذه دائمًا',
      alwaysPackHint: 'أشياء تأخذها في كل رحلة. يضيفها Packly إلى كل قائمة جديدة.',
      alwaysPackPh: 'نظارات، سبحة، رقعة شطرنج…', alwaysEmpty: 'لا شيء بعد.',
      addToCurrent: 'أضفه أيضًا إلى هذه الرحلة',
      bagLimits: 'الوزن المسموح',
      bagLimitsHint: 'راجع تذكرتك: حقيبة اليد غالبًا من 7 إلى 10 كغ والحقيبة المسجلة من 20 إلى 23 كغ.',
      theme: 'المظهر', theme_system: 'مثل الجهاز', theme_light: 'فاتح', theme_dark: 'داكن',
      backup: 'نسخة احتياطية', exportData: 'حفظ نسخة احتياطية', importData: 'استعادة نسخة احتياطية',
      importedN: { zero: 'تمت استعادة {n} رحلة', one: 'تمت استعادة رحلة واحدة', two: 'تمت استعادة رحلتين', few: 'تمت استعادة {n} رحلات', many: 'تمت استعادة {n} رحلة', other: 'تمت استعادة {n} رحلة' },
      importFailed: 'هذا الملف ليس نسخة احتياطية من Packly.',
      eraseAll: 'مسح كل شيء', eraseConfirm: 'مسح كل الرحلات والإعدادات من هذا الجهاز؟ لا يمكن التراجع عن ذلك.', erased: 'تم مسح كل شيء',
      privacy: 'رحلاتك تبقى على هذا الجهاز. لا يُرسل أي شيء.',
      keys: 'المفاتيح: N رحلة جديدة، / إضافة غرض، Esc إغلاق.',
      offlineReady: 'جاهز للعمل دون اتصال',
      storageFull: 'تعذّر الحفظ: مساحة التخزين في المتصفح ممتلئة.'
    }
  };

  var rules = {};
  function plural(lang, n) {
    try {
      rules[lang] = rules[lang] || new Intl.PluralRules(LANGS[lang].locale);
      return rules[lang].select(n);
    } catch (e) { return n === 1 ? 'one' : 'other'; }
  }

  function t(lang, key, params) {
    var table = STRINGS[lang] || STRINGS.en;
    var v = table[key];
    if (v === undefined) v = STRINGS.en[key];
    if (v === undefined) return key;
    if (typeof v === 'object') {
      var n = params && typeof params.n === 'number' ? params.n : 0;
      v = v[plural(lang, n)] || v.other;
    }
    if (params) {
      v = v.replace(/\{(\w+)\}/g, function (m, k) { return params[k] !== undefined ? String(params[k]) : m; });
    }
    return v;
  }

  return { LANGS: LANGS, STRINGS: STRINGS, t: t, plural: plural };
});
