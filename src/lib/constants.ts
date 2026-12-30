export const BUSINESS_INFO = {
  brandName: 'ShubhSankalpSewa',
  brandNameHi: 'शुभसंकल्पसेवा',
  phone: '9406539464',
  phoneDisplay: '+91 94065 39464',
  whatsappNumber: '919406539464',
  upiId: '7000748361@ptyes',
  merchantName: 'ShubhSankalpSewa',
  email: 'contact@shubhsankalpsewa.in',
  timingsHi: 'प्रातः 7:00 बजे से रात्रि 9:00 बजे तक (सभी दिन)',
  timingsEn: '7:00 AM to 9:00 PM IST (All Days)',
  addressHi: 'उज्जैन एवं ऑनलाइन परामर्श (समस्त भारत व विश्व)',
  addressEn: 'Ujjain, Madhya Pradesh & Worldwide Online Consultation',
} as const;

export function buildUpiUri(params: {
  amountInr: number;
  bookingCode: string;
  note?: string;
}): string {
  const qs = new URLSearchParams({
    pa: BUSINESS_INFO.upiId,
    pn: BUSINESS_INFO.merchantName,
    am: params.amountInr.toFixed(2),
    cu: 'INR',
    tr: params.bookingCode,
    tn: (params.note || `ShubhSankalpSewa ${params.bookingCode}`).slice(0, 60),
  });
  return `upi://pay?${qs.toString()}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildBookingWhatsAppMessage(params: {
  customerName: string;
  bookingCode: string;
  itemName: string;
  bookingDate: string;
  bookingTime?: string;
  amountInr: number;
  paymentStatus: string;
  upiRef?: string | null;
}): string {
  const statusLabels: Record<string, string> = {
    payment_pending: 'Payment Pending',
    verification_pending: 'Payment Verification Pending',
    verified: 'Verified',
    rejected: 'Needs Review',
  };
  return [
    'नमस्ते ShubhSankalpSewa जी,',
    '',
    'मेरी बुकिंग का विवरण:',
    `• नाम: ${params.customerName}`,
    `• बुकिंग आईडी: ${params.bookingCode}`,
    `• सेवा / पूजा: ${params.itemName}`,
    `• तिथि: ${params.bookingDate}${params.bookingTime ? ` (${params.bookingTime})` : ''}`,
    `• राशि: ₹${params.amountInr.toLocaleString('en-IN')}`,
    `• भुगतान स्थिति: ${statusLabels[params.paymentStatus] || params.paymentStatus}`,
    ...(params.upiRef ? [`• UPI संदर्भ (UTR): ${params.upiRef}`] : []),
    '',
    'कृपया मेरी बुकिंग की पुष्टि करें। धन्यवाद!',
  ].join('\n');
}

export const GENERATED_IMAGES = {
  heroTemple: '/src/assets/images/hero_vedic_temple_1798618720968.jpg',
  rudrabhishek: '/src/assets/images/puja_rudrabhishek_1798618721541.jpg',
  navgrahHavan: '/src/assets/images/puja_navgrah_havan_1798618722012.jpg',
  kundli: '/src/assets/images/kundli_consultation_1798618723291.jpg',
  lakshmiDiya: '/src/assets/images/puja_lakshmi_diya_1798618723992.jpg',
  grihaPravesh: '/src/assets/images/puja_griha_pravesh_1798618723440.jpg',
} as const;

export const BLOG_CATEGORIES = [
  { id: 'all', labelHi: 'सभी लेख', labelEn: 'All Articles' },
  { id: 'Vedic Astrology', labelHi: 'वैदिक ज्योतिष', labelEn: 'Vedic Astrology' },
  { id: 'Daily Horoscope', labelHi: 'दैनिक राशिफल', labelEn: 'Daily Horoscope' },
  { id: 'Planetary Transits', labelHi: 'ग्रह गोचर', labelEn: 'Planetary Transits' },
  { id: 'Mahadasha and Antardasha', labelHi: 'महादशा व अंतर्दशा', labelEn: 'Mahadasha & Antardasha' },
  { id: 'Marriage Astrology', labelHi: 'विवाह ज्योतिष', labelEn: 'Marriage Astrology' },
  { id: 'Career Astrology', labelHi: 'करियर ज्योतिष', labelEn: 'Career Astrology' },
  { id: 'Business Astrology', labelHi: 'व्यापार ज्योतिष', labelEn: 'Business Astrology' },
  { id: 'Spiritual Remedies', labelHi: 'आध्यात्मिक उपाय', labelEn: 'Spiritual Remedies' },
  { id: 'Vastu Shastra', labelHi: 'वास्तु शास्त्र', labelEn: 'Vastu Shastra' },
  { id: 'Festival and Muhurat', labelHi: 'त्यौहार एवं मुहूर्त', labelEn: 'Festival & Muhurat' },
] as const;

export const FAQS = [
  {
    qHi: 'ऑनलाइन कुंडली परामर्श कैसे बुक किया जाता है?',
    qEn: 'How do I book an online Kundli consultation?',
    aHi: 'कुंडली परामर्श पृष्ठ पर जाकर अपनी सेवा चुनें, जन्म तिथि, समय, स्थान व पसंदीदा स्लॉट भरें और UPI QR कोड से भुगतान करें। भुगतान सत्यापन के बाद व्हाट्सएप व कॉल पर निश्चित समय पर परामर्श दिया जाता है।',
    aEn: 'Visit the Kundli Consultation page, select your preferred service, enter your birth details and preferred slot, and pay securely via UPI QR. Once verified, Pandit Ji connects via call or video at the scheduled time.',
  },
  {
    qHi: 'ऑनलाइन पूजा में मेरा संकल्प और गोत्र कैसे शामिल किया जाता है?',
    qEn: 'How are my Sankalp and Gotra included in an online puja?',
    aHi: 'बुकिंग फॉर्म में आपका नाम, गोत्र, जन्म विवरण और मनोकामना ली जाती है। पूजा प्रारंभ होने से पहले वैदिक ब्राह्मण आपके नाम और गोत्र से विधिवत संकल्प लेते हैं तथा आपको लाइव वीडियो या रिकॉर्डिंग साझा की जाती है।',
    aEn: 'Your name, gotra, birth details, and prayer intention are recorded during booking. Our Vedic priests take a formal Sankalp in your name before the ritual and share live video or recordings.',
  },
  {
    qHi: 'UPI भुगतान के बाद स्थिति कब सत्यापित होती है?',
    qEn: 'When is my UPI payment verified after submission?',
    aHi: 'UPI से भुगतान करने के बाद आप UTR संदर्भ संख्या या स्क्रीनशॉट अपलोड करते हैं। आपकी बुकिंग "Payment Verification Pending" के रूप में सुरक्षित होती है और हमारी टीम द्वारा बैंक सत्यापन के बाद ही पुष्टि (Confirmed) की जाती है।',
    aEn: 'After paying via UPI, you submit your UTR reference or screenshot. Your booking stays in "Payment Verification Pending" until our team completes server-side bank verification, never marked paid automatically.',
  },
  {
    qHi: 'यदि मुझे अपना सही जन्म समय पता न हो तो क्या परामर्श संभव है?',
    qEn: 'Can I get guidance if I do not know my exact birth time?',
    aHi: 'हाँ, प्रश्न कुंडली (Prashna Kundli) और चंद्र राशि / हस्तरेखा सिद्धांतों के माध्यम से सटीक मार्गदर्शन दिया जाता है। जन्म समय न होने पर प्रश्न कुंडली सेवा चुनें।',
    aEn: 'Yes. Through Prashna Kundli (Horary Astrology), our Acharyas offer accurate guidance even without an exact birth time.',
  },
  {
    qHi: 'क्या पूजा की सामग्री पंडित जी द्वारा उपलब्ध कराई जाती है?',
    qEn: 'Is puja samagri provided by Pandit Ji?',
    aHi: 'मंदिर अथवा ऑनलाइन अनुष्ठान में समस्त शुद्ध वैदिक सामग्री हमारी ओर से सम्मिलित होती है। गृह प्रवेश या आपके निवास पर होने वाली पूजा के लिए संपूर्ण सामग्री सूची बुकिंग के बाद साझा की जाती है।',
    aEn: 'For temple and online anushthans, all authentic Vedic samagri is arranged by us. For home pujas, a complete samagri checklist is provided upon confirmation.',
  },
  {
    qHi: 'क्या मैं अपनी बुकिंग पुनर्निर्धारित (Reschedule) या रद्द कर सकता हूँ?',
    qEn: 'Can I reschedule or cancel my booking?',
    aHi: 'कस्टमर डैशबोर्ड से निर्धारित तिथि से कम से कम 24 घंटे पहले पात्र बुकिंग को पुनर्निर्धारित या रद्द करने का अनुरोध किया जा सकता है। विवरण के लिए हमारी रिफंड नीति देखें।',
    aEn: 'Eligible bookings can be rescheduled or cancelled from your Customer Dashboard at least 24 hours before the scheduled slot. Please review our Refund Policy for complete details.',
  },
] as const;

export const LEGAL_DOCS = {
  privacy: {
    titleHi: 'गोपनीयता नीति (Privacy Policy)',
    titleEn: 'Privacy Policy',
    bodyHi: `ShubhSankalpSewa आपके व्यक्तिगत और जन्म-संबंधी विवरणों की पूर्ण गोपनीयता का सम्मान करता है।

1. एकत्रित जानकारी: बुकिंग के दौरान प्राप्त आपका नाम, मोबाइल नंबर, व्हाट्सएप नंबर, ईमेल, जन्म तिथि, जन्म समय, जन्म स्थान, गोत्र और अपलोड की गई कुंडली PDF का उपयोग केवल वैदिक ज्योतिष परामर्श, पूजा संकल्प और बुकिंग संचार के लिए किया जाता है।

2. डेटा सुरक्षा: आपका डेटा सुरक्षित सर्वर और एन्क्रिप्टेड कनेक्शन में संग्रहित रहता है। भुगतान स्क्रीनशॉट एवं व्यक्तिगत रिपोर्ट केवल संबंधित ग्राहक और अधिकृत व्यवस्थापक को ही उपलब्ध होते हैं।

3. तृतीय पक्ष साझाकरण: हम आपकी व्यक्तिगत जानकारी किसी भी बाहरी विज्ञापन या विपणन संस्था को नहीं बेचते या साझा नहीं करते।

4. संपर्क: डेटा सुधार या हटाने के अनुरोध के लिए +91 94065 39464 या contact@shubhsankalpsewa.in पर संपर्क करें।`,
    bodyEn: `ShubhSankalpSewa respects the complete confidentiality of your personal and birth information.

1. Information Collected: Your name, mobile number, WhatsApp number, email, date/time/place of birth, gotra, and uploaded Kundli PDFs are used solely for Vedic consultation, puja Sankalp, and booking communication.

2. Data Security: All records are stored in protected server-side PostgreSQL storage with authenticated access controls. Payment screenshots and downloadable reports are accessible only to the booking owner and verified administrators.

3. Third-Party Sharing: We never sell, rent, or distribute your personal information to external advertisers or marketers.

4. Contact: To request data updates or deletion, contact us at +91 94065 39464 or contact@shubhsankalpsewa.in.`,
  },
  terms: {
    titleHi: 'नियम एवं शर्तें (Terms and Conditions)',
    titleEn: 'Terms and Conditions',
    bodyHi: `ShubhSankalpSewa वेबसाइट और सेवाओं का उपयोग करके आप निम्न शर्तों से सहमत होते हैं:

1. सेवा का स्वरूप: समस्त ज्योतिष परामर्श, पंचांग गणना एवं वैदिक पूजाएं पारंपरिक भारतीय शास्त्रों व आस्था पर आधारित आध्यात्मिक सेवाएं हैं।

2. बुकिंग पुष्टि: कोई भी बुकिंग केवल भुगतान की वास्तविक सत्यापन प्रक्रिया पूर्ण होने के बाद ही पुष्ट (Confirmed) मानी जाती है।

3. सटीक विवरण: सटीक कुंडली विश्लेषण व पूजा संकल्प हेतु सही जन्म तिथि, समय, स्थान व गोत्र उपलब्ध कराना ग्राहक की जिम्मेदारी है।

4. आचार संहिता: परामर्श के दौरान शिष्टाचार बनाए रखना आवश्यक है। अपमानजनक या अनुचित व्यवहार पर बिना रिफंड सेवा समाप्त की जा सकती है।

5. अधिकार: ShubhSankalpSewa को किसी भी समय सेवाओं की तिथि, समय-स्लॉट या शुल्क अद्यतन करने का अधिकार सुरक्षित है (पूर्व-पुष्ट बुकिंग पर इसका प्रभाव नहीं पड़ेगा)।`,
    bodyEn: `By using ShubhSankalpSewa, you agree to the following terms:

1. Nature of Services: All astrology consultations, Panchang calculations, and Vedic pujas are traditional spiritual services rooted in classical Indian scriptures.

2. Booking Confirmation: Bookings are formally confirmed only after real server-side verification of your payment by our team or verified gateway webhook.

3. Accurate Details: Customers are responsible for providing accurate birth details, contact numbers, and gotra for Sankalp and horoscope calculations.

4. Conduct: Respectful conduct is expected during consultations and live rituals. We reserve the right to decline service in case of abusive conduct.

5. Updates: We may update service offerings, pricing, or schedules without affecting already confirmed bookings.`,
  },
  refund: {
    titleHi: 'रिफंड एवं रद्दीकरण नीति (Refund & Cancellation Policy)',
    titleEn: 'Refund and Cancellation Policy',
    bodyHi: `हम पारदर्शी और न्यायसंगत रिफंड प्रक्रिया अपनाते हैं:

1. कुंडली परामर्श: निर्धारित समय से 24 घंटे पूर्व रद्द करने पर 100% रिफंड अथवा नि:शुल्क पुनर्निर्धारण (Reschedule) उपलब्ध है। 24 घंटे के भीतर केवल एक बार पुनर्निर्धारण संभव है।

2. ऑनलाइन पूजा एवं अनुष्ठान: पूजा प्रारंभ होने और संकल्प/सामग्री व्यवस्था से 48 घंटे पहले रद्दीकरण पर 90% राशि वापस की जाती है (10% प्रशासनिक शुल्क)। संकल्प व सामग्री क्रय होने के बाद रिफंड संभव नहीं है।

3. रिफंड प्रक्रिया: स्वीकृत रिफंड 5–7 कार्यदिवसों में मूल UPI खाते में वापस भेजा जाता है।

4. तकनीकी त्रुटि: किसी भी डुप्लिकेट भुगतान की स्थिति में पूर्ण राशि सत्यापन के बाद 3–5 कार्यदिवसों में लौटाई जाती है।`,
    bodyEn: `We maintain a fair and transparent refund policy:

1. Kundli Consultation: Cancellations made at least 24 hours before the scheduled slot qualify for a 100% refund or free rescheduling. Within 24 hours, one complimentary reschedule is offered.

2. Online Pujas & Anushthans: Cancellations made at least 48 hours before ritual preparation qualify for a 90% refund (10% processing/material commitment fee). Once samagri is procured or Sankalp begins, refunds cannot be issued.

3. Refund Timeline: Approved refunds are transferred back to the originating UPI account within 5–7 business days.

4. Duplicate Payments: Verified duplicate transactions are refunded in full within 3–5 business days.`,
  },
  disclaimer: {
    titleHi: 'अस्वीकरण (Disclaimer)',
    titleEn: 'Disclaimer',
    bodyHi: `1. आध्यात्मिक मार्गदर्शन: वैदिक ज्योतिष, राशिफल, वास्तु और पूजा अनुष्ठान व्यक्तिगत आस्था, पारंपरिक ग्रंथों और आध्यात्मिक मार्गदर्शन पर आधारित हैं।

2. पेशेवर विकल्प नहीं: हमारी सेवाएं किसी भी प्रकार की चिकित्सकीय (Medical), कानूनी (Legal), या वित्तीय (Financial) पेशेवर सलाह का विकल्प नहीं हैं। गंभीर स्वास्थ्य, कानूनी या निवेश निर्णयों के लिए संबंधित विशेषज्ञ से अवश्य परामर्श लें।

3. परिणाम की गारंटी नहीं: ग्रहों और आध्यात्मिक उपायों का प्रभाव व्यक्ति के कर्म, श्रद्धा और परिस्थितियों पर निर्भर करता है; अतः किसी भी निश्चित भौतिक परिणाम की गारंटी नहीं दी जाती।

4. पंचांग डेटा: इस वेबसाइट पर प्रस्तुत दैनिक पंचांग खगोलीय गणना (Lahiri Ayanamsa) पर आधारित है; क्षेत्रीय पर्व निर्णयों हेतु स्थानीय विद्वानों से मिलान कर सकते हैं।`,
    bodyEn: `1. Spiritual Guidance: Vedic astrology, horoscopes, Vastu, and puja rituals offer traditional spiritual guidance grounded in classical Indian scriptures and personal faith.

2. Not Professional Advice: Our consultations do not substitute for licensed medical, legal, psychological, or financial advice. Please consult qualified professionals for critical health, legal, or investment decisions.

3. No Guaranteed Outcomes: Spiritual remedies and planetary guidance depend on individual karma, devotion, and circumstances; specific material outcomes are not guaranteed.

4. Astronomical Panchang: Daily Panchang details are computed from real astronomical ephemeris using Lahiri Ayanamsa. Local festival observance may vary slightly by regional tradition.`,
  },
  payment: {
    titleHi: 'भुगतान नीति (Payment Policy)',
    titleEn: 'Payment Policy',
    bodyHi: `1. अधिकृत UPI आईडी: ShubhSankalpSewa का एकमात्र आधिकारिक UPI पता 7000748361@ptyes (Merchant Name: ShubhSankalpSewa) है। किसी अन्य खाते में भुगतान न करें।

2. सुरक्षित सत्यापन: प्रत्येक बुकिंग के लिए अद्वितीय QR कोड और संदर्भ आईडी उत्पन्न की जाती है। केवल UPI लिंक पर क्लिक करने या स्क्रीनशॉट अपलोड करने मात्र से भुगतान स्वतः "Verified" नहीं माना जाता।

3. भुगतान स्थितियाँ:
   • Payment Pending: अभी भुगतान विवरण जमा नहीं हुआ।
   • Payment Verification Pending: UTR / स्क्रीनशॉट प्राप्त हो चुका है, टीम सत्यापन कर रही है।
   • Verified: बैंक खाते या अधिकृत गेटवे वेबहुक से राशि प्राप्त होने की पुष्टि हो चुकी है।

4. सहायता: भुगतान संबंधी किसी भी प्रश्न के लिए तुरंत व्हाट्सएप या कॉल करें: +91 94065 39464।`,
    bodyEn: `1. Official UPI ID: The only authorized UPI address for ShubhSankalpSewa is 7000748361@ptyes (Merchant Name: ShubhSankalpSewa). Please do not send payments to any other handle.

2. Server-Side Verification: Every booking generates a unique QR code and booking reference. Clicking a UPI link or uploading a screenshot never automatically marks a booking as paid.

3. Payment Statuses:
   • Payment Pending: Payment details have not yet been submitted.
   • Payment Verification Pending: UTR reference or screenshot received; awaiting bank verification by our team.
   • Verified: Funds confirmed through manual bank reconciliation or verified payment gateway webhook.

4. Payment Support: For assistance with any transaction, call or WhatsApp +91 94065 39464.`,
  },
} as const;
