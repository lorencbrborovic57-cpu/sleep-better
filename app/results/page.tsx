'use client'
import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import type { SurveyAnswers } from '@/types/survey'

export const dynamic = 'force-dynamic'

// ─── AFFILIATE TAG ────────────────────────────────────────────────────────────
const AFFILIATE_TAG = process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG || 'YOUR-TAG-20'
const amzLink = (keywords: string) =>
  `https://www.amazon.de/s?k=${encodeURIComponent(keywords)}&tag=${AFFILIATE_TAG}`

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const RESULTS_T = {
  en: {
    // Loading / no results
    loading: 'Analysing your sleep…',
    noResults: 'No survey results found',
    noResultsDesc: 'Please complete the survey first to see your personalised results.',
    noResultsCta: 'Take the Survey →',

    // Header
    title: 'Your Sleep Analysis',
    subtitle: (ageLabel: string, genderLabel: string) => `Personalised for a ${ageLabel} · ${genderLabel} biology profile`,
    ageLabels: { under12: 'child (under 12)', under18: 'teenager (13–17)', '18-25': 'young adult (18–25)', '26-40': 'adult (26–40)', '41plus': 'adult (41+)' } as Record<string, string>,
    genderMale: 'Male', genderFemale: 'Female', genderGeneral: 'General',
    scoreLabel: 'Sleep Score',

    // Score messages
    scoreHigh: 'Your sleep is manageable — small fixes will make a big difference',
    scoreMid: 'Your sleep needs attention — multiple things to address',
    scoreLow: 'Your sleep is significantly disrupted — but fully fixable',

    // Under-15 warning
    under15Warning: '⚕️ Important: Because you are under 15, please speak with a paediatrician or family doctor before making significant changes to sleep routines or starting any supplements. Sleep problems in young people can sometimes signal underlying conditions that need professional assessment. The advice below is educational — not a substitute for medical guidance.',

    // Pregnancy banner
    pregnancyTitle: '🤰 Pregnancy supplement guidance:',
    pregnancyIntro: 'Many common sleep supplements are not safe during pregnancy.',
    pregnancyConsult: 'Always check with your midwife or doctor before taking anything.',
    pregnancySafe1: 'generally considered safe at standard doses; discuss with your doctor',
    pregnancySafe2: 'safe in moderation (1 cup/day); avoid excessive amounts',
    pregnancyAvoid1: 'avoid during pregnancy; may cause uterine contractions',
    pregnancyAvoid2: 'insufficient safety data; avoid unless prescribed',
    pregnancyAvoid3: 'avoid during pregnancy; safety not established',
    pregnancyCaution: 'limited safety data; consult your doctor first',

    // Insomnia types
    insomniaTypes: {
      apnea: { name: 'Sleep-Disordered Breathing (Possible Sleep Apnoea)', icon: '😤', desc: "Your symptoms suggest possible obstructive sleep apnoea — brief pauses in breathing that fragment your sleep dozens of times per night without you knowing. This is a medical condition worth discussing with a doctor. A sleep study (polysomnography) can confirm it. Left untreated it raises cardiovascular risk, but it's highly treatable with a CPAP device or lifestyle changes." },
      mixed: { name: 'Mixed / Global Insomnia', icon: '🌀', desc: "You struggle at every stage of sleep — falling asleep, staying asleep, and waking too early. This is called mixed or global insomnia and is typically driven by a combination of high stress, poor sleep hygiene, and a dysregulated circadian rhythm. CBT-I (Cognitive Behavioural Therapy for Insomnia) has the strongest evidence base for this type." },
      dspd: { name: 'Delayed Sleep Phase Disorder (DSPD)', icon: '🕐', desc: "You can sleep fine — but at the wrong time. Your internal body clock is shifted several hours later than the social norm. This is especially common in teenagers and young adults and has a genetic component. Gradual bedtime shifting, morning bright light exposure, and avoiding evening screens are the main treatments." },
      psycho: { name: 'Psychophysiological Insomnia (Stress-Conditioned)', icon: '😟', desc: "Your insomnia is driven by stress and an overactive mind at bedtime. Over time, bed itself becomes associated with wakefulness — your brain learns to be alert the moment you lie down. The fix involves a strict wind-down routine, getting out of bed if awake 20+ min, and stress-management tools like journaling or breathing exercises." },
      onset: { name: 'Sleep Onset Insomnia', icon: '💭', desc: "You struggle primarily with falling asleep — lying awake even when tired. Usually caused by screen light suppressing melatonin, irregular sleep timing, or caffeine at bedtime. A consistent bedtime, screen cutoff, and the wind-down plan below should resolve this within 2–3 weeks." },
      maintenance: { name: 'Sleep Maintenance Insomnia', icon: '⏰', desc: "You fall asleep fine but wake during the night and struggle to get back to sleep. Common causes include alcohol (fragments sleep in the second half of the night), blood sugar fluctuations, or cortisol rising too early. The 3am wake-up is a classic symptom of alcohol metabolism." },
      earlyWake: { name: 'Early Morning Awakening Insomnia', icon: '🌄', desc: "You wake too early and can't return to sleep. This pattern is often linked to high cortisol levels, depression, or an advanced sleep phase. If accompanied by low mood or fatigue throughout the day, it's worth speaking to a doctor — early morning waking is a recognised symptom of depression that improves with treatment." },
      restless: { name: 'Restless Legs Syndrome / Periodic Limb Movement', icon: '🦵', desc: "Uncomfortable sensations or involuntary leg movements at night fragment sleep even without you fully waking. Iron deficiency, magnesium deficiency, and certain medications can trigger or worsen it. Worth mentioning to a doctor — it's very treatable." },
      rem: { name: 'REM-Related Sleep Disruption', icon: '😨', desc: "Frequent vivid nightmares or sleep paralysis are signs of disrupted REM sleep. This can be triggered by stress, irregular sleep schedules, or trauma. Alcohol and sleep deprivation both intensify dreams. Stabilising your sleep schedule and reducing stress before bed are the first steps." },
      nonRest: { name: 'Non-Restorative Sleep Syndrome', icon: '😴', desc: "You sleep through the night but wake unrefreshed. This suggests your sleep lacks sufficient deep (slow-wave) sleep — the most physically restorative stage. Causes include late bedtimes, evening screens, alcohol, or low physical activity." },
      mild: { name: 'Mild Circadian Misalignment', icon: '🌙', desc: "Your sleep issues appear to stem mainly from a mismatch between your lifestyle habits and your body's natural clock. Small, consistent adjustments to your schedule and evening routine should bring noticeable improvements within a few weeks." },
    },

    // Root causes section
    rootTitle: '🔍 Root Cause Analysis',
    causes: {
      lateBedtime: { title: 'Late or irregular bedtime', desc: "Going to bed after midnight means missing the peak deep-sleep window (11pm–1am). Irregular timing also disrupts your circadian rhythm — your body can't predict when to start winding down." },
      blueLight: { title: 'Blue light & screen stimulation before bed', desc: "Screens suppress melatonin production for up to 90 minutes. Combined with stimulating content, your brain stays activated when it should be winding down. This reduces deep sleep even if you fall asleep fine." },
      caffeine: { title: 'Caffeine too close to bedtime', desc: "Caffeine has a half-life of 5–7 hours — half of a 5pm coffee is still in your system at midnight. Even if you feel like it doesn't affect you, caffeine measurably reduces deep sleep duration." },
      alcohol: { title: 'Alcohol before sleep', desc: "Alcohol may help you fall asleep faster but it fragments your sleep in the second half of the night, dramatically reduces REM sleep, and increases the chance of waking at 3–4am as it metabolises." },
      stress: { title: 'Elevated evening stress', desc: "High cortisol from stress or anxiety keeps the nervous system in a light alert state. This prevents the brain from fully entering deep sleep stages, causing lighter, less restorative sleep." },
      snoring: { title: 'Possible sleep-disordered breathing', desc: "Loud snoring or waking gasping are signs of potential sleep apnoea — brief breathing interruptions that fragment sleep. This is a medical issue worth discussing with a doctor if frequent." },
      eveningEx: { title: 'Evening workouts elevating core temperature', desc: "Intense exercise within 3 hours of bed raises body temperature and cortisol. Your body needs to cool down to enter deep sleep — evening workouts delay this process." },
      napping: { title: 'Daytime napping reducing sleep drive', desc: "Long or late naps reduce sleep pressure — the biological drive to sleep that builds throughout the day. This makes it harder to fall asleep at night and reduces sleep depth." },
      light: { title: 'Light exposure during sleep', desc: "Even small amounts of light during sleep suppress melatonin and shift you into lighter sleep stages. Your bedroom should be completely dark — standby LEDs count." },
      childBio: { title: 'Child sleep biology', desc: "Children aged under 12 need 9–11 hours of sleep. Their brains are still developing rapidly and sleep is critical for memory consolidation and emotional regulation. A doctor visit is recommended if problems persist." },
      teenBio: { title: 'Teenage circadian biology', desc: "Teenagers have a biologically delayed sleep phase — your brain genuinely releases melatonin later than adults. This is not laziness. Late nights compound the effect, and you need 8.5–10 hours rather than 7–8." },
      lowActivity: { title: 'Low physical activity', desc: "Regular exercise is one of the most powerful natural sleep enhancers. It increases deep sleep duration, reduces time to fall asleep, and improves overall sleep quality. Even 20–30 minutes of walking daily makes a difference." },
      pregnancy: { title: 'Pregnancy — a major sleep disruptor', desc: "Pregnancy significantly alters sleep: hormonal shifts (especially progesterone and oestrogen) cause fatigue in the first trimester, frequent urination fragments sleep throughout, and physical discomfort worsens in the third trimester. A body pillow and sleeping on your left side improve blood flow and reduce discomfort." },
      kids: { title: 'Children disrupting your sleep', desc: "Parental sleep fragmentation is one of the most common and underestimated causes of chronic tiredness. Even brief night-time wakings reduce restorative deep sleep significantly. Where possible, take turns with a partner and prioritise your own sleep window." },
      noFlags: { title: 'No major red flags detected', desc: "Your habits are reasonably healthy. Focus on consistency — a stable sleep schedule and proper wind-down routine are your best tools." },
    },

    // Sleep schedule section
    scheduleTitle: '🕙 Your Personalised Sleep Schedule',
    lightsOut: 'Lights Out',
    sleepDuration: 'Sleep Duration',
    wakeUp: 'Wake Up',
    scheduleNote: "Don't shift all at once. Move your bedtime 15 minutes earlier every 2–3 days until you reach your target. Keep the wake time fixed — even on weekends. Consistency is more important than the exact time.",

    // Wind-down plan
    windDownTitle: '📋 Your Wind-Down Plan',
    windDown: [
      ['2h before bed', 'Stop caffeine and heavy food. Switch overhead lights for a warm lamp.'],
    ],
    windDownScreens: 'Turn off TV and put your phone in another room or face down. This is the highest-impact change you can make.',
    windDownNoScreens: 'Good — keep screens minimal. Use this time for a calm activity.',
    windDown60: 'Wind-down activity: reading a physical book, light stretching, journaling 3 things from the day, or a warm shower.',
    windDown30stress: 'Do a 5-minute "brain dump" — write all pending tasks and worries on paper. This offloads mental load and reduces night-time rumination.',
    windDown30calm: 'Dim all lights further. Put your phone on do-not-disturb in another room.',
    windDownBed: (bedtime: string) => `Lights off. Keep the room cool (16–19°C is optimal). Breathe slowly.`,
    t90: '90 min before',
    t60: '60 min before',
    t30: '30 min before',

    // Products
    productsTitle: '🛒 Recommended Products',
    products: {
      blueLight: { name: 'Blue light blocking glasses', desc: 'Wear from 8pm onward. Blocks the wavelengths that suppress melatonin without you needing to give up screens entirely.' },
      magnesium: { name: 'Magnesium Glycinate', descHigh: 'The most bioavailable form of magnesium. Improves deep sleep quality and helps significantly with stress/anxiety before bed. 200–300mg, 45 min before bed.', descNorm: 'The most bioavailable form of magnesium. Improves deep sleep quality and supports natural muscle relaxation. 200–300mg, 45 min before bed.', descUnder18: ' Check with a parent/doctor first.' },
      blackout: { name: 'Blackout curtains', desc: 'Block all external light completely. One of the highest ROI sleep investments — total darkness measurably increases melatonin and deep sleep duration.' },
      lamp: { name: 'Warm-tone evening lamp', desc: 'Replace overhead lighting after 8pm with a warm amber lamp (2700K or below). Philips Hue Go or a simple amber bulb works perfectly.' },
      book: { name: 'Physical book or Kindle Paperwhite', desc: 'Reading replaces TV perfectly as a wind-down activity. The Kindle Paperwhite has a warm light mode specifically designed for night reading.' },
      whiteNoise: { name: 'White noise machine', desc: 'Masks unpredictable sounds with consistent noise that the brain tunes out. The LectroFan or Marpac Dohm are top-rated.' },
      cooling: { name: 'Cooling mattress pad or bamboo bedding', desc: 'Bamboo or Tencel sheets are significantly cooler than cotton. A cooling mattress topper (BedJet or ChiliPad) is the premium option.' },
      pillow: { name: 'Memory foam pillow or mattress topper', desc: 'If you wake with neck or back pain, this is the fix. An ergonomic pillow alone can eliminate morning aches. Brands: Tempur, Emma, Casper.' },
      pregnancyPillow: { name: 'Pregnancy body pillow (C or U shape)', desc: 'Sleeping on your left side with a pregnancy body pillow reduces pressure on the spine, improves blood flow to the placenta, and dramatically reduces night-time discomfort. One of the highest-impact purchases during pregnancy.' },
      oura: { name: 'Sleep tracker (Oura Ring Gen 4)', desc: "Since you exercise regularly, tracking deep sleep, REM, and HRV gives you real data on whether your changes are working. The best consumer sleep tracker available." },
    },
    amazonBtn: '🛒 Amazon',

    // Supplements
    suppTitle: '💊 Supplement Plan',
    under15SuppWarn: "⚕️ Under-15 supplement warning: All supplements below require a doctor's sign-off for anyone under 15. Chamomile tea is the only exception — it is safe for all ages.",
    suppEvidence: { strong: 'Strong evidence', moderate: 'Moderate evidence', mild: 'Mild evidence' },
    supps: {
      magnesium: {
        name: 'Magnesium Glycinate',
        desc: "The most evidence-backed sleep supplement overall. Directly improves deep sleep duration, reduces the time to fall asleep, and relaxes muscles and the nervous system. Works on GABA receptors — gently and without dependency.",
        dose: (isUnder15: boolean) => `<strong>Adults (18+):</strong> 300–400mg elemental magnesium as glycinate, 45 min before bed.<br><strong>Ages 13–17:</strong> 150–200mg, with food, after doctor approval.<br><strong>Under 12:</strong> Doctor must advise dose — do not self-dose children.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Under 15: do NOT take without a doctor\'s approval.</em>' : ''}`,
      },
      ashwagandha: {
        name: 'Ashwagandha (KSM-66)',
        desc: "An adaptogen that measurably lowers cortisol over 4–6 weeks — directly addressing the 'wired but tired' state and racing mind. Clinical trials show significant improvements in sleep onset, total sleep time, and morning energy.",
        dose: (isUnder15: boolean) => `<strong>Adults (18+):</strong> 300–600mg of KSM-66 extract (standardised to 5% withanolides), in the evening with food.<br><strong>Ages 15–17:</strong> 300mg max, only with doctor approval.<br><strong>Under 15:</strong> Not recommended without medical supervision.<br>Allow 4–6 weeks for full effect. Cycle off after 3 months.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Under 15: do NOT take without a doctor\'s approval.</em>' : ''}`,
      },
      melatonin: {
        name: 'Melatonin (low dose)',
        desc: "A timing signal — not a sedative. Tells your brain 'it's getting dark' and shifts your body clock earlier. Most products are 10–20× overdosed. Higher doses don't work better and desensitise receptors.",
        dose: (isUnder15: boolean) => `<strong>Adults (18+):</strong> 0.5–1mg, taken 90 minutes before your <em>target</em> bedtime. Use for 2–4 weeks, then stop.<br><strong>Ages 13–17:</strong> 0.5mg max — only short-term (2 weeks) and only with parent/doctor approval. Avoid in under-13s.<br>Buy 0.5mg or 1mg tablets, not the common 5–10mg doses.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Under 15: do NOT take without a doctor\'s approval.</em>' : ''}`,
      },
      cbd: {
        name: 'CBD Oil (broad-spectrum)',
        desc: "Reduces anxiety and nervous system activation before bed. Most helpful for stress-driven insomnia or mid-night wake-ups. Evidence is promising but less consistent than magnesium. Quality varies — only buy third-party lab-tested products.",
        dose: "<strong>Adults (18+):</strong> 15–25mg broad-spectrum CBD oil, 1 hour before bed. Start at 15mg and increase if needed. Look for a COA (certificate of analysis) on the brand's website.<br><strong>Under 18:</strong> Not recommended — insufficient safety data in minors.",
      },
      chamomile: {
        name: 'Chamomile Tea',
        desc: "Contains apigenin, a compound that lightly binds to GABA receptors producing mild calming effects. Safe for all ages with no side effects. As part of a wind-down ritual, the warmth + mild anxiolytic effect are genuinely useful.",
        dose: "<strong>All ages:</strong> 1 strong cup (steep 5–10 min, covered), 30–45 min before bed. Limit to 1–2 cups to avoid night-time bathroom trips. Other helpful teas: valerian root, passionflower, lemon balm.",
      },
      ltheanine: {
        name: 'L-Theanine',
        desc: "An amino acid found naturally in green tea. Increases alpha brain waves — producing calm without drowsiness, reducing the mental chatter that delays sleep. Pairs exceptionally well with magnesium glycinate.",
        dose: (isUnder15: boolean) => `<strong>Adults (18+):</strong> 100–200mg, 30–60 minutes before bed. Can safely be combined with magnesium glycinate.<br><strong>Ages 13–17:</strong> 100mg, with parent/doctor knowledge.<br><strong>Under 13:</strong> Not enough safety data — avoid.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Under 15: do NOT take without a doctor\'s approval.</em>' : ''}`,
      },
    },

    // Exercise
    exerciseTitle: '💪 Exercise Advice',
    exerciseStart: { title: 'Start moving — even just walking', desc: "You don't need an intense workout to improve sleep. 20–30 minutes of brisk walking during the day increases deep sleep by measurable amounts. Start with 3 walks a week and build from there." },
    exerciseShift: { title: 'Shift workouts earlier', desc: "Your daily exercise habit is great — but evening sessions (after 6–7pm) raise cortisol and body temperature for 2–3 hours. Aim to finish workouts by 6pm. Morning or afternoon is ideal." },
    exerciseGood: { title: 'Your exercise timing is good', desc: "Keep it up. Regular exercise is one of the most powerful natural sleep improvers. Consider adding a 10-minute yoga or stretching session as part of your wind-down routine." },
    exerciseRec: 'A 10-minute yoga or stretching routine at night. YouTube\'s <em>Yoga with Adriene</em> has a "Bedtime Yoga" series specifically for sleep.',
    exerciseRecLabel: 'Recommended addition:',

    // Timeline
    timelineTitle: '⏱ What to Expect',
    timelineItems: (hasScreens: boolean, hasDuration: boolean) => [
      ['Days 1–3', 'You might feel slightly more tired as your body adjusts. This is normal — push through it.'],
      ['Week 1–2', hasScreens
        ? "The screen habit will feel uncomfortable to break at first — replace it immediately with a physical activity or the habit won't stick."
        : 'The new wind-down routine will start to feel natural. Your body will begin associating the routine with sleep.'],
      ['Week 3–4', 'Morning energy noticeably improves, especially if you added magnesium. Sleep onset should be faster.'],
      [hasDuration ? '2–3 Months' : 'Month 2',
        hasDuration
          ? 'Long-standing habits take longer to rewire. Be patient — consistency over perfection. After 2 months of the new schedule you should feel a meaningful difference.'
          : 'Your body will start waking naturally near your target time. The alarm will feel less brutal.'],
    ],

    // Pro upsell
    proLabel: '⭐ SLEEP BETTER PRO',
    proTitle: 'Get your personalised 14-day sleep programme',
    proDesc: 'Your free plan tells you <em>what</em> to fix. The Pro plan tells you <em>exactly when to do everything</em> — hour by hour, day by day, for 2 weeks.',
    proFeatures: [
      ['📅', '14-day day-by-day schedule', 'Every day broken into morning, afternoon and evening blocks with specific times'],
      ['⏰', 'Hourly routine for each day', 'Wake up, sunlight, meals, workouts, wind-down — all timed to your answers'],
      ['🎯', 'Daily focus goal', "Each day has one specific habit to introduce so you're never overwhelmed"],
      ['📈', 'Week-by-week progression', 'Week 1 stabilises your sleep, Week 2 deepens and optimises it'],
    ],
    priceNote: 'one-time · instant access',
    proBtn: (loading: boolean) => loading ? 'Redirecting…' : 'Unlock My 14-Day Plan →',
    proGuarantee: '30-day money-back guarantee · No subscription · No recurring charges',
    proUnlocked: '⭐ SLEEP BETTER PRO — UNLOCKED',
    proUnlockedTitle: 'Your 14-Day Sleep Programme',
    proUnlockedDesc: "Personalised to your answers. Follow day by day — don't skip ahead.",

    // Footer
    retake: '↩ Retake Survey',
    save: '💾 Save My Results',
    checkoutError: 'Something went wrong — please try again.',

    // Pro schedule
    week1Label: 'Week 1 — Build the Foundation',
    week2Label: 'Week 2 — Deepen & Optimise',
    schedMorning: '🌅 Morning',
    schedAfternoon: '☀️ Afternoon',
    schedEvening: '🌙 Evening',
  },
  hr: {
    loading: 'Analiziramo tvoj san…',
    noResults: 'Nisu pronađeni rezultati upitnika',
    noResultsDesc: 'Molimo ispuni upitnik prvo da vidiš personalizirane rezultate.',
    noResultsCta: 'Ispuni upitnik →',

    title: 'Tvoja analiza sna',
    subtitle: (ageLabel: string, genderLabel: string) => `Personalizirano za ${ageLabel} · ${genderLabel} biološki profil`,
    ageLabels: { under12: 'dijete (ispod 12)', under18: 'tinejdžer (13–17)', '18-25': 'mladi odrasli (18–25)', '26-40': 'odrasli (26–40)', '41plus': 'odrasli (41+)' } as Record<string, string>,
    genderMale: 'Muški', genderFemale: 'Ženski', genderGeneral: 'Opće',
    scoreLabel: 'Rezultat sna',

    scoreHigh: 'Tvoj san je prihvatljiv — male izmjene napravit će veliku razliku',
    scoreMid: 'Tvoj san zahtijeva pažnju — više stvari treba adresirati',
    scoreLow: 'Tvoj san je značajno poremećen — ali potpuno popravljiv',

    under15Warning: '⚕️ Važno: Budući da si mlađi od 15 godina, razgovaraj s pedijaterm ili obiteljskim liječnikom prije značajnih promjena u rutini spavanja ili uzimanja suplemenata. Problemi sa spavanjem kod mladih ponekad mogu signalizirati temeljne uvjete koji zahtijevaju stručnu procjenu. Savjeti ispod su edukativni — nisu zamjena za liječničke smjernice.',

    pregnancyTitle: '🤰 Savjeti o suplementima u trudnoći:',
    pregnancyIntro: 'Mnogi uobičajeni suplementi za spavanje nisu sigurni u trudnoći.',
    pregnancyConsult: 'Uvijek se posavjetuj sa svojom babicama ili liječnikom prije uzimanja bilo čega.',
    pregnancySafe1: 'općenito se smatra sigurnim u standardnim dozama; razgovaraj s liječnikom',
    pregnancySafe2: 'sigurna u umjerenim količinama (1 šalica/dan); izbjegavaj prekomjerne količine',
    pregnancyAvoid1: 'izbjegavaj u trudnoći; može uzrokovati uteralne kontrakcije',
    pregnancyAvoid2: 'nedovoljni podaci o sigurnosti; izbjegavaj osim ako je propisano',
    pregnancyAvoid3: 'izbjegavaj u trudnoći; sigurnost nije utvrđena',
    pregnancyCaution: 'ograničeni podaci o sigurnosti; prvo se posavjetuj s liječnikom',

    insomniaTypes: {
      apnea: { name: 'Poremećaj disanja u snu (Moguća apneja u snu)', icon: '😤', desc: 'Tvoji simptomi upućuju na moguću opstruktivnu apneju u snu — kratke pauze u disanju koje fragmentiraju tvoj san desecima puta noću bez da to znaš. Ovo je medicinski problem o kojem vrijedi razgovarati s liječnikom. Studija spavanja (polisomnografija) može to potvrditi. Neliječena povećava kardiovaskularni rizik, ali je visoko izlječiva CPAP uređajem ili promjenama životnog stila.' },
      mixed: { name: 'Mješovita / Globalna nesanica', icon: '🌀', desc: 'Boriš se u svakoj fazi sna — zaspivanje, ostajanje na snu i prerano buđenje. To se naziva mješovita ili globalna nesanica i obično ju pokreće kombinacija visokog stresa, loše higijene sna i disreguliranog cirkadijalnog ritma. KBT-I (Kognitivno-bihevioralna terapija za nesanicu) ima najjače dokaze za ovaj tip.' },
      dspd: { name: 'Poremećaj odgođene faze sna (DSPD)', icon: '🕐', desc: 'Možeš spavati dobro — ali u pogrešno vrijeme. Tvoj unutarnji biološki sat pomaknut je nekoliko sati later od društvene norme. Ovo je posebno uobičajeno kod tinejdžera i mlađih odraslih i ima genetsku komponentu. Postupno pomicanje vremena spavanja, jutarnje izlaganje jakom svjetlu i izbjegavanje ekrana navečer su glavni tretmani.' },
      psycho: { name: 'Psihofiziološka nesanica (Uvjetovana stresom)', icon: '😟', desc: 'Tvoju nesanicu pokreće stres i preaktivan um pred spavanje. S vremenom, krevet sam po sebi postaje povezan s budnošću — tvoj mozak uči biti budan čim legneš. Popravak uključuje strogu rutinu smirivanja, ustajanje iz kreveta ako si budan 20+ minuta i alate za upravljanje stresom poput pisanja dnevnika ili vježbi disanja.' },
      onset: { name: 'Nesanica pri usnivanju', icon: '💭', desc: 'Boriš se primarno sa zaspivanjem — ležiš budan čak i kad si umoran. Obično uzrokovano ekranskim svjetlom koje suzbija melatonin, nepravilnim vremenom spavanja ili kofeinov pred spavanje. Dosljedno vrijeme spavanja, isključivanje ekrana i plan smirivanja ispod trebali bi to riješiti unutar 2–3 tjedna.' },
      maintenance: { name: 'Nesanica pri održavanju sna', icon: '⏰', desc: 'Lako zaspiš ali se budiš noću i teško se vratiš na spavanje. Česti uzroci uključuju alkohol (fragmentira san u drugoj polovici noći), oscilacije krvnog šećera ili prerani porast kortizola. Buđenje u 3 ujutro klasičan je simptom metabolizma alkohola.' },
      earlyWake: { name: 'Nesanica ranog jutarnjeg buđenja', icon: '🌄', desc: 'Budiš se prerano i ne možeš se vratiti na spavanje. Ovaj obrazac često je povezan s visokim razinama kortizola, depresijom ili naprednom fazom sna. Ako je praćeno niskim raspoloženjem ili umorom cijeli dan, vrijedi razgovarati s liječnikom — rano jutarnje buđenje prepoznat je simptom depresije koji se poboljšava s liječenjem.' },
      restless: { name: 'Sindrom nemirnih nogu / Periodički pokreti udova', icon: '🦵', desc: 'Neugodne senzacije ili nehotični pokreti nogu noću fragmentiraju san čak i bez potpunog buđenja. Nedostatak željeza, nedostatak magnezija i određeni lijekovi mogu to izazvati ili pogoršati. Vrijedi napomenuti liječniku — vrlo je izlječivo.' },
      rem: { name: 'Poremećaj sna vezana uz REM fazu', icon: '😨', desc: 'Česte žive noćne more ili spavalna paraliza znaci su poremećenog REM sna. To može biti potaknuto stresom, nepravilnim rasporedima spavanja ili traumom. Alkohol i nedostatak sna pojačavaju snove. Stabilizacija rasporeda spavanja i smanjenje stresa pred spavanje su prvi koraci.' },
      nonRest: { name: 'Sindrom nerestorativnog sna', icon: '😴', desc: 'Spavaš cijelu noć ali se budiš nesvježe. To upućuje da tvom snu nedostaje dovoljno dubokog (sporog) sna — najfizički restorativnog stadija. Uzroci uključuju kasna spavanja, večernje ekrane, alkohol ili malu fizičku aktivnost.' },
      mild: { name: 'Blago cirkadijalno neslaganje', icon: '🌙', desc: 'Čini se da tvoji problemi sa spavanjem proizlaze uglavnom iz neslaganja između tvojih životnih navika i prirodnog sata tvog tijela. Male, dosljedne prilagodbe rasporeda i večernje rutine trebale bi donijeti primjetna poboljšanja unutar nekoliko tjedana.' },
    },

    rootTitle: '🔍 Analiza uzroka',
    causes: {
      lateBedtime: { title: 'Kasno ili nepravilno odlaženje na spavanje', desc: "Odlaženje spavati nakon ponoći znači propuštanje vršnog prozora dubokog sna (23:00–1:00). Nepravilno vrijeme također narušava tvoj cirkadijalni ritam — tvoje tijelo ne može predvidjeti kada bi trebalo početi smirivanje." },
      blueLight: { title: 'Plavo svjetlo i stimulacija ekranom pred spavanje', desc: "Ekrani suzbijaju produkciju melatonina do 90 minuta. U kombinaciji sa stimulirajućim sadržajem, tvoj mozak ostaje aktiviran kad bi se trebao smirivati. Ovo smanjuje duboki san čak i ako zaspiš normalno." },
      caffeine: { title: 'Kofein preblizu vremenu spavanja', desc: "Kofein ima poluživot 5–7 sati — polovica kave od 17:00 još je u tvom sustavu u ponoć. Čak i ako misliš da te ne utječe, kofein mjerljivo smanjuje trajanje dubokog sna." },
      alcohol: { title: 'Alkohol pred spavanje', desc: "Alkohol može pomoći da zaspiš brže ali fragmentira tvoj san u drugoj polovici noći, dramatično smanjuje REM san i povećava vjerojatnost buđenja u 3–4 ujutro dok se metabolizira." },
      stress: { title: 'Povišen večernji stres', desc: "Visoki kortizol zbog stresa ili anksioznosti drži živčani sustav u stanju lagane budnosti. Ovo sprječava mozak da potpuno uđe u faze dubokog sna, uzrokujući lakši, manje restorativni san." },
      snoring: { title: 'Moguć poremećaj disanja u snu', desc: "Glasno hrkanje ili buđenje s gušenjem znaci su potencijalne apneje u snu — kratke prekide disanja koji fragmentiraju san. Ovo je medicinski problem o kojem vrijedi razgovarati s liječnikom ako je učestalo." },
      eveningEx: { title: 'Večernji treninzi koji podižu tjelesnu temperaturu', desc: "Intenzivna tjelovježba unutar 3 sata od spavanja podiže tjelesnu temperaturu i kortizol. Tvoje tijelo treba se ohladiti da uđe u duboki san — večernji treninzi odgađaju ovaj proces." },
      napping: { title: 'Dnevno drijemanje smanjuje potrebu za snom', desc: "Dugi ili kasni drijemci smanjuju pritisak sna — biološki nagon za snom koji se gradi kroz dan. Ovo otežava zaspivanje noću i smanjuje dubinu sna." },
      light: { title: 'Izlaganje svjetlu durante sna', desc: "Čak i male količine svjetla tijekom sna suzbijaju melatonin i pomiču te u lakše faze sna. Tvoja spavaća soba trebala bi biti potpuno tamna — stand-by LED-ice računaju." },
      childBio: { title: 'Biologija spavanja djeteta', desc: "Djeca mlađa od 12 godina trebaju 9–11 sati sna. Njihovi mozgovi se još uvijek intenzivno razvijaju i san je ključan za konsolidaciju pamćenja i emocionalnu regulaciju. Preporučuje se posjet liječniku ako problemi potraju." },
      teenBio: { title: 'Cirkadijalna biologija tinejdžera', desc: "Tinejdžeri imaju biološki odgođenu fazu sna — tvoj mozak genuino oslobađa melatonin later nego kod odraslih. Ovo nije lijenost. Kasne noći pojačavaju učinak, a trebaš 8,5–10 sati umjesto 7–8." },
      lowActivity: { title: 'Niska fizička aktivnost', desc: "Redovita tjelovježba jedan je od najmoćnijih prirodnih poboljšivača sna. Povećava trajanje dubokog sna, smanjuje vrijeme potrebno za zaspivanje i poboljšava ukupnu kvalitetu sna. Čak i 20–30 minuta hodanja dnevno čini razliku." },
      pregnancy: { title: 'Trudnoća — značajan poremećivač sna', desc: "Trudnoća značajno mijenja san: hormonalni pomaci (posebno progesteron i estrogen) uzrokuju umor u prvom tromjesečju, učestalo mokrenje fragmentira san kroz cijelu trudnoću, a fizička nelagoda se pogoršava u trećem tromjesečju. Jastuk za tijelo i spavanje na lijevoj strani poboljšavaju protok krvi i smanjuju nelagodu." },
      kids: { title: 'Djeca remete tvoj san', desc: "Fragmentacija sna roditelja jedan je od najčešćih i najpodcjenjenijih uzroka kroničnog umora. Čak i kratka noćna buđenja značajno smanjuju restorativni duboki san. Gdje je moguće, izmjenjuj se s partnerom i prioritiziraj vlastiti prozor sna." },
      noFlags: { title: 'Nema većih crvenih zastava', desc: "Tvoje navike su razumno zdrave. Usredotoči se na dosljednost — stabilan raspored spavanja i odgovarajuća rutina smirivanja su tvoji najbolji alati." },
    },

    scheduleTitle: '🕙 Tvoj personalizirani raspored sna',
    lightsOut: 'Gasi svjetla',
    sleepDuration: 'Trajanje sna',
    wakeUp: 'Buđenje',
    scheduleNote: 'Ne mijenjaj sve odjednom. Pomičite bedtime 15 minuta ranije svaka 2–3 dana dok ne dosegneš cilj. Drži vrijeme buđenja fiksnim — čak i vikendom. Dosljednost je važnija od točnog vremena.',

    windDownTitle: '📋 Tvoj plan smirivanja',
    windDown: [
      ['2h prije spavanja', 'Zaustavi kofein i tešku hranu. Zamijeni stropna svjetla toplom lampom.'],
    ],
    windDownScreens: 'Isključi TV i stavi mobitel u drugu sobu ili okrenut prema dolje. Ovo je promjena s najvećim učinkom.',
    windDownNoScreens: 'Dobro — drži ekrane na minimumu. Iskoristi ovo vrijeme za mirnu aktivnost.',
    windDown60: 'Aktivnost opuštanja: čitanje fizičke knjige, lagano istezanje, pisanje dnevnika 3 stvari iz dana ili topli tuš.',
    windDown30stress: 'Napravi 5-minutni "brain dump" — zapiši sve čekajuće zadatke i brige na papir. Ovo oslobađa mentalni teret i smanjuje noćno preispitivanje.',
    windDown30calm: 'Priguši sva svjetla još više. Stavi mobitel na ne-uznemiravaj u drugu sobu.',
    windDownBed: (bedtime: string) => `Gasi svjetla. Drži sobu hladnom (16–19°C je optimalno). Diši polako.`,
    t90: '90 min ranije',
    t60: '60 min ranije',
    t30: '30 min ranije',

    productsTitle: '🛒 Preporučeni proizvodi',
    products: {
      blueLight: { name: 'Naočale za blokiranje plavog svjetla', desc: 'Nosite od 20:00 nadalje. Blokira valne duljine koje suzbijaju melatonin bez potrebe da odustaneš od ekrana u potpunosti.' },
      magnesium: { name: 'Magnesium Glycinate', descHigh: 'Najbiodostupniji oblik magnezija. Poboljšava kvalitetu dubokog sna i značajno pomaže pri stresu/anksioznosti pred spavanje. 200–300mg, 45 min prije spavanja.', descNorm: 'Najbiodostupniji oblik magnezija. Poboljšava kvalitetu dubokog sna i podržava prirodno opuštanje mišića. 200–300mg, 45 min prije spavanja.', descUnder18: ' Provjeri s roditeljem/liječnikom.' },
      blackout: { name: 'Zavjese za zamračivanje', desc: 'Blokiraju svu vanjsku svjetlost potpuno. Jedna od investicija u spavanje s najvećim povratom — potpuna tama mjerljivo povećava melatonin i trajanje dubokog sna.' },
      lamp: { name: 'Lampa toplog tona za večer', desc: 'Zamijeni stropna svjetla nakon 20:00 s toplom jantarnom lampom (2700K ili manje). Philips Hue Go ili jednostavna jantarna žarulja radi savršeno.' },
      book: { name: 'Fizička knjiga ili Kindle Paperwhite', desc: 'Čitanje savršeno zamjenjuje TV kao aktivnost opuštanja. Kindle Paperwhite ima mod toplog svjetla specifično dizajniran za noćno čitanje.' },
      whiteNoise: { name: 'Stroj za bijeli šum', desc: 'Maskira nepredvidive zvukove dosljednom bukom koju mozak isključuje. LectroFan ili Marpac Dohm su top ocijenjeni.' },
      cooling: { name: 'Hladeći madračni podložak ili bambus posteljina', desc: 'Bambus ili Tencel plahte značajno su hladnije od pamuka. Hladni madračni premaz (BedJet ili ChiliPad) je premium opcija.' },
      pillow: { name: 'Memory foam jastuk ili madračni premaz', desc: 'Ako se budiš s bolovima u vratu ili leđima, ovo je rješenje. Ergonomski jastuk sam po sebi može eliminirati jutarnje bolove. Brendovi: Tempur, Emma, Casper.' },
      pregnancyPillow: { name: 'Jastuk za trudnoću (C ili U oblik)', desc: 'Spavanje na lijevoj strani s jastukom za trudnoću smanjuje pritisak na kralježnicu, poboljšava protok krvi do placente i dramatično smanjuje noćnu nelagodu. Jedna od kupovina s najvećim učinkom u trudnoći.' },
      oura: { name: 'Praćenje sna (Oura Ring Gen 4)', desc: 'Budući da redovito vježbaš, praćenje dubokog sna, REM faze i HRV daje ti stvarne podatke o tome rade li tvoje promjene. Najbolji potrošački tracker sna koji postoji.' },
    },
    amazonBtn: '🛒 Amazon',

    suppTitle: '💊 Plan suplementacije',
    under15SuppWarn: '⚕️ Upozorenje za suplementaciju ispod 15: Svi suplementi ispod zahtijevaju liječničko odobrenje za osobe mlađe od 15. Kamilica je jedina iznimka — sigurna je za sve dobi.',
    suppEvidence: { strong: 'Jaki dokazi', moderate: 'Umjereni dokazi', mild: 'Blagi dokazi' },
    supps: {
      magnesium: {
        name: 'Magnesium Glycinate',
        desc: 'Najpouzdanije poduprti suplement za spavanje. Izravno poboljšava trajanje dubokog sna, smanjuje vrijeme zaspivanja i opušta mišiće i živčani sustav. Djeluje na GABA receptore — nježno i bez ovisnosti.',
        dose: (isUnder15: boolean) => `<strong>Odrasli (18+):</strong> 300–400mg elementarnog magnezija kao glicinata, 45 min prije spavanja.<br><strong>Dob 13–17:</strong> 150–200mg, s hranom, uz liječničko odobrenje.<br><strong>Ispod 12:</strong> Liječnik mora savjetovati dozu — ne doziraj djeci samostalno.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`,
      },
      ashwagandha: {
        name: 'Ashwagandha (KSM-66)',
        desc: "Adaptogen koji mjerljivo snižava kortizol tijekom 4–6 tjedana — izravno adresira stanje 'napet ali umoran' i ubrzani um. Klinička ispitivanja pokazuju značajna poboljšanja pri usnivanju, ukupnom vremenu sna i jutarnjoj energiji.",
        dose: (isUnder15: boolean) => `<strong>Odrasli (18+):</strong> 300–600mg KSM-66 ekstrakta (standardiziran na 5% withanolida), navečer s hranom.<br><strong>Dob 15–17:</strong> 300mg max, samo uz liječničko odobrenje.<br><strong>Ispod 15:</strong> Nije preporučeno bez medicinske supervizije.<br>Dopusti 4–6 tjedana za puni učinak. Prestani uzimati nakon 3 mjeseca.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`,
      },
      melatonin: {
        name: 'Melatonin (niska doza)',
        desc: "Signal vremena — nije sedativ. Govori tvom mozgu 'pada mrak' i pomiče tvoj biološki sat ranije. Većina proizvoda je 10–20× predozirana. Više doze ne rade bolje i desenzitiziraju receptore.",
        dose: (isUnder15: boolean) => `<strong>Odrasli (18+):</strong> 0,5–1mg, 90 minuta prije <em>ciljnog</em> vremena spavanja. Koristiti 2–4 tjedna, zatim prestati.<br><strong>Dob 13–17:</strong> 0,5mg max — samo kratkoročno (2 tjedna) i samo uz odobrenje roditelja/liječnika. Izbjegavaj kod mlađih od 13.<br>Kupuj tablete od 0,5mg ili 1mg, ne uobičajene doze od 5–10mg.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`,
      },
      cbd: {
        name: 'CBD ulje (široki spektar)',
        desc: 'Smanjuje anksioznost i aktivaciju živčanog sustava pred spavanje. Najkorisnije za nesanicu uvjetovanu stresom ili noćna buđenja. Dokazi su obećavajući ali manje dosljedni nego kod magnezija. Kvaliteta varira — kupuj samo proizvode testirane u neovisnim laboratorijima.',
        dose: '<strong>Odrasli (18+):</strong> 15–25mg broad-spectrum CBD ulja, 1 sat prije spavanja. Počni s 15mg i povećaj po potrebi. Traži COA (certifikat analize) na web stranici brenda.<br><strong>Ispod 18:</strong> Nije preporučeno — nedovoljni podaci o sigurnosti za maloljetnike.',
      },
      chamomile: {
        name: 'Kamilica (čaj)',
        desc: 'Sadrži apigenin, spoj koji se blago veže za GABA receptore stvarajući blage umirujuće učinke. Sigurno za sve dobi bez nuspojava. Kao dio rutine smirivanja, toplina + blagi anksiolitički učinak su genuino korisni.',
        dose: '<strong>Sve dobi:</strong> 1 jaka šalica (kuhaj 5–10 min, poklopljeno), 30–45 min prije spavanja. Ograniči na 1–2 šalice da izbjegneš noćne odlaske na wc. Ostali korisni čajevi: korijen valerijane, mučnica, matičnjak.',
      },
      ltheanine: {
        name: 'L-Theanine',
        desc: 'Aminokiselina koja se prirodno nalazi u zelenom čaju. Povećava alfa moždane valove — producira smirenost bez pospanosti, smanjujući mentalni šapat koji odgađa san. Izvrsno se kombinira s magnesium glicinatom.',
        dose: (isUnder15: boolean) => `<strong>Odrasli (18+):</strong> 100–200mg, 30–60 minuta prije spavanja. Može se sigurno kombinirati s magnesium glicinatom.<br><strong>Dob 13–17:</strong> 100mg, uz znanje roditelja/liječnika.<br><strong>Ispod 13:</strong> Nedovoljni podaci o sigurnosti — izbjegavati.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`,
      },
    },

    exerciseTitle: '💪 Savjeti o tjelovježbi',
    exerciseStart: { title: 'Počni se kretati — čak i samo hodanje', desc: "Ne trebaš intenzivan trening za poboljšanje sna. 20–30 minuta brzog hodanja danju povećava duboki san za mjerljive količine. Počni s 3 šetnje tjedno i gradi od tamo." },
    exerciseShift: { title: 'Premjesti treninge ranije', desc: "Tvoja navika svakodnevne tjelovježbe je odlična — ali večernje sesije (nakon 18–19h) podižu kortizol i tjelesnu temperaturu 2–3 sata. Nastoj završiti treninge do 18h. Jutro ili poslijepodne je idealno." },
    exerciseGood: { title: 'Tvoje vrijeme tjelovježbe je dobro', desc: "Nastavi. Redovita tjelovježba jedan je od najmoćnijih prirodnih poboljšivača sna. Razmotri dodavanje 10-minutne joge ili istezanja kao dio rutine smirivanja." },
    exerciseRec: 'Desetominutna rutina joge ili istezanja navečer. YouTubeov kanal <em>Yoga with Adriene</em> ima seriju "Bedtime Yoga" specifično za san.',
    exerciseRecLabel: 'Preporučeni dodatak:',

    timelineTitle: '⏱ Što očekivati',
    timelineItems: (hasScreens: boolean, hasDuration: boolean) => [
      ['Dani 1–3', 'Moguće je da ćeš se osjećati malo umornijim dok se tvoje tijelo prilagođava. To je normalno — nastavi.'],
      ['Tjedan 1–2', hasScreens
        ? 'Navika ekrana će se u početku osjećati neugodno za prekinuti — odmah je zamijeni fizičkom aktivnošću ili navika neće opstati.'
        : 'Nova rutina smirivanja počet će se osjećati prirodno. Tvoje tijelo počet će asociirati rutinu sa spavanjem.'],
      ['Tjedan 3–4', 'Jutarnja energija primjetno se poboljšava, posebno ako si dodao magnezij. Usnivanje bi trebalo biti brže.'],
      [hasDuration ? '2–3 Mjeseca' : 'Mjesec 2',
        hasDuration
          ? 'Dugotrajne navike treba dulje za preuvjetovanje. Budi strpljiv — dosljednost iznad savršenstva. Nakon 2 mjeseca novog rasporeda trebao bi osjetiti značajnu razliku.'
          : 'Tvoje tijelo počet će se buditi prirodno blizu ciljnog vremena. Alarm će se osjećati manje brutalno.'],
    ],

    proLabel: '⭐ SLEEP BETTER PRO',
    proTitle: 'Dobij personalizirani 14-dnevni program sna',
    proDesc: 'Tvoj besplatni plan govori ti <em>što</em> popraviti. Pro plan govori ti <em>točno kada sve učiniti</em> — sat po sat, dan po dan, 2 tjedna.',
    proFeatures: [
      ['📅', '14-dnevni raspored dan po dan', 'Svaki dan podijeljen na jutarnje, poslijepodnevne i večernje blokove s točnim vremenima'],
      ['⏰', 'Satna rutina za svaki dan', 'Buđenje, sunčevo svjetlo, obroci, treninzi, smirivanje — sve usklađeno s tvojim odgovorima'],
      ['🎯', 'Dnevni cilj fokusa', 'Svaki dan ima jednu specifičnu naviku za uvođenje da nikad ne budeš preplavljeni'],
      ['📈', 'Tjedna napredak', 'Tjedan 1 stabilizira tvoj san, Tjedan 2 ga produbljuje i optimizira'],
    ],
    priceNote: 'jednokratno · trenutačni pristup',
    proBtn: (loading: boolean) => loading ? 'Preusmjeravanje…' : 'Otključaj moj 14-dnevni plan →',
    proGuarantee: '30-dnevno jamstvo povrata novca · Bez pretplate · Bez ponavljajućih naplata',
    proUnlocked: '⭐ SLEEP BETTER PRO — OTKLJUČANO',
    proUnlockedTitle: 'Tvoj 14-dnevni program sna',
    proUnlockedDesc: 'Personalizirano prema tvojim odgovorima. Prati dan po dan — ne preskači naprijed.',

    retake: '↩ Ponovi upitnik',
    save: '💾 Spremi moje rezultate',
    checkoutError: 'Nešto je pošlo naopako — molimo pokušaj ponovno.',

    week1Label: 'Tjedan 1 — Gradnja temelja',
    week2Label: 'Tjedan 2 — Produbljivanje i optimizacija',
    schedMorning: '🌅 Jutro',
    schedAfternoon: '☀️ Poslijepodne',
    schedEvening: '🌙 Večer',
  },
}

// ─── SCORING ENGINE ───────────────────────────────────────────────────────────
function computeScore(a: SurveyAnswers): number {
  let score = 100
  if (['after12', 'irregular'].includes(a.bedtime)) score -= 20
  else if (a.bedtime === '11to12') score -= 8

  const quality = a.quality || []
  score -= quality.length * 8
  if (quality.includes('snoring')) score -= 10

  const habs = a.habits || []
  if (habs.includes('phone') || habs.includes('tv') || habs.includes('gaming')) score -= 12

  if (['moderate', 'severe'].includes(a.stress)) score -= 15
  if (['often', 'always'].includes(a.phoneinbed)) score -= 10

  const light = a.light || []
  const noise = a.noise || []
  const temp = a.temp || []
  if (light.some(l => ['streetlight', 'phone_light', 'standby'].includes(l))) score -= 8
  if (noise.some(n => ['traffic', 'people'].includes(n))) score -= 6
  if (temp.includes('too_hot') || temp.includes('bad_mattress')) score -= 7

  const consume = a.consume || []
  if (consume.includes('caffeine')) score -= 10
  if (consume.includes('alcohol')) score -= 12

  if (a.exercisetime === 'evening') score -= 5
  if (a.nap === 'long' || a.nap === 'evening_nap') score -= 8

  return Math.max(10, Math.min(100, score))
}

function detectInsomniaType(a: SurveyAnswers, lang: 'en' | 'hr') {
  const quality = a.quality || []
  const hasOnset = quality.includes('cant_fall_asleep')
  const hasMaint = quality.includes('wake_night')
  const hasEarlyWake = quality.includes('early_wake')
  const hasNonRest = quality.includes('tired_morning') || quality.includes('groggy')
  const hasApnea = quality.includes('snoring')
  const hasNightmares = quality.includes('nightmares') || quality.includes('sleep_paralysis')
  const hasRestless = quality.includes('restless')
  const isDelayed = ['after12', 'irregular'].includes(a.bedtime)
  const isHighStress = ['moderate', 'severe'].includes(a.stress)

  if (hasApnea) return RESULTS_T[lang].insomniaTypes.apnea
  if (hasOnset && hasMaint && hasEarlyWake) return RESULTS_T[lang].insomniaTypes.mixed
  if (isDelayed && !hasOnset && hasNonRest) return RESULTS_T[lang].insomniaTypes.dspd
  if (hasOnset && isHighStress) return RESULTS_T[lang].insomniaTypes.psycho
  if (hasOnset && !isHighStress) return RESULTS_T[lang].insomniaTypes.onset
  if (hasMaint && !hasOnset) return RESULTS_T[lang].insomniaTypes.maintenance
  if (hasEarlyWake && !hasOnset && !hasMaint) return RESULTS_T[lang].insomniaTypes.earlyWake
  if (hasRestless) return RESULTS_T[lang].insomniaTypes.restless
  if (hasNightmares) return RESULTS_T[lang].insomniaTypes.rem
  if (hasNonRest && !hasOnset && !hasMaint) return RESULTS_T[lang].insomniaTypes.nonRest
  return RESULTS_T[lang].insomniaTypes.mild
}

// ─── PRO SCHEDULE GENERATOR ───────────────────────────────────────────────────
function generateProSchedule(a: SurveyAnswers, lang: 'en' | 'hr') {
  const wakeHour = a.wakeup === 'before6' ? 6 : a.wakeup === '6to7' ? 7 : a.wakeup === '7to9' ? 8 : 9
  const bedHour = a.age === 'under12' ? 21 : a.age === 'under18' ? 22 : 23
  const fmt = (h: number) => {
    const suffix = h >= 12 ? 'PM' : 'AM'
    const d = h > 12 ? h - 12 : h === 0 ? 12 : h
    return `${d}:00 ${suffix}`
  }
  const fmtM = (h: number, m: number) => {
    const suffix = h >= 12 ? 'PM' : 'AM'
    const d = h > 12 ? h - 12 : h === 0 ? 12 : h
    return `${d}:${m.toString().padStart(2, '0')} ${suffix}`
  }

  const hasScreens = (a.habits || []).some(h => ['phone', 'tv', 'gaming'].includes(h)) || ['often', 'always'].includes(a.phoneinbed)
  const hasStress = ['moderate', 'severe'].includes(a.stress)
  const hasMildStress = a.stress === 'mild'
  const lateNight = ['after12', 'irregular'].includes(a.bedtime)
  const exercises = a.exercise !== 'never' && a.exercise !== '1-2week'
  const eveningEx = a.exercisetime === 'evening'
  const hasAlcohol = (a.consume || []).includes('alcohol')
  const hasCaffeine = (a.consume || []).includes('caffeine')
  const isYoung = ['under12', 'under18', '18-25'].includes(a.age)

  const isHr = lang === 'hr'
  const dayFocuses = isHr ? [
    ['Dan 1', 'Postavi svoje fiksno vrijeme buđenja — ne drijemaj, bez obzira koliko kasno si legao'],
    ['Dan 2', 'Isključi sve ekrane 60 min prije spavanja — zamijeni jednom aktivnošću opuštanja'],
    ['Dan 3', 'Uzmi prvu dozu magnezija večeras i počni s rutinom pred spavanje'],
    ['Dan 4', lateNight ? 'Pomakni spavanje 15 min ranije nego jučer' : 'Uvedi jutarnje sunčevo svjetlo — 10 min vani unutar 30 min od buđenja'],
    ['Dan 5', 'Uredi okruženje spavaće sobe — provjeri izvore svjetlosti i buke'],
    ['Dan 6', 'Prati kako se osjećaš nakon 5 dana — primijeti li jutarnje poboljšanje'],
    ['Dan 7', 'Dan odmora — dopusti svom tijelu da konsolidira novi raspored'],
    ['Dan 8', lateNight ? 'Pomakni spavanje još 15 min ranije' : 'Dodaj 5-minutno pisanje dnevnika u svoje opuštanje'],
    ['Dan 9', hasCaffeine ? 'Pomakni zadnji kofein na prije 13:00 danas' : 'Dodaj rutinu istezanja ili joge (10 min) prije spavanja'],
    ['Dan 10', hasAlcohol ? 'Dan bez alkohola — primijeti razliku u kvaliteti sna' : 'Optimiziraj temperaturu okruženja za spavanje večeras'],
    ['Dan 11', exercises && eveningEx ? 'Premjesti trening na jutro ili ručak danas' : 'Dodaj drugu naviku opuštanja (topli tuš ili čitanje)'],
    ['Dan 12', 'Uvedi ashwagandhu ili L-Theanine suplement ako još nisi počeo'],
    ['Dan 13', hasStress ? 'Napravi potpuni "brain dump" pred spavanje — zapiši svaku brigu i zadatak na papir' : 'Usavršavaj raspored — prilagodi bedtime ±15 min da pronađeš svoju točku'],
    ['Dan 14', 'Pregled: usporedi svoja jutra sad vs. Dan 1. Planiraj Tjedan 3 samostalno'],
  ] : [
    ['Day 1', 'Set your fixed wake time — don\'t snooze, no matter how late you went to bed'],
    ['Day 2', 'Turn off all screens 60 min before bed — replace with one wind-down activity'],
    ['Day 3', 'Take your first dose of magnesium tonight and start your wind-down routine'],
    ['Day 4', lateNight ? 'Shift bedtime 15 min earlier than yesterday' : 'Introduce morning sunlight — 10 min outside within 30 min of waking'],
    ['Day 5', 'Sort your bedroom environment — check for light and noise sources'],
    ['Day 6', 'Track how you\'re feeling after 5 days — noticing any morning improvement?'],
    ['Day 7', 'Rest day — let your body consolidate the new schedule'],
    ['Day 8', lateNight ? 'Shift bedtime another 15 min earlier' : 'Add 5-minute journaling to your wind-down'],
    ['Day 9', hasCaffeine ? 'Move your last caffeine to before 1pm today' : 'Add a stretching or yoga routine (10 min) before bed'],
    ['Day 10', hasAlcohol ? 'Alcohol-free night — notice the difference in sleep quality' : 'Optimise your sleep environment temperature tonight'],
    ['Day 11', exercises && eveningEx ? 'Move workout to morning or lunchtime today' : 'Add a second wind-down habit (warm shower or reading)'],
    ['Day 12', 'Introduce ashwagandha or L-Theanine supplement if you haven\'t started'],
    ['Day 13', hasStress ? 'Do a full "brain dump" before bed — write every worry and task down' : 'Optimise your schedule — tweak bedtime ±15 min to find your sweet spot'],
    ['Day 14', 'Review: compare your mornings now vs. Day 1. Plan Week 3 on your own'],
  ]

  return Array.from({ length: 14 }, (_, i) => {
    const [dayLabel, focus] = dayFocuses[i]
    const bedtimeTonight = lateNight ? Math.max(bedHour - Math.floor(i / 2), bedHour - 3) : bedHour

    const morning = [
      { time: fmt(wakeHour), text: isHr ? '<strong>Probudi se.</strong> Ne pritišći snooze — dosljedno vrijeme buđenja jedino je najvažnije sidro za tvoj biološki sat.' : '<strong>Wake up.</strong> Don\'t hit snooze — consistent wake time is your single best anchor for your body clock.' },
      { time: fmtM(wakeHour, 10), text: isHr ? '<strong>Izađi van ili otvori prozor.</strong> 5–10 min prirodnog svjetla govori tvom mozgu da je dan i pokre odbrojavanje melatonina.' : '<strong>Get outside or open a window.</strong> 5–10 min of natural light signals to your brain that it\'s day and kickstarts your melatonin countdown.' },
      { time: fmtM(wakeHour, 30), text: isHr ? `<strong>Doručak.</strong> ${isYoung ? 'Uključi proteine (jaja, jogurt) — podržava fokus i stabilnu energiju.' : 'Izbjegavaj visoki šećer. Proteini + zdrave masti stabiliziraju krvni šećer.'}` : `<strong>Breakfast.</strong> ${isYoung ? 'Include protein (eggs, yogurt) — supports focus and steady energy.' : 'Avoid high sugar. Protein + healthy fats stabilise blood sugar.'}` },
      ...(exercises && !eveningEx ? [{ time: fmt(wakeHour + 1), text: isHr ? '<strong>Jutarnji trening.</strong> Najbolje vrijeme za vježbanje — prirodno podiže kortizol i poboljšava duboki san te noći.' : '<strong>Morning workout.</strong> Best time to exercise — naturally boosts cortisol and improves deep sleep tonight.' }] : []),
    ]

    const afternoon = [
      ...(hasCaffeine && i >= 8 ? [{ time: '12:30 PM', text: isHr ? '<strong>Zadnja kava/kofein danas.</strong> Zaustavi do 13:00 — kofein treba 6–8 sati za razgradnju.' : '<strong>Last coffee/caffeine today.</strong> Stop by 1pm — caffeine takes 6–8 hours to clear.' }] : []),
      { time: '1:00 PM', text: isHr ? '<strong>Ručak.</strong> Izbjegavaj jako teške ili obilne ugljikohidratne obroke ako se nakon toga osjećaš pospano — ovo narušava poslijepodnevnu budnost.' : '<strong>Lunch.</strong> Avoid very heavy or large carb-heavy meals if you feel sleepy after — it tanks your afternoon alertness.' },
      ...(exercises && eveningEx && i >= 10 ? [{ time: '4:30 PM', text: isHr ? '<strong>Trening.</strong> Premješten s večeri — završi prije 18:00 da kortizol padne prije spavanja.' : '<strong>Workout.</strong> Shifted from evening — finish by 6pm so cortisol drops before bed.' }] : []),
      ...(exercises && eveningEx && i < 10 ? [{ time: '6:30 PM', text: isHr ? '<strong>Trening.</strong> Drži ga prije 19:00. Od Dana 11, nastoj završiti do 17:00.' : '<strong>Workout.</strong> Keep it before 7pm. From Day 11, aim to finish by 5pm.' }] : []),
      { time: '3:00 PM', text: isHr ? '<strong>Kratka šetnja ako je moguće</strong> (10–15 min). Poslijepodnevno izlaganje svjetlu pomaže konsolidirati tvoj cirkadijalni ritam.' : '<strong>Short walk if possible</strong> (10–15 min). Afternoon light exposure helps anchor your circadian rhythm.' },
    ]

    const evening = [
      { time: fmtM(bedtimeTonight - 2, 0), text: isHr ? `<strong>Zadnji obrok dana.</strong> ${hasAlcohol && i < 13 ? 'Izbjegavaj alkohol večeras.' : 'Laka večera — izbjegavaj teška, ljuta ili slatka jela nakon ovog trenutka.'}` : `<strong>Last meal of the day.</strong> ${hasAlcohol && i < 13 ? 'Avoid alcohol tonight.' : 'Light dinner — avoid heavy, spicy, or sweet meals after this point.'}` },
      { time: fmtM(bedtimeTonight - 1, 30), text: isHr ? `<strong>${hasScreens ? 'Ekrani isključeni.' : 'Počni se smirivati.'}</strong> ${hasScreens ? 'TV i mobitel isključeni za večer. Odaberi svoju aktivnost opuštanja sad.' : 'Priguši svjetla i prijeđi na mirnu aktivnost.'}` : `<strong>${hasScreens ? 'Screens off.' : 'Begin winding down.'}</strong> ${hasScreens ? 'TV and phone off for the evening. Pick your wind-down activity now.' : 'Dim lights and move to a calm activity.'}` },
      { time: fmtM(bedtimeTonight - 1, 0), text: isHr ? '<strong>Aktivnost opuštanja.</strong> Čitanje, lagano istezanje, pisanje dnevnika ili topli tuš. Priguši sva svjetla na jantarnu boju.' : '<strong>Wind-down activity.</strong> Reading, gentle stretching, journaling, or a warm shower. Dim all lights to amber.' },
      ...(hasStress || hasMildStress ? [{ time: fmtM(bedtimeTonight, 30), text: isHr ? '<strong>Brain dump.</strong> Zapiši sve otvorene misli, zadatke za sutra ili brige. Zatvori bilježnicu — tvoj mozak sada može pustiti.' : '<strong>Brain dump.</strong> Write all open thoughts, tomorrow\'s tasks, or worries down. Close the notebook — your brain can now let go.' }] : []),
      { time: fmtM(bedtimeTonight, 15), text: isHr ? `<strong>Uzmi suplemente.</strong> Magnesium glycinate${i >= 11 ? ', ashwagandha ili L-Theanine' : ''}. Kamilica ako želiš.` : `<strong>Take supplements.</strong> Magnesium glycinate${i >= 11 ? ', ashwagandha, or L-Theanine' : ''}. Chamomile if you like.` },
      { time: fmt(bedtimeTonight), text: isHr ? `<strong>Gasi svjetla.</strong> ${lateNight ? `Ciljano spavanje večeras: ${fmt(bedtimeTonight)} (${i < 6 ? 'pomicanje ranije svaki dan' : 'drži ovo vrijeme'}).` : 'Dosljedno svake noći.'}` : `<strong>Lights out.</strong> ${lateNight ? `Target bedtime tonight: ${fmt(bedtimeTonight)} (${i < 6 ? 'shift earlier each day' : 'hold this time'}).` : 'Consistent every night.'}` },
    ]

    return { dayLabel, focus, morning, afternoon, evening, week: i < 7 ? 0 : 1 }
  })
}

// ─── SHARED STYLE CONSTANTS ───────────────────────────────────────────────────
const card = { background: '#161b22', border: '1px solid #2a3441', borderRadius: 14, padding: '24px', marginBottom: 20 }
const sectionTitle: React.CSSProperties = { fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b8cff', marginBottom: 14 }

// ─── SUBCOMPONENTS ────────────────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const color = score >= 70 ? '#3fb950' : score >= 45 ? '#d29922' : '#f85149'
  const pct = score / 100
  const r = 54, cx = 64, cy = 64
  const circ = 2 * Math.PI * r
  const dash = circ * pct
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <svg width={128} height={128} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2a3441" strokeWidth={10} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }} />
      </svg>
      <div style={{ marginTop: -100, textAlign: 'center', position: 'relative', zIndex: 1, lineHeight: 1 }}>
        <span style={{ fontSize: '2.2rem', fontWeight: 800, color }}>{score}</span>
        <span style={{ fontSize: '1.1rem', color: '#8b949e' }}>/100</span>
      </div>
      <div style={{ marginTop: 6, fontSize: '0.78rem', color: '#8b949e' }}>Rezultat sna</div>
    </div>
  )
}

function CauseItem({ icon, title, desc, type }: { icon: string; title: string; desc: string; type: 'bad' | 'warn' | 'tip' }) {
  const borderColor = type === 'bad' ? 'rgba(248,81,73,0.3)' : type === 'warn' ? 'rgba(210,153,34,0.3)' : 'rgba(63,185,80,0.3)'
  const bg = type === 'bad' ? 'rgba(248,81,73,0.06)' : type === 'warn' ? 'rgba(210,153,34,0.06)' : 'rgba(63,185,80,0.06)'
  const titleColor = type === 'bad' ? '#f85149' : type === 'warn' ? '#d29922' : '#3fb950'
  return (
    <div style={{ display: 'flex', gap: 12, padding: '14px 16px', background: bg, border: `1px solid ${borderColor}`, borderRadius: 10, marginBottom: 10 }}>
      <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: titleColor, marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: '0.84rem', color: '#c9d1d9', lineHeight: 1.6 }}>{desc}</div>
      </div>
    </div>
  )
}

function ProductItem({ icon, name, desc, price, searchQuery }: { icon: string; name: string; desc: string; price: string; searchQuery: string }) {
  return (
    <div style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: '1px solid #2a3441' }}>
      <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e6edf3', marginBottom: 4 }}>{name}</div>
        <div style={{ fontSize: '0.83rem', color: '#8b949e', lineHeight: 1.6 }}>{desc}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
        <span style={{ fontSize: '0.82rem', color: '#6b8cff', fontWeight: 600, whiteSpace: 'nowrap' }}>{price}</span>
        <a href={amzLink(searchQuery)} target="_blank" rel="noopener noreferrer"
          style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff', background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', padding: '4px 10px', borderRadius: 6, textDecoration: 'none', whiteSpace: 'nowrap' }}>
          🛒 Amazon
        </a>
      </div>
    </div>
  )
}

const SUPP_LABELS: Record<string, [string, string]> = {
  strong: ['Jaki dokazi', '#6b8cff'],
  moderate: ['Umjereni dokazi', '#d29922'],
  mild: ['Blagi dokazi', '#3fb950'],
}

function SuppItem({ icon, name, strength, desc, dose, price, searchQuery }: {
  icon: string; name: string; strength: 'strong' | 'moderate' | 'mild'
  desc: string; dose: string; price: string; searchQuery: string
}) {
  const [label, color] = SUPP_LABELS[strength]
  return (
    <div style={{ padding: '16px 0', borderBottom: '1px solid #2a3441' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 8 }}>
        <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, color: '#e6edf3', fontSize: '0.9rem' }}>
            {name}
            <span style={{ marginLeft: 8, fontSize: '0.72rem', fontWeight: 600, color, background: `${color}22`, border: `1px solid ${color}44`, borderRadius: 4, padding: '2px 7px' }}>{label}</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
          <span style={{ fontSize: '0.82rem', color: '#6b8cff', fontWeight: 600 }}>{price}</span>
          <a href={amzLink(searchQuery)} target="_blank" rel="noopener noreferrer"
            style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff', background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', padding: '4px 10px', borderRadius: 6, textDecoration: 'none' }}>
            🛒 Amazon
          </a>
        </div>
      </div>
      <p style={{ fontSize: '0.83rem', color: '#8b949e', lineHeight: 1.6, margin: '0 0 10px' }}>{desc}</p>
      <div style={{ fontSize: '0.81rem', color: '#c9d1d9', background: 'rgba(107,140,255,0.08)', border: '1px solid rgba(107,140,255,0.15)', borderRadius: 8, padding: '10px 12px', lineHeight: 1.7 }}>
        💡 <strong>How to take:</strong> <span dangerouslySetInnerHTML={{ __html: dose }} />
      </div>
    </div>
  )
}

// ─── PRO SCHEDULE UI ─────────────────────────────────────────────────────────
function ProSchedule({ a, lang }: { a: SurveyAnswers; lang: 'en' | 'hr' }) {
  const t = RESULTS_T[lang]
  const [openDays, setOpenDays] = useState<Set<number>>(new Set([0, 7]))
  const days = generateProSchedule(a, lang)
  const weeks = [
    { label: t.week1Label, days: days.filter(d => d.week === 0) },
    { label: t.week2Label, days: days.filter(d => d.week === 1) },
  ]

  const toggle = (idx: number) => {
    setOpenDays(prev => {
      const next = new Set(prev)
      next.has(idx) ? next.delete(idx) : next.add(idx)
      return next
    })
  }

  return (
    <div>
      {weeks.map((week, wi) => (
        <div key={wi}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#6b8cff', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '24px 0 12px', padding: '8px 12px', background: 'rgba(107,140,255,0.1)', borderRadius: 8 }}>
            {week.label}
          </div>
          {week.days.map((day, di) => {
            const globalIdx = wi * 7 + di
            const isOpen = openDays.has(globalIdx)
            return (
              <div key={globalIdx} style={{ background: '#1c2330', border: '1px solid #2a3441', borderRadius: 10, marginBottom: 8, overflow: 'hidden' }}>
                <button onClick={() => toggle(globalIdx)}
                  style={{ width: '100%', textAlign: 'left', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#e6edf3', fontSize: '0.9rem' }}>{day.dayLabel}</div>
                    <div style={{ fontSize: '0.78rem', color: '#8b949e', marginTop: 3 }}>🎯 {day.focus}</div>
                  </div>
                  <span style={{ color: '#6b8cff', fontSize: '0.8rem', transform: isOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}>▼</span>
                </button>
                {isOpen && (
                  <div style={{ padding: '0 16px 16px', borderTop: '1px solid #2a3441' }}>
                    {[[t.schedMorning, day.morning], [t.schedAfternoon, day.afternoon], [t.schedEvening, day.evening]].map(([label, rows]) => (
                      <div key={label as string} style={{ marginTop: 14 }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#a78bfa', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label as string}</div>
                        {(rows as { time: string; text: string }[]).map((row, ri) => (
                          <div key={ri} style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b8cff', whiteSpace: 'nowrap', minWidth: 70 }}>{row.time}</span>
                            <span style={{ fontSize: '0.83rem', color: '#c9d1d9', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: row.text }} />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

// ─── CHECKOUT HANDLER ─────────────────────────────────────────────────────────
async function startCheckout(answers: SurveyAnswers) {
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  })
  const data = await res.json()
  if (data.url) window.location.href = data.url
  else alert('Nešto je pošlo naopako — molimo pokušaj ponovno.')
}

// ─── MAIN RESULTS PAGE ────────────────────────────────────────────────────────
function ResultsInner() {
  const searchParams = useSearchParams()
  const [answers, setAnswers] = useState<SurveyAnswers | null>(null)
  const [isPro, setIsPro] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  useEffect(() => {
    const raw = localStorage.getItem('sleepAnswers')
    if (raw) {
      try { setAnswers(JSON.parse(raw)) } catch { /* ignore */ }
    }
    // Check if returning from Stripe success
    if (searchParams.get('success') === '1') {
      setIsPro(true)
      localStorage.setItem('sleepPro', '1')
    }
    if (localStorage.getItem('sleepPro') === '1') {
      setIsPro(true)
    }
  }, [searchParams])

  const handleCheckout = useCallback(async () => {
    if (!answers) return
    setCheckoutLoading(true)
    await startCheckout(answers)
    setCheckoutLoading(false)
  }, [answers])

  if (!answers) return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}>🌙</div>
        <h2 style={{ color: '#e6edf3', marginBottom: 8 }}>Nisu pronađeni rezultati upitnika</h2>
        <p style={{ color: '#8b949e', marginBottom: 24 }}>Molimo ispuni upitnik prvo da vidiš personalizirane rezultate.</p>
        <Link href="/survey" style={{ background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', color: '#fff', padding: '12px 28px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
          Ispuni upitnik →
        </Link>
      </div>
    </main>
  )

  const score = computeScore(answers)
  const insomnia = detectInsomniaType(answers)
  const scoreColor = score >= 70 ? '#3fb950' : score >= 45 ? '#d29922' : '#f85149'
  const scoreLabel = score >= 70 ? 'Tvoj san je prihvatljiv — male izmjene napravit će veliku razliku'
    : score >= 45 ? 'Tvoj san zahtijeva pažnju — više stvari treba adresirati'
    : 'Tvoj san je značajno poremećen — ali potpuno popravljiv'

  const quality = answers.quality || []
  const habs = answers.habits || []
  const consume = answers.consume || []
  const light = answers.light || []
  const noise = answers.noise || []
  const temp = answers.temp || []
  const isHighStress = ['moderate', 'severe'].includes(answers.stress)
  const isDelayed = ['after12', 'irregular'].includes(answers.bedtime)
  const hasOnset = quality.includes('cant_fall_asleep')
  const hasMaint = quality.includes('wake_night')
  const hasNonRest = quality.includes('tired_morning') || quality.includes('groggy')
  const hasNightmares = quality.includes('nightmares') || quality.includes('sleep_paralysis')
  const isUnder15 = answers.age === 'under12' || answers.age === 'under18'
  const isUnder18 = answers.age === 'under18'
  const isPregnant = answers.isPregnant === 'yes'
  const hasKids = answers.hasKids === 'yes'

  const wakeTargetMap: Record<string, [string, string, string]> = {
    before6: ['6:00 AM', '10:00 PM', '8h / 5 cycles'],
    '6to7': ['7:00 AM', '10:30 PM', '8.5h / 5–6 cycles'],
    '7to9': ['8:00 AM', '11:00 PM', '9h / 6 cycles'],
    after9: ['9:00 AM', '11:30 PM', '9.5h'],
  }
  const [wakeTarget, bedtimeTarget0, cycles0] = wakeTargetMap[answers.wakeup] || ['8:00 AM', '11:00 PM', '9h']
  const bedtimeTarget = answers.age === 'under12' ? '8:30 PM' : answers.age === 'under18' ? '10:00 PM' : bedtimeTarget0
  const cycles = answers.age === 'under12' ? '9–11h recommended for children' : answers.age === 'under18' ? '8.5–10h recommended for teens' : cycles0

  const ageLabel = ({ under12: 'dijete (ispod 12)', under18: 'tinejdžer (13–17)', '18-25': 'mladi odrasli (18–25)', '26-40': 'odrasli (26–40)', '41plus': 'odrasli (41+)' } as Record<string, string>)[answers.age] || 'odrasli'
  const genderLabel = answers.gender === 'male' ? 'Muški' : answers.gender === 'female' ? 'Ženski' : 'Opće'

  return (
    <main style={{ position: 'relative', zIndex: 10, maxWidth: 680, margin: '0 auto', padding: '32px 16px 64px' }}>

      {/* ─── HEADER ─── */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <span style={{ fontSize: '2.4rem' }}>🌙</span>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 10, marginBottom: 6, background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          Tvoja analiza sna
        </h1>
        <p style={{ color: '#8b949e', fontSize: '0.85rem' }}>Personalizirano za {ageLabel} · {genderLabel} biološki profil</p>
      </div>

      {/* ─── SCORE + INSOMNIA TYPE ─── */}
      <div style={{ ...card, textAlign: 'center' }}>
        <ScoreRing score={score} />
        <p style={{ color: scoreColor, fontWeight: 700, marginTop: 16, fontSize: '0.95rem' }}>{scoreLabel}</p>

        {isUnder15 && (
          <div style={{ margin: '16px 0 0', padding: '14px 16px', background: 'rgba(248,81,73,0.08)', border: '1.5px solid rgba(248,81,73,0.3)', borderRadius: 10, fontSize: '0.83rem', lineHeight: 1.7, color: '#e6edf3', textAlign: 'left' }}>
            <strong style={{ color: '#f85149' }}>⚕️ Važno:</strong> Budući da si mlađi od 15 godina, razgovaraj s <strong>pedijaterm ili obiteljskim liječnikom</strong> prije značajnih promjena u rutini spavanja ili uzimanja suplemenata. Problemi sa spavanjem kod mladih ponekad mogu signalizirati temeljne uvjete koji zahtijevaju stručnu procjenu. Savjeti ispod su edukativni — nisu zamjena za liječničke smjernice.
          </div>
        )}

        <div style={{ marginTop: 20, padding: '16px', background: 'rgba(107,140,255,0.08)', border: '1px solid rgba(107,140,255,0.2)', borderRadius: 12, textAlign: 'left' }}>
          <div style={{ fontSize: '1.1rem', marginBottom: 6 }}>{insomnia.icon} <strong style={{ color: '#e6edf3' }}>{insomnia.name}</strong></div>
          <p style={{ fontSize: '0.85rem', color: '#8b949e', lineHeight: 1.7, margin: 0 }}>{insomnia.desc}</p>
        </div>
      </div>

      {/* ─── ROOT CAUSES ─── */}
      <div style={card}>
        <div style={sectionTitle}>🔍 Analiza uzroka</div>

        {(['after12', 'irregular'].includes(answers.bedtime)) && (
          <CauseItem icon="🕐" title="Kasno ili nepravilno odlaženje na spavanje" type="bad"
            desc="Odlaženje spavati nakon ponoći znači propuštanje vršnog prozora dubokog sna (23:00–1:00). Nepravilno vrijeme također narušava tvoj cirkadijalni ritam — tvoje tijelo ne može predvidjeti kada bi trebalo početi smirivanje." />
        )}
        {(habs.includes('tv') || habs.includes('phone') || habs.includes('gaming') || answers.phoneinbed === 'often' || answers.phoneinbed === 'always') && (
          <CauseItem icon="📱" title="Plavo svjetlo i stimulacija ekranom pred spavanje" type="bad"
            desc="Ekrani suzbijaju produkciju melatonina do 90 minuta. U kombinaciji sa stimulirajućim sadržajem, tvoj mozak ostaje aktiviran kad bi se trebao smirivati. Ovo smanjuje duboki san čak i ako zaspiš normalno." />
        )}
        {consume.includes('caffeine') && (
          <CauseItem icon="☕" title="Kofein preblizu vremenu spavanja" type="bad"
            desc="Kofein ima poluživot 5–7 sati — polovica kave od 17:00 još je u tvom sustavu u ponoć. Čak i ako misliš da te ne utječe, kofein mjerljivo smanjuje trajanje dubokog sna." />
        )}
        {consume.includes('alcohol') && (
          <CauseItem icon="🍷" title="Alkohol pred spavanje" type="bad"
            desc="Alkohol može pomoći da zaspiš brže ali fragmentira tvoj san u drugoj polovici noći, dramatično smanjuje REM san i povećava vjerojatnost buđenja u 3–4 ujutro dok se metabolizira." />
        )}
        {isHighStress && (
          <CauseItem icon="😟" title="Povišen večernji stres" type="bad"
            desc="Visoki kortizol zbog stresa ili anksioznosti drži živčani sustav u stanju lagane budnosti. Ovo sprječava mozak da potpuno uđe u faze dubokog sna, uzrokujući lakši, manje restorativni san." />
        )}
        {quality.includes('snoring') && (
          <CauseItem icon="😤" title="Moguć poremećaj disanja u snu" type="bad"
            desc="Glasno hrkanje ili buđenje s gušenjem znaci su potencijalne apneje u snu — kratke prekide disanja koji fragmentiraju san. Ovo je medicinski problem o kojem vrijedi razgovarati s liječnikom ako je učestalo." />
        )}
        {answers.exercisetime === 'evening' && (
          <CauseItem icon="🏃" title="Večernji treninzi koji podižu tjelesnu temperaturu" type="warn"
            desc="Intenzivna tjelovježba unutar 3 sata od spavanja podiže tjelesnu temperaturu i kortizol. Tvoje tijelo treba se ohladiti da uđe u duboki san — večernji treninzi odgađaju ovaj proces." />
        )}
        {(answers.nap === 'long' || answers.nap === 'evening_nap') && (
          <CauseItem icon="😴" title="Dnevno drijemanje smanjuje potrebu za snom" type="warn"
            desc="Dugi ili kasni drijemci smanjuju pritisak sna — biološki nagon za snom koji se gradi kroz dan. Ovo otežava zaspivanje noću i smanjuje dubinu sna." />
        )}
        {light.some(l => ['streetlight', 'phone_light', 'standby'].includes(l)) && (
          <CauseItem icon="💡" title="Izlaganje svjetlu durante sna" type="warn"
            desc="Čak i male količine svjetla tijekom sna suzbijaju melatonin i pomiču te u lakše faze sna. Tvoja spavaća soba trebala bi biti potpuno tamna — stand-by LED-ice računaju." />
        )}
        {answers.age === 'under12' && (
          <CauseItem icon="🧒" title="Biologija spavanja djeteta" type="tip"
            desc="Djeca mlađa od 12 godina trebaju 9–11 sati sna. Njihovi mozgovi se još uvijek intenzivno razvijaju i san je ključan za konsolidaciju pamćenja i emocionalnu regulaciju. Preporučuje se posjet liječniku ako problemi potraju." />
        )}
        {answers.age === 'under18' && (
          <CauseItem icon="🧠" title="Cirkadijalna biologija tinejdžera" type="tip"
            desc="Tinejdžeri imaju biološki odgođenu fazu sna — tvoj mozak genuino oslobađa melatonin later nego kod odraslih. Ovo nije lijenost. Kasne noći pojačavaju učinak, a trebaš 8,5–10 sati umjesto 7–8." />
        )}
        {(answers.exercise === 'never' || answers.exercise === '1-2week') && (
          <CauseItem icon="🏃" title="Niska fizička aktivnost" type="warn"
            desc="Redovita tjelovježba jedan je od najmoćnijih prirodnih poboljšivača sna. Povećava trajanje dubokog sna, smanjuje vrijeme potrebno za zaspivanje i poboljšava ukupnu kvalitetu sna. Čak i 20–30 minuta hodanja dnevno čini razliku." />
        )}
        {isPregnant && (
          <CauseItem icon="🤰" title="Trudnoća — značajan poremećivač sna" type="bad"
            desc="Trudnoća značajno mijenja san: hormonalni pomaci (posebno progesteron i estrogen) uzrokuju umor u prvom tromjesečju, učestalo mokrenje fragmentira san kroz cijelu trudnoću, a fizička nelagoda se pogoršava u trećem tromjesečju. Jastuk za tijelo i spavanje na lijevoj strani poboljšavaju protok krvi i smanjuju nelagodu." />
        )}
        {hasKids && !isPregnant && (
          <CauseItem icon="👶" title="Djeca remete tvoj san" type="warn"
            desc="Fragmentacija sna roditelja jedan je od najčešćih i najpodcjenjenijih uzroka kroničnog umora. Čak i kratka noćna buđenja značajno smanjuju restorativni duboki san. Gdje je moguće, izmjenjuj se s partnerom i prioritiziraj vlastiti prozor sna." />
        )}
        {quality.length === 0 && !(['after12', 'irregular'].includes(answers.bedtime)) && !isHighStress && (
          <CauseItem icon="✅" title="Nema većih crvenih zastava" type="tip"
            desc="Tvoje navike su razumno zdrave. Usredotoči se na dosljednost — stabilan raspored spavanja i odgovarajuća rutina smirivanja su tvoji najbolji alati." />
        )}
      </div>

      {/* ─── SLEEP SCHEDULE ─── */}
      <div style={card}>
        <div style={sectionTitle}>🕙 Tvoj personalizirani raspored sna</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 16 }}>
          {[
            [bedtimeTarget, 'Gasi svjetla'],
            [cycles, 'Trajanje sna'],
            [wakeTarget, 'Buđenje'],
          ].map(([val, lbl]) => (
            <div key={lbl} style={{ textAlign: 'center', padding: '14px 8px', background: 'rgba(107,140,255,0.08)', border: '1px solid rgba(107,140,255,0.2)', borderRadius: 10 }}>
              <div style={{ fontWeight: 800, color: '#6b8cff', fontSize: '1.05rem', lineHeight: 1.3 }}>{val}</div>
              <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: 4 }}>{lbl}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.83rem', color: '#8b949e', lineHeight: 1.7, margin: 0 }}>
          <strong style={{ color: '#e6edf3' }}>Ne mijenjaj sve odjednom.</strong> Pomičite bedtime 15 minuta ranije svaka 2–3 dana dok ne dosegneš cilj. Drži vrijeme buđenja fiksnim — čak i vikendom. Dosljednost je važnija od točnog vremena.
        </p>
      </div>

      {/* ─── WIND-DOWN PLAN ─── */}
      <div style={card}>
        <div style={sectionTitle}>📋 Tvoj plan smirivanja</div>
        {[
          ['2h prije spavanja', 'Zaustavi kofein i tešku hranu. Zamijeni stropna svjetla toplom lampom.'],
          ['90 min ranije', habs.includes('tv') || habs.includes('phone')
            ? 'Isključi TV i stavi mobitel u drugu sobu ili okrenut prema dolje. Ovo je promjena s najvećim učinkom.'
            : 'Dobro — drži ekrane na minimumu. Iskoristi ovo vrijeme za mirnu aktivnost.'],
          ['60 min ranije', 'Aktivnost opuštanja: čitanje fizičke knjige, lagano istezanje, pisanje dnevnika 3 stvari iz dana ili topli tuš.'],
          ['30 min ranije', isHighStress
            ? 'Napravi 5-minutni "brain dump" — zapiši sve čekajuće zadatke i brige na papir. Ovo oslobađa mentalni teret i smanjuje noćno preispitivanje.'
            : 'Priguši sva svjetla još više. Stavi mobitel na ne-uznemiravaj u drugu sobu.'],
          [bedtimeTarget, `Gasi svjetla. Drži sobu hladnom (16–19°C je optimalno). Diši polako.`],
        ].map(([time, text]) => (
          <div key={time} style={{ display: 'flex', gap: 14, marginBottom: 12 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b8cff', minWidth: 90, paddingTop: 2 }}>{time}</span>
            <span style={{ fontSize: '0.84rem', color: '#c9d1d9', lineHeight: 1.6 }}>{text}</span>
          </div>
        ))}
      </div>

      {/* ─── PRODUCTS ─── */}
      <div style={card}>
        <div style={sectionTitle}>🛒 Preporučeni proizvodi</div>

        {(habs.includes('tv') || habs.includes('phone') || answers.phoneinbed === 'often' || answers.phoneinbed === 'always') && (
          <ProductItem icon="🕶️" name="Naočale za blokiranje plavog svjetla" price="€20–40"
            desc="Nosite od 20:00 nadalje. Blokira valne duljine koje suzbijaju melatonin bez potrebe da odustaneš od ekrana u potpunosti."
            searchQuery="blue light blocking glasses sleep" />
        )}
        <ProductItem icon="💊" name="Magnesium Glycinate" price="€15–25/mo"
          desc={`Najbiodostupniji oblik magnezija. Poboljšava kvalitetu dubokog sna i ${isHighStress ? 'značajno pomaže pri stresu/anksioznosti pred spavanje.' : 'podržava prirodno opuštanje mišića.'} 200–300mg, 45 min prije spavanja.${isUnder18 ? ' Provjeri s roditeljem/liječnikom.' : ''}`}
          searchQuery="magnesium glycinate sleep supplement" />
        {light.some(l => ['streetlight', 'standby'].includes(l)) && (
          <ProductItem icon="🪟" name="Zavjese za zamračivanje" price="€30–80"
            desc="Blokiraju svu vanjsku svjetlost potpuno. Jedna od investicija u spavanje s najvećim povratom — potpuna tama mjerljivo povećava melatonin i trajanje dubokog sna."
            searchQuery="blackout curtains bedroom sleep" />
        )}
        <ProductItem icon="💡" name="Lampa toplog tona za večer" price="€15–60"
          desc="Zamijeni stropna svjetla nakon 20:00 s toplom jantarnom lampom (2700K ili manje). Philips Hue Go ili jednostavna jantarna žarulja radi savršeno."
          searchQuery="warm amber bedside lamp 2700K sleep" />
        {(habs.includes('tv') || habs.includes('phone')) && (
          <ProductItem icon="📖" name="Fizička knjiga ili Kindle Paperwhite" price="€15–140"
            desc="Čitanje savršeno zamjenjuje TV kao aktivnost opuštanja. Kindle Paperwhite ima mod toplog svjetla specifično dizajniran za noćno čitanje."
            searchQuery="Kindle Paperwhite e-reader" />
        )}
        {noise.some(n => ['traffic', 'people'].includes(n)) && (
          <ProductItem icon="🔊" name="Stroj za bijeli šum" price="€40–80"
            desc="Maskira nepredvidive zvukove dosljednom bukom koju mozak isključuje. LectroFan ili Marpac Dohm su top ocijenjeni."
            searchQuery="white noise machine sleep LectroFan" />
        )}
        {temp.includes('too_hot') && (
          <ProductItem icon="❄️" name="Hladeći madračni podložak ili bambus posteljina" price="€30–300"
            desc="Bambus ili Tencel plahte značajno su hladnije od pamuka. Hladni madračni premaz (BedJet ili ChiliPad) je premium opcija."
            searchQuery="cooling mattress pad bamboo sheets sleep" />
        )}
        {temp.includes('bad_mattress') && (
          <ProductItem icon="🛏️" name="Memory foam jastuk ili madračni premaz" price="€40–150"
            desc="Ako se budiš s bolovima u vratu ili leđima, ovo je rješenje. Ergonomski jastuk sam po sebi može eliminirati jutarnje bolove. Brendovi: Tempur, Emma, Casper."
            searchQuery="memory foam pillow ergonomic sleep neck pain" />
        )}
        {isPregnant && (
          <ProductItem icon="🤰" name="Jastuk za trudnoću (C ili U oblik)" price="€30–80"
            desc="Spavanje na lijevoj strani s jastukom za trudnoću smanjuje pritisak na kralježnicu, poboljšava protok krvi do placente i dramatično smanjuje noćnu nelagodu. Jedna od kupovina s najvećim učinkom u trudnoći."
            searchQuery="pregnancy body pillow C shape sleep support" />
        )}
        {(answers.exercise === 'daily' || answers.exercise === '3-4week') && (
          <ProductItem icon="💍" name="Praćenje sna (Oura Ring Gen 4)" price="€349"
            desc="Budući da redovito vježbaš, praćenje dubokog sna, REM faze i HRV daje ti stvarne podatke o tome rade li tvoje promjene. Najbolji potrošački tracker sna koji postoji."
            searchQuery="Oura Ring sleep tracker" />
        )}
      </div>

      {/* ─── SUPPLEMENTS ─── */}
      <div style={card}>
        <div style={sectionTitle}>💊 Plan suplementacije</div>

        {isUnder15 && (
          <div style={{ marginBottom: 14, padding: '12px 14px', background: 'rgba(248,81,73,0.06)', border: '1.5px solid rgba(248,81,73,0.3)', borderRadius: 10, fontSize: '0.82rem', color: '#e6edf3', lineHeight: 1.7 }}>
            <strong style={{ color: '#f85149' }}>⚕️ Upozorenje za suplementaciju ispod 15:</strong> Svi suplementi ispod zahtijevaju liječničko odobrenje za osobe mlađe od 15. Kamilica je jedina iznimka — sigurna je za sve dobi.
          </div>
        )}

        {isPregnant && (
          <div style={{ marginBottom: 16, padding: '14px 16px', background: 'rgba(167,139,250,0.08)', border: '1.5px solid rgba(167,139,250,0.35)', borderRadius: 10, fontSize: '0.83rem', color: '#e6edf3', lineHeight: 1.8 }}>
            <strong style={{ color: '#a78bfa' }}>🤰 Savjeti o suplementima u trudnoći:</strong> Mnogi uobičajeni suplementi za spavanje nisu sigurni u trudnoći. <strong>Uvijek se posavjetuj sa svojom babicama ili liječnikom prije uzimanja bilo čega.</strong> Opće smjernice ispod:
            <ul style={{ margin: '8px 0 0', paddingLeft: 20, color: '#c9d1d9' }}>
              <li><strong style={{ color: '#3fb950' }}>Magnesium glycinate</strong> — općenito se smatra sigurnim u standardnim dozama; razgovaraj s liječnikom</li>
              <li><strong style={{ color: '#3fb950' }}>Kamilica</strong> — sigurna u umjerenim količinama (1 šalica/dan); izbjegavaj prekomjerne količine</li>
              <li><strong style={{ color: '#f85149' }}>Ashwagandha</strong> — izbjegavaj u trudnoći; može uzrokovati uteralne kontrakcije</li>
              <li><strong style={{ color: '#f85149' }}>Melatonin</strong> — nedovoljni podaci o sigurnosti; izbjegavaj osim ako je propisano</li>
              <li><strong style={{ color: '#f85149' }}>CBD ulje</strong> — izbjegavaj u trudnoći; sigurnost nije utvrđena</li>
              <li><strong style={{ color: '#d29922' }}>L-Theanine</strong> — ograničeni podaci o sigurnosti; prvo se posavjetuj s liječnikom</li>
            </ul>
          </div>
        )}

        <SuppItem icon="💊" name="Magnesium Glycinate" strength="strong" price="€15–25/mo"
          searchQuery="magnesium glycinate sleep 400mg"
          desc="Najpouzdanije poduprti suplement za spavanje. Izravno poboljšava trajanje dubokog sna, smanjuje vrijeme zaspivanja i opušta mišiće i živčani sustav. Djeluje na GABA receptore — nježno i bez ovisnosti."
          dose={`<strong>Odrasli (18+):</strong> 300–400mg elementarnog magnezija kao glicinata, 45 min prije spavanja.<br><strong>Dob 13–17:</strong> 150–200mg, s hranom, uz liječničko odobrenje.<br><strong>Ispod 12:</strong> Liječnik mora savjetovati dozu — ne doziraj djeci samostalno.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`}
        />

        {(isHighStress || isDelayed || hasNonRest || hasOnset) && (
          <SuppItem icon="🌿" name="Ashwagandha (KSM-66)" strength="strong" price="€20–35/mo"
            searchQuery="ashwagandha KSM-66 supplement sleep stress"
            desc="Adaptogen koji mjerljivo snižava kortizol tijekom 4–6 tjedana — izravno adresira stanje "napet ali umoran" i ubrzani um. Klinička ispitivanja pokazuju značajna poboljšanja pri usnivanju, ukupnom vremenu sna i jutarnjoj energiji."
            dose={`<strong>Odrasli (18+):</strong> 300–600mg KSM-66 ekstrakta (standardiziran na 5% withanolida), navečer s hranom.<br><strong>Dob 15–17:</strong> 300mg max, samo uz liječničko odobrenje.<br><strong>Ispod 15:</strong> Nije preporučeno bez medicinske supervizije.<br>Dopusti 4–6 tjedana za puni učinak. Prestani uzimati nakon 3 mjeseca.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`}
          />
        )}

        {(isDelayed || answers.bedtime === 'irregular' || hasOnset) && (
          <SuppItem icon="🌙" name="Melatonin (niska doza)" strength="moderate" price="€8–15/mo"
            searchQuery="melatonin 0.5mg 1mg sleep low dose"
            desc="Signal vremena — nije sedativ. Govori tvom mozgu "pada mrak" i pomiče tvoj biološki sat ranije. Većina proizvoda je 10–20× predozirana. Više doze ne rade bolje i desenzitiziraju receptore."
            dose={`<strong>Odrasli (18+):</strong> 0,5–1mg, 90 minuta prije <em>ciljnog</em> vremena spavanja. Koristiti 2–4 tjedna, zatim prestati.<br><strong>Dob 13–17:</strong> 0,5mg max — samo kratkoročno (2 tjedna) i samo uz odobrenje roditelja/liječnika. Izbjegavaj kod mlađih od 13.<br>Kupuj tablete od 0,5mg ili 1mg, ne uobičajene doze od 5–10mg.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`}
          />
        )}

        {(isHighStress || hasMaint || hasNightmares || answers.stress === 'mild') && (
          <SuppItem icon="🫙" name="CBD ulje (široki spektar)" strength="moderate" price="€30–60/mo"
            searchQuery="broad spectrum CBD oil sleep anxiety"
            desc="Smanjuje anksioznost i aktivaciju živčanog sustava pred spavanje. Najkorisnije za nesanicu uvjetovanu stresom ili noćna buđenja. Dokazi su obećavajući ali manje dosljedni nego kod magnezija. Kvaliteta varira — kupuj samo proizvode testirane u neovisnim laboratorijima."
            dose="<strong>Odrasli (18+):</strong> 15–25mg broad-spectrum CBD ulja, 1 sat prije spavanja. Počni s 15mg i povećaj po potrebi. Traži COA (certifikat analize) na web stranici brenda.<br><strong>Ispod 18:</strong> Nije preporučeno — nedovoljni podaci o sigurnosti za maloljetnike."
          />
        )}

        <SuppItem icon="🍵" name="Chamomile Tea" strength="mild" price="€3–8/mo"
          searchQuery="chamomile tea sleep relaxation organic"
          desc="Sadrži apigenin, spoj koji se blago veže za GABA receptore stvarajući blage umirujuće učinke. Sigurno za sve dobi bez nuspojava. Kao dio rutine smirivanja, toplina + blagi anksiolitički učinak su genuino korisni."
          dose="<strong>Sve dobi:</strong> 1 jaka šalica (kuhaj 5–10 min, poklopljeno), 30–45 min prije spavanja. Ograniči na 1–2 šalice da izbjegneš noćne odlaske na wc. Ostali korisni čajevi: korijen valerijane, mučnica, matičnjak."
        />

        {(isHighStress || hasOnset) && (
          <SuppItem icon="🍃" name="L-Theanine" strength="moderate" price="€10–20/mo"
            searchQuery="L-Theanine supplement sleep calm 200mg"
            desc="Aminokiselina koja se prirodno nalazi u zelenom čaju. Povećava alfa moždane valove — producira smirenost bez pospanosti, smanjujući mentalni šapat koji odgađa san. Izvrsno se kombinira s magnesium glicinatom."
            dose={`<strong>Odrasli (18+):</strong> 100–200mg, 30–60 minuta prije spavanja. Može se sigurno kombinirati s magnesium glicinatom.<br><strong>Dob 13–17:</strong> 100mg, uz znanje roditelja/liječnika.<br><strong>Ispod 13:</strong> Nedovoljni podaci o sigurnosti — izbjegavati.${isUnder15 ? '<br><em style="color:#f85149">⚕️ Ispod 15: NE uzimaj bez liječničkog odobrenja.</em>' : ''}`}
          />
        )}
      </div>

      {/* ─── EXERCISE ADVICE ─── */}
      <div style={card}>
        <div style={sectionTitle}>💪 Savjeti o tjelovježbi</div>
        {(answers.exercise === 'never' || answers.exercise === '1-2week')
          ? <CauseItem icon="⚠️" title="Počni se kretati — čak i samo hodanje" type="warn"
            desc="Ne trebaš intenzivan trening za poboljšanje sna. 20–30 minuta brzog hodanja danju povećava duboki san za mjerljive količine. Počni s 3 šetnje tjedno i gradi od tamo." />
          : answers.exercisetime === 'evening'
            ? <CauseItem icon="🕐" title="Premjesti treninge ranije" type="warn"
              desc="Tvoja navika svakodnevne tjelovježbe je odlična — ali večernje sesije (nakon 18–19h) podižu kortizol i tjelesnu temperaturu 2–3 sata. Nastoj završiti treninge do 18h. Jutro ili poslijepodne je idealno." />
            : <CauseItem icon="✅" title="Tvoje vrijeme tjelovježbe je dobro" type="tip"
              desc="Nastavi. Redovita tjelovježba jedan je od najmoćnijih prirodnih poboljšivača sna. Razmotri dodavanje 10-minutne joge ili istezanja kao dio rutine smirivanja." />
        }
        <p style={{ fontSize: '0.83rem', color: '#8b949e', lineHeight: 1.7, margin: '12px 0 0' }}>
          <strong style={{ color: '#e6edf3' }}>Preporučeni dodatak:</strong> 10-minutna rutina joge ili istezanja navečer. YouTubeov kanal <em>Yoga with Adriene</em> ima seriju "Bedtime Yoga" specifično za san.
        </p>
      </div>

      {/* ─── TIMELINE ─── */}
      <div style={card}>
        <div style={sectionTitle}>⏱ Što očekivati</div>
        {[
          ['Dani 1–3', 'Moguće je da ćeš se osjećati malo umornijim dok se tvoje tijelo prilagođava. To je normalno — nastavi.'],
          ['Tjedan 1–2', habs.includes('tv') || habs.includes('phone')
            ? "Navika ekrana će se u početku osjećati neugodno za prekinuti — odmah je zamijeni fizičkom aktivnošću ili navika neće opstati."
            : 'Nova rutina smirivanja počet će se osjećati prirodno. Tvoje tijelo počet će asociirati rutinu sa spavanjem.'],
          ['Tjedan 3–4', 'Jutarnja energija primjetno se poboljšava, posebno ako si dodao magnezij. Usnivanje bi trebalo biti brže.'],
          [answers.duration === 'years' || answers.duration === 'always' ? '2–3 Mjeseca' : 'Mjesec 2',
            answers.duration === 'years' || answers.duration === 'always'
              ? 'Dugotrajne navike treba dulje za preuvjetovanje. Budi strpljiv — dosljednost iznad savršenstva. Nakon 2 mjeseca novog rasporeda trebao bi osjetiti značajnu razliku.'
              : 'Tvoje tijelo počet će se buditi prirodno blizu ciljnog vremena. Alarm će se osjećati manje brutalno.'],
        ].map(([period, text]) => (
          <CauseItem key={period} icon="📅" title={period} type="tip" desc={text} />
        ))}
      </div>

      {/* ─── PRO UPSELL / PRO CONTENT ─── */}
      {!isPro ? (
        <div style={{ ...card, background: 'linear-gradient(135deg,rgba(107,140,255,0.12),rgba(167,139,250,0.12))', border: '1.5px solid rgba(107,140,255,0.35)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -20, right: -20, fontSize: '8rem', opacity: 0.06, userSelect: 'none' }}>⭐</div>
          <div style={{ display: 'inline-block', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', color: '#6b8cff', background: 'rgba(107,140,255,0.15)', border: '1px solid rgba(107,140,255,0.3)', borderRadius: 20, padding: '4px 12px', marginBottom: 14 }}>
            ⭐ SLEEP BETTER PRO
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#e6edf3', margin: '0 0 10px' }}>Dobij personalizirani 14-dnevni program sna</h2>
          <p style={{ fontSize: '0.85rem', color: '#8b949e', lineHeight: 1.7, margin: '0 0 20px' }}>
            Tvoj besplatni plan govori ti <em>što</em> popraviti. Pro plan govori ti <em>točno kada sve učiniti</em> — sat po sat, dan po dan, 2 tjedna.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            {[
              ['📅', '14-dnevni raspored dan po dan', 'Svaki dan podijeljen na jutarnje, poslijepodnevne i večernje blokove s točnim vremenima'],
              ['⏰', 'Satna rutina za svaki dan', 'Buđenje, sunčevo svjetlo, obroci, treninzi, smirivanje — sve usklađeno s tvojim odgovorima'],
              ['🎯', 'Dnevni cilj fokusa', 'Svaki dan ima jednu specifičnu naviku za uvođenje da nikad ne budeš preplavljeni'],
              ['📈', 'Tjedna napredak', 'Tjedan 1 stabilizira tvoj san, Tjedan 2 ga produbljuje i optimizira'],
            ].map(([icon, title, desc]) => (
              <div key={title as string} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 700, color: '#e6edf3', fontSize: '0.88rem' }}>{title as string}</div>
                  <div style={{ fontSize: '0.8rem', color: '#8b949e', marginTop: 2 }}>{desc as string}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#e6edf3' }}>€9.99</span>
              <span style={{ fontSize: '0.8rem', color: '#8b949e', marginLeft: 8 }}>jednokratno · trenutačni pristup</span>
            </div>
            <button onClick={handleCheckout} disabled={checkoutLoading}
              style={{ background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', color: '#fff', border: 'none', padding: '14px 28px', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem', cursor: checkoutLoading ? 'wait' : 'pointer', opacity: checkoutLoading ? 0.7 : 1, transition: 'opacity 0.2s' }}>
              {checkoutLoading ? 'Preusmjeravanje…' : 'Otključaj moj 14-dnevni plan →'}
            </button>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: 14, textAlign: 'center' }}>30-dnevno jamstvo povrata novca · Bez pretplate · Bez ponavljajućih naplata</p>
        </div>
      ) : (
        <div style={card}>
          <div style={{ display: 'inline-block', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', color: '#6b8cff', background: 'rgba(107,140,255,0.15)', border: '1px solid rgba(107,140,255,0.3)', borderRadius: 20, padding: '4px 12px', marginBottom: 14 }}>
            ⭐ SLEEP BETTER PRO — OTKLJUČANO
          </div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#e6edf3', margin: '0 0 6px' }}>Tvoj 14-dnevni program sna</h2>
          <p style={{ fontSize: '0.83rem', color: '#8b949e', margin: '0 0 20px' }}>Personalizirano prema tvojim odgovorima. Prati dan po dan — ne preskači naprijed.</p>
          <ProSchedule a={answers} />
        </div>
      )}

      {/* ─── FOOTER ACTIONS ─── */}
      <div style={{ textAlign: 'center', marginTop: 32, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/survey"
          style={{ fontSize: '0.85rem', color: '#8b949e', background: '#161b22', border: '1px solid #2a3441', padding: '10px 20px', borderRadius: 8, textDecoration: 'none' }}>
          ↩ Ponovi upitnik
        </Link>
        <Link href="/auth"
          style={{ fontSize: '0.85rem', color: '#6b8cff', background: 'rgba(107,140,255,0.1)', border: '1px solid rgba(107,140,255,0.25)', padding: '10px 20px', borderRadius: 8, textDecoration: 'none' }}>
          💾 Spremi moje rezultate
        </Link>
      </div>

    </main>
  )
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: '#8b949e' }}>Analiziramo tvoj san…</span></div>}>
      <ResultsInner />
    </Suspense>
  )
}
