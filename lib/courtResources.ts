// Where to book a tennis court around Greater Boston.
//
// One dataset feeds both the "Book a court" page and the assistant's
// find_courts tool, so the two can never disagree. Nothing here talks to a
// database or the network.
//
// Editing rules (courtResources.test.ts enforces what it can):
// - `confirmed: true` means the facts in `note` were read on the operator's own
//   page or booking page on CHECKED_ON. Anything pieced together from search
//   results or third-party guides is `confirmed: false`, and the page says so.
// - Link only to addresses that were seen, never to a guessed one.

export const CHECKED_ON = "2026-12-21";

export type Bilingual = { en: string; zh: string };

/** How you get a court there. */
export type BookingMethod = "online" | "request" | "walkup";
/** Who may book ahead. "ask" means the operator's page did not make it clear. */
export type BookingAccess = "anyone" | "residents" | "ask";
export type CourtKind = "municipal" | "state" | "indoor" | "platform";

export type CourtResource = {
  id: string;
  name: string;
  /** Town the courts are in; null for platforms that cover many. */
  town: string | null;
  kind: CourtKind;
  method: BookingMethod;
  access: BookingAccess;
  /** The booking system, when there is one. */
  platform: string | null;
  url: string;
  phone: string | null;
  /** The price at a glance, only when `note` states one. */
  fee?: Bilingual;
  note: Bilingual;
  source: string;
  confirmed: boolean;
  /** Other names people search for: parks, neighborhoods, Chinese town names. */
  keywords: string[];
};

const NEWTON = "https://newtonma.myrec.com/info/facilities/";
const PLAYLOCAL = "https://www.playlocal.com/facilities?search%5Blocation%5D=";
const CATCHCORNER = "https://www.catchcorner.com/facility-page/embedded/rental/";

export const COURT_RESOURCES: CourtResource[] = [
  // --- City and town courts -------------------------------------------------
  {
    id: "newton-south",
    name: "Newton South High School",
    town: "Newton",
    kind: "municipal",
    method: "request",
    access: "ask",
    platform: "MyRec",
    url: `${NEWTON}details.aspx?FacilityID=15013`,
    phone: "617-796-1500",
    fee: { en: "$10/hr", zh: "每小時 $10" },
    note: {
      en: "12 lighted courts at 140 Brandeis Rd, requested through the city portal at $10 per hour per court. The city also lists liability insurance and staff background checks, so ask whether those apply to individuals. School use comes first.",
      zh: "12 面有燈光球場，140 Brandeis Rd。透過市府系統申請，每面每小時 $10。市府另列出責任保險與員工背景查核要求，請詢問是否適用於個人。學校優先使用。",
    },
    source: `${NEWTON}area_info.aspx?FacilityID=15013&AreaID=15162`,
    confirmed: true,
    keywords: ["newton south", "nshs", "brandeis", "牛頓", "牛頓南"],
  },
  {
    id: "newton-north",
    name: "Newton North High School",
    town: "Newton",
    kind: "municipal",
    method: "request",
    access: "ask",
    platform: "MyRec",
    url: `${NEWTON}details.aspx?FacilityID=14995`,
    phone: "617-796-1500",
    note: {
      en: "10 lighted courts at 360 Lowell Ave. Log in to the city portal and request a court. No fee is shown, so ask the city; school use comes first.",
      zh: "10 面有燈光球場，360 Lowell Ave。請登入市府系統提出申請。頁面未列費用，請向市府確認，學校優先使用。",
    },
    source: `${NEWTON}area_info.aspx?FacilityID=14995&AreaID=14997`,
    confirmed: true,
    keywords: ["newton north", "nnhs", "lowell ave", "牛頓", "牛頓北"],
  },
  {
    id: "newton-parks",
    name: "Newton neighborhood parks",
    town: "Newton",
    kind: "municipal",
    method: "request",
    access: "ask",
    platform: "MyRec",
    url: `${NEWTON}default.aspx`,
    phone: "617-796-1500",
    note: {
      en: "The city lists tennis at about 16 more parks and schools. Some, including McGrath, Pellegrini, Braceland and Angier, show a Request link; the rest don't.",
      zh: "市府另列出約 16 處公園與學校球場。McGrath、Pellegrini、Braceland、Angier 等處有申請連結，其餘沒有。",
    },
    source: `${NEWTON}default.aspx`,
    confirmed: true,
    keywords: ["cold spring", "mcgrath", "newton centre", "auburndale", "牛頓"],
  },
  {
    id: "quincy",
    name: "Quincy High School and Quincy parks",
    town: "Quincy",
    kind: "municipal",
    method: "walkup",
    access: "ask",
    platform: "MyRec",
    url: "https://quincyma.myrec.com/info/facilities/default.aspx",
    phone: "617-376-1394",
    note: {
      en: "The city lists courts at Quincy High School (Coddington), Bishop, Russell Park, Fenno Street and Fore River. No booking rules or fees are shown, so call Quincy Recreation first.",
      zh: "市府列出 Quincy 高中（Coddington）、Bishop、Russell Park、Fenno Street 與 Fore River 球場。頁面未說明預約方式與費用，請先致電 Quincy Recreation。",
    },
    source: "https://quincyma.myrec.com/info/facilities/default.aspx",
    confirmed: true,
    keywords: ["quincy high", "coddington", "bishop", "russell park", "昆西"],
  },
  {
    id: "waltham",
    name: "Waltham parks",
    town: "Waltham",
    kind: "municipal",
    method: "online",
    access: "anyone",
    platform: "ActiveNet",
    url: "https://anc.apm.activecommunities.com/walthamrecreation/home?onlineSiteId=0&locale=en-US&from_original_cui=true",
    phone: "781-314-3475",
    fee: { en: "$5 resident · $25 non-resident", zh: "居民 $5 · 非居民 $25" },
    note: {
      en: "Graverson, Nipper Maher, McCabe and Lowell Field. For 1.5 hours: residents $5, up to two months ahead; non-residents $25, from one month to seven days ahead.",
      zh: "Graverson、Nipper Maher、McCabe 與 Lowell Field。每 1.5 小時：居民 $5，可提前兩個月；非居民 $25，須於一個月前至七天前預約。",
    },
    source: "https://www.city.waltham.ma.us/1937/PickleballTennis",
    confirmed: true,
    keywords: ["graverson", "nipper maher", "mccabe", "lowell field", "沃爾瑟姆"],
  },
  {
    id: "watertown",
    name: "Watertown courts",
    town: "Watertown",
    kind: "municipal",
    method: "online",
    access: "anyone",
    platform: "Rec",
    url: "https://www.rec.us/organizations/watertown?tab=locations",
    phone: "617-972-6494",
    fee: { en: "$5 resident · $10 non-resident /hr", zh: "每小時居民 $5 · 非居民 $10" },
    note: {
      en: "Permits are $5 per hour for residents and $10 for non-residents.",
      zh: "每小時居民 $5、非居民 $10。",
    },
    source: "https://watertown-ma.gov/picnic-or-field-courts-track-and-outdoor-rinks-permits",
    confirmed: true,
    keywords: ["水城", "沃特敦"],
  },
  {
    id: "wellesley",
    name: "Hunnewell, Sprague and Schofield courts",
    town: "Wellesley",
    kind: "municipal",
    method: "online",
    access: "residents",
    platform: "PlayLocal",
    url: `${PLAYLOCAL}Wellesley+MA`,
    phone: "781-235-2370",
    note: {
      en: "Residents with a Recreation membership book ahead; day play is free and lighted evening play needs a paid tag. Others may walk on to an open court but give way to reservations.",
      zh: "持 Recreation 會員的居民可預約；白天免費，夜間燈光時段需付費。其他人可使用空場，但須讓給已預約者。",
    },
    source: "https://www.wellesleyma.gov/354/Tennis-Pickleball-Memberships-Informatio",
    confirmed: true,
    keywords: ["hunnewell", "sprague", "schofield", "衛斯理"],
  },
  {
    id: "belmont",
    name: "Grove Street, Winn Brook, Pequossette and Town Field",
    town: "Belmont",
    kind: "municipal",
    method: "online",
    access: "residents",
    platform: "MyRec",
    url: "https://belmontma.myrec.com/info/facilities/default.aspx",
    phone: "617-993-2760",
    fee: { en: "$5/hr", zh: "每小時 $5" },
    note: {
      en: "Two courts at each park can be reserved for $5 per hour, up to two weeks ahead. Belmont residents only. Nets are usually up April to November.",
      zh: "每個公園有兩面可預約，每小時 $5，最多提前兩週，僅限 Belmont 居民。球網通常 4 月至 11 月架設。",
    },
    source: "https://www.belmont-ma.gov/2105/Tennis-Pickleball-Court-Reservations",
    confirmed: true,
    keywords: ["grove street", "winn brook", "pequossette", "貝爾蒙特"],
  },
  {
    id: "arlington",
    name: "Spy Pond, Wellington and Crosby courts",
    town: "Arlington",
    kind: "municipal",
    method: "online",
    access: "residents",
    platform: "MyRec",
    url: "https://arlingtonma.myrec.com/info/facilities/default.aspx",
    phone: "781-316-3880",
    note: {
      en: "Residents with a Recreation Court Membership reserve Spy Pond and Wellington up to 7 days ahead. Crosby is first come, first served. Anyone may walk on when a court is free.",
      zh: "持球場會員的居民可提前 7 天預約 Spy Pond 與 Wellington。Crosby 先到先用。空場時任何人皆可使用。",
    },
    source: "https://arlingtonma.myrec.com/forms/6120_final_court_signage_spring_2026.pdf",
    confirmed: true,
    keywords: ["spy pond", "wellington", "crosby", "阿靈頓"],
  },
  {
    id: "melrose",
    name: "Melrose High School and Crystal Street",
    town: "Melrose",
    kind: "municipal",
    method: "online",
    access: "ask",
    platform: "PlayLocal",
    url: `${PLAYLOCAL}Melrose+MA`,
    phone: null,
    note: {
      en: "Four reservable courts at each site. PlayLocal shows $0 as the resident price; sign in to see yours.",
      zh: "兩處各有四面可預約球場。PlayLocal 顯示居民價 $0，登入後可看到你的價格。",
    },
    source: `${PLAYLOCAL}Melrose+MA`,
    confirmed: true,
    keywords: ["crystal street", "melrose high", "梅爾羅斯"],
  },
  {
    id: "sherborn",
    name: "William C. Jameson Park",
    town: "Sherborn",
    kind: "municipal",
    method: "online",
    access: "ask",
    platform: "PlayLocal",
    url: `${PLAYLOCAL}Sherborn+MA`,
    phone: null,
    note: {
      en: "Six reservable courts. PlayLocal shows $0 as the resident price; sign in to see yours.",
      zh: "六面可預約球場。PlayLocal 顯示居民價 $0，登入後可看到你的價格。",
    },
    source: `${PLAYLOCAL}Sherborn+MA`,
    confirmed: true,
    keywords: ["jameson", "舍本"],
  },
  {
    id: "moakley",
    name: "Moakley Park, South Boston",
    town: "Boston",
    kind: "municipal",
    method: "online",
    access: "ask",
    platform: "PlayLocal",
    url: "https://www.playlocal.com/",
    phone: null,
    note: {
      en: "Three full-size courts, reserved only through PlayLocal.",
      zh: "三面標準球場，只能透過 PlayLocal 預約。",
    },
    source: "https://moakleypark.org/play/permits/",
    confirmed: true,
    keywords: ["south boston", "southie", "columbia road", "波士頓"],
  },
  {
    id: "boston-parks",
    name: "Boston Common and other Boston parks",
    town: "Boston",
    kind: "municipal",
    method: "online",
    access: "ask",
    platform: "PlayLocal",
    url: "https://www.playlocal.com/",
    phone: "617-635-4505",
    note: {
      en: "A 2026 court guide lists PlayLocal booking for Boston Common, Ramsay, Clifford, Malcolm X, Memorial and Ringer parks. None showed up in a December search, so check again in season.",
      zh: "2026 年球場指南指出 Boston Common、Ramsay、Clifford、Malcolm X、Memorial 與 Ringer 可用 PlayLocal 預約。12 月搜尋時未顯示，請於球季再查。",
    },
    source: "https://down2rally.com/guides/boston-tennis-court-reservations",
    confirmed: false,
    keywords: ["boston common", "ramsay", "ringer", "allston", "roxbury", "east boston", "波士頓"],
  },
  {
    id: "lexington",
    name: "Lexington courts",
    town: "Lexington",
    kind: "municipal",
    method: "online",
    access: "anyone",
    platform: "PlayLocal",
    url: "https://www.playlocal.com/",
    phone: null,
    note: {
      en: "The town takes PlayLocal bookings up to two weeks ahead, April to November. Non-members can book for an hourly fee.",
      zh: "鎮府於 4 月至 11 月透過 PlayLocal 接受預約，最多提前兩週。非會員可付時租費預約。",
    },
    source: "https://lexingtonma.gov/610/Tennis-Pickleball-Memberships-Courts-Cou",
    confirmed: false,
    keywords: ["valley road", "萊辛頓", "列克星敦"],
  },
  {
    id: "brookline",
    name: "Waldstein, Warren and other Brookline parks",
    town: "Brookline",
    kind: "municipal",
    method: "online",
    access: "ask",
    platform: "Amilia",
    url: "https://www.brooklinema.gov",
    phone: null,
    note: {
      en: "The town has taken court reservations through its Amilia store, one hour per person per day. That page was not open in December, so start from the town site.",
      zh: "鎮府曾透過 Amilia 接受預約，每人每天一小時。12 月時該頁面未開放，請先從鎮府網站查詢。",
    },
    source: "https://www.brooklinema.gov",
    confirmed: false,
    keywords: ["waldstein", "warren park", "amory", "布魯克萊恩"],
  },
  {
    id: "weston",
    name: "Weston courts",
    town: "Weston",
    kind: "municipal",
    method: "online",
    access: "residents",
    platform: "Community Pass",
    url: "https://www.westonma.gov/1013/Recreation-Fields-and-Courts",
    phone: null,
    fee: { en: "Free for residents", zh: "居民免費" },
    note: {
      en: "Residents reserve selected courts free, up to one week ahead.",
      zh: "居民可免費預約部分球場，最多提前一週。",
    },
    source: "https://www.westonma.gov/CivicSend/ViewMessage/message/285886",
    confirmed: false,
    keywords: ["weston high", "韋斯頓"],
  },
  {
    id: "somerville",
    name: "Dilboy Auxiliary courts",
    town: "Somerville",
    kind: "municipal",
    method: "request",
    access: "ask",
    platform: "MyRec",
    url: "https://somervillema.myrec.com/info/facilities/area_info.aspx?FacilityID=13603&AreaID=14360",
    phone: "617-625-6600 x2980",
    note: {
      en: "Request a permit at least two business days ahead, one court per permit. No paid lessons.",
      zh: "至少提前兩個工作天申請許可，每次限一面球場，不得付費教學。",
    },
    source: "https://somervillema.myrec.com/info/facilities/area_info.aspx?FacilityID=13603&AreaID=14360",
    confirmed: true,
    keywords: ["dilboy", "alewife", "薩默維爾"],
  },
  {
    id: "cambridge",
    name: "Cambridge city courts",
    town: "Cambridge",
    kind: "municipal",
    method: "walkup",
    access: "ask",
    platform: null,
    url: "https://www.cambridgema.gov/iwantto/findanathleticcourt",
    phone: "617-349-6200",
    note: {
      en: "Tennis at Anderson, Glacken, Rafferty and Riverside Press; shared with pickleball at Hoyt, War Memorial and Green-Rose. The city's court page mentions no booking system.",
      zh: "網球場：Anderson、Glacken、Rafferty、Riverside Press；與匹克球共用：Hoyt、War Memorial、Green-Rose。市府頁面未提及預約系統。",
    },
    source: "https://www.cambridgema.gov/iwantto/findanathleticcourt",
    confirmed: true,
    keywords: ["anderson", "glacken", "rafferty", "hoyt", "war memorial", "劍橋"],
  },
  {
    id: "framingham",
    name: "Winch, Croci, Butterworth and Anna Murphy",
    town: "Framingham",
    kind: "municipal",
    method: "walkup",
    access: "anyone",
    platform: null,
    url: "https://framinghamma.gov/976/TennisPickleball-Courts",
    phone: "508-532-5411",
    note: {
      en: "First come, first served. Lights run until 10 PM from mid-May through September, except at Anna Murphy.",
      zh: "先到先用。5 月中至 9 月燈光開至晚上 10 點，Anna Murphy 無燈光。",
    },
    source: "https://framinghamma.gov/976/TennisPickleball-Courts",
    confirmed: true,
    keywords: ["winch park", "croci", "butterworth", "弗雷明漢"],
  },
  {
    id: "medford",
    name: "Medford city parks",
    town: "Medford",
    kind: "municipal",
    method: "walkup",
    access: "ask",
    platform: null,
    url: "https://medfordma.myrec.com/info/facilities/",
    phone: "781-393-2486",
    note: {
      en: "Barry, Dugger, Harris, Hickey, Morrison, Playstead and Victory parks. The city portal shows no reserve button for tennis.",
      zh: "Barry、Dugger、Harris、Hickey、Morrison、Playstead 與 Victory 公園。市府系統的網球場沒有預約按鈕。",
    },
    source: "https://medfordma.myrec.com/info/facilities/",
    confirmed: true,
    keywords: ["dugger", "playstead", "victory park", "梅德福"],
  },
  {
    id: "needham",
    name: "Mills Field, Newman and Needham High",
    town: "Needham",
    kind: "municipal",
    method: "walkup",
    access: "residents",
    platform: "MyRec",
    url: "https://needhamprograms.myrec.com",
    phone: "781-455-7930",
    note: {
      en: "An older town brochure required a resident court badge from March to October. Confirm this year's rules with Park and Recreation.",
      zh: "較早的鎮府手冊規定 3 月至 10 月需持居民球場證。請向 Park and Recreation 確認今年規定。",
    },
    source: "https://www.needhamma.gov/DocumentCenter/View/42470/Winter-Spring-Brochure-22-23",
    confirmed: false,
    keywords: ["mills field", "newman", "尼德姆"],
  },
  {
    id: "winchester-packer",
    name: "Packer-Ellis courts",
    town: "Winchester",
    kind: "municipal",
    method: "walkup",
    access: "ask",
    platform: "MyRec",
    url: "https://winchesterma.myrec.com",
    phone: "781-721-7125",
    note: {
      en: "Check in with court staff at the main gate. Advance reservations have been for Winchester team matches only.",
      zh: "請在正門向工作人員報到。以往僅 Winchester 球隊比賽可事先預約。",
    },
    source: "https://winchesterma.myrec.com/documents/summer_25_draft_5.7.pdf",
    confirmed: false,
    keywords: ["packer", "ellis", "clay", "溫徹斯特"],
  },

  // --- State courts ---------------------------------------------------------
  {
    id: "daly-field",
    name: "Daly Field, Brighton",
    town: "Boston",
    kind: "state",
    method: "request",
    access: "anyone",
    platform: "DCR permit",
    url: "https://dalyfield.org/permits/",
    phone: "617-626-4993",
    note: {
      en: "Six courts at 10 Nonantum Rd. The state (DCR) schedules public use by permit. Permit lighting is $50 per hour, until 11 PM.",
      zh: "六面球場，10 Nonantum Rd。公眾使用由州政府 DCR 以許可方式安排。許可時段燈光每小時 $50，至晚上 11 點。",
    },
    source: "https://dalyfield.org/faq/",
    confirmed: true,
    keywords: ["daly", "brighton", "nonantum", "simmons", "dcr", "波士頓"],
  },
  {
    id: "dcr",
    name: "State park courts (DCR)",
    town: null,
    kind: "state",
    method: "walkup",
    access: "anyone",
    platform: "DCR permit",
    url: "https://www.mass.gov/how-to/athletic-field-scheduling",
    phone: "617-626-1250",
    fee: { en: "Usually free", zh: "多為免費" },
    note: {
      en: "DCR courts are generally free and first come, first served. Groups and scheduled play need a permit.",
      zh: "DCR 球場一般免費、先到先用。團體或排定活動需申請許可。",
    },
    source: "https://www.mass.gov/doc/fieldguidepdf/download",
    confirmed: false,
    keywords: ["state park", "massachusetts", "麻州"],
  },

  // --- Indoor courts open to non-members ------------------------------------
  {
    id: "sportsmens",
    name: "Sportsmen's Tennis & Enrichment Center",
    town: "Boston",
    kind: "indoor",
    method: "online",
    access: "anyone",
    platform: "CatchCorner",
    url: `${CATCHCORNER}sportsmens-tennis-and-enrichment-center`,
    phone: null,
    fee: { en: "$47/hr", zh: "每小時 $47" },
    note: {
      en: "Indoor courts at 950 Blue Hill Ave, Dorchester. Open slots were $47 per hour in the week we checked.",
      zh: "室內球場，950 Blue Hill Ave, Dorchester。查詢當週時段為每小時 $47。",
    },
    source: `${CATCHCORNER}sportsmens-tennis-and-enrichment-center`,
    confirmed: true,
    keywords: ["dorchester", "blue hill", "波士頓"],
  },
  {
    id: "woburn-racquet",
    name: "Woburn Racquet Club",
    town: "Woburn",
    kind: "indoor",
    method: "online",
    access: "anyone",
    platform: "CatchCorner",
    url: `${CATCHCORNER}woburn-racquet-club`,
    phone: "781-933-8850",
    fee: { en: "$66–70/hr", zh: "每小時 $66–70" },
    note: {
      en: "Indoor courts at 9 Webster St. Non-members book through CatchCorner; $66 per hour on weekdays before 5 PM, $70 on evenings and weekends (2026-27 season).",
      zh: "室內球場，9 Webster St。非會員透過 CatchCorner 預約，平日 17:00 前每小時 $66，晚間與週末 $70（2026-27 球季）。",
    },
    source: "https://www.woburnracquetclub.com",
    confirmed: true,
    keywords: ["webster", "沃本"],
  },
  {
    id: "winchester-indoor",
    name: "Winchester Indoor Tennis",
    town: "Winchester",
    kind: "indoor",
    method: "online",
    access: "anyone",
    platform: "Club site",
    url: "https://www.winchesterindoortennis.com",
    phone: "781-729-4040",
    fee: { en: "$69/hr singles", zh: "單打每小時 $69" },
    note: {
      en: "41 East St. No membership needed; book from same day to a week ahead. Singles $69 per hour, doubles $76 to $78.",
      zh: "41 East St。無須會員，可預約當天至一週內時段。單打每小時 $69，雙打 $76 至 $78。",
    },
    source: "https://www.winchesterindoortennis.com",
    confirmed: true,
    keywords: ["east street", "溫徹斯特"],
  },
  {
    id: "weymouth-club",
    name: "Weymouth Club",
    town: "Weymouth",
    kind: "indoor",
    method: "request",
    access: "anyone",
    platform: "Club site",
    url: "https://www.weymouthclub.com/tennis/",
    phone: "781-337-4600",
    fee: { en: "$60/hr", zh: "每小時 $60" },
    note: {
      en: "Non-members can book for the same day only, at $60 per hour. Payment is final.",
      zh: "非會員僅能預約當天，每小時 $60，付款後不退費。",
    },
    source: "https://www.weymouthclub.com/tennis/",
    confirmed: true,
    keywords: ["south shore", "韋茅斯"],
  },
  {
    id: "mouratoglou",
    name: "Mouratoglou Tennis Center Boston",
    town: "Concord",
    kind: "indoor",
    method: "online",
    access: "anyone",
    platform: "Club site",
    url: "https://www.mouratoglou.com/en/international/boston/court-rental/",
    phone: null,
    note: {
      en: "At The Thoreau Club. You don't need to be a member to reserve a court.",
      zh: "位於 The Thoreau Club。預約球場無須會員資格。",
    },
    source: "https://www.mouratoglou.com/en/international/boston/",
    confirmed: true,
    keywords: ["thoreau", "康科德"],
  },

  // --- Platforms ------------------------------------------------------------
  {
    id: "playlocal",
    name: "PlayLocal",
    town: null,
    kind: "platform",
    method: "online",
    access: "anyone",
    platform: "PlayLocal",
    url: "https://www.playlocal.com/",
    phone: null,
    note: {
      en: "Search public courts by town and time. Used by Wellesley, Melrose, Sherborn and Moakley Park. You need an account to reserve.",
      zh: "依城鎮與時間搜尋公共球場。Wellesley、Melrose、Sherborn 與 Moakley Park 使用此系統，預約需註冊帳號。",
    },
    source: "https://www.playlocal.com/",
    confirmed: true,
    keywords: ["play local"],
  },
  {
    id: "catchcorner",
    name: "CatchCorner",
    town: null,
    kind: "platform",
    method: "online",
    access: "anyone",
    platform: "CatchCorner",
    url: "https://www.catchcorner.com",
    phone: null,
    note: {
      en: "Hourly rentals at private facilities, including Sportsmen's and Woburn Racquet Club.",
      zh: "私人場館按時租借，包括 Sportsmen's 與 Woburn Racquet Club。",
    },
    source: `${CATCHCORNER}woburn-racquet-club`,
    confirmed: true,
    keywords: ["catch corner"],
  },
  {
    id: "swimply",
    name: "Swimply",
    town: null,
    kind: "platform",
    method: "online",
    access: "anyone",
    platform: "Swimply",
    url: "https://swimply.com/explore/us-ma-boston/tennis-court",
    phone: null,
    note: {
      en: "Rent a private backyard court by the hour. Prices are set by each host.",
      zh: "按小時租用私人住宅球場，價格由屋主自訂。",
    },
    source: "https://swimply.com/explore/us-ma-boston/tennis-court",
    confirmed: false,
    keywords: ["private court", "backyard"],
  },
];

export type CourtFilter = {
  query?: string;
  kind?: CourtKind;
  /** Only places a non-resident can reserve ahead. */
  openToAnyone?: boolean;
};

const fold = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Every word of the query has to appear somewhere in the listing. */
export function filterCourts(
  filter: CourtFilter,
  all: CourtResource[] = COURT_RESOURCES
): CourtResource[] {
  const words = fold(filter.query ?? "").split(" ").filter(Boolean);
  return all.filter((c) => {
    if (filter.kind && c.kind !== filter.kind) return false;
    if (filter.openToAnyone && (c.access !== "anyone" || c.method === "walkup")) return false;
    const haystack = fold(
      [c.name, c.town, c.platform, ...c.keywords].filter(Boolean).join(" ")
    );
    return words.every((w) => haystack.includes(w));
  });
}
