/* Packly core: the packing rules, list merging and weight maths, with no DOM
   code, so it runs the same in the browser and under Node's test runner. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PacklyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY = 86400000;

  var CATEGORIES = ['docs', 'clothes', 'toiletries', 'health', 'tech', 'beach', 'outdoor', 'snow', 'work', 'faith', 'baby', 'misc', 'leave'];
  var CLIMATES = ['hot', 'mild', 'cold'];
  var TRANSPORTS = ['plane', 'train', 'bus', 'car'];
  var ACTIVITIES = ['beach', 'hiking', 'camping', 'business', 'formal', 'gym', 'snow', 'umrah', 'baby'];
  var BAGS = ['hand', 'main', 'wear'];

  /* ---------- Trip maths ---------- */

  // Parse a YYYY-MM-DD string as a calendar day (UTC midnight), or NaN.
  function dayNumber(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return NaN;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(t);
    if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return NaN;
    return Math.round(t / DAY);
  }

  function isoDay(n) { return new Date(n * DAY).toISOString().slice(0, 10); }

  function todayIso(now) {
    var d = now ? new Date(now) : new Date();
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function addDays(iso, n) { return isoDay(dayNumber(iso) + n); }

  function nights(trip) {
    var a = dayNumber(trip.start), b = dayNumber(trip.end);
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.max(0, b - a);
  }

  function days(trip) { return nights(trip) + 1; }

  // Days of clothes to bring: with laundry you rarely need more than five,
  // and nobody packs a fresh shirt for every day of a month away.
  function clothesDays(trip) {
    var d = days(trip);
    return Math.min(d, trip.laundry ? 5 : 10);
  }

  // Where the trip stands relative to today: before, during or after.
  function timing(trip, today) {
    var t = dayNumber(today), a = dayNumber(trip.start), b = dayNumber(trip.end);
    if (isNaN(t) || isNaN(a)) return { phase: 'none', n: 0 };
    if (isNaN(b)) b = a;
    if (t < a) return { phase: 'before', n: a - t };
    if (t <= b) return { phase: 'during', n: b - t };
    return { phase: 'after', n: t - b };
  }

  /* ---------- Item catalogue ---------- */

  function has(trip, a) { return (trip.activities || []).indexOf(a) !== -1; }
  function publicTransport(trip) { return trip.transport === 'plane' || trip.transport === 'train' || trip.transport === 'bus'; }

  // Each item: id, category, grams each, per person or per group, default
  // bag, names in English, French and Arabic, and a rule that returns how
  // many to bring for a trip (0 means leave it out).
  var CATALOG = [
    // Documents
    ['id_card', 'docs', 10, 'person', 'hand', 'ID card', 'Carte d’identité', 'بطاقة التعريف', function () { return 1; }],
    ['passport', 'docs', 40, 'person', 'hand', 'Passport', 'Passeport', 'جواز السفر', function (t) { return t.abroad ? 1 : 0; }],
    ['visa', 'docs', 10, 'person', 'hand', 'Visa and entry papers', 'Visa et papiers d’entrée', 'التأشيرة ووثائق الدخول', function (t) { return t.abroad ? 1 : 0; }],
    ['tickets', 'docs', 10, 'person', 'hand', 'Tickets or boarding passes', 'Billets ou cartes d’embarquement', 'التذاكر أو بطاقات الصعود', function (t) { return publicTransport(t) ? 1 : 0; }],
    ['licence', 'docs', 10, 'group', 'hand', 'Driving licence', 'Permis de conduire', 'رخصة السياقة', function (t) { return t.transport === 'car' ? 1 : 0; }],
    ['car_papers', 'docs', 30, 'group', 'hand', 'Car registration and insurance', 'Carte grise et assurance', 'البطاقة الرمادية وتأمين السيارة', function (t) { return t.transport === 'car' ? 1 : 0; }],
    ['bookings', 'docs', 10, 'group', 'hand', 'Hotel bookings', 'Réservations d’hôtel', 'حجوزات الفندق', function (t) { return nights(t) > 0 && !has(t, 'camping') ? 1 : 0; }],
    ['travel_insurance', 'docs', 10, 'person', 'hand', 'Travel insurance', 'Assurance voyage', 'تأمين السفر', function (t) { return t.abroad ? 1 : 0; }],
    ['copies', 'docs', 20, 'group', 'main', 'Copies of your documents', 'Copies de vos papiers', 'نسخ من وثائقك', function (t) { return t.abroad ? 1 : 0; }],
    ['cards', 'docs', 60, 'person', 'hand', 'Wallet, cash and cards', 'Portefeuille, espèces et cartes', 'المحفظة والنقود والبطاقات', function () { return 1; }],
    ['currency', 'docs', 20, 'group', 'hand', 'Some local currency', 'Un peu de monnaie locale', 'قليل من العملة المحلية', function (t) { return t.abroad ? 1 : 0; }],
    ['keys', 'docs', 80, 'group', 'hand', 'House keys', 'Clés de la maison', 'مفاتيح المنزل', function () { return 1; }],
    ['pen', 'docs', 10, 'group', 'hand', 'Pen for forms', 'Stylo pour les formulaires', 'قلم لملء الاستمارات', function (t) { return t.abroad && t.transport === 'plane' ? 1 : 0; }],

    // Clothes
    ['underwear', 'clothes', 60, 'person', 'main', 'Underwear', 'Sous-vêtements', 'ملابس داخلية', function (t) { return clothesDays(t) + (nights(t) > 0 ? 1 : 0); }],
    ['socks', 'clothes', 50, 'person', 'main', 'Pairs of socks', 'Paires de chaussettes', 'أزواج جوارب', function (t) { return clothesDays(t) + (nights(t) > 0 ? 1 : 0); }],
    ['tops', 'clothes', 150, 'person', 'main', 'T-shirts and tops', 'T-shirts et hauts', 'قمصان وبلوزات', function (t) { return nights(t) === 0 ? 0 : Math.max(1, clothesDays(t) - (has(t, 'business') ? Math.ceil(clothesDays(t) / 2) : 0)); }],
    ['trousers', 'clothes', 500, 'person', 'main', 'Trousers', 'Pantalons', 'سراويل', function (t) { return nights(t) === 0 ? 0 : t.climate === 'hot' ? 1 : Math.max(1, Math.ceil(clothesDays(t) / 3)); }],
    ['shorts', 'clothes', 200, 'person', 'main', 'Shorts', 'Shorts', 'سراويل قصيرة', function (t) { return t.climate === 'hot' && nights(t) > 0 ? Math.max(1, Math.ceil(clothesDays(t) / 2)) : 0; }],
    ['sleepwear', 'clothes', 250, 'person', 'main', 'Pyjamas', 'Pyjama', 'ملابس النوم', function (t) { return nights(t) === 0 ? 0 : nights(t) > 7 && !t.laundry ? 2 : 1; }],
    ['sweater', 'clothes', 400, 'person', 'main', 'Sweater or fleece', 'Pull ou polaire', 'كنزة صوفية', function (t) { return t.climate === 'cold' ? (nights(t) > 4 ? 2 : 1) : t.climate === 'mild' ? 1 : 0; }],
    ['light_jacket', 'clothes', 450, 'person', 'wear', 'Light jacket', 'Veste légère', 'سترة خفيفة', function (t) { return t.climate === 'mild' ? 1 : 0; }],
    ['coat', 'clothes', 1200, 'person', 'wear', 'Warm coat', 'Manteau chaud', 'معطف دافئ', function (t) { return t.climate === 'cold' ? 1 : 0; }],
    ['rain_jacket', 'clothes', 350, 'person', 'main', 'Rain jacket', 'Veste de pluie', 'سترة مطر', function (t) { return t.rain && (has(t, 'hiking') || has(t, 'camping') || t.climate === 'hot') ? 1 : 0; }],
    ['walking_shoes', 'clothes', 800, 'person', 'wear', 'Comfortable walking shoes', 'Chaussures de marche confortables', 'حذاء مريح للمشي', function () { return 1; }],
    ['sandals', 'clothes', 300, 'person', 'main', 'Sandals or flip-flops', 'Sandales ou tongs', 'صندل أو شبشب', function (t) { return t.climate === 'hot' || has(t, 'beach') || has(t, 'umrah') ? 1 : 0; }],
    ['sun_hat', 'clothes', 80, 'person', 'main', 'Sun hat or cap', 'Chapeau ou casquette', 'قبعة شمس', function (t) { return t.climate === 'hot' || has(t, 'beach') ? 1 : 0; }],
    ['beanie', 'clothes', 80, 'person', 'main', 'Warm hat', 'Bonnet', 'قبعة صوفية', function (t) { return t.climate === 'cold' || has(t, 'snow') ? 1 : 0; }],
    ['gloves', 'clothes', 100, 'person', 'main', 'Gloves', 'Gants', 'قفازات', function (t) { return t.climate === 'cold' || has(t, 'snow') ? 1 : 0; }],
    ['scarf', 'clothes', 150, 'person', 'main', 'Scarf', 'Écharpe', 'وشاح', function (t) { return t.climate === 'cold' ? 1 : 0; }],
    ['thermals', 'clothes', 200, 'person', 'main', 'Thermal base layers', 'Sous-couches thermiques', 'ملابس حرارية داخلية', function (t) { return has(t, 'snow') || (t.climate === 'cold' && (has(t, 'hiking') || has(t, 'camping'))) ? 2 : 0; }],
    ['belt', 'clothes', 150, 'person', 'main', 'Belt', 'Ceinture', 'حزام', function (t) { return has(t, 'business') || has(t, 'formal') ? 1 : 0; }],

    // Toiletries
    ['toothbrush', 'toiletries', 20, 'person', 'main', 'Toothbrush', 'Brosse à dents', 'فرشاة الأسنان', function (t) { return nights(t) > 0 ? 1 : 0; }],
    ['toothpaste', 'toiletries', 100, 'group', 'main', 'Toothpaste', 'Dentifrice', 'معجون الأسنان', function (t) { return nights(t) > 0 ? 1 : 0; }],
    ['deodorant', 'toiletries', 100, 'person', 'main', 'Deodorant', 'Déodorant', 'مزيل العرق', function (t) { return nights(t) > 0 && !has(t, 'umrah') ? 1 : 0; }],
    ['shampoo', 'toiletries', 150, 'group', 'main', 'Shampoo and shower gel', 'Shampooing et gel douche', 'شامبو وجل استحمام', function (t) { return nights(t) > 0 && !has(t, 'umrah') ? 1 : 0; }],
    ['hairbrush', 'toiletries', 60, 'person', 'main', 'Comb or hairbrush', 'Peigne ou brosse', 'مشط أو فرشاة شعر', function (t) { return nights(t) > 0 ? 1 : 0; }],
    ['razor', 'toiletries', 50, 'person', 'main', 'Razor', 'Rasoir', 'شفرة الحلاقة', function (t) { return nights(t) > 1 ? 1 : 0; }],
    ['nail_clippers', 'toiletries', 30, 'group', 'main', 'Nail clippers', 'Coupe-ongles', 'قلامة الأظافر', function (t) { return nights(t) > 6 ? 1 : 0; }],
    ['sunscreen', 'toiletries', 150, 'group', 'main', 'Sunscreen', 'Crème solaire', 'واقي الشمس', function (t) { return t.climate === 'hot' || has(t, 'beach') || has(t, 'snow') || has(t, 'hiking') ? 1 : 0; }],
    ['lip_balm', 'toiletries', 10, 'person', 'hand', 'Lip balm', 'Baume à lèvres', 'مرطب الشفاه', function (t) { return t.climate !== 'mild' || has(t, 'snow') ? 1 : 0; }],
    ['liquids_bag', 'toiletries', 20, 'person', 'hand', 'Clear bag for liquids', 'Sac transparent pour liquides', 'كيس شفاف للسوائل', function (t) { return t.transport === 'plane' ? 1 : 0; }],
    ['travel_towel', 'toiletries', 250, 'person', 'main', 'Quick-dry towel', 'Serviette microfibre', 'منشفة سريعة الجفاف', function (t) { return has(t, 'camping') || has(t, 'hiking') && nights(t) > 0 ? 1 : 0; }],

    // Health
    ['medicines', 'health', 50, 'person', 'hand', 'Your regular medicines', 'Vos médicaments habituels', 'أدويتك المعتادة', function () { return 1; }],
    ['painkillers', 'health', 20, 'group', 'hand', 'Painkillers', 'Antidouleurs', 'مسكنات الألم', function () { return 1; }],
    ['sanitizer', 'health', 60, 'group', 'hand', 'Hand sanitiser', 'Gel hydroalcoolique', 'معقم اليدين', function () { return 1; }],
    ['first_aid', 'health', 200, 'group', 'main', 'First aid kit', 'Trousse de secours', 'حقيبة إسعافات أولية', function (t) { return has(t, 'hiking') || has(t, 'camping') || has(t, 'baby') || nights(t) > 6 ? 1 : 0; }],
    ['repellent', 'health', 100, 'group', 'main', 'Insect repellent', 'Anti-moustiques', 'طارد الحشرات', function (t) { return t.climate === 'hot' && (has(t, 'hiking') || has(t, 'camping') || has(t, 'beach')) || has(t, 'camping') ? 1 : 0; }],
    ['sunglasses', 'health', 30, 'person', 'hand', 'Sunglasses', 'Lunettes de soleil', 'نظارات شمسية', function (t) { return t.climate === 'hot' || has(t, 'beach') || has(t, 'snow') ? 1 : 0; }],

    // Tech
    ['phone_charger', 'tech', 80, 'person', 'hand', 'Phone charger and cable', 'Chargeur et câble de téléphone', 'شاحن الهاتف والسلك', function () { return 1; }],
    ['power_bank', 'tech', 200, 'group', 'hand', 'Power bank', 'Batterie externe', 'بطارية محمولة', function (t) { return nights(t) > 0 || has(t, 'hiking') || t.transport !== 'car' ? 1 : 0; }],
    ['adapter', 'tech', 60, 'group', 'hand', 'Plug adapter', 'Adaptateur de prise', 'محول القابس', function (t) { return t.abroad ? 1 : 0; }],
    ['headphones', 'tech', 50, 'person', 'hand', 'Headphones', 'Écouteurs', 'سماعات', function (t) { return publicTransport(t) ? 1 : 0; }],
    ['laptop', 'tech', 1500, 'person', 'hand', 'Laptop and charger', 'Ordinateur portable et chargeur', 'الحاسوب المحمول والشاحن', function (t) { return has(t, 'business') ? 1 : 0; }],

    // Beach
    ['swimsuit', 'beach', 150, 'person', 'main', 'Swimsuit', 'Maillot de bain', 'لباس السباحة', function (t) { return has(t, 'beach') ? (days(t) > 3 ? 2 : 1) : 0; }],
    ['beach_towel', 'beach', 500, 'person', 'main', 'Beach towel', 'Serviette de plage', 'منشفة الشاطئ', function (t) { return has(t, 'beach') ? 1 : 0; }],
    ['beach_bag', 'beach', 200, 'group', 'main', 'Beach bag', 'Sac de plage', 'حقيبة الشاطئ', function (t) { return has(t, 'beach') ? 1 : 0; }],
    ['after_sun', 'beach', 150, 'group', 'main', 'After-sun lotion', 'Après-soleil', 'مرطب بعد الشمس', function (t) { return has(t, 'beach') && days(t) > 2 ? 1 : 0; }],

    // Outdoor
    ['hiking_boots', 'outdoor', 1200, 'person', 'wear', 'Hiking boots', 'Chaussures de randonnée', 'حذاء المشي الجبلي', function (t) { return has(t, 'hiking') ? 1 : 0; }],
    ['daypack', 'outdoor', 600, 'person', 'main', 'Day backpack', 'Sac à dos de journée', 'حقيبة ظهر صغيرة', function (t) { return has(t, 'hiking') || has(t, 'beach') && nights(t) > 2 ? 1 : 0; }],
    ['headlamp', 'outdoor', 100, 'person', 'main', 'Headlamp or torch', 'Lampe frontale', 'مصباح الرأس', function (t) { return has(t, 'hiking') || has(t, 'camping') ? 1 : 0; }],
    ['tent', 'outdoor', 2500, 'group', 'main', 'Tent', 'Tente', 'خيمة', function (t) { return has(t, 'camping') ? 1 : 0; }],
    ['sleeping_bag', 'outdoor', 1200, 'person', 'main', 'Sleeping bag', 'Sac de couchage', 'كيس النوم', function (t) { return has(t, 'camping') ? 1 : 0; }],
    ['sleeping_mat', 'outdoor', 500, 'person', 'main', 'Sleeping mat', 'Matelas de sol', 'فرشة النوم', function (t) { return has(t, 'camping') ? 1 : 0; }],
    ['multitool', 'outdoor', 150, 'group', 'main', 'Pocket knife or multitool', 'Couteau suisse', 'سكين جيب متعددة الاستعمالات', function (t) { return has(t, 'camping') ? 1 : 0; }],
    ['stove', 'outdoor', 600, 'group', 'main', 'Camping stove and fuel', 'Réchaud et cartouche', 'موقد التخييم والغاز', function (t) { return has(t, 'camping') ? 1 : 0; }],

    // Snow
    ['ski_trousers', 'snow', 700, 'person', 'main', 'Ski trousers', 'Pantalon de ski', 'سروال التزلج', function (t) { return has(t, 'snow') ? 1 : 0; }],
    ['goggles', 'snow', 200, 'person', 'main', 'Ski goggles', 'Masque de ski', 'نظارات التزلج', function (t) { return has(t, 'snow') ? 1 : 0; }],
    ['warm_socks', 'snow', 100, 'person', 'main', 'Thick warm socks', 'Chaussettes épaisses', 'جوارب سميكة دافئة', function (t) { return has(t, 'snow') ? Math.min(3, days(t)) : 0; }],

    // Work and events
    ['work_shirts', 'work', 250, 'person', 'main', 'Work shirts or blouses', 'Chemises ou chemisiers', 'قمصان العمل', function (t) { return has(t, 'business') ? Math.max(1, Math.ceil(clothesDays(t) / 2)) : 0; }],
    ['blazer', 'work', 700, 'person', 'wear', 'Blazer or suit', 'Veste ou costume', 'سترة رسمية أو بدلة', function (t) { return has(t, 'business') ? 1 : 0; }],
    ['notebook', 'work', 250, 'person', 'hand', 'Notebook', 'Carnet', 'دفتر', function (t) { return has(t, 'business') ? 1 : 0; }],
    ['formal_outfit', 'work', 900, 'person', 'main', 'Outfit for the event', 'Tenue pour l’événement', 'لباس المناسبة', function (t) { return has(t, 'formal') ? 1 : 0; }],
    ['formal_shoes', 'work', 700, 'person', 'main', 'Dress shoes', 'Chaussures habillées', 'حذاء رسمي', function (t) { return has(t, 'formal') || has(t, 'business') ? 1 : 0; }],
    ['gym_kit', 'work', 300, 'person', 'main', 'Sports outfits', 'Tenues de sport', 'ملابس رياضية', function (t) { return has(t, 'gym') ? Math.min(3, Math.ceil(days(t) / 2)) : 0; }],
    ['trainers', 'work', 700, 'person', 'main', 'Trainers', 'Baskets', 'حذاء رياضي', function (t) { return has(t, 'gym') ? 1 : 0; }],

    // Umrah
    ['ihram', 'faith', 600, 'person', 'main', 'Ihram clothes', 'Vêtements d’ihram', 'لباس الإحرام', function (t) { return has(t, 'umrah') ? 2 : 0; }],
    ['prayer_mat', 'faith', 300, 'person', 'main', 'Travel prayer mat', 'Tapis de prière de voyage', 'سجادة صلاة للسفر', function (t) { return has(t, 'umrah') ? 1 : 0; }],
    ['unscented_care', 'faith', 200, 'group', 'main', 'Unscented soap and shampoo', 'Savon et shampooing sans parfum', 'صابون وشامبو بدون عطر', function (t) { return has(t, 'umrah') ? 1 : 0; }],
    ['prayer_book', 'faith', 150, 'person', 'hand', 'Pocket Quran or dua book', 'Coran de poche ou livre de douas', 'مصحف جيب أو كتيب أدعية', function (t) { return has(t, 'umrah') ? 1 : 0; }],
    ['shoe_bag', 'faith', 50, 'person', 'hand', 'Small bag for your shoes', 'Petit sac pour les chaussures', 'كيس صغير للأحذية', function (t) { return has(t, 'umrah') ? 1 : 0; }],

    // Baby
    ['nappies', 'baby', 35, 'group', 'main', 'Nappies', 'Couches', 'حفاضات', function (t) { return has(t, 'baby') ? Math.min(60, days(t) * 6) : 0; }],
    ['baby_wipes', 'baby', 300, 'group', 'hand', 'Baby wipes', 'Lingettes bébé', 'مناديل الأطفال المبللة', function (t) { return has(t, 'baby') ? Math.max(1, Math.ceil(days(t) / 4)) : 0; }],
    ['baby_clothes', 'baby', 100, 'group', 'main', 'Baby outfits', 'Tenues pour bébé', 'ملابس الرضيع', function (t) { return has(t, 'baby') ? Math.min(14, clothesDays(t) * 2) : 0; }],
    ['baby_food', 'baby', 400, 'group', 'hand', 'Milk, bottles and baby food', 'Lait, biberons et petits pots', 'الحليب والرضاعات وطعام الرضيع', function (t) { return has(t, 'baby') ? 1 : 0; }],
    ['stroller', 'baby', 6000, 'group', 'wear', 'Stroller or baby carrier', 'Poussette ou porte-bébé', 'عربة أو حمالة الرضيع', function (t) { return has(t, 'baby') ? 1 : 0; }],
    ['baby_toy', 'baby', 150, 'group', 'hand', 'Favourite toy or blanket', 'Doudou ou jouet préféré', 'اللعبة أو البطانية المفضلة', function (t) { return has(t, 'baby') ? 1 : 0; }],

    // Odds and ends
    ['water_bottle', 'misc', 200, 'person', 'hand', 'Water bottle', 'Gourde', 'قارورة ماء', function () { return 1; }],
    ['snacks', 'misc', 300, 'group', 'hand', 'Snacks for the road', 'Encas pour la route', 'وجبات خفيفة للطريق', function (t) { return t.transport !== 'plane' || has(t, 'hiking') || has(t, 'baby') ? 1 : 0; }],
    ['travel_pillow', 'misc', 300, 'person', 'hand', 'Travel pillow', 'Coussin de voyage', 'وسادة السفر', function (t) { return publicTransport(t) && nights(t) > 0 ? 1 : 0; }],
    ['book', 'misc', 300, 'person', 'hand', 'Book or e-reader', 'Livre ou liseuse', 'كتاب أو قارئ إلكتروني', function (t) { return publicTransport(t) || has(t, 'beach') ? 1 : 0; }],
    ['laundry_bag', 'misc', 50, 'group', 'main', 'Bag for dirty clothes', 'Sac pour le linge sale', 'كيس للملابس المتسخة', function (t) { return nights(t) > 2 ? 1 : 0; }],
    ['tote', 'misc', 50, 'group', 'main', 'Foldable shopping bag', 'Sac de courses pliable', 'كيس تسوق قابل للطي', function (t) { return nights(t) > 2 ? 1 : 0; }],
    ['padlock', 'misc', 80, 'group', 'main', 'Luggage lock', 'Cadenas de bagage', 'قفل الحقيبة', function (t) { return t.abroad || has(t, 'camping') || has(t, 'umrah') ? 1 : 0; }],
    ['umbrella', 'misc', 350, 'group', 'main', 'Umbrella', 'Parapluie', 'مظلة', function (t) { return t.rain && !has(t, 'hiking') && !has(t, 'camping') ? 1 : 0; }],

    // Before you leave home (no weight, no bag)
    ['leave_checkin', 'leave', 0, 'group', '', 'Check in online', 'Faire l’enregistrement en ligne', 'تسجيل الوصول عبر الإنترنت', function (t) { return t.transport === 'plane' ? 1 : 0; }],
    ['leave_maps', 'leave', 0, 'group', '', 'Download offline maps', 'Télécharger les cartes hors ligne', 'تحميل الخرائط دون اتصال', function (t) { return t.abroad || has(t, 'hiking') || t.transport === 'car' ? 1 : 0; }],
    ['leave_bank', 'leave', 0, 'group', '', 'Tell your bank you’re travelling', 'Prévenir votre banque du voyage', 'إخبار البنك بسفرك', function (t) { return t.abroad ? 1 : 0; }],
    ['leave_car', 'leave', 0, 'group', '', 'Check tyres, oil and fuel', 'Vérifier pneus, huile et carburant', 'فحص العجلات والزيت والوقود', function (t) { return t.transport === 'car' ? 1 : 0; }],
    ['leave_charge', 'leave', 0, 'group', '', 'Charge phone and power bank', 'Charger le téléphone et la batterie', 'شحن الهاتف والبطارية', function () { return 1; }],
    ['leave_fridge', 'leave', 0, 'group', '', 'Empty the fridge of fresh food', 'Vider le frigo des produits frais', 'إفراغ الثلاجة من الطعام الطازج', function (t) { return nights(t) > 2 ? 1 : 0; }],
    ['leave_trash', 'leave', 0, 'group', '', 'Take out the rubbish', 'Sortir les poubelles', 'إخراج القمامة', function (t) { return nights(t) > 0 ? 1 : 0; }],
    ['leave_plants', 'leave', 0, 'group', '', 'Water the plants', 'Arroser les plantes', 'سقي النباتات', function (t) { return nights(t) > 1 ? 1 : 0; }],
    ['leave_unplug', 'leave', 0, 'group', '', 'Unplug appliances and turn off the gas', 'Débrancher les appareils et couper le gaz', 'فصل الأجهزة وغلق الغاز', function (t) { return nights(t) > 0 ? 1 : 0; }],
    ['leave_windows', 'leave', 0, 'group', '', 'Close windows and lock the doors', 'Fermer les fenêtres et verrouiller', 'غلق النوافذ وإقفال الأبواب', function () { return 1; }]
  ].map(function (r) {
    return { id: r[0], cat: r[1], g: r[2], per: r[3], bag: r[4], names: { en: r[5], fr: r[6], ar: r[7] }, rule: r[8] };
  });

  var BY_ID = {};
  CATALOG.forEach(function (c) { BY_ID[c.id] = c; });

  function catalogItem(id) { return BY_ID[id] || null; }

  function itemName(item, lang) {
    if (!item) return '?';
    var c = item.ref ? BY_ID[item.ref] : null;
    if (c) return c.names[lang] || c.names.en;
    return item.name || '?';
  }

  /* ---------- Building and merging lists ---------- */

  var counter = 0;
  function uid() {
    counter = (counter + 1) % 1679616;
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + counter.toString(36);
  }

  function normalizeTrip(trip) {
    var t = trip || {};
    return {
      start: t.start, end: t.end || t.start,
      people: Math.max(1, Math.min(12, Math.round(+t.people || 1))),
      climate: CLIMATES.indexOf(t.climate) !== -1 ? t.climate : 'mild',
      rain: !!t.rain,
      transport: TRANSPORTS.indexOf(t.transport) !== -1 ? t.transport : 'plane',
      abroad: !!t.abroad,
      laundry: !!t.laundry,
      activities: (t.activities || []).filter(function (a) { return ACTIVITIES.indexOf(a) !== -1; })
    };
  }

  // What the rules suggest for a trip: [{ ref, qty }] in catalogue order.
  function suggest(trip) {
    var t = normalizeTrip(trip);
    var out = [];
    CATALOG.forEach(function (c) {
      var q = Math.max(0, Math.round(c.rule(t) || 0));
      if (!q) return;
      if (c.per === 'person' && c.cat !== 'leave') q *= t.people;
      out.push({ ref: c.id, qty: q });
    });
    return out;
  }

  function newItem(ref, qty) {
    var c = BY_ID[ref];
    return { id: uid(), ref: ref, qty: qty, packed: false, bag: c ? c.bag : 'main', cat: c ? c.cat : 'misc' };
  }

  function customItem(name, cat, opts) {
    opts = opts || {};
    return {
      id: uid(), name: String(name).trim().slice(0, 80), qty: Math.max(1, Math.round(opts.qty || 1)),
      packed: false, cat: CATEGORIES.indexOf(cat) !== -1 ? cat : 'misc',
      bag: cat === 'leave' ? '' : (BAGS.indexOf(opts.bag) !== -1 ? opts.bag : 'main'),
      g: Math.max(0, Math.round(+opts.g || 0)), mine: !!opts.mine
    };
  }

  // Rebuild a trip's list after its details change, keeping what the person
  // did by hand: ticks, bag choices, quantities they set, their own items,
  // and items they removed (those stay removed). A suggested item that no
  // longer fits the trip goes, unless it was already packed.
  function mergeList(items, trip, removed) {
    items = items || [];
    removed = removed || [];
    var wanted = suggest(trip);
    var byRef = {};
    items.forEach(function (it) { if (it.ref) byRef[it.ref] = it; });
    var out = [];
    var seen = {};
    wanted.forEach(function (w) {
      if (removed.indexOf(w.ref) !== -1) return;
      var old = byRef[w.ref];
      seen[w.ref] = true;
      if (old) {
        var keep = Object.assign({}, old);
        if (!old.qtySet) keep.qty = w.qty;
        out.push(keep);
      } else {
        out.push(newItem(w.ref, w.qty));
      }
    });
    items.forEach(function (it) {
      if (!it.ref) { out.push(it); return; }
      if (!seen[it.ref] && (it.packed || it.qtySet) && removed.indexOf(it.ref) === -1) out.push(Object.assign({}, it, { stale: true }));
    });
    return out;
  }

  function createTrip(fields, mine) {
    var trip = Object.assign({ id: uid(), name: '', dest: '', created: Date.now(), removed: [] }, fields, normalizeTrip(fields));
    trip.items = mergeList([], trip, []);
    (mine || []).forEach(function (m) {
      trip.items.push(customItem(m.name, m.cat, { qty: m.qty, bag: m.bag, g: m.g, mine: true }));
    });
    return trip;
  }

  function updateTrip(trip, fields) {
    var next = Object.assign({}, trip, fields);
    Object.assign(next, normalizeTrip(next));
    next.items = mergeList(trip.items, next, trip.removed);
    return next;
  }

  function removeItem(trip, itemId) {
    var it = (trip.items || []).filter(function (x) { return x.id === itemId; })[0];
    if (!it) return trip;
    var removed = (trip.removed || []).slice();
    if (it.ref && removed.indexOf(it.ref) === -1) removed.push(it.ref);
    return Object.assign({}, trip, { items: trip.items.filter(function (x) { return x.id !== itemId; }), removed: removed });
  }

  // Put back every suggested item the person removed by hand.
  function restoreRemoved(trip) {
    return Object.assign({}, trip, { removed: [], items: mergeList(trip.items, trip, []) });
  }

  /* ---------- Progress, weight and text ---------- */

  function progress(items, includeLeave) {
    var list = (items || []).filter(function (i) { return includeLeave || i.cat !== 'leave'; });
    var done = list.filter(function (i) { return i.packed; }).length;
    return { done: done, total: list.length, pct: list.length ? Math.round(done / list.length * 100) : 0 };
  }

  function grams(item) {
    if (item.g !== undefined && item.g !== null && !item.ref) return item.g;
    var c = item.ref ? BY_ID[item.ref] : null;
    return c ? c.g : 0;
  }

  // Estimated weight in grams for each bag. Things you wear don't count.
  function bagWeights(items) {
    var w = { hand: 0, main: 0, wear: 0 };
    (items || []).forEach(function (i) {
      if (i.cat === 'leave' || !w.hasOwnProperty(i.bag)) return;
      w[i.bag] += grams(i) * (i.qty || 1);
    });
    return w;
  }

  // Group items in a fixed order, either by category or by bag.
  function groupItems(items, by) {
    var order = by === 'bag' ? BAGS.concat(['']) : CATEGORIES;
    var key = by === 'bag' ? 'bag' : 'cat';
    var groups = {};
    (items || []).forEach(function (i) {
      var k = by === 'bag' && i.cat === 'leave' ? '' : (i[key] || '');
      (groups[k] = groups[k] || []).push(i);
    });
    return order.filter(function (k) { return groups[k] && groups[k].length; }).map(function (k) { return { key: k, items: groups[k] }; });
  }

  // A plain-text list for sharing in a message, with ☐ and ☑ boxes.
  function toText(trip, lang, labels) {
    labels = labels || {};
    var lines = [trip.name || trip.dest || 'Packly'];
    if (trip.start) lines.push(trip.start === trip.end ? trip.start : trip.start + ' → ' + trip.end);
    groupItems(trip.items, 'cat').forEach(function (g) {
      lines.push('');
      lines.push((labels[g.key] || g.key).toUpperCase());
      g.items.forEach(function (i) {
        lines.push((i.packed ? '☑ ' : '☐ ') + itemName(i, lang) + (i.qty > 1 ? ' × ' + i.qty : ''));
      });
    });
    return lines.join('\n');
  }

  /* ---------- Saved data ---------- */

  function emptyState() {
    return { version: 1, trips: [], mine: [], limits: { hand: 7, main: 23 } };
  }

  // Check and clean data from storage or a backup file.
  function sanitize(data) {
    var s = emptyState();
    if (!data || typeof data !== 'object') return s;
    if (Array.isArray(data.trips)) {
      s.trips = data.trips.filter(function (t) { return t && typeof t === 'object' && typeof t.id === 'string'; }).map(function (t) {
        var trip = Object.assign({}, t, normalizeTrip(t));
        trip.name = String(t.name || '').slice(0, 80);
        trip.dest = String(t.dest || '').slice(0, 80);
        trip.removed = Array.isArray(t.removed) ? t.removed.filter(function (r) { return BY_ID[r]; }) : [];
        trip.items = (Array.isArray(t.items) ? t.items : []).filter(function (i) {
          return i && typeof i.id === 'string' && (BY_ID[i.ref] || (typeof i.name === 'string' && i.name.trim()));
        }).map(function (i) {
          var c = BY_ID[i.ref];
          return Object.assign({}, i, {
            qty: Math.max(1, Math.min(999, Math.round(+i.qty || 1))),
            packed: !!i.packed,
            cat: c ? c.cat : (CATEGORIES.indexOf(i.cat) !== -1 ? i.cat : 'misc'),
            bag: (c ? c.cat : i.cat) === 'leave' ? '' : (BAGS.indexOf(i.bag) !== -1 ? i.bag : 'main')
          });
        });
        return trip;
      });
    }
    if (Array.isArray(data.mine)) {
      s.mine = data.mine.filter(function (m) { return m && typeof m.name === 'string' && m.name.trim(); }).map(function (m) {
        return { name: m.name.trim().slice(0, 80), cat: CATEGORIES.indexOf(m.cat) !== -1 ? m.cat : 'misc', qty: Math.max(1, Math.round(+m.qty || 1)), bag: BAGS.indexOf(m.bag) !== -1 ? m.bag : 'main', g: Math.max(0, Math.round(+m.g || 0)) };
      });
    }
    if (data.limits) {
      ['hand', 'main'].forEach(function (k) {
        var v = +data.limits[k];
        if (v > 0 && v < 100) s.limits[k] = v;
      });
    }
    return s;
  }

  // Merge a backup into what's there: trips and own items are added,
  // a trip with the same id is replaced by the backup's copy.
  function mergeBackup(current, incoming) {
    var a = sanitize(current), b = sanitize(incoming);
    var ids = {};
    b.trips.forEach(function (t) { ids[t.id] = true; });
    var trips = a.trips.filter(function (t) { return !ids[t.id]; }).concat(b.trips);
    var names = {};
    a.mine.forEach(function (m) { names[m.name.toLowerCase()] = true; });
    var mine = a.mine.concat(b.mine.filter(function (m) { return !names[m.name.toLowerCase()]; }));
    return { version: 1, trips: trips, mine: mine, limits: a.limits };
  }

  // Sort trips: upcoming and current first (soonest first), then past ones.
  function sortTrips(trips, today) {
    return trips.slice().sort(function (x, y) {
      var px = timing(x, today).phase === 'after' ? 1 : 0, py = timing(y, today).phase === 'after' ? 1 : 0;
      if (px !== py) return px - py;
      var dx = dayNumber(x.start) || 0, dy = dayNumber(y.start) || 0;
      return px ? dy - dx : dx - dy;
    });
  }

  return {
    CATEGORIES: CATEGORIES, CLIMATES: CLIMATES, TRANSPORTS: TRANSPORTS, ACTIVITIES: ACTIVITIES, BAGS: BAGS, CATALOG: CATALOG,
    dayNumber: dayNumber, isoDay: isoDay, todayIso: todayIso, addDays: addDays,
    nights: nights, days: days, clothesDays: clothesDays, timing: timing,
    catalogItem: catalogItem, itemName: itemName, uid: uid, normalizeTrip: normalizeTrip,
    suggest: suggest, newItem: newItem, customItem: customItem, mergeList: mergeList,
    createTrip: createTrip, updateTrip: updateTrip, removeItem: removeItem, restoreRemoved: restoreRemoved,
    progress: progress, grams: grams, bagWeights: bagWeights, groupItems: groupItems, toText: toText,
    emptyState: emptyState, sanitize: sanitize, mergeBackup: mergeBackup, sortTrips: sortTrips
  };
});
