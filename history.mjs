// Historical editorial data. Epochs are narrative windows, not boundary dates.
// Nodes indicate places/regions discussed by the cited scholarship, not population counts.
export const sources = {
  linguistics: {title:"Reconstructing the relationship between Hindi-Urdu and Dakani", author:"Journal of South Asian Languages and Linguistics (2026)", url:"https://www.degruyterbrill.com/de/document/doi/10.1515/jsall-2025-0006/html"},
  matthews: {title:"Urdu", author:"David Matthews · Encyclopaedia Iranica (2005)", url:"https://www.iranicaonline.org/articles/urdu/"},
  shackle: {title:"Persian elements in Indian languages", author:"Christopher Shackle · Encyclopaedia Iranica (2004)", url:"https://www.iranicaonline.org/articles/india-xviii-persian-elements-in-indian-languages/"},
  conversation: {title:"Early Urdu Conversation", author:"Bulletin of the School of Oriental and African Studies", url:"https://www.cambridge.org/core/journals/bulletin-of-the-school-of-oriental-and-african-studies/article/abs/early-urdu-conversation/8576A6BC1A2868CD29F8DD3A37C6938C"},
  dakhani: {title:"Controversies surrounding the reception of Valī Dakhanī", author:"Purnima Dhavan & Heidi Pauwels · JRAS (2015)", url:"https://doi.org/10.1017/S1356186315000255"},
  hatim: {title:"Crafting literary Urdu: Mirza Hatim’s engagement with Vali Dakhani", author:"Dhavan & Pauwels · Modern Asian Studies (2023)", url:"https://doi.org/10.1017/S0026749X22000166"},
  faruqi: {title:"Early Urdu Literary Culture, chapter 1", author:"Shamsur Rahman Faruqi", url:"https://franpritchett.com/00fwp/srf/earlyurdu/01chap01.pdf"},
  canon: {title:"Form, Education and Women: Rekhti, Reform and the Zenana", author:"Gender, Sexuality and Feminism in Pakistani Urdu Writing · Cambridge", url:"https://www.cambridge.org/core/books/abs/gender-sexuality-and-feminism-in-pakistani-urdu-writing/form-education-and-women-rekhti-reform-and-the-zenana/DA1D3022DF2B604B93992E98A1D05B27"},
  awadh: {title:"A transregional Persianate library", author:"International Journal of Middle East Studies", url:"https://www.cambridge.org/core/journals/international-journal-of-middle-east-studies/article/transregional-persianate-library-the-production-and-circulation-of-tadhkiras-of-persian-poets-in-the-18th-and-19th-centuries/5552050DC6504E53C7AE05FDE65EB3CD"},
  college: {title:"Catalogue of Oriental works published by Fort William College, 1800–1818", author:"Annals of the College of Fort William · Cambridge", url:"https://www.cambridge.org/core/books/abs/annals-of-the-college-of-fort-william/catalogue-of-all-the-oriental-works-which-have-been-published-under-the-patronage-of-the-college-of-fort-william-since-its-institution-in-1800-up-to-the-15th-august-1818/CE4AF41C09B0498866D3FAA278B01D4D"},
  press: {title:"The decline of multilingualism in a divided public sphere", author:"Modern Asian Studies · colonial Allahabad, 1890–1920", url:"https://www.cambridge.org/core/journals/modern-asian-studies/article/decline-of-multilingualism-in-a-divided-public-sphere-the-indian-press-and-cultural-politics-in-colonial-allahabad-18901920/3CA709F6A0B6720460FC26A100E4644A"},
  serials: {title:"South Asian Women’s Serials: Pakistan", author:"Library of Congress · publisher migration and holdings", url:"https://guides.loc.gov/south-asian-womens-serials/pakistan"},
  pakistan: {title:"Pakistan: a country study", author:"Library of Congress, Federal Research Division", url:"https://tile.loc.gov/storage-services/master/frd/frdcstdy/pa/pakistancountrys00bloo_0/pakistancountrys00bloo_0.pdf#page=154"},
  constitution: {title:"Constitution of Pakistan, article 251", author:"Pakistan Code · official Urdu-language text", url:"https://pakistancode.gov.pk/pdffiles/administratorc1450a7f4f2b3b5b93d09aca3418a1973.pdf#page=166"},
  archive: {title:"The History of the Urdu Language", author:"1920 book · Library of Congress catalogue", url:"https://www.loc.gov/item/2021666209/"},
  karachi: {title:"Finding a Home for Urdu", author:"Cornell University eCommons · historical research", url:"https://ecommons.cornell.edu/server/api/core/bitstreams/f52cceb2-15b3-41d5-8030-f555b2566f36/content#page=180"}
};
export const places = {
  north: {name:"Upper Indo-Gangetic plain", urdu:"شمالی ہند", point:[77.8,29.3], region:true, label:[12,-18]},
  persianate: {name:"Persianate world", urdu:"فارسی روایت", point:[59.4,32.5], region:true, label:[0,-24]},
  delhi: {name:"Delhi", urdu:"دہلی", point:[77.1025,28.7041], label:[13,-15]},
  gujarat: {name:"Gujarat", urdu:"گجرات", point:[72.57,23.02], region:true, label:[-11,23]},
  deccan: {name:"Deccan", urdu:"دکن", point:[77.1,17.1], region:true, label:[-16,23]},
  bijapur: {name:"Bijapur", urdu:"بیجاپور", point:[75.710,16.830], label:[-13,21]},
  golconda: {name:"Golconda", urdu:"گولکنڈہ", point:[78.401,17.384], label:[14,21]},
  aurangabad: {name:"Aurangabad", urdu:"اورنگ آباد", point:[75.343,19.877], label:[-14,-15]},
  lucknow: {name:"Lucknow", urdu:"لکھنؤ", point:[80.946,26.847], label:[13,22]},
  agra: {name:"Agra", urdu:"آگرہ", point:[78.008,27.177], label:[-12,23]},
  calcutta: {name:"Calcutta / Kolkata", urdu:"کلکتہ", point:[88.363,22.573], label:[10,23]},
  allahabad: {name:"Allahabad / Prayagraj", urdu:"الہ آباد", point:[81.846,25.435], label:[13,17]},
  hyderabad: {name:"Hyderabad", urdu:"حیدرآباد", point:[78.486,17.385], label:[14,22]},
  lahore: {name:"Lahore", urdu:"لاہور", point:[74.358,31.521], label:[14,-14]},
  karachi: {name:"Karachi", urdu:"کراچی", point:[67.001,24.861], label:[-12,21]},
  dhaka: {name:"Dhaka", urdu:"ڈھاکہ", point:[90.413,23.810], label:[-12,-13]},
  bombay: {name:"Bombay / Mumbai", urdu:"ممبئی", point:[72.878,19.076], label:[-14,22]},
};
export const layers = {
  roots:{title:"Language & contact", color:"#875b31", description:"Approximate linguistic and cultural regions"},
  literature:{title:"Literary centres", color:"#28675e", description:"Places of patronage, poetry and publishing"},
  institutions:{title:"Institutions & society", color:"#694a75", description:"Education, politics and language policy"},
  routes:{title:"Journeys & exchanges", color:"#b36b37", description:"Schematic connections, not mapped itineraries"}
};
const n=(place,layer,claim,refs)=>({place,layer,claim,refs});
const r=(from,to,claim,refs,kind="exchange",bend=0.16)=>({from,to,claim,refs,kind,bend});
export const epochs = [
 {start:1000,end:1191,period:"c. 1000–1191",short:"Roots",name:"Before it was Urdu",urdu:"جڑیں",register:"Early Indo-Aryan vernaculars",
  summary:"Urdu belongs to the Indo-Aryan language family. Its distant ancestry lies in the spoken descendants of Old and Middle Indo-Aryan; a distinct Urdu language cannot be dated to a single medieval birth.",
  change:"Follow the grammar, not a caravan of borrowed words. Hindi and Urdu ultimately share a regional spoken foundation.",
  uncertainty:"The shaded area is a broad geographic orientation, not a reconstructed language boundary. Early evidence is sparse.",refs:["matthews","linguistics","archive"],
  nodes:[n("north","roots","A broad northern region in which related Indo-Aryan speech varieties developed. No single origin point is implied.",["matthews","linguistics"])],routes:[]},
 {start:1192,end:1299,period:"c. 1192–1299",short:"Contact",name:"The meeting of worlds",urdu:"ہندوی",register:"Hindavi · Dehlavi",
  summary:"With Persian-speaking court culture and the Delhi Sultanate, local vernaculars encountered new languages of government, literature and religion. Persian vocabulary entered everyday speech; Arabic terms often arrived via Persian.",
  change:"Local grammar endured while a new vocabulary of contact took shape.",
  uncertainty:"The major linguistic changes were gradual. The western connection signifies cultural exchange, not a proven caravan path.",refs:["shackle","matthews","archive"],
  nodes:[n("delhi","roots","Delhi’s regional vernacular is central to the later history of Hindi-Urdu.",["linguistics","matthews"]),n("persianate","roots","A transregional culture of Persian letters and administration; this marker represents a region rather than a city.",["shackle"])],
  routes:[r("persianate","delhi","Persian-mediated contact with North Indian languages.",["shackle"],"influence",.13)]},
 {start:1300,end:1499,period:"c. 1300–1499",short:"Southward",name:"The language travels south",urdu:"دکنی",register:"Dehlavi · Gujri · Dakhani",
  summary:"People moving south from northern India brought related speech varieties into Gujarat and the Deccan. Religious communities, courts and ordinary encounters helped this shared medium move across linguistic boundaries.",
  change:"Dakhani developed regional characteristics, and northern varieties continued changing independently.",
  uncertainty:"The movement is documented at regional scale. The displayed arcs are illustrative; neither their exact timing nor their path is known.",refs:["linguistics","conversation","dakhani"],
  nodes:[n("delhi","roots","The early Delhi variety is proposed as an ancestor of both Dakhani and northern Hindi-Urdu.",["linguistics"]),n("gujarat","roots","Gujarat preserves evidence of early religious conversation and regional vernacular writing.",["conversation","matthews"]),n("deccan","roots","Northern speech spread into the Deccan amid contact with local languages.",["linguistics","dakhani"])],
  routes:[r("delhi","deccan","Repeated southward migration connected northern speech to the Deccan.",["dakhani","linguistics"],"movement",-.2),r("delhi","gujarat","Schematic regional spread to Gujarat, not an exact journey.",["conversation","matthews"],"movement",.17)]},
 {start:1500,end:1699,period:"1500–1699",short:"Dakhani",name:"Courts of the Deccan",urdu:"دکنی ادب",register:"Dakhani literature",
  summary:"Southern literary traditions flourished under the sultanates of Bijapur and Golconda, especially from the late sixteenth century. Dakhani poetry found patronage there even as Persian retained administrative prestige.",
  change:"A contact vernacular increasingly became a language of written art and courtly expression.",
  uncertainty:"The centres shown are examples of patronage, not the only towns where Dakhani was spoken.",refs:["canon","matthews","conversation"],
  nodes:[n("bijapur","literature","Courtly Dakhani poetry found patronage in the Bijapur sultanate.",["canon"]),n("golconda","literature","Golconda was a major patron of the Deccan literary tradition.",["canon","matthews"]),n("delhi","roots","Northern speech continued to develop alongside the southern branch.",["linguistics"]),n("gujarat","roots","Regional Gujri traditions form part of the wider vernacular story.",["conversation","matthews"])],
  routes:[r("bijapur","golconda","Parallel southern traditions; line denotes a cultural network, not a recorded journey.",["canon"],"exchange",-.18)]},
 {start:1700,end:1749,period:"c. 1700–1749",short:"Return",name:"The road back to Delhi",urdu:"ریختہ",register:"Rekhtah · Dakhani",
  summary:"In the early eighteenth century, Delhi’s literary world encountered poetry from the Deccan. The reception of Vali Dakhani became emblematic of this encounter, though later accounts disagree over its details.",
  change:"Literary influence travelled north as well as south; a network of poets helped shape Rekhtah.",
  uncertainty:"The Vali story is contested. This arc shows the circulation of a literary tradition, not a verified personal itinerary.",refs:["dakhani","hatim"],
  nodes:[n("aurangabad","literature","Vali is associated with this Deccani literary milieu.",["dakhani","faruqi"]),n("delhi","literature","Delhi poets responded to the southern idiom and developed new literary practices.",["dakhani","hatim"]),n("golconda","literature","The established Dakhani tradition remained part of the literary background.",["canon"])],
  routes:[r("aurangabad","delhi","Northward reception of Dakhani literary idioms in Delhi.",["dakhani"],"movement",.2)]},
 {start:1750,end:1799,period:"1750–1799",short:"Poetry",name:"Delhi, Lucknow and the ghazal",urdu:"زبانِ اردو",register:"Rekhtah · Urdu (late-century name)",
  summary:"Delhi’s poets refined Rekhtah, while Awadh offered new patronage and Lucknow emerged as another literary centre. The name Urdu gained currency late in the century, linked to Delhi’s courtly city.",
  change:"A classical poetic register took shape; the language’s name is much younger than its spoken ancestors.",
  uncertainty:"The name's history is debated. Its association with court or camp does not prove that the language originated in an army market.",refs:["hatim","awadh","faruqi","canon"],
  nodes:[n("delhi","literature","Mir and later eighteenth-century poets shaped the literary idiom; Hatim’s revisions reveal its complexity.",["hatim","canon"]),n("lucknow","literature","Awadh attracted Urdu poets and developed its own literary patronage.",["awadh","canon"]),n("aurangabad","literature","Deccani literary contributions remained part of the shared poetic tradition.",["dakhani","faruqi"])],
  routes:[r("delhi","lucknow","Changing patronage and literary exchange between the two northern centres.",["awadh","canon"],"exchange",-.2)]},
 {start:1800,end:1856,period:"1800–1856",short:"Print",name:"From manuscript to print",urdu:"ہندوستانی",register:"Urdu · Hindustani · Hindi",
  summary:"Fort William College, established in Calcutta in 1800, commissioned language teaching texts, dictionaries and prose. Colonial administration and publishing encouraged standards for Hindustani while Delhi and Lucknow remained literary centres.",
  change:"Books, grammars and classrooms expanded the written language’s reach beyond court and manuscript circles.",
  uncertainty:"A centre of institutional standardisation is not a new geographical birthplace.",refs:["college","shackle","matthews"],
  nodes:[n("calcutta","institutions","Fort William College supported the publication of language-learning works, including Hindustani texts.",["college"]),n("delhi","literature","Delhi continued as a literary centre.",["canon"]),n("lucknow","literature","Lucknow’s established tradition continued in the nineteenth century.",["awadh","canon"])],
  routes:[r("delhi","calcutta","Illustrative link between the literary heartland and the institutions of colonial language study.",["college","shackle"],"exchange",.17)]},
 {start:1857,end:1946,period:"1857–1946",short:"Debate",name:"Language and belonging",urdu:"اردو اور ہندی",register:"Urdu and Standard Hindi",
  summary:"Print, schools and administrative policy became arenas of debate over Hindi and Urdu. Increasingly distinct formal vocabularies and writing systems were associated with civic and political identity.",
  change:"The everyday spoken overlap remained; standard written forms and public institutions increasingly diverged.",
  uncertainty:"Publishing was not simply divided into two communities. The multilingual press continued to circulate across these distinctions.",refs:["press","shackle"],
  nodes:[n("allahabad","institutions","The multilingual press illustrates both the language controversy and continued publishing across languages.",["press"]),n("lucknow","literature","Urdu literary culture remained associated with Lucknow.",["canon"]),n("delhi","literature","Delhi remained central to the Urdu literary tradition.",["canon"]),n("hyderabad","literature","Patronage continued in Hyderabad.",["matthews"])],
  routes:[r("delhi","allahabad","A schematic connection within the North Indian print and language debate.",["press","shackle"],"exchange",-.15)]},
 {start:1947,end:1972,period:"1947–1972",short:"Partition",name:"A border divides the homeland",urdu:"تقسیم",register:"Urdu across India and Pakistan",
  summary:"Partition transformed where Urdu’s readers, writers and publishers lived. Karachi and Lahore gained new literary institutions as many publishers moved from northern India. Urdu became Pakistan’s national language.",
  change:"The literary map acquired new centres, but Urdu did not disappear from India. In East Pakistan the Bengali language movement challenged Urdu-only policy.",
  uncertainty:"The arcs reflect examples of publisher movement, not the scale, exact routes or destinations of all Partition migrants.",refs:["serials","karachi","pakistan"],
  nodes:[n("karachi","literature","Migration changed Karachi into a major site of Urdu literary production.",["karachi","serials"]),n("lahore","literature","The magazine Jauhar-i Nisvan is a documented example of a publication moving from Delhi to Lahore.",["serials"]),n("delhi","literature","Delhi remained a historic literary centre despite publisher departures.",["serials","archive"]),n("lucknow","literature","Lucknow was among the cities affected by publisher migration.",["serials"]),n("dhaka","institutions","The Bengali language movement led to recognition of Bengali alongside Urdu before Bangladesh’s independence in 1971.",["pakistan"])],
  routes:[r("delhi","lahore","Documented Delhi-to-Lahore publishing relocation; path is schematic.",["serials"],"movement",-.18),r("delhi","karachi","North Indian migration and publishing activity shifted toward Karachi.",["serials","karachi"],"movement",.23)]},
 {start:1973,end:2025,period:"1973–2025",short:"Living language",name:"A language without a single home",urdu:"اردو",register:"Contemporary Urdu · colloquial Hindustani",
  summary:"Article 251 of Pakistan’s 1973 constitution designates Urdu the national language. It remains a literary and spoken language in India and beyond, while colloquial Hindi and Urdu share a common grammatical core.",
  change:"Poetry, broadcasting, cinema, migration and digital writing sustain a network of speakers and readers.",
  uncertainty:"Selected cities are not a population map. Global diaspora is discussed but not drawn in this regional first edition.",refs:["constitution","archive","matthews","shackle"],
  nodes:[n("karachi","literature","A major Urdu literary centre of post-Partition Pakistan.",["karachi","serials"]),n("lahore","literature","A major destination for relocated Urdu publishing.",["serials"]),n("delhi","literature","A continuing centre of Urdu literary life in India.",["archive","canon"]),n("hyderabad","literature","Dakhani heritage persists in Hyderabad.",["matthews"]),n("lucknow","literature","The city's Urdu literary heritage remains part of the wider tradition.",["canon"]),n("bombay","literature","The Indian film industry's shared vernacular and Urdu writers extend the language’s cultural reach.",["matthews"])],
  routes:[]}
];
export const MIN_YEAR=epochs[0].start, MAX_YEAR=epochs.at(-1).end;
export function epochIndex(year) {
  const x = Number(year);
  if (!Number.isFinite(x)) return 0;
  const clamped=Math.max(MIN_YEAR,Math.min(MAX_YEAR,Math.floor(x)));
  return epochs.findIndex(e=>e.start<=clamped&&clamped<=e.end);
}
// WGS84 plate carrée. The image was cropped to exactly these extents.
export const bounds={west:52,east:96,south:6,north:38,width:1000,height:760};
export function project([lon,lat]) {
 return [(lon-bounds.west)/(bounds.east-bounds.west)*bounds.width,(bounds.north-lat)/(bounds.north-bounds.south)*bounds.height];
}
