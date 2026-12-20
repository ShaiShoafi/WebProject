// Fake data - נתונים מומצאים. בגרסה האמיתית הם יגיעו מהשרת.

const ROOMS = {
  kitchen: "מטבח",
  living: "סלון",
  office: "חדר עבודה",
  exterior: "חזית",
};

const MATERIALS = [
  { name: "עץ בהיר", color: "#d9b98c" },
  { name: "אגוז", color: "#6f4a30" },
  { name: "שיש לבן", color: "#e9e8e4" },
  { name: "בטון", color: "#a3a5a3" },
  { name: "ברזל שחור", color: "#26282a" },
  { name: "ירוק זית", color: "#7c8560" },
];

const ALL_ROOMS = Object.keys(ROOMS);

// wrongRoom: חדר שבו ה-AI "המציא" משהו שלא היה במודל (לצורך ההדגמה)
const projects = [
  {
    id: "123-457", client: "רפי", city: "כרמיאל", street: "רבין 14",
    files: [{ name: "rafi-house-v2.skp", size: "57MB" }, { name: "walkthrough.mp4", size: "112MB" }],
    versions: [
      { n: 1, date: "2.12.26", time: "morning", rooms: ALL_ROOMS, shared: true },
      { n: 2, date: "17.12.26", time: "evening", rooms: ALL_ROOMS, shared: false, wrongRoom: "kitchen" },
    ],
    comments: [
      { by: "client", room: "living", x: 62, y: 55, text: "אפשר לראות את הספה בצבע חם יותר?", when: "3.12, 21:40", read: true, reply: "כן, אכין גרסה עם בד חום." },
      { by: "client", room: "kitchen", x: 48, y: 42, text: "אשתי מצלמת פה סרטוני בישול. יש מקום לחצובה מול האי?", when: "אתמול, 22:15", read: false },
    ],
    marks: [], refs: [],
  },
  {
    id: "123-654", client: "משפחת אביב", city: "כרמיאל", street: "הגליל 8",
    files: [{ name: "aviv-sketch3.skp", size: "100MB" }],
    versions: [{ n: 3, date: "10.12.26", time: "evening", rooms: ["exterior", "living"], shared: true }],
    comments: [], marks: [], refs: [],
  },
  { id: "456-123", client: "נועה וגיא", city: "מעלות", street: "הזית 3", files: [{ name: "noa-guy.skp", size: "64MB" }], versions: [], comments: [], marks: [], refs: [] },
  { id: "318-902", client: "משפחת חדאד", city: "תרשיחא", street: "האלון 21", files: [], versions: [], comments: [], marks: [], refs: [] },
  { id: "774-310", client: "דנה לוי", city: "יובלים", street: "הרקפות 5", files: [], versions: [], comments: [], marks: [], refs: [] },
];
