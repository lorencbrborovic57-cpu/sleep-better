'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import { SurveyAnswers } from '@/types/survey'

export const dynamic = 'force-dynamic'

const TOTAL_STEPS = 8

// ─── TRANSLATIONS ────────────────────────────────────────────────
const SURVEY_T = {
  en: {
    // Navigation
    stepOf: (s: number, total: number) => `Step ${s} of ${total}`,
    back: '← Back',
    next: 'Next →',
    seeResults: 'See My Results →',
    multiHint: '✦ Select all that apply',

    // Step 1
    s1tag: 'Step 1 — About You',
    s1q: "Let's start with the basics",
    s1sub: 'Age and gender affect your sleep biology in measurable ways.',
    s1age: 'How old are you?',
    s1ageOpts: [
      ['🧒','under12','Under 12 (Child)','Children need 9–11 hrs; sleep problems often linked to routine or anxiety'],
      ['🧑','under18','13–17 (Teenager)','Teenagers need 8–10 hrs; biology naturally delays the sleep clock'],
      ['🙋','18-25','18–25','Young adults; some delayed sleep phase tendencies still present'],
      ['💼','26-40','26–40','Stable sleep patterns; stress and lifestyle are common causes'],
      ['🌿','41plus','41 and over','Sleep becomes lighter; hormonal and lifestyle shifts play a role'],
    ],
    s1gender: 'What is your gender?',
    s1genderOpts: [
      ['♂️','male','Male','Testosterone cycles affect sleep depth'],
      ['♀️','female','Female','Hormonal cycles influence sleep quality'],
      ['⚧','nonbinary','Non-binary / Other','General science applied'],
      ['🔒','prefer_not','Prefer not to say','No problem at all'],
    ],
    s1kids: 'Do you have children?',
    s1kidsOpts: [
      ['👶','yes','Yes','Children, especially young ones, can significantly disrupt sleep patterns'],
      ['🚫','no','No','No children at home'],
    ],
    s1pregnant: 'Are you currently pregnant?',
    s1pregnantOpts: [
      ['🤰','yes','Yes','Pregnancy significantly changes sleep — hormones, physical discomfort, and frequent waking'],
      ['🚫','no','No','Not pregnant'],
      ['🔒','prefer_not','Prefer not to say','No problem, we\'ll apply general recommendations'],
    ],

    // Step 2
    s2tag: 'Step 2 — Sleep Schedule',
    s2q: 'When do you sleep?',
    s2sub: 'Your sleep timing relative to your body clock is one of the biggest factors in sleep quality.',
    s2bedtime: 'What time do you usually go to bed on weekdays?',
    s2bedtimeOpts: [
      ['🌆','before10','Before 10:00 PM','Early sleeper — well within optimal window'],
      ['🌃','10to11','10:00 – 11:00 PM','Ideal window for most people\'s circadian rhythm'],
      ['🌉','11to12','11:00 PM – Midnight','Slightly late but manageable with a consistent schedule'],
      ['🌙','after12','After Midnight','Missing the peak deep-sleep window for most body clocks'],
      ['🔀','irregular','Very irregular','Changes day to day with no consistent pattern'],
    ],
    s2wakeup: 'What time do you usually wake up?',
    s2wakeupOpts: [
      ['🌅','before6','Before 6:00 AM','Very early riser'],
      ['☀️','6to7','6:00 – 7:30 AM','Early morning — common for school/work schedules'],
      ['🌤️','7to9','7:30 – 9:00 AM','Mid-morning wake, natural for delayed sleep types'],
      ['🕙','after9','After 9:00 AM','Late riser'],
    ],

    // Step 3
    s3tag: 'Step 3 — Sleep Quality',
    s3q: 'What happens when you sleep?',
    s3opts: [
      ['💭','cant_fall_asleep','Takes a long time to fall asleep','Lying awake for 20+ minutes before sleep comes'],
      ['⏰','wake_night','Wake up during the night','One or more times, struggle to go back to sleep'],
      ['😴','tired_morning','Sleep through but still feel tired','Don\'t wake up but mornings feel exhausting'],
      ['🌫️','groggy','Strong grogginess / brain fog in the morning','Takes an hour or more to feel fully awake'],
      ['😨','nightmares','Frequent nightmares or vivid dreams','Often woken by intense dreams'],
      ['🦵','restless','Restless legs or body twitching','Uncomfortable sensations or involuntary movements at night'],
      ['😤','snoring','Snoring or waking gasping','Told you snore loudly, or wake with a jolt or gasping'],
      ['😬','teeth','Grinding teeth / jaw clenching','Wake with jaw tension or headaches'],
      ['🌄','early_wake','Wake too early and can\'t go back to sleep','Eyes open at 4–5am no matter when you went to bed'],
      ['😶','sleep_paralysis','Sleep paralysis','Briefly unable to move when falling asleep or waking up'],
    ],

    // Step 4
    s4tag: 'Step 4 — Evening Habits',
    s4q: 'What do you do before bed?',
    s4habitsOpts: [
      ['📱','phone','Phone / social media','Scrolling Instagram, TikTok, YouTube, Reddit in bed'],
      ['📺','tv','Watching TV or streaming','Netflix, YouTube, series — even as "background noise"'],
      ['💻','work','Working or studying','Emails, homework, mentally demanding tasks close to bedtime'],
      ['🎮','gaming','Gaming','Online or competitive games that stimulate adrenaline'],
      ['📖','reading','Reading a physical book','Non-screen reading before bed'],
      ['🧘','stretching','Stretching or light yoga','Gentle movement as part of winding down'],
      ['🌑','nothing','Nothing specific — just go to bed','No real pre-sleep routine'],
    ],
    s4eat: 'What do you eat or drink in the 2 hours before bed?',
    s4eatOpts: [
      ['☕','caffeine','Coffee / energy drinks','Caffeine stays active 6–8 hrs'],
      ['🍷','alcohol','Alcohol','Fragments sleep even in small amounts'],
      ['🍕','heavy_food','Heavy or salty food','Large meals raise body temp and disrupt sleep'],
      ['🍫','sugar','Sweet snacks','Sugar spikes cause blood glucose crashes at night'],
      ['🥩','protein','Protein (meat, eggs)','Generally fine; turkey/dairy contain tryptophan'],
      ['🥛','dairy','Dairy (milk, yoghurt)','Warm milk has a mild sleep-promoting effect'],
      ['🍞','carbs','Carbs (bread, rice)','Light carbs can boost tryptophan uptake'],
      ['🌶️','spicy','Spicy food','Raises body temp and can cause acid reflux'],
      ['💧','water','Water / herbal tea','Generally fine; chamomile is actively helpful'],
      ['✅','nothing_eat','Nothing at all','I don\'t eat or drink before bed'],
    ],

    // Step 5
    s5tag: 'Step 5 — Mental State',
    s5q: 'How does your mind feel at night?',
    s5sub: 'Your mental state before bed directly affects sleep architecture.',
    s5stress: 'How stressed or anxious do you feel before sleeping?',
    s5stressOpts: [
      ['😌','calm','Calm — I wind down easily','Minimal thoughts, no trouble switching off'],
      ['🤔','mild','Mildly stressed','Some thoughts about the day, but manageable'],
      ['😟','moderate','Quite stressed or overthinking','Hard to switch off — mind races with worries'],
      ['😰','severe','Very stressed / burnt out','Significant anxiety, emotional exhaustion, or dread'],
    ],
    s5phone: 'Do you use your phone once you\'re in bed?',
    s5phoneOpts: [
      ['🚫','never','Never','Phone stays out of the bedroom'],
      ['📵','rarely','Rarely','Occasionally check it before sleep'],
      ['📲','often','Often','Usually scroll for 15–30 min in bed'],
      ['📱','always','Always','Phone is the last thing I look at'],
    ],

    // Step 6
    s6tag: 'Step 6 — Bedroom Environment',
    s6q: 'What\'s your sleep environment like?',
    s6light: 'Light in your bedroom',
    s6lightOpts: [
      ['🏙️','streetlight','Streetlight / outdoor light','Light comes in through windows'],
      ['📱','phone_light','Phone screen light in bed','Screen brightness in a dark room'],
      ['🔴','standby','Standby lights / LED devices','TV standby, charger lights, alarm clock'],
      ['🌑','dark_ok','Mostly dark','Room is well darkened when sleeping'],
    ],
    s6noise: 'Noise in your bedroom',
    s6noiseOpts: [
      ['🚗','traffic','Street / traffic noise','Cars, sirens, outdoor activity'],
      ['👥','people','People / household noise','Housemates, family, thin walls'],
      ['🛌','partner','Partner or pet in bed','Movement, snoring, disruption'],
      ['🔇','quiet_ok','Quiet','Room is generally silent when sleeping'],
    ],
    s6temp: 'Temperature & comfort',
    s6tempOpts: [
      ['🥵','too_hot','Too warm','Room or bed gets hot at night'],
      ['🥶','too_cold','Too cold','Room is uncomfortably cold'],
      ['🛏️','bad_mattress','Uncomfortable mattress or pillow','Wake with back or neck pain'],
      ['✅','temp_ok','Comfortable','No issues with temperature or comfort'],
    ],

    // Step 7
    s7tag: 'Step 7 — Exercise & Lifestyle',
    s7q: 'Your activity and daytime habits',
    s7sub: 'What you do during the day shapes your sleep quality at night.',
    s7exercise: 'How often do you exercise?',
    s7exerciseOpts: [
      ['🛋️','never','Rarely or never','Less than once a week'],
      ['🚶','1-2week','1–2 times a week','Light or occasional activity'],
      ['🏃','3-4week','3–4 times a week','Regular exercise habit'],
      ['💪','daily','Daily','Exercise most days of the week'],
    ],
    s7exercisetime: 'When do you usually exercise?',
    s7exercisetimeOpts: [
      ['🌅','morning','Morning','Before midday'],
      ['☀️','afternoon','Afternoon','12pm – 6pm'],
      ['🌆','evening','Evening','After 6pm'],
      ['➖','no_exercise','I don\'t exercise','Not applicable'],
    ],
    s7nap: 'Do you nap during the day?',
    s7napOpts: [
      ['🚫','never','Never','No daytime napping'],
      ['😴','short','Short naps (under 30 min)','Power naps before 3pm'],
      ['🛌','long','Long naps (1hr+)','Extended sleep during the day'],
      ['🌇','evening_nap','Evening naps (after 5pm)','Napping close to bedtime'],
    ],

    // Step 8
    s8tag: 'Step 8 — Final Questions',
    s8q: 'Almost done!',
    s8sub: 'Two last questions to complete your profile.',
    s8duration: 'How long have you had sleep problems?',
    s8durationOpts: [
      ['📅','recent','A few weeks','Recently started — likely a trigger event'],
      ['🗓️','months','A few months','Persistent but not chronic'],
      ['📆','years','Over a year','Long-term issue — habits may be deeply ingrained'],
      ['♾️','always','Always been like this','Can\'t remember sleeping differently'],
    ],
    s8goals: 'What are your sleep goals?',
    s8goalsOpts: [
      ['⚡','energy','Wake up with more energy','Stop feeling groggy and tired throughout the day'],
      ['🌙','fall_asleep','Fall asleep faster','Stop lying awake and feel sleepy at bedtime'],
      ['🌊','stay_asleep','Sleep through the night','No more waking up at 3am'],
      ['🏆','performance','Improve focus & performance','Better memory, mood, and output'],
      ['😊','mood','Better mood & less anxiety','Feel calmer and more emotionally balanced'],
      ['💪','fitness','Improve fitness & recovery','Better muscle recovery and athletic performance'],
      ['📅','routine','Build a consistent sleep routine','Stop having an irregular schedule'],
      ['💊','reduce_meds','Reduce reliance on sleep aids','Fix sleep naturally'],
    ],
  },
  hr: {
    // Navigation
    stepOf: (s: number, total: number) => `Korak ${s} od ${total}`,
    back: '← Natrag',
    next: 'Dalje →',
    seeResults: 'Vidi moje rezultate →',
    multiHint: '✦ Odaberi sve što se odnosi na tebe',

    // Step 1
    s1tag: 'Korak 1 — O tebi',
    s1q: 'Krenimo s osnovama',
    s1sub: 'Dob i spol utječu na biologiju spavanja na mjerljive načine.',
    s1age: 'Koliko imaš godina?',
    s1ageOpts: [
      ['🧒','under12','Ispod 12 (Dijete)','Djeca trebaju 9–11 sati; problemi sa spavanjem često vezani uz rutinu ili anksioznost'],
      ['🧑','under18','13–17 (Tinejdžer)','Tinejdžeri trebaju 8–10 sati; biologija prirodno odgađa sat spavanja'],
      ['🙋','18-25','18–25','Mladi odrasli; još prisutne neke tendencije odgođene faze spavanja'],
      ['💼','26-40','26–40','Stabilni obrasci spavanja; stres i životni stil su česti uzroci'],
      ['🌿','41plus','41 i više','Spavanje postaje lakše; hormonalne i životne promjene igraju ulogu'],
    ],
    s1gender: 'Koji je tvoj spol?',
    s1genderOpts: [
      ['♂️','male','Muški','Testosteronski ciklusi utječu na dubinu sna'],
      ['♀️','female','Ženski','Hormonalni ciklusi utječu na kvalitetu sna'],
      ['⚧','nonbinary','Nebinarno / Ostalo','Primjenjuje se opća znanstvena spoznaja'],
      ['🔒','prefer_not','Wolim ne reći','Nema problema'],
    ],
    s1kids: 'Imaš li djece?',
    s1kidsOpts: [
      ['👶','yes','Da','Djeca, posebno mala, mogu značajno poremetiti obrasce spavanja'],
      ['🚫','no','Ne','Nema djece kod kuće'],
    ],
    s1pregnant: 'Jesi li trenutno trudna?',
    s1pregnantOpts: [
      ['🤰','yes','Da','Trudnoća značajno mijenja san — hormoni, fizička nelagoda i česta buđenja'],
      ['🚫','no','Ne','Nisam trudna'],
      ['🔒','prefer_not','Wolim ne reći','Nema problema, primijenimo opće preporuke'],
    ],

    // Step 2
    s2tag: 'Korak 2 — Raspored spavanja',
    s2q: 'Kada spavaš?',
    s2sub: 'Vrijeme spavanja u odnosu na tvoj biološki sat jedan je od najvećih čimbenika kvalitete sna.',
    s2bedtime: 'U koliko sati obično ideš spavati radnim danima?',
    s2bedtimeOpts: [
      ['🌆','before10','Prije 22:00','Rani spavač — unutar optimalnog prozora'],
      ['🌃','10to11','22:00 – 23:00','Idealan prozor za cirkadijalni ritam većine'],
      ['🌉','11to12','23:00 – Ponoć','Malo kasno ali prihvatljivo uz dosljedan raspored'],
      ['🌙','after12','Nakon ponoći','Propuštanje vršnog prozora dubokog sna'],
      ['🔀','irregular','Jako nepravilno','Mijenja se svaki dan bez dosljednog obrasca'],
    ],
    s2wakeup: 'U koliko sati se obično budiš?',
    s2wakeupOpts: [
      ['🌅','before6','Prije 6:00','Jako rani ustajač'],
      ['☀️','6to7','6:00 – 7:30','Rano jutro — uobičajeno za školu/posao'],
      ['🌤️','7to9','7:30 – 9:00','Srednje jutarnje buđenje, prirodno za odgođene tipove'],
      ['🕙','after9','Nakon 9:00','Kasni ustajač'],
    ],

    // Step 3
    s3tag: 'Korak 3 — Kvaliteta sna',
    s3q: 'Što se događa dok spavaš?',
    s3opts: [
      ['💭','cant_fall_asleep','Dugo traje da zaspiš','Ležiš budan 20+ minuta prije spavanja'],
      ['⏰','wake_night','Budiš se noću','Jednom ili više puta, teško je ponovo zaspati'],
      ['😴','tired_morning','Spavaš ali se i dalje osjećaš umorno','Ne budiš se ali jutra su iscrpljujuća'],
      ['🌫️','groggy','Jaka pospanost / magla u glavi ujutro','Treba sat ili više da se osjećaš potpuno budan'],
      ['😨','nightmares','Česte noćne more ili živi snovi','Često se budiš zbog intenzivnih snova'],
      ['🦵','restless','Nemirne noge ili trzanje tijela','Neugodne senzacije ili nehotični pokreti noću'],
      ['😤','snoring','Hrkanje ili buđenje s gušenjem','Rečeno ti je da glasno hrčeš, ili se budiš s trzajem ili gušenjem'],
      ['😬','teeth','Škrgutanje zubima / stiskanje čeljusti','Budiš se s napetošću čeljusti ili glavoboljama'],
      ['🌄','early_wake','Budiš se prerano i ne možeš ponovo zaspati','Oči ti se otvore u 4–5 ujutro bez obzira kada si legao'],
      ['😶','sleep_paralysis','Spavalna paraliza','Kratko nesposoban kretati se pri usnivanju ili buđenju'],
    ],

    // Step 4
    s4tag: 'Korak 4 — Večernje navike',
    s4q: 'Što radiš prije spavanja?',
    s4habitsOpts: [
      ['📱','phone','Mobitel / društvene mreže','Scrollanje Instagrama, TikToka, YouTubea, Reddita u krevetu'],
      ['📺','tv','Gledanje TV-a ili streaminga','Netflix, YouTube, serije — čak i kao "pozadinska buka"'],
      ['💻','work','Rad ili učenje','E-mailovi, domaća zadaća, mentalno zahtjevni zadaci pred spavanje'],
      ['🎮','gaming','Igranje igrica','Online ili kompetitivne igre koje stimuliraju adrenalin'],
      ['📖','reading','Čitanje fizičke knjige','Čitanje bez ekrana prije spavanja'],
      ['🧘','stretching','Istezanje ili lagana joga','Nježno kretanje kao dio opuštanja'],
      ['🌑','nothing','Ništa posebno — samo odlazim spavati','Nema stvarne rutine pred spavanje'],
    ],
    s4eat: 'Što jedeš ili piješ u 2 sata prije spavanja?',
    s4eatOpts: [
      ['☕','caffeine','Kava / energetska pića','Kofein ostaje aktivan 6–8 sati'],
      ['🍷','alcohol','Alkohol','Fragmentira san čak i u malim količinama'],
      ['🍕','heavy_food','Teška ili slana hrana','Veliki obroci podižu tjelesnu temperaturu i remete san'],
      ['🍫','sugar','Slatki zalogaji','Skokovi šećera uzrokuju pad glukoze noću'],
      ['🥩','protein','Proteini (meso, jaja)','Općenito u redu; puretina/mliječni sadrže triptofan'],
      ['🥛','dairy','Mliječni proizvodi (mlijeko, jogurt)','Toplo mlijeko ima blagi učinak poticanja sna'],
      ['🍞','carbs','Ugljikohidrati (kruh, riža)','Lagani ugljikohidrati mogu povećati unos triptofana'],
      ['🌶️','spicy','Ljuta hrana','Podiže tjelesnu temperaturu i može uzrokovati žgaravicu'],
      ['💧','water','Voda / biljni čaj','Općenito u redu; kamilica je aktivno korisna'],
      ['✅','nothing_eat','Ništa','Ne jedem niti pijem prije spavanja'],
    ],

    // Step 5
    s5tag: 'Korak 5 — Mentalno stanje',
    s5q: 'Kako se tvoj um osjeća noću?',
    s5sub: 'Tvoje mentalno stanje prije spavanja izravno utječe na arhitekturu sna.',
    s5stress: 'Koliko si pod stresom ili anksioznošću prije spavanja?',
    s5stressOpts: [
      ['😌','calm','Miran — lako se opuštam','Minimalne misli, nema problema s isključivanjem'],
      ['🤔','mild','Blago pod stresom','Neke misli o danu, ali savladivo'],
      ['😟','moderate','Prilično pod stresom ili previše razmišljam','Teško se isključiti — um juri s brigama'],
      ['😰','severe','Jako pod stresom / iscrpljen','Značajna anksioznost, emocionalna iscrpljenost ili strah'],
    ],
    s5phone: 'Koristiš li mobitel kad si u krevetu?',
    s5phoneOpts: [
      ['🚫','never','Nikad','Mobitel ostaje izvan spavaće sobe'],
      ['📵','rarely','Rijetko','Povremeno provjerim prije spavanja'],
      ['📲','often','Često','Obično scrollam 15–30 min u krevetu'],
      ['📱','always','Uvijek','Mobitel je zadnja stvar koju pogledam'],
    ],

    // Step 6
    s6tag: 'Korak 6 — Okruženje spavaće sobe',
    s6q: 'Kakvo je tvoje okruženje za spavanje?',
    s6light: 'Svjetlost u spavaćoj sobi',
    s6lightOpts: [
      ['🏙️','streetlight','Uličnjaci / vanjska svjetlost','Svjetlost ulazi kroz prozore'],
      ['📱','phone_light','Svjetlost ekrana mobitela u krevetu','Svjetlina ekrana u tamnoj sobi'],
      ['🔴','standby','Stand-by svjetla / LED uređaji','TV stand-by, svjetla punjača, budilica'],
      ['🌑','dark_ok','Uglavnom tamno','Soba je dobro zatamnjena pri spavanju'],
    ],
    s6noise: 'Buka u spavaćoj sobi',
    s6noiseOpts: [
      ['🚗','traffic','Ulična / prometna buka','Auti, sirene, vanjska aktivnost'],
      ['👥','people','Ljudi / buka kućanstva','Cimeri, obitelj, tanki zidovi'],
      ['🛌','partner','Partner ili ljubimac u krevetu','Kretanje, hrkanje, smetnje'],
      ['🔇','quiet_ok','Tiho','Soba je uglavnom tiha pri spavanju'],
    ],
    s6temp: 'Temperatura i ugodnost',
    s6tempOpts: [
      ['🥵','too_hot','Previše toplo','Soba ili krevet se zagrijava noću'],
      ['🥶','too_cold','Previše hladno','Soba je neugodno hladna'],
      ['🛏️','bad_mattress','Neugodan madrac ili jastuk','Budiš se s bolovima u leđima ili vratu'],
      ['✅','temp_ok','Ugodno','Nema problema s temperaturom ili ugodnošću'],
    ],

    // Step 7
    s7tag: 'Korak 7 — Tjelovježba i životni stil',
    s7q: 'Tvoja aktivnost i dnevne navike',
    s7sub: 'Ono što radiš danju oblikuje kvalitetu tvog sna noću.',
    s7exercise: 'Koliko često vježbaš?',
    s7exerciseOpts: [
      ['🛋️','never','Rijetko ili nikad','Manje od jednom tjedno'],
      ['🚶','1-2week','1–2 puta tjedno','Lagana ili povremena aktivnost'],
      ['🏃','3-4week','3–4 puta tjedno','Redovita navika vježbanja'],
      ['💪','daily','Svakodnevno','Vježbam većinu dana u tjednu'],
    ],
    s7exercisetime: 'Kada obično vježbaš?',
    s7exercisetimeOpts: [
      ['🌅','morning','Jutro','Prije podne'],
      ['☀️','afternoon','Poslijepodne','12:00 – 18:00'],
      ['🌆','evening','Večer','Nakon 18:00'],
      ['➖','no_exercise','Ne vježbam','Nije primjenjivo'],
    ],
    s7nap: 'Drijemaš li danju?',
    s7napOpts: [
      ['🚫','never','Nikad','Bez dnevnog drijemanja'],
      ['😴','short','Kratki drijemci (ispod 30 min)','Power nap prije 15:00'],
      ['🛌','long','Dugi drijemci (1h+)','Produljeni san danju'],
      ['🌇','evening_nap','Večernji drijemci (nakon 17:00)','Drijemanje blizu bedtime-a'],
    ],

    // Step 8
    s8tag: 'Korak 8 — Završna pitanja',
    s8q: 'Gotovo si skoro!',
    s8sub: 'Još dva pitanja za dovršetak tvog profila.',
    s8duration: 'Koliko dugo imaš probleme sa spavanjem?',
    s8durationOpts: [
      ['📅','recent','Nekoliko tjedana','Nedavno počelo — vjerojatno okidački događaj'],
      ['🗓️','months','Nekoliko mjeseci','Postojano ali ne kronično'],
      ['📆','years','Više od godinu dana','Dugoročni problem — navike mogu biti duboko ukorijenjene'],
      ['♾️','always','Uvijek je ovako','Ne sjećam se da sam drukčije spavao'],
    ],
    s8goals: 'Koji su tvoji ciljevi spavanja?',
    s8goalsOpts: [
      ['⚡','energy','Probuditi se s više energije','Prestati se osjećati pospanim i umornim cijeli dan'],
      ['🌙','fall_asleep','Brže zaspati','Prestati ležati budno i osjećati pospanost pri odlasku na spavanje'],
      ['🌊','stay_asleep','Spavati cijelu noć','Više nema buđenja u 3 ujutro'],
      ['🏆','performance','Poboljšati fokus i performanse','Bolji pamćenje, raspoloženje i učinak'],
      ['😊','mood','Bolje raspoloženje i manja anksioznost','Osjećati se smirenije i emocionalno uravnoteženije'],
      ['💪','fitness','Poboljšati kondiciju i oporavak','Bolji oporavak mišića i atletske performanse'],
      ['📅','routine','Izgraditi dosljedan raspored spavanja','Prestati imati nepravilan raspored'],
      ['💊','reduce_meds','Smanjiti oslanjanje na tablete za spavanje','Popraviti san prirodno'],
    ],
  },
}

// ─── OPTION COMPONENT ────────────────────────────────────────────
function Option({ icon, label, desc, selected, onClick }: {
  icon: string; label: string; desc: string; selected: boolean; onClick: () => void
}) {
  return (
    <div onClick={onClick} className="flex items-start gap-3 p-3.5 rounded-xl cursor-pointer transition-all"
      style={{
        background: selected ? 'rgba(107,140,255,0.12)' : '#1c2330',
        border: `1.5px solid ${selected ? '#6b8cff' : '#2a3441'}`,
      }}>
      <div className="w-8 h-8 min-w-8 rounded-lg flex items-center justify-center text-base transition-all"
        style={{ background: selected ? '#6b8cff' : '#2a3441' }}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs mt-0.5 leading-relaxed" style={{ color: '#8b949e' }}>{desc}</div>
      </div>
    </div>
  )
}

// ─── MULTI SELECT ────────────────────────────────────────────────
function MultiOption({ icon, label, desc, selected, onClick }: {
  icon: string; label: string; desc: string; selected: boolean; onClick: () => void
}) {
  return <Option icon={icon} label={label} desc={desc} selected={selected} onClick={onClick} />
}

export default function SurveyPage() {
  const router = useRouter()
  const { lang } = useLanguage()
  const t = SURVEY_T[lang]
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState<Partial<SurveyAnswers>>({})

  const set = (key: keyof SurveyAnswers, val: string) =>
    setAnswers(prev => ({ ...prev, [key]: val }))

  const toggle = (key: keyof SurveyAnswers, val: string) => {
    const arr = (answers[key] as string[] | undefined) || []
    setAnswers(prev => ({
      ...prev,
      [key]: arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]
    }))
  }

  const isSelected = (key: keyof SurveyAnswers, val: string) =>
    Array.isArray(answers[key]) ? (answers[key] as string[]).includes(val) : answers[key] === val

  const hasMulti = (key: keyof SurveyAnswers) => {
    const v = answers[key]
    return Array.isArray(v) ? v.length > 0 : false
  }

  const femaleFollowUpDone = answers.gender !== 'female' || !!(answers.hasKids && answers.isPregnant)

  const canNext: { [k: number]: boolean } = {
    1: !!(answers.age && answers.gender && femaleFollowUpDone),
    2: !!(answers.bedtime && answers.wakeup),
    3: hasMulti('quality'),
    4: !!(hasMulti('habits') && hasMulti('consume')),
    5: !!(answers.stress && answers.phoneinbed),
    6: !!(hasMulti('light') && hasMulti('noise') && hasMulti('temp')),
    7: !!(answers.exercise && answers.exercisetime && answers.nap),
    8: !!(answers.duration && hasMulti('goal')),
  }

  const next = () => {
    if (step < TOTAL_STEPS) { setStep(s => s + 1); window.scrollTo(0, 0) }
    else handleSubmit()
  }
  const back = () => { setStep(s => s - 1); window.scrollTo(0, 0) }

  const handleSubmit = () => {
    localStorage.setItem('sleepAnswers', JSON.stringify(answers))
    router.push('/results')
  }

  const pct = Math.round(((step - 1) / TOTAL_STEPS) * 100)

  const card = (content: React.ReactNode) => (
    <div className="rounded-2xl p-6 md:p-8" style={{ background: '#161b22', border: '1px solid #2a3441' }}>
      {content}
    </div>
  )

  const stepTag = (n: string) => (
    <div className="text-xs font-semibold tracking-widest uppercase mb-2.5" style={{ color: '#6b8cff' }}>{n}</div>
  )

  const q = (text: string) => <h2 className="text-lg font-semibold mb-1.5">{text}</h2>
  const sub = (text: string) => <p className="text-sm mb-5 leading-relaxed" style={{ color: '#8b949e' }}>{text}</p>
  const multiHint = () => <p className="text-xs mb-3.5" style={{ color: '#a78bfa' }}>{t.multiHint}</p>
  const qlabel = (text: string) => <p className="text-sm font-semibold mb-2.5 mt-5" style={{ color: '#8b949e' }}>{text}</p>

  const btnRow = (showBack = true) => (
    <div className="flex gap-3 mt-6">
      {showBack && (
        <button onClick={back} className="px-5 py-3 rounded-xl text-sm font-semibold transition-all"
          style={{ background: '#1c2330', border: '1.5px solid #2a3441', color: '#8b949e' }}>
          {t.back}
        </button>
      )}
      <button onClick={next} disabled={!canNext[step]}
        className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-40"
        style={{ background: 'linear-gradient(135deg, #6b8cff, #a78bfa)' }}>
        {step === TOTAL_STEPS ? t.seeResults : t.next}
      </button>
    </div>
  )

  return (
    <main className="relative z-10 max-w-xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="text-center mb-8">
        <span className="text-3xl block mb-3">🌙</span>
        <h1 className="text-2xl font-bold" style={{
          background: 'linear-gradient(135deg, #6b8cff, #a78bfa)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
        }}>Sleep Better</h1>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs mb-2" style={{ color: '#8b949e' }}>
          <span>{t.stepOf(step, TOTAL_STEPS)}</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1 rounded-full" style={{ background: '#2a3441' }}>
          <div className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #6b8cff, #a78bfa)' }} />
        </div>
      </div>

      {/* Steps */}
      {step === 1 && card(<>
        {stepTag(t.s1tag)}
        {q(t.s1q)}
        {sub(t.s1sub)}
        {qlabel(t.s1age)}
        <div className="flex flex-col gap-2.5">
          {t.s1ageOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.age === val} onClick={() => set('age', val)} />
          ))}
        </div>
        {qlabel(t.s1gender)}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s1genderOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.gender === val} onClick={() => {
                set('gender', val)
                if (val !== 'female') {
                  setAnswers(prev => { const n = { ...prev }; delete n.hasKids; delete n.isPregnant; return n })
                }
              }} />
          ))}
        </div>

        {answers.gender === 'female' && (<>
          {qlabel(t.s1kids)}
          <div className="flex flex-col gap-2.5">
            {t.s1kidsOpts.map(([icon,val,label,desc]) => (
              <Option key={val} icon={icon} label={label} desc={desc}
                selected={answers.hasKids === val} onClick={() => set('hasKids', val)} />
            ))}
          </div>

          {qlabel(t.s1pregnant)}
          <div className="flex flex-col gap-2.5">
            {t.s1pregnantOpts.map(([icon,val,label,desc]) => (
              <Option key={val} icon={icon} label={label} desc={desc}
                selected={answers.isPregnant === val} onClick={() => set('isPregnant', val)} />
            ))}
          </div>
        </>)}

        {btnRow(false)}
      </>)}

      {step === 2 && card(<>
        {stepTag(t.s2tag)}
        {q(t.s2q)}
        {sub(t.s2sub)}
        {qlabel(t.s2bedtime)}
        <div className="flex flex-col gap-2.5">
          {t.s2bedtimeOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.bedtime === val} onClick={() => set('bedtime', val)} />
          ))}
        </div>
        {qlabel(t.s2wakeup)}
        <div className="flex flex-col gap-2.5">
          {t.s2wakeupOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.wakeup === val} onClick={() => set('wakeup', val)} />
          ))}
        </div>
        {btnRow()}
      </>)}

      {step === 3 && card(<>
        {stepTag(t.s3tag)}
        {q(t.s3q)}
        {multiHint()}
        <div className="flex flex-col gap-2.5">
          {t.s3opts.map(([icon,val,label,desc]) => (
            <MultiOption key={val} icon={icon} label={label} desc={desc}
              selected={isSelected('quality', val)} onClick={() => toggle('quality', val)} />
          ))}
        </div>
        {btnRow()}
      </>)}

      {step === 4 && card(<>
        {stepTag(t.s4tag)}
        {q(t.s4q)}
        {multiHint()}
        <div className="flex flex-col gap-2.5">
          {t.s4habitsOpts.map(([icon,val,label,desc]) => (
            <MultiOption key={val} icon={icon} label={label} desc={desc}
              selected={isSelected('habits', val)} onClick={() => toggle('habits', val)} />
          ))}
        </div>
        {qlabel(t.s4eat)}
        {multiHint()}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s4eatOpts.map(([icon,val,label,desc]) => (
            <MultiOption key={val} icon={icon} label={label} desc={desc}
              selected={isSelected('consume', val)} onClick={() => toggle('consume', val)} />
          ))}
        </div>
        {btnRow()}
      </>)}

      {step === 5 && card(<>
        {stepTag(t.s5tag)}
        {q(t.s5q)}
        {sub(t.s5sub)}
        {qlabel(t.s5stress)}
        <div className="flex flex-col gap-2.5">
          {t.s5stressOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.stress === val} onClick={() => set('stress', val)} />
          ))}
        </div>
        {qlabel(t.s5phone)}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s5phoneOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.phoneinbed === val} onClick={() => set('phoneinbed', val)} />
          ))}
        </div>
        {btnRow()}
      </>)}

      {step === 6 && card(<>
        {stepTag(t.s6tag)}
        {q(t.s6q)}
        {multiHint()}
        {qlabel(t.s6light)}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s6lightOpts.map(([icon,val,label,desc]) => (
            <MultiOption key={val} icon={icon} label={label} desc={desc}
              selected={isSelected('light', val)} onClick={() => toggle('light', val)} />
          ))}
        </div>
        {qlabel(t.s6noise)}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s6noiseOpts.map(([icon,val,label,desc]) => (
            <MultiOption key={val} icon={icon} label={label} desc={desc}
              selected={isSelected('noise', val)} onClick={() => toggle('noise', val)} />
          ))}
        </div>
        {qlabel(t.s6temp)}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s6tempOpts.map(([icon,val,label,desc]) => (
            <MultiOption key={val} icon={icon} label={label} desc={desc}
              selected={isSelected('temp', val)} onClick={() => toggle('temp', val)} />
          ))}
        </div>
        {btnRow()}
      </>)}

      {step === 7 && card(<>
        {stepTag(t.s7tag)}
        {q(t.s7q)}
        {sub(t.s7sub)}
        {qlabel(t.s7exercise)}
        <div className="flex flex-col gap-2.5">
          {t.s7exerciseOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.exercise === val} onClick={() => set('exercise', val)} />
          ))}
        </div>
        {qlabel(t.s7exercisetime)}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s7exercisetimeOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.exercisetime === val} onClick={() => set('exercisetime', val)} />
          ))}
        </div>
        {qlabel(t.s7nap)}
        <div className="grid grid-cols-2 gap-2.5">
          {t.s7napOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.nap === val} onClick={() => set('nap', val)} />
          ))}
        </div>
        {btnRow()}
      </>)}

      {step === 8 && card(<>
        {stepTag(t.s8tag)}
        {q(t.s8q)}
        {sub(t.s8sub)}
        {qlabel(t.s8duration)}
        <div className="flex flex-col gap-2.5">
          {t.s8durationOpts.map(([icon,val,label,desc]) => (
            <Option key={val} icon={icon} label={label} desc={desc}
              selected={answers.duration === val} onClick={() => set('duration', val)} />
          ))}
        </div>
        {qlabel(t.s8goals)}
        {multiHint()}
        <div className="flex flex-col gap-2.5">
          {t.s8goalsOpts.map(([icon,val,label,desc]) => (
            <MultiOption key={val} icon={icon} label={label} desc={desc}
              selected={isSelected('goal', val)} onClick={() => toggle('goal', val)} />
          ))}
        </div>
        {btnRow()}
      </>)}

    </main>
  )
}
