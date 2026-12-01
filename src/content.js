/* ==========================================================================
   TRIBHUJ · SITE CONTENT
   Every word and image on the site lives in this file.
   Anything in [ square brackets ] is a placeholder waiting for real info.

   IMAGES: drop files into /public/images/ and set `src: "images/your-file.jpg"`.
   While `src` is null the site shows a labelled placeholder in that spot.
   ========================================================================== */

export const SITE = {
  name: "Tribhuj",
  bangla: "ত্রিভুজ",
  descriptor: "IBA admission, taught by people who got in.",
  city: "Farmgate, Dhaka",
  year: "2026",
};

export const LINKS = {
  facebook: "https://www.facebook.com/profile.php?id=61587337113539",
  instagram: "https://www.instagram.com/tribhujedu/",
  youtube: "[ YOUTUBE CHANNEL URL ]",
  whatsapp: "https://wa.me/8801758938801",
  whatsappLabel: "01758-938801",
  email: "tribhujedu@gmail.com",
  maps: "https://maps.app.goo.gl/2eBucXP5WpCKHRZk8",
};

export const HERO = {
  lineA: "Three sides.",
  lineB: "One admission.",
  sub: "Math, English, Analytical. Tribhuj is a small, serious IBA prep house in Dhaka, built by someone who sat the test and came 8th.",
  image: { src: null, label: "Hero portrait", hint: "Founder teaching, or a full classroom. Vertical, 4:5." },
};

export const MANIFESTO =
  "Tribhuj means triangle. Three sides that only stand when every one of them holds. That is how we think about IBA: math, English and analytical reasoning, trained together, by mentors who stay close enough to notice when one side starts to slip.";

/* Numbers. Only real figures go here. */
export const NUMBERS = [
  { value: 1200, display: "1.2K", label: "people following on Facebook" },
  { value: 500, display: "500", label: "following on Instagram" },
  { value: 8, display: "8th", label: "founder's merit position, DU IBA" },
  { value: 9, display: "9", label: "things we built this year, listed below" },
];

/* The year so far. Shown as a pinned horizontal scroll. Order = left to right. */
export const MILESTONES = [
  {
    kind: "Competition",
    title: "The Tribhuj Quiz",
    date: "[ Month 2026 ]",
    body: "An open quiz competition for IBA hopefuls. [ Add: number of participants, winners, prize. ]",
    image: { src: null, label: "Quiz competition", hint: "Winners or the leaderboard screen" },
  },
  {
    kind: "Free live session",
    title: "First live class, free for all",
    date: "[ Month 2026 ]",
    body: "Our first open session. Anyone could join, no fee, no form. [ Add: topic, attendance. ]",
    image: { src: null, label: "Live session one", hint: "Screenshot of the live, with viewers" },
  },
  {
    kind: "Free live session",
    title: "And then a second one",
    date: "[ Month 2026 ]",
    body: "Because the first one filled up. [ Add: topic, attendance. ]",
    image: { src: null, label: "Live session two", hint: "Screenshot or poster" },
  },
  {
    kind: "Masterclass",
    title: "English Masterclass",
    date: "[ Month 2026 ]",
    body: "Grammar, sentence correction and vocabulary, the way IBA actually tests them.",
    image: { src: null, label: "English masterclass", hint: "Poster or class photo" },
  },
  {
    kind: "Masterclass",
    title: "Writing Masterclass",
    date: "[ Month 2026 ]",
    body: "How to write an answer an examiner wants to keep reading.",
    image: { src: null, label: "Writing masterclass", hint: "Poster or class photo" },
  },
  {
    kind: "Batch",
    title: "The personal batch",
    date: "[ Month 2026 ]",
    body: "A small offline batch in Farmgate. Three classes a week, mentored one student at a time.",
    image: { src: null, label: "Personal batch", hint: "Group photo of the batch" },
  },
  {
    kind: "Batch",
    title: "The mock batch",
    date: "[ Month 2026 ]",
    body: "Full-length mocks under exam conditions, then a review that takes longer than the test.",
    image: { src: null, label: "Mock batch", hint: "Students writing a mock" },
  },
  {
    kind: "Free",
    title: "Free mock tests",
    date: "[ Month 2026 ]",
    body: "Open mock tests for anyone preparing, whether or not they ever join us.",
    image: { src: null, label: "Free mock tests", hint: "Result sheet or exam hall" },
  },
  {
    kind: "Video",
    title: "Lessons on YouTube and Facebook",
    date: "All year",
    body: "Short, honest lessons and strategy videos, posted for free. [ Add: video count, total views. ]",
    image: { src: null, label: "YouTube thumbnails", hint: "A grid of 4 thumbnails" },
  },
];

/* Photo wall. Mix sizes: "tall", "wide" or "square". */
export const GALLERY = [
  { size: "tall", src: null, label: "Classroom, Farmgate" },
  { size: "square", src: null, label: "Whiteboard close-up" },
  { size: "wide", src: null, label: "Batch group photo" },
  { size: "square", src: null, label: "Quiz winners" },
  { size: "tall", src: null, label: "Mock test in progress" },
  { size: "wide", src: null, label: "Live session screenshot" },
  { size: "square", src: null, label: "Founders together" },
];

/* The founders. First one is shown largest. */
export const FOUNDERS = [
  {
    name: "[ Your name ]",
    role: "Founder & lead mentor",
    line: "Merit position 8th in DU IBA, 35th in DU C Unit. Started at the bottom, failed early mocks, rebuilt the method. Tribhuj teaches that method.",
    image: { src: null, label: "Founder portrait", hint: "Clean portrait, 4:5, plain background" },
  },
  {
    name: "[ Co-founder name ]",
    role: "Co-founder · [ role ]",
    line: "[ One sentence about what they built at Tribhuj. ]",
    image: { src: null, label: "Co-founder portrait", hint: "Same style as the founder photo" },
  },
  {
    name: "[ Co-founder name ]",
    role: "Co-founder · [ role ]",
    line: "[ One sentence about what they built at Tribhuj. ]",
    image: { src: null, label: "Co-founder portrait", hint: "Same style as the founder photo" },
  },
];

/* The first students. Quotes must be real, in the student's own words. */
export const STUDENTS = [
  { name: "[ Student name ]", detail: "[ Batch · result or college ]", quote: "[ A real line from this student. ]", image: { src: null, label: "Student" } },
  { name: "[ Student name ]", detail: "[ Batch · result or college ]", quote: "[ A real line from this student. ]", image: { src: null, label: "Student" } },
  { name: "[ Student name ]", detail: "[ Batch · result or college ]", quote: "[ A real line from this student. ]", image: { src: null, label: "Student" } },
  { name: "[ Student name ]", detail: "[ Batch · result or college ]", quote: "[ A real line from this student. ]", image: { src: null, label: "Student" } },
];

/* Every student name, for the scrolling roll call. */
export const ROLL_CALL = [
  "[ Name ]", "[ Name ]", "[ Name ]", "[ Name ]", "[ Name ]",
  "[ Name ]", "[ Name ]", "[ Name ]", "[ Name ]", "[ Name ]",
];

export const CHANNELS = [
  { name: "Facebook", meta: "1.2K followers", href: LINKS.facebook, image: { src: null, label: "Facebook page" } },
  { name: "Instagram", meta: "500 followers", href: LINKS.instagram, image: { src: null, label: "Instagram grid" } },
  { name: "YouTube", meta: "Free lessons", href: LINKS.youtube, image: { src: null, label: "YouTube channel" } },
  { name: "WhatsApp", meta: LINKS.whatsappLabel, href: LINKS.whatsapp, image: { src: null, label: "Chat with us" } },
];

/* What is coming. Flip `status` to "Live" and add `href` when it launches. */
export const NEXT = [
  { title: "Courses", body: "Recorded and live courses you can buy and finish at your own pace.", status: "In the works" },
  { title: "Exam portal", body: "Timed IBA mocks online, with ranks and a breakdown of every mistake.", status: "In the works" },
  { title: "Daily live lessons", body: "Short, game-like daily practice for IBA, taught live.", status: "Planned" },
];
