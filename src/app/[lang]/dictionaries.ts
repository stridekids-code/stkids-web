export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];

export const hasLocale = (lang: string): lang is Locale =>
  (locales as readonly string[]).includes(lang);

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://stride-kids-web.vercel.app"
).replace(/\/$/, "");

const th = {
  meta: {
    title: "Stride Kids Performance Studio | สตูดิโอพัฒนาสมรรถภาพนักกีฬาเด็ก Town in Town",
    description:
      "Stride Kids Performance Studio สตูดิโอฝึกสมรรถภาพสำหรับเด็กและเยาวชนที่อยากเก่งกีฬาอย่างจริงจัง เปิดที่ Town in Town ต้นปี 2027 ลงชื่อ Founding Member รับสิทธิ์ก่อนใคร",
  },
  nav: { switchLabel: "EN", switchHref: "/en" },
  hero: {
    badge: "Coming Soon · Town in Town",
    title: "BUILT TO PERFORM",
    subtitle: "ปั้นศักยภาพ สู่ผลงานจริงในสนาม",
    body: "สตูดิโอฝึกสมรรถภาพสำหรับเด็กและเยาวชนที่อยากเก่งกีฬาอย่างจริงจัง ฝึกด้วยระบบที่วัดผลได้ ตั้งแต่ความเร็ว ความคล่องตัว ไปจนถึงความแข็งแรงที่ป้องกันการบาดเจ็บ",
    cta: "ลงชื่อ Founding Member",
    dates: [
      { label: "Soft Opening", value: "ม.ค. 2027" },
      { label: "Grand Opening", value: "20.02.2027" },
    ],
  },
  pillars: {
    heading: "ฝึกแบบนักกีฬา วัดผลแบบนักกีฬา",
    items: [
      {
        no: "01",
        title: "Speed & Agility",
        body: "ออกตัวไว เปลี่ยนทิศเร็ว ควบคุมร่างกายได้ดีขึ้นในทุกชนิดกีฬา",
      },
      {
        no: "02",
        title: "Strength & Resilience",
        body: "สร้างความแข็งแรงที่เหมาะกับวัย ลดความเสี่ยงบาดเจ็บ เล่นกีฬาได้นานขึ้น",
      },
      {
        no: "03",
        title: "Performance Test",
        body: "ทดสอบสมรรถภาพก่อนเริ่ม และวัดซ้ำเป็นระยะ ให้เห็นพัฒนาการเป็นตัวเลขจริง",
      },
    ],
  },
  form: {
    heading: "เป็น Founding Member รุ่นแรก",
    body: "ลงชื่อไว้ก่อน รับข่าวสาร สิทธิ์จองทดลองเรียนพร้อม Fitness Test ก่อนใคร และสิทธิพิเศษสำหรับสมาชิกรุ่นก่อตั้งที่จะประกาศก่อนวันเปิด",
    parentName: "ชื่อผู้ปกครอง",
    phone: "เบอร์โทร หรือ LINE ID",
    childAge: "อายุลูก (ปี)",
    sport: "กีฬาที่ลูกเล่น",
    sportPlaceholder: "เช่น ฟุตบอล เทนนิส ว่ายน้ำ",
    consent: "ยินยอมให้ Stride Kids ติดต่อกลับเกี่ยวกับการเปิดสตูดิโอ ตามนโยบายความเป็นส่วนตัว",
    submit: "ลงชื่อเลย",
    sending: "กำลังส่ง...",
    success: "ลงชื่อเรียบร้อย ขอบคุณครับ ทีม Stride จะติดต่อกลับก่อนวันเปิด",
    error: "ส่งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  },
  faq: {
    heading: "คำถามที่พบบ่อย",
    items: [
      {
        q: "Stride Kids Performance Studio คืออะไร",
        a: "Stride Kids คือสตูดิโอฝึกสมรรถภาพสำหรับเด็กและเยาวชนที่เล่นกีฬา เน้นความเร็ว ความคล่องตัว ความแข็งแรง และการป้องกันการบาดเจ็บ พร้อมทดสอบสมรรถภาพเพื่อวัดพัฒนาการเป็นตัวเลข",
      },
      {
        q: "Stride Kids อยู่ที่ไหน",
        a: "สาขาใหม่ตั้งอยู่ย่าน Town in Town กรุงเทพฯ รายละเอียดที่อยู่และแผนที่จะประกาศก่อนวันเปิด",
      },
      {
        q: "จะเปิดเมื่อไหร่",
        a: "Soft opening ช่วงกลางเดือนมกราคม 2027 และ Grand opening วันที่ 20 กุมภาพันธ์ 2027",
      },
      {
        q: "ลงชื่อ Founding Member แล้วได้อะไร",
        a: "ได้รับข่าวก่อนใคร ได้สิทธิ์จองทดลองเรียนพร้อม Fitness Test ก่อนเปิดจริง และสิทธิพิเศษสำหรับสมาชิกรุ่นก่อตั้งซึ่งจะประกาศก่อนวันเปิด",
      },
    ],
  },
  footer: {
    rights: "© 2027 Stride Kids Performance Studio. All rights reserved.",
    location: "Town in Town, Bangkok",
  },
};

export type Dictionary = typeof th;

const en: Dictionary = {
  meta: {
    title: "Stride Kids Performance Studio | Youth Athletic Training at Town in Town, Bangkok",
    description:
      "Stride Kids Performance Studio is a performance training studio for kids and teens serious about sport. Opening early 2027 at Town in Town, Bangkok. Join as a Founding Member for early access.",
  },
  nav: { switchLabel: "TH", switchHref: "/th" },
  hero: {
    badge: "Coming Soon · Town in Town",
    title: "BUILT TO PERFORM",
    subtitle: "Real potential. Real results on the field.",
    body: "A performance training studio for kids and teens who take their sport seriously. Measurable training for speed, agility and the strength that keeps young athletes injury-free.",
    cta: "Join as a Founding Member",
    dates: [
      { label: "Soft Opening", value: "Jan 2027" },
      { label: "Grand Opening", value: "20.02.2027" },
    ],
  },
  pillars: {
    heading: "Train like an athlete. Measure like an athlete.",
    items: [
      {
        no: "01",
        title: "Speed & Agility",
        body: "Faster starts, sharper changes of direction and better body control in every sport.",
      },
      {
        no: "02",
        title: "Strength & Resilience",
        body: "Age-appropriate strength that lowers injury risk and keeps kids playing longer.",
      },
      {
        no: "03",
        title: "Performance Test",
        body: "A fitness test before day one and regular re-tests, so progress shows up in real numbers.",
      },
    ],
  },
  form: {
    heading: "Become a Founding Member",
    body: "Sign up now for opening news, first access to a trial class with a fitness test, and founding-member privileges announced before we open.",
    parentName: "Parent's name",
    phone: "Phone or LINE ID",
    childAge: "Child's age (years)",
    sport: "Child's sport",
    sportPlaceholder: "e.g. football, tennis, swimming",
    consent: "I agree that Stride Kids may contact me about the studio opening, under the privacy policy.",
    submit: "Sign me up",
    sending: "Sending...",
    success: "You're on the list. Thank you! The Stride team will be in touch before opening.",
    error: "Something went wrong. Please try again.",
  },
  faq: {
    heading: "FAQ",
    items: [
      {
        q: "What is Stride Kids Performance Studio?",
        a: "Stride Kids is a performance training studio for young athletes, focused on speed, agility, strength and injury prevention, with fitness testing that tracks progress in numbers.",
      },
      {
        q: "Where is Stride Kids?",
        a: "Our new studio is in the Town in Town area of Bangkok. The full address and map will be announced before opening.",
      },
      {
        q: "When does it open?",
        a: "Soft opening is in mid-January 2027 and the grand opening is on 20 February 2027.",
      },
      {
        q: "What do Founding Members get?",
        a: "Early news, first access to book a trial class with a fitness test before we open, and founding-member privileges announced before opening day.",
      },
    ],
  },
  footer: {
    rights: "© 2027 Stride Kids Performance Studio. All rights reserved.",
    location: "Town in Town, Bangkok",
  },
};

const dictionaries: Record<Locale, Dictionary> = { th, en };

export const getDictionary = (lang: Locale) => dictionaries[lang];
