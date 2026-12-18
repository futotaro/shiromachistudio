/* SHIROMACHI site: one continuous line, TH/EN, circuit picker, order form. No dependencies. */
(() => {
  'use strict';

  /* ---- fill these in (empty = that channel falls back to the order form) ---- */
  const CONFIG = {
    lineOA: '@547gogyp',    // LINE Official Account id, e.g. '@yourshop'
    facebookPage: '61597782531693', // Facebook page username or numeric page id, for m.me links
    marketplaceUrl: '',    // full URL of the marketplace store
    email: ''              // order email address
  };

  const CIRCUITS = window.SHIRO_CIRCUITS || [];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ================= i18n ================= */
  const T = {
    th: {
      skip: 'ข้ามไปเนื้อหา', navLabel: 'หลัก', navServices: 'บริการ', navQuote: 'ประเมินราคา', navTerms: 'เงื่อนไขการรับงาน', title_terms: 'เงื่อนไขการรับงาน · SHIROMACHI STUDIO 白町',
      title_home: 'SHIROMACHI STUDIO 白町 · รับปริ้น 3D งานทั่วไปและงานสถาปัตย์', title_quote: 'ประเมินราคาจากไฟล์ · SHIROMACHI STUDIO 白町',
      title_arch: 'งานสถาปัตย์ · SHIROMACHI STUDIO 白町', title_work: 'ผลงาน · SHIROMACHI STUDIO 白町', title_order: 'สั่งทำ · SHIROMACHI STUDIO 白町',
      doorsTitle: 'เริ่มจากตรงไหนดี', doorGo: 'ไปที่หน้านี้',
      d1t: 'ประเมินราคาจากไฟล์', d1: 'อัปไฟล์ STL, OBJ หรือ 3MF แล้วรู้ขนาด น้ำหนัก และราคาประเมินทันที',
      d2t: 'งานสถาปัตย์', d2: 'โมเดลบ้านสเกล 1:100 จากไฟล์แบบ ยกหลังคาและแยกทีละชั้นได้ พร้อมแผ่นแบบ A3',
      d3t: 'ผลงานของสตูดิโอ', d3: 'สนามแข่ง แลนด์มาร์ก และแผนที่เมือง ขึ้นรูปจากข้อมูลจริง สั่งทำได้ทุกชิ้น',
      helloTitle: 'มีงานอยากให้พิมพ์?', helloLead: 'ทักมาคุยได้ทาง Instagram หรือ Facebook หรือกรอกฟอร์มสั่งทำ แล้วเราจะตอบกลับพร้อมราคา', helloCta: 'ติดต่อ / สั่งทำ',
      noFile: 'ยังไม่มีไฟล์?', noFileCta: 'เล่าไอเดียมาในฟอร์มสั่งทำ', madeCta: 'สั่งทำชิ้นงาน', fromQuote: 'ใส่รายละเอียดจากหน้าประเมินราคาให้แล้ว กรอกชื่อกับช่องทางติดต่อ แล้วส่งไฟล์มาในแชตได้เลย', navWork: 'ผลงาน', navCircuits: 'สนามแข่ง', navLandmarks: 'แลนด์มาร์ก', navCity: 'เมืองของคุณ', navMade: 'วิธีทำ', navOrder: 'สั่งทำ',
      heroTitle: 'รับปริ้น 3D<br><span class="nw">งานทั่วไป</span><wbr><span class="nw">และงานสถาปัตย์</span>',
      heroLead: 'มีไฟล์ 3D อยู่แล้วหรือมีแค่ไอเดีย ส่งมาได้เลย เราพิมพ์ให้ทั้งชิ้นงานทั่วไปและ<span class="nw">โมเดลสถาปัตย์</span> ชิ้นงานทุกชิ้นในเว็บนี้ออกแบบและพิมพ์ในสตูดิโอ',
      heroCta: 'ประเมินราคาจากไฟล์', heroSecondary: 'ดูผลงาน',
      svcTitle: 'บริการ', svc1t: 'งานปริ้นทั่วไป',
      svc1: 'มีไฟล์ 3D ส่งมาได้เลย ถ้ายังไม่มีไฟล์ เล่าไอเดีย ขนาด และจำนวนที่ต้องการมา เราดูงานแล้วตอบกลับพร้อมราคา',
      svcQty: 'จำนวน', svcQtyV: 'ชิ้นเดียวหรือหลายชิ้น', svc1Cta: 'ประเมินราคาจากไฟล์',
      svc2t: 'งานสถาปัตย์',
      svc2: 'โมเดลบ้านและอาคารจากไฟล์แบบ สำหรับสถาปนิก นักศึกษา และเจ้าของบ้าน พิมพ์สเกล 1:100 ยกหลังคาและแยกทีละชั้นได้ พร้อมแผ่นแบบ A3',
      svc2Cta: 'ดูตัวอย่างงานสถาปัตย์',
      svcMore: 'ด้านล่างเป็นผลงานที่สตูดิโอออกแบบและพิมพ์เอง ทั้งสนามแข่ง แลนด์มาร์ก แผนที่เมือง และโมเดลบ้าน สั่งทำได้ทุกชิ้น',
      workEyebrow: 'ผลงานของสตูดิโอ', heroFrame: 'ยกหลังคาออกได้',
      heroAlt: 'โมเดลบ้านสเกล 1:100 ยกหลังคาขึ้นให้เห็นผนังและห้องข้างใน ตั้งอยู่บนแผ่นแบบตรงตำแหน่ง',
      circTitle: 'ครบ 24 สนาม ฤดูกาล 2026',
      circLead: 'เส้นสนามมาจากข้อมูลจริงของแต่ละสนาม รอบ ๆ คือถนน อาคาร แหล่งน้ำ พื้นที่สีเขียว และความสูงของพื้นที่จริง ใส่กรอบ 4 × 6 นิ้ว ด้านล่างเป็นการ์ดข้อมูลกระดาษ',
      pickLabel: 'เลือกสนาม', circParts: 'แยกชิ้น: ฐานพร้อมอาคารและภูมิประเทศ · เส้นสนาม · แหล่งน้ำ · พื้นที่สีเขียว · การ์ดข้อมูล', circCta: 'สั่งทำสนามนี้',
      stageAlt: 'ชิ้นงานสนาม {name} มองจากด้านบน',
      lmTitle: 'แลนด์มาร์กของโลก',
      lmLead: 'ชิ้นแรกของซีรีส์ โคลอสเซียมสร้างจากขนาดจริง 189 × 156 เมตร ซุ้มโค้ง 80 ช่อง ฝั่งเหนือยังเห็นกำแพงสี่ชั้นเต็ม ฝั่งใต้เห็นวงในที่พังลงจริง วางบนฐานที่มีถนน ต้นไม้ และเนินเขารอบ ๆ',
      lmBase: 'ฐาน', lmHeight: 'ความสูง', lmHeightV: 'ไม่เกิน 72 mm', lmScale: 'มาตราส่วน', lmParts: 'ชิ้นส่วน', lmPartsV: 'ตัวอาคารแยกชิ้น วางลงหลุมบนฐาน',
      lmCta: 'สั่งทำชิ้นนี้', lmPick: 'เลือกแลนด์มาร์ก', lmAlt: 'ชิ้นงานโคลอสเซียมบนฐาน 72 มม. กำแพงสี่ชั้นด้านหลัง วงในที่พังด้านหน้า และพื้นที่สีเขียวรอบ ๆ',
      lmNorth: 'ฝั่งเหนือ · กำแพงสี่ชั้น', lmClose: 'ภายใน · อัฒจันทร์และใต้ดิน',
      lmNorthAlt: 'ด้านเหนือ: ซุ้มโค้งสามชั้นกับชั้นบนสุด', lmCloseAlt: 'มุมใกล้: อัฒจันทร์ ใต้ดินของลานประลอง และพื้นที่สร้างใหม่ฝั่งตะวันออก',
      cityTitle: 'เมืองของคุณ',
      cityLead: 'บ้านเกิด เมืองที่เคยไปเที่ยว หรือย่านที่มีความหมาย บอกสถานที่มา เราขึ้นรูปจากข้อมูลจริงให้ในแบบเดียวกันทุกชิ้น ทั้งถนน อาคาร แหล่งน้ำ พื้นที่สีเขียว และเนินเขา',
      cityCta: 'ขอทำแผนที่เมือง',
      navArch: 'งานสถาปัตย์',
      archTitle: 'งานสถาปัตย์',
      archLead: 'สำหรับสถาปนิกและเจ้าของบ้าน ส่งไฟล์แบบมา เราทำแผ่นแบบ A3 ที่มีแปลนทุกชั้นและรูปด้าน แล้วพิมพ์บ้านสเกล 1:100 วางลงบนแบบตรงตำแหน่ง ทั้งบ้านทั้งหลัง และแยกทีละชั้นให้เห็นห้องและเฟอร์นิเจอร์ข้างใน',
      archSheet: 'แผ่นแบบ', archSheetV: 'A3 · แปลนทุกชั้น รูปด้าน กรอบชื่อแบบ',
      archModels: 'โมเดล', archModelsV: 'บ้านทั้งหลัง (ยกหลังคาได้) · แยกทีละชั้น',
      archFiles: 'ไฟล์ที่รับ',
      archNote: 'ไฟล์ 3D (IFC, OBJ, FBX) ทำได้เร็วที่สุด ถ้ามีแค่ DWG หรือ PDF เราขึ้นรูปให้ใหม่ทั้งหลัง',
      archCta: 'ส่งแบบมาให้ดู',
      archAlt: 'แผ่นแบบ A3 มีโมเดลบ้านสามชุดวางอยู่: บ้านทั้งหลังมุมซ้ายบน ชั้น 1 พร้อมเฟอร์นิเจอร์วางบนแปลนชั้น 1 และชั้น 2 วางบนแปลนชั้น 2',
      archV1: 'บ้านทั้งหลัง ยกหลังคาออกได้', archV2: 'ชั้น 1 ตั้งบนแปลน เฟอร์นิเจอร์แยกชิ้น', archV3: 'ชั้น 2 ห้องใต้หลังคากับช่องเปิดโล่ง',
      archCredit: 'ตัวอย่างจากไฟล์ IFC สาธิต FZK-Haus ของ Karlsruhe Institute of Technology (KIT) · เฟอร์นิเจอร์จัดวางเพื่อสาธิต',
      fKindArch: 'งานสถาปัตย์', fProject: 'โครงการและไฟล์ที่มี (เช่น บ้าน 2 ชั้น มีไฟล์ IFC)', eProject: 'เล่าเรื่องโครงการสั้น ๆ ด้วย', mProject: 'โครงการ',
      madeTitle: 'แต่ละชิ้นทำอย่างไร', madeAlt: 'ภาพแยกชิ้นของสนามซูซูกะ: เส้นสนาม แหล่งน้ำ พื้นที่สีเขียว และการ์ดข้อมูลยกขึ้นเหนือหลุมบนฐาน',
      s1t: 'สถานที่', s1: 'เลือกสนาม แลนด์มาร์ก หรือพิกัดที่คุณต้องการ',
      s2t: 'ข้อมูลจริง', s2: 'ถนน อาคาร แหล่งน้ำ และพื้นที่สีเขียวจาก OpenStreetMap ความสูงของพื้นที่จากข้อมูลภูมิประเทศ',
      s3t: 'พิมพ์แยกชิ้น', s3: 'แต่ละสีพิมพ์เป็นชิ้นของตัวเอง แล้ววางลงหลุมบนฐานพอดี ไม่ต้องทาสี',
      s4t: 'ใส่กรอบ', s4: 'ประกอบ ใส่การ์ดข้อมูล แล้วใส่กรอบพร้อมตั้งโชว์',
      orderTitle: 'สั่งทำ', orderLead: 'ทักมาทางช่องทางที่สะดวก หรือกรอกแบบฟอร์มด้านล่าง ส่งไฟล์มาในแชตได้เลย แล้วเราจะตอบกลับพร้อมราคาและเวลาจัดส่ง',
      chLine: 'แชตสั่งทำ', chFb: 'ทัก Facebook', chShopName: 'ร้านค้าออนไลน์', chShop: 'กดสั่งในร้าน', chToForm: 'ลิงก์เร็ว ๆ นี้ · ใช้แบบฟอร์ม',
      fKind: 'อยากได้ชิ้นแบบไหน', fKindGeneral: 'งานปริ้นทั่วไป', fGeneral: 'อยากพิมพ์อะไร (ขนาด จำนวน มีไฟล์หรือยัง)', eGeneral: 'เล่างานที่อยากพิมพ์สั้น ๆ ด้วย', mGeneral: 'งาน', fKindCircuit: 'สนามแข่ง', fKindLandmark: 'แลนด์มาร์ก', fKindCity: 'แผนที่เมือง',
      fItem: 'ชิ้นงาน', fPlace: 'สถานที่ (ชื่อ ที่อยู่ หรือลิงก์แผนที่)', fName: 'ชื่อ', fContact: 'ช่องทางติดต่อกลับ (LINE ID เบอร์โทร หรืออีเมล)', fNote: 'รายละเอียดเพิ่มเติม (ไม่บังคับ)',
      fSubmit: 'เตรียมข้อความสั่งทำ', ePlace: 'บอกสถานที่ที่อยากได้ด้วย', eName: 'กรอกชื่อเพื่อให้เราเรียกถูก', eContact: 'บอกช่องทางที่เราจะติดต่อกลับได้',
      rTitle: 'ข้อความพร้อมแล้ว ส่งทางไหนก็ได้', rLine: 'ส่งทาง LINE', rCopy: 'คัดลอกข้อความ', rMail: 'ส่งอีเมล', rCopied: 'คัดลอกแล้ว วางในแชตได้เลย', rCopyFail: 'คัดลอกไม่ได้ เลือกข้อความด้านบนแล้วคัดลอกเองได้',
      mHello: 'สวัสดี อยากสั่งปริ้น 3D กับ SHIROMACHI', mKind: 'ประเภท', mItem: 'ชิ้นงาน', mPlace: 'สถานที่', mName: 'ชื่อ', mContact: 'ติดต่อกลับ', mNote: 'รายละเอียด',
      colosseum: 'COLOSSEUM · ROME', credMap: 'ข้อมูลแผนที่ © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a>',
      credTerrain: 'ข้อมูลความสูง: Terrain Tiles (Mapzen / AWS Open Data)'
    },
    en: {
      skip: 'Skip to content', navLabel: 'Main', navServices: 'Services', navQuote: 'Get a quote', navTerms: 'Terms of service', title_terms: 'Terms of service · SHIROMACHI STUDIO 白町',
      title_home: 'SHIROMACHI STUDIO 白町 · 3D printing for general and architectural work', title_quote: 'Instant quote · SHIROMACHI STUDIO 白町',
      title_arch: 'Architectural models · SHIROMACHI STUDIO 白町', title_work: 'Work · SHIROMACHI STUDIO 白町', title_order: 'Order · SHIROMACHI STUDIO 白町',
      doorsTitle: 'Where to start', doorGo: 'Go to page',
      d1t: 'Instant quote from your file', d1: 'Add an STL, OBJ or 3MF file and see its size, weight and an estimated price right away.',
      d2t: 'Architectural models', d2: 'House models at 1:100 from your drawings, roof and floors lift off, with an A3 drawing sheet.',
      d3t: 'Studio work', d3: 'Circuits, landmarks and city maps modelled from real data. Every piece can be ordered.',
      helloTitle: 'Something to print?', helloLead: 'Message us on Instagram or Facebook, or fill in the order form, and we will reply with a price.', helloCta: 'Contact / order',
      noFile: 'No file yet?', noFileCta: 'Tell us the idea in the order form', madeCta: 'Order a piece', fromQuote: 'Your quote details are filled in. Add your name and contact, then send us the files in chat.', navWork: 'Work', navCircuits: 'Circuits', navLandmarks: 'Landmarks', navCity: 'Your city', navMade: 'How it’s made', navOrder: 'Order',
      heroTitle: '3D printing,<br>general &amp; architectural',
      heroLead: 'Have a 3D file, or only an idea? Send it over. We print general pieces and architectural models alike. Every piece on this site was designed and printed in the studio.',
      heroCta: 'Get a quote from your file', heroSecondary: 'See our work',
      svcTitle: 'Services', svc1t: 'General prints',
      svc1: 'Send your 3D file. No file yet? Tell us the idea, the size and how many you need, and we will reply with a price.',
      svcQty: 'Quantity', svcQtyV: 'One piece or many', svc1Cta: 'Get a quote from your file',
      svc2t: 'Architectural models',
      svc2: 'House and building models from your drawings, for architects, students and homeowners. Printed at 1:100, roof and floors lift off, with an A3 drawing sheet.',
      svc2Cta: 'See architectural work',
      svcMore: 'Below is work the studio designed and printed itself: circuits, landmarks, city maps and house models. Every piece can be ordered.',
      workEyebrow: 'Studio work', heroFrame: 'roof lifts off',
      heroAlt: 'A 1:100 house model with the roof lifted to show the walls and rooms inside, standing on its drawing sheet',
      circTitle: 'All 24 circuits of the 2026 season',
      circLead: 'Each track line comes from the real circuit. Around it: the real roads, buildings, water, green and terrain. Framed at 4 × 6 in, with a printed info card in the base.',
      pickLabel: 'Choose a circuit', circParts: 'Separate parts: base with buildings and terrain · track · water · green areas · info card', circCta: 'Order this circuit',
      stageAlt: 'The {name} piece from above',
      lmTitle: 'World landmarks',
      lmLead: 'The first of the series. The Colosseum is built from its real size, 189 × 156 m, with all 80 bays: the full four-storey wall on the north side, the broken inner ring on the south, on a base with the streets, trees and hills around it.',
      lmBase: 'Base', lmHeight: 'Height', lmHeightV: 'up to 72 mm', lmScale: 'Scale', lmParts: 'Parts', lmPartsV: 'The monument is its own piece, set into a pocket in the base',
      lmCta: 'Order this piece', lmPick: 'Choose a landmark', lmAlt: 'The Colosseum piece on its 72 mm base: the four-storey wall at the back, the broken inner ring at the front, green areas around',
      lmNorth: 'North side · four-storey wall', lmClose: 'Inside · seating and the hypogeum',
      lmNorthAlt: 'North side: three arcaded storeys and the attic', lmCloseAlt: 'Close view: seating tiers, the hypogeum and the rebuilt east floor',
      cityTitle: 'Your own place',
      cityLead: 'Your hometown, a city you travelled to, a neighbourhood that matters. Tell us the place and we model it from real data, the same way as every piece: streets, buildings, water, green and hills.',
      cityCta: 'Request a city map',
      navArch: 'Architecture',
      archTitle: 'Architectural models',
      archLead: 'For architects and homeowners. Send us the drawings and we make an A3 sheet with every floor plan and an elevation, then print the house at 1:100 to stand right on it: the whole house, plus each floor on its own plan so the rooms and furniture inside show.',
      archSheet: 'Sheet', archSheetV: 'A3 · every floor plan, elevation, title block',
      archModels: 'Models', archModelsV: 'Whole house (roof lifts off) · floor by floor',
      archFiles: 'Files we take',
      archNote: '3D files (IFC, OBJ, FBX) are quickest. With only DWG or PDF we model the house from scratch.',
      archCta: 'Send us your drawings',
      archAlt: 'An A3 drawing sheet with three house models on it: the whole house top left, the ground floor with furniture on the ground-floor plan, and the upper floor on the upper-floor plan',
      archV1: 'Whole house, roof lifts off', archV2: 'Ground floor on its plan, loose furniture', archV3: 'Upper floor: loft and open void',
      archCredit: 'Sample: FZK-Haus demo IFC by Karlsruhe Institute of Technology (KIT) · furniture arranged for illustration',
      fKindArch: 'Architecture', fProject: 'Project and files you have (e.g. 2-storey house, IFC file)', eProject: 'Tell us a little about the project', mProject: 'Project',
      madeTitle: 'How each piece is made', madeAlt: 'Exploded view of the Suzuka piece: track, water, green areas and the info card lifted above their pockets in the base',
      s1t: 'The place', s1: 'Choose a circuit, a landmark or any location you like.',
      s2t: 'Real data', s2: 'Roads, buildings, water and green areas from OpenStreetMap; ground height from terrain data.',
      s3t: 'Printed in parts', s3: 'Every colour is its own printed part that drops into its pocket in the base. No paint.',
      s4t: 'Framed', s4: 'Assembled, the info card set in, framed and ready to stand.',
      orderTitle: 'Order', orderLead: 'Message us wherever is easiest, or fill in the form below. You can send files in the chat. We will reply with the price and delivery time.',
      chLine: 'Chat to order', chFb: 'Message on Facebook', chShopName: 'Online store', chShop: 'Order in the store', chToForm: 'Link coming soon · use the form',
      fKind: 'What would you like?', fKindGeneral: 'General print', fGeneral: 'What would you like printed? (size, quantity, file or not)', eGeneral: 'Tell us briefly what you want printed', mGeneral: 'Job', fKindCircuit: 'Circuit', fKindLandmark: 'Landmark', fKindCity: 'City map',
      fItem: 'Piece', fPlace: 'Place (name, address or map link)', fName: 'Name', fContact: 'How we reach you (LINE ID, phone or email)', fNote: 'Anything else (optional)',
      fSubmit: 'Prepare my order', ePlace: 'Tell us which place you would like', eName: 'Add your name so we know who to reply to', eContact: 'Add a way for us to reply',
      rTitle: 'Your message is ready. Send it any way you like.', rLine: 'Send via LINE', rCopy: 'Copy message', rMail: 'Send by email', rCopied: 'Copied. Paste it into any chat.', rCopyFail: 'Could not copy. Select the text above and copy it.',
      mHello: 'Hello, I would like a 3D print from SHIROMACHI', mKind: 'Type', mItem: 'Piece', mPlace: 'Place', mName: 'Name', mContact: 'Contact', mNote: 'Notes',
      colosseum: 'COLOSSEUM · ROME', credMap: 'Map data © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a>',
      credTerrain: 'Elevation data: Terrain Tiles (Mapzen / AWS Open Data)'
    }
  };
  const PAGE = document.body.dataset.page || 'home';
  let lang = localStorage.getItem('shiro-lang') || ((navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en');
  const t = k => (T[lang] && T[lang][k]) || T.th[k] || k;

  function applyLang(l) {
    lang = l; localStorage.setItem('shiro-lang', l);
    document.documentElement.lang = l;
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt); });
    $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    document.title = t('title_' + PAGE);
    if (form) { setChannels(); fillItems(); if (!$('#f-result').hidden) buildMessage(); }
    if (picker) setStage(current, false);
    if (lmPicker) setLandmark(lmCur, false);
    schedule();
  }

  /* ================= landmarks ================= */
  // mm = assembled height of the printed piece, scale = model mm per real metre
  const LANDMARKS = [
    { id: 'colosseum', name: 'COLOSSEUM · ROME', img: 'colosseum', w: 1400, h: 948, mm: 20, scale: 0.30, th: { short: 'โคลอสเซียม', lead: 'ชิ้นแรกของซีรีส์ โคลอสเซียมสร้างจากขนาดจริง 189 × 156 เมตร ซุ้มโค้ง 80 ช่อง ฝั่งเหนือยังเห็นกำแพงสี่ชั้นเต็ม ฝั่งใต้เห็นวงในที่พังลงจริง วางบนฐานที่มีถนน ต้นไม้ และเนินเขารอบ ๆ' }, en: { short: 'Colosseum', lead: 'The first of the series. The Colosseum is built from its real size, 189 × 156 m, with all 80 bays: the full four-storey wall on the north side, the broken inner ring on the south, on a base with the streets, trees and hills around it.' } },
    { id: 'wat-phra-kaew', name: 'WAT PHRA KAEW · BANGKOK', img: 'wat-phra-kaew', w: 1400, h: 981, mm: 22.3, scale: 0.44, th: { short: 'วัดพระแก้ว', lead: 'ทั้งเขตพุทธาวาสในชิ้นเดียว วางทุกหลังตามตำแหน่งจริงจากแผนที่: พระศรีรัตนเจดีย์ พระมณฑป ปราสาทพระเทพบิดร พระอุโบสถ ปรางค์แปดองค์ และหอด้านหลัง ความสูงอาคารเป็นค่าประมาณ' }, en: { short: 'Wat Phra Kaew', lead: 'The whole temple compound as one piece, every building placed where the map puts it: the golden chedi, the mondop, the Royal Pantheon, the ordination hall, the eight prangs and the halls behind. Building heights are approximate.' } },
    { id: 'wat-arun', name: 'WAT ARUN · BANGKOK', img: 'wat-arun', w: 1272, h: 942, mm: 34, scale: 0.38, th: { short: 'วัดอรุณ', lead: 'พระปรางค์ประธานบนฐานย่อมุมไม้สิบสองซ้อนชั้น ปรางค์ทิศสี่องค์ มณฑปสี่หลัง และบันไดขึ้นลาน แม่น้ำเจ้าพระยาไหลผ่านด้านหน้า มองจากฝั่งแม่น้ำ' }, en: { short: 'Wat Arun', lead: 'The central prang on its redented terraces, the four corner prangs, four mondops and the stairs up the terraces, with the Chao Phraya running across the front, as seen from the river.' } },
    { id: 'angkor-wat', name: 'ANGKOR WAT · SIEM REAP', img: 'angkor-wat', w: 1400, h: 948, mm: 22.8, scale: 0.30, th: { short: 'นครวัด', lead: 'ตัวปราสาทภายในระเบียงคดชั้นนอก 202 × 171 เมตร ระเบียงคดสามชั้น ปรางค์ห้าองค์ องค์กลางสูง 65 เมตร บรรณาลัย และบันไดชันขึ้นชั้นบน ความสูงปรางค์มุมเป็นค่าประมาณ' }, en: { short: 'Angkor Wat', lead: 'The temple inside its outer gallery, 202 × 171 m: three gallery levels, the five towers with the central one at 65 m, the libraries and the steep stairs to the top level. The corner tower heights are approximate.' } },
    { id: 'eiffel-tower', name: 'EIFFEL TOWER · PARIS', img: 'eiffel-tower', w: 1052, h: 1055, mm: 71.6, scale: 0.20, th: { short: 'หอไอเฟล', lead: 'หอสูง 330 เมตร ขาโค้งสี่ขากับซุ้มโค้งใต้ชั้นแรก ชั้นชมวิวสามชั้น บนฐานที่มีสวน ถนน และแม่น้ำแซนด้านหลัง' }, en: { short: 'Eiffel Tower', lead: 'The 330 m tower: four curved legs with the arches under the first floor and all three decks, on a base with the gardens, streets and the Seine behind.' } },
    { id: 'big-ben', name: 'BIG BEN · LONDON', img: 'big-ben', w: 1072, h: 945, mm: 58, scale: 0.57, th: { short: 'บิ๊กเบน', lead: 'หอนาฬิกาสูง 96 เมตร หน้าปัดนาฬิกา หอระฆัง หลังคาทรงสูงและยอดแหลม ตัวรัฐสภาอยู่บนฐาน ริมแม่น้ำเทมส์' }, en: { short: 'Big Ben', lead: 'The 96 m clock tower with its dials, belfry, tall roof and spire. The Palace of Westminster sits on the base, by the Thames.' } },
    { id: 'arc-de-triomphe', name: 'ARC DE TRIOMPHE · PARIS', img: 'arc-de-triomphe', w: 1400, h: 1000, mm: 18.2, scale: 0.28, th: { short: 'ประตูชัย', lead: 'ประตูชัยสูง 50 เมตรกลางวงเวียนเอตวล ถนนสิบสองสายแผ่ออกไปรอบ ๆ ถนนช็องเซลีเซหันมาทางด้านหน้า' }, en: { short: 'Arc de Triomphe', lead: 'The 50 m arch in the middle of the Étoile, twelve avenues running out around it and the Champs-Élysées towards the front.' } },
    { id: 'pisa-tower', name: 'LEANING TOWER · PISA', img: 'pisa-tower', w: 1336, h: 957, mm: 28.5, scale: 0.45, th: { short: 'หอเอนปิซา', lead: 'หอเอนเอียง 3.97 องศาไปทางใต้เท่าของจริง ระเบียงเสาซ้อนหกชั้นกับหอระฆัง วางข้างมหาวิหารบนลานหญ้า' }, en: { short: 'Pisa', lead: 'The tower leaning 3.97° south, as it does: six arcaded galleries and the bell chamber, beside the cathedral on its lawn.' } },
    { id: 'taj-mahal', name: 'TAJ MAHAL · AGRA', img: 'taj-mahal', w: 1328, h: 907, mm: 28.9, scale: 0.35, th: { short: 'ทัชมาฮาล', lead: 'โดมหัวหอมสูง 73 เมตร ซุ้มประตูโค้งแหลมสี่ด้าน หออะซานสี่หอบนลานยกพื้น แม่น้ำยมุนาด้านหลัง สระน้ำด้านหน้า' }, en: { short: 'Taj Mahal', lead: 'The 73 m onion dome, the pointed arches on all four sides and the four minarets on the raised platform, with the Yamuna behind and the pool in front.' } },
    { id: 'petronas-towers', name: 'PETRONAS TOWERS · KUALA LUMPUR', img: 'petronas-towers', w: 1055, h: 1057, mm: 68.8, scale: 0.145, th: { short: 'ปิโตรนาส', lead: 'ตึกคู่สูง 452 เมตร ผังรูปดาวแปดแฉก ชั้นถอยร่นตามข้อมูลจริง สะพานเชื่อมที่ความสูง 170 เมตร ตึกสูงรอบ ๆ ใจกลางกัวลาลัมเปอร์อยู่บนฐาน' }, en: { short: 'Petronas', lead: 'The 452 m twin towers on their eight-pointed star plan, setting back tier by tier as the data says, joined by the skybridge at 170 m, among the real towers of central Kuala Lumpur.' } },
    { id: 'tokyo-tower', name: 'TOKYO TOWER · TOKYO', img: 'tokyo-tower', w: 1053, h: 1056, mm: 69.9, scale: 0.20, th: { short: 'โตเกียวทาวเวอร์', lead: 'หอสูง 333 เมตร โครงขาสี่ขา ชั้นชมวิวสองชั้น และเสาอากาศ ตั้งบนอาคารฐาน ล้อมด้วยถนนและสวนรอบ ๆ' }, en: { short: 'Tokyo Tower', lead: 'The 333 m tower: four lattice legs, both observation decks and the antenna, on its base building among the streets and parks around it.' } },
    { id: 'burj-khalifa', name: 'BURJ KHALIFA · DUBAI', img: 'burj-khalifa', w: 1053, h: 1076, mm: 69.5, scale: 0.08, th: { short: 'เบิร์จคาลิฟา', lead: 'ตึกสูง 828 เมตร ปีกสามแฉกถอยร่นเป็นเกลียวตามข้อมูลจริงทีละชั้น ยอดแหลมทำให้หนาขึ้นเพื่อให้พิมพ์ได้ ทะเลสาบน้ำพุอยู่ด้านหน้า' }, en: { short: 'Burj Khalifa', lead: 'The 828 m tower, its three wings stepping back in a spiral tier by tier as the data says, the lake of the fountain in front. The spire is thickened so it prints.' } },
    { id: 'sydney-opera-house', name: 'SYDNEY OPERA HOUSE · SYDNEY', img: 'sydney-opera-house', w: 1369, h: 953, mm: 25.9, scale: 0.33, th: { short: 'โอเปร่าซิดนีย์', lead: 'หลังคาเปลือกหอยของสองโรงละคร ยอดสูง 67 เมตร บนแท่นตามรูปจริง ยื่นลงในอ่าวซิดนีย์ มองจากด้านข้าง' }, en: { short: 'Opera House', lead: 'The shells of both halls, up to 67 m, on the real podium reaching out into the harbour, seen side-on.' } },
  ];
  const BUILD = window.SHIRO_BUILD || {};
  const lmT = l => l[lang] || l.th;
  const lmRatio = s => '1 : ' + Math.round(1000 / s).toLocaleString('en-US');
  let lmCur = 0;
  const lmPicker = $('#lm-picker');
  if (lmPicker) LANDMARKS.forEach((l, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lm-pick'; b.dataset.i = i;
    b.innerHTML = `<img src="assets/renders/${l.img}-angle.webp" width="${l.w}" height="${l.h}" loading="lazy" alt=""><span></span>`;
    b.addEventListener('click', () => setLandmark(i, true));
    lmPicker.appendChild(b);
  });
  function setLandmark(i, animate) {
    const l = LANDMARKS[i]; if (!l) return;
    lmCur = i;
    $$('.lm-pick', lmPicker).forEach((b, j) => {
      b.setAttribute('aria-pressed', String(j === i));
      $('span', b).textContent = lmT(LANDMARKS[j]).short;
    });
    $('#lm-name').textContent = l.name;
    $('#lm-lead').textContent = lmT(l).lead;
    $('#lm-h').textContent = `${l.mm} mm`;
    $('#lm-scale').textContent = lmRatio(l.scale);
    const img = $('#lm-img'), bd = BUILD[l.img];
    const src = bd ? `assets/renders/${l.img}-built.webp` : `assets/renders/${l.img}-angle.webp`;
    const [w, h] = bd || [l.w, l.h];
    img.alt = lang === 'th' ? `ชิ้นงาน${lmT(l).short} บนฐาน 72 มม.` : `The ${lmT(l).short} piece on its 72 mm base`;
    if (animate && bd && !reduceMotion) { lmSeen = true; lmBuild(i); return; }
    if (img.dataset.still !== src) {
      const put = () => { img.width = w; img.height = h; img.src = src; img.dataset.still = src; };
      if (animate && !reduceMotion) {
        img.classList.add('swap');
        const pre = new Image(); pre.src = src;
        pre.decode().catch(() => {}).then(() => { if (lmCur !== i) return; put(); img.classList.remove('swap'); schedule(); });
      } else { put(); if (animate) schedule(); }
    }
  }
  // assembly animation: the base, then each insert dropping into its pocket, the landmark last.
  // Animated WebP that plays once; a fresh blob URL per play restarts it without downloading again.
  const lmBlobs = new Map(); let lmUrl = '', lmSeen = false;
  function lmBuild(i) {
    const l = LANDMARKS[i], bd = BUILD[l.img], img = $('#lm-img');
    const anim = `assets/renders/${l.img}-build.webp`;
    if (!lmBlobs.has(anim)) lmBlobs.set(anim, fetch(anim).then(r => { if (!r.ok) throw r; return r.blob(); }));
    lmBlobs.get(anim).then(blob => {
      if (lmCur !== i) return;
      const url = URL.createObjectURL(blob);
      img.onload = () => { if (lmUrl && lmUrl !== url) URL.revokeObjectURL(lmUrl); lmUrl = url; img.onload = null; };
      img.width = bd[0]; img.height = bd[1]; img.src = url;
      img.dataset.still = `assets/renders/${l.img}-built.webp`;
      img.classList.remove('swap'); schedule();
    }).catch(() => {                       // file:// or offline: fall back to the still
      lmBlobs.delete(anim);
      if (lmCur !== i) return;
      const still = `assets/renders/${l.img}-built.webp`;
      img.width = bd[0]; img.height = bd[1]; img.src = still; img.dataset.still = still; schedule();
    });
  }
  if (lmPicker && !reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting) || lmSeen) return;
      lmSeen = true; io.disconnect();
      if (BUILD[LANDMARKS[lmCur].img]) lmBuild(lmCur);
    }, { threshold: 0.45 });
    io.observe($('#lm-piece'));
  }
  // order buttons: same page -> preset the form; other pages -> open the order page with the choice in the URL
  function goOrder(e, kind, item) {
    if (form) { preset(kind, item); return; }
    e.preventDefault(); location.href = `order.html?kind=${kind}${item ? '&item=' + encodeURIComponent(item) : ''}`;
  }
  if (lmPicker) {
    $('#lm-piece').addEventListener('click', () => { if (!reduceMotion && BUILD[LANDMARKS[lmCur].img]) lmBuild(lmCur); });
    $('#lm-order').addEventListener('click', e => goOrder(e, 'landmark', LANDMARKS[lmCur].id));
  }

  /* ================= circuits ================= */
  let current = CIRCUITS.findIndex(c => c.id === 'albert-park'); if (current < 0) current = 0;
  const picker = $('#picker');
  if (picker) CIRCUITS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pick'; b.dataset.i = i;
    const pad = 60;
    b.innerHTML = `<svg viewBox="${-pad} ${-pad} ${c.w + 2 * pad} ${c.h + 2 * pad}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="${c.d}"/></svg><span>${c.name}</span>`;
    b.setAttribute('aria-label', `${c.title}, ${c.country}`);
    b.addEventListener('click', () => setStage(i, true));
    picker.appendChild(b);
  });
  function setStage(i, animate) {
    const c = CIRCUITS[i]; if (!c) return;
    current = i;
    $$('.pick', picker).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    $('#c-title').textContent = c.title;
    $('#c-loc').textContent = `${c.country} - ${c.location}`;
    $('#c-turns').textContent = c.turns;
    $('#c-opened').textContent = c.opened;
    $('#c-km').textContent = `${c.km.toFixed(3)} KM`;
    const img = $('#c-img');
    img.alt = t('stageAlt').replace('{name}', c.title);
    if (!img.src.endsWith(c.top)) {
      if (animate && !reduceMotion) {
        img.classList.add('swap');
        const pre = new Image(); pre.src = c.top;
        pre.decode().catch(() => {}).then(() => { img.src = c.top; img.classList.remove('swap'); schedule(true); });
      } else { img.src = c.top; }
    } else if (animate) schedule(true);
  }
  if (picker) $('#c-order').addEventListener('click', e => goOrder(e, 'circuit', CIRCUITS[current].id));
  $$('[data-order]').forEach(a => a.addEventListener('click', () => {
    if (!form) return;                                  // other pages: the link's own href carries the choice
    const [k, v] = a.dataset.order.split(':'); preset(k, v);
  }));

  /* ================= order ================= */
  const form = $('#order-form');
  const FREE = ['general', 'architect', 'city'];
  const kindVal = () => (form.querySelector('input[name=kind]:checked') || {}).value;
  function fillItems() {
    const sel = $('#f-item'), keep = sel.value, k = kindVal();
    sel.innerHTML = '';
    if (k === 'circuit') CIRCUITS.forEach(c => sel.add(new Option(`${c.title} · ${c.country}`, c.id)));
    if (k === 'landmark') LANDMARKS.forEach(l => sel.add(new Option(l.name, l.id)));
    if ([...sel.options].some(o => o.value === keep)) sel.value = keep;
    const free = FREE.includes(k);                        // free-text request instead of a list
    $('#f-item-wrap').hidden = free;
    $('#f-place-wrap').hidden = !free;
    const lab = $('label[for=f-place]'), err = $('#e-place');
    const fk = { architect: ['fProject', 'eProject'], general: ['fGeneral', 'eGeneral'] }[k] || ['fPlace', 'ePlace'];
    lab.dataset.i18n = fk[0]; lab.textContent = t(fk[0]);
    err.dataset.i18n = fk[1]; err.textContent = t(fk[1]);
  }
  function preset(kind, item) {
    const r = form.querySelector(`input[name=kind][value=${kind}]`); if (r) r.checked = true;
    fillItems(); if (item) $('#f-item').value = item;
    schedule();
  }
  if (form) form.addEventListener('change', e => { if (e.target.name === 'kind') { fillItems(); schedule(); } });
  function setChannels() {
    const set = (id, url) => {
      const a = $(id); const note = $('.ch-note', a);
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.classList.remove('soon'); }
      else { a.href = '#order-form'; a.removeAttribute('target'); a.classList.add('soon'); note.textContent = t('chToForm'); }
    };
    set('#ch-line', CONFIG.lineOA ? `https://line.me/R/ti/p/${CONFIG.lineOA.replace(/[^@\w.-]/g, '')}` : '');
    set('#ch-fb', CONFIG.facebookPage ? `https://m.me/${encodeURIComponent(CONFIG.facebookPage)}` : '');
  }
  function fieldOk(id, ok) {
    const f = $('#f-' + id), e = $('#e-' + id);
    f.closest('.field').classList.toggle('bad', !ok); e.hidden = ok;
    f.setAttribute('aria-invalid', String(!ok)); if (!ok) f.setAttribute('aria-describedby', 'e-' + id); else f.removeAttribute('aria-describedby');
    return ok;
  }
  let message = '';
  function buildMessage() {
    const k = kindVal(), sel = $('#f-item');
    const kindName = { general: t('fKindGeneral'), circuit: t('fKindCircuit'), landmark: t('fKindLandmark'), city: t('fKindCity'), architect: t('fKindArch') }[k];
    const lines = [t('mHello'), '', `${t('mKind')}: ${kindName}`];
    if (FREE.includes(k)) lines.push(`${t({ city: 'mPlace', architect: 'mProject', general: 'mGeneral' }[k])}: ${$('#f-place').value.trim()}`);
    else lines.push(`${t('mItem')}: ${sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : ''}`);
    lines.push(`${t('mName')}: ${$('#f-name').value.trim()}`, `${t('mContact')}: ${$('#f-contact').value.trim()}`);
    const note = $('#f-note').value.trim(); if (note) lines.push(`${t('mNote')}: ${note}`);
    message = lines.join('\n');
    $('#f-message').textContent = message;
    const rl = $('#r-line'), rm = $('#r-mail');
    rl.hidden = !CONFIG.lineOA; if (CONFIG.lineOA) rl.href = `https://line.me/R/oaMessage/${CONFIG.lineOA.replace(/[^@\w.-]/g, '')}/?${encodeURIComponent(message)}`;
    rm.hidden = !CONFIG.email; if (CONFIG.email) rm.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('SHIROMACHI order')}&body=${encodeURIComponent(message)}`;
    $('#r-copy').classList.toggle('btn-ghost', !!CONFIG.lineOA);
  }
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const k = kindVal();
    const okPlace = !FREE.includes(k) ? fieldOk('place', true) : fieldOk('place', $('#f-place').value.trim().length > 1);
    const okName = fieldOk('name', $('#f-name').value.trim().length > 0);
    const okContact = fieldOk('contact', $('#f-contact').value.trim().length > 2);
    if (!(okPlace && okName && okContact)) {
      const bad = form.querySelector('[aria-invalid=true]'); if (bad) bad.focus(); return;
    }
    buildMessage();
    const r = $('#f-result'); r.hidden = false; $('#r-copied').hidden = true;
    r.focus({ preventScroll: true }); r.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    schedule();
  });
  if (form) ['place', 'name', 'contact'].forEach(id => $('#f-' + id).addEventListener('input', () => { if (!$('#e-' + id).hidden) fieldOk(id, true); }));
  if (form) $('#r-copy').addEventListener('click', async () => {
    const out = $('#r-copied');
    try { await navigator.clipboard.writeText(message); out.textContent = t('rCopied'); }
    catch { out.textContent = t('rCopyFail'); }
    out.hidden = false;
  });

  /* ================= the line ================= */
  const svg = $('#line'), dayP = $('#ln-day'), nightP = $('#ln-night'), loopP = $('#ln-loop'), dot = $('#ln-dot');
  const LOGO = [[198, 518], [198, 395], [255, 338], [310, 393], [310, 518], [353, 518], [353, 350], [423, 280], [492, 348], [492, 518],
                [534, 518], [534, 415], [585, 370], [635, 415], [635, 518]];
  let geo = null, introLen = 0, introStart = 0, loopShown = false;

  const box = el => { const r = el.getBoundingClientRect(); const x = r.left + scrollX, y = r.top + scrollY; return { x, y, w: r.width, h: r.height, r: x + r.width, b: y + r.height }; };
  function tracePts(c, img, fromLeft) {
    const b = box(img); const k = b.w / c.topSize[0];
    let pts = c.trace.map(([x, y]) => [b.x + x * k, b.y + y * k]);
    if (pts.length > 2 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1) pts.pop();
    let m = 0; pts.forEach((p, i) => { if (fromLeft ? p[0] < pts[m][0] : p[0] > pts[m][0]) m = i; });
    pts = pts.slice(m).concat(pts.slice(0, m)); pts.push(pts[0]);
    return pts;
  }
  function house(xa, base, w, h, dir) {           // gable house outline along a street running in direction dir (+1 right, -1 left)
    const p = [[0, 0], [0, -h], [w / 2, -h - w / 2], [w, -h], [w, 0]];
    return p.map(([x, y]) => [xa + dir * x, base + y]);
  }
  function build() {
    if (!svg) return;
    const W = document.documentElement.clientWidth;
    const H = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const g = W - Math.min(26, Math.max(12, W * 0.018));
    const P = [];
    const go = (x, y) => P.push([x, y]);
    const start = y => { if (!P.length) go(g, y); };     // pages without a hero: the line comes in down the gutter
    let heroEnd = 0, junction = 0, lp = null;
    // hero: ground line from the page edge, the logo's three houses, on to the gutter
    if ($('#hero-town')) {
      const town = box($('#hero-town')), copy = box($('.hero-copy'));
      const base = town.b - 22, s = Math.min((town.h - 30) / 238, 0.42), x0 = copy.x + 30;
      go(0, base);
      LOGO.forEach(([lx, ly]) => go(x0 + (lx - 198) * s, base + (ly - 518) * s));
      heroEnd = P.length;
      go(g, base);
    }
    // circuits: into the chosen circuit (its lap is the separate loop path, starting at this junction)
    if (picker && CIRCUITS.length) {
      start(box($('#circuits')).y);
      lp = tracePts(CIRCUITS[current], $('#c-img'));
      go(g, lp[0][1]); go(lp[0][0], lp[0][1]);
      junction = P.length;
      go(g, lp[0][1]);
    }
    // landmarks: the Colosseum's ellipse drawn round the piece
    if (lmPicker) {
    const lb = box($('#lm-piece img'));
    const cx = lb.x + lb.w / 2, cy = lb.y + lb.h / 2;
    const rx = Math.max(40, Math.min(lb.w / 2 + 26, g - 10 - cx, cx - 6)), ry = lb.h / 2 + 26;
    go(g, cy);
    for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2; go(cx + rx * Math.cos(a), cy - ry * Math.sin(a)); }
    go(g, cy);
    }
    // city: streets meander through the block, houses growing along them
    if ($('#city-grid')) {
    const cg = box($('#city-grid')); const rows = 4, gap = cg.h / rows;
    const hw = Math.max(16, Math.min(34, cg.w / 14)), hh = gap * 0.42;
    for (let r = 0; r < rows; r++) {
      const y = cg.y + gap * (r + 0.62), dir = r % 2 ? 1 : -1;
      const xa = dir < 0 ? cg.r : cg.x, xb = dir < 0 ? cg.x : cg.r;
      if (r === 0) { go(g, y); }
      go(xa, y);
      const n = [3, 2, 4, 2][r];
      for (let k = 0; k < n; k++) {
        const fx = (k + 0.5 + (r % 2 ? 0.25 : 0)) / (n + 0.6);
        const hx = xa + dir * fx * (cg.w - hw);
        const sz = 0.75 + 0.35 * ((r * 7 + k * 3) % 5) / 4;
        house(hx, y, hw * sz, hh * sz, dir).forEach(p => go(p[0], p[1]));
      }
      go(xb, y);
      if (r < rows - 1) go(xb, cg.y + gap * (r + 1.62));
    }
    const lastY = cg.y + gap * (rows - 1 + 0.62);
    go(g, lastY);
    }
    // the end: down to the order button (or the page's closing button), ending in the logo's dot
    const endEl = $('#f-submit') || $$('[data-line-end]').pop();
    let ex, ey;
    if (endEl) {
      start(box($('main')).y);
      const sb = box(endEl);
      ey = sb.y + sb.h / 2; ex = Math.min(sb.r + 30, g - 40);
      go(g, ey); go(ex, ey);
    } else if (P.length) [ex, ey] = P.at(-1);
    if (P.length < 2) { svg.style.display = 'none'; geo = null; return; }
    // lengths
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const maxY = []; P.forEach((p, i) => maxY.push(Math.max(p[1], i ? maxY[i - 1] : -Infinity)));
    const d = 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
    [dayP, nightP].forEach(p => { p.setAttribute('d', d); p.style.strokeDasharray = L.at(-1) + 1; });
    dot.setAttribute('cx', ex); dot.setAttribute('cy', ey);
    // the circuits section is night: white line there
    const night = $('.night'), nb = night ? box(night) : { y: 0, h: 0 };
    for (const el of [$('#night-rect'), $('#night-hole')]) { el.setAttribute('x', 0); el.setAttribute('y', nb.y); el.setAttribute('width', night ? W : 0); el.setAttribute('height', nb.h); }
    $('#day-all').setAttribute('height', H);
    const ld = lp ? 'M' + lp.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') : '';
    loopP.setAttribute('d', ld);
    const ll = lp ? lp.reduce((a, p, i) => i ? a + Math.hypot(p[0] - lp[i - 1][0], p[1] - lp[i - 1][1]) : 0, 0) : 0;
    loopP.style.strokeDasharray = ll + 1;
    geo = { P, L, maxY, total: L.at(-1), heroLen: heroEnd ? L[heroEnd - 1] : 0, junctionLen: junction ? L[junction - 1] : Infinity, loopLen: ll };
    if (!introStart) { introStart = performance.now(); }
  }
  function drawnFor(target) {
    const { P, L, maxY } = geo;
    let lo = 0, hi = P.length - 1;
    if (maxY[hi] <= target) return L[hi];
    while (lo < hi) { const m = (lo + hi) >> 1; if (maxY[m] > target) hi = m; else lo = m + 1; }
    if (lo === 0) return 0;
    const a = P[lo - 1], b = P[lo];
    const f = b[1] === a[1] ? 0 : Math.max(0, Math.min(1, (target - a[1]) / (b[1] - a[1])));
    return L[lo - 1] + f * (L[lo] - L[lo - 1]);
  }
  const easeOut = x => 1 - Math.pow(2, -10 * x);
  function frame(now) {
    if (!geo) return;
    let drawn;
    if (reduceMotion) drawn = geo.total;
    else {
      const u = Math.min(1, (now - introStart) / 2600);
      introLen = geo.heroLen * easeOut(u);
      drawn = Math.max(introLen, drawnFor(scrollY + innerHeight * 0.78));
      if (u < 1) requestAnimationFrame(frame);
    }
    const off = geo.total - drawn;
    dayP.style.strokeDashoffset = off; nightP.style.strokeDashoffset = off;
    const reach = drawn >= geo.junctionLen - 1;
    if (reach && !loopShown) { loopShown = true; runLoop(); }
    if (!reach && loopShown) { loopShown = false; loopP.style.transition = 'none'; loopP.style.strokeDashoffset = geo.loopLen + 1; }
    dot.classList.toggle('on', drawn >= geo.total - 2);
  }
  function runLoop() {
    if (reduceMotion) { loopP.style.strokeDashoffset = 0; return; }
    loopP.style.transition = 'none'; loopP.style.strokeDashoffset = geo.loopLen + 1;
    loopP.getBoundingClientRect();
    loopP.style.transition = 'stroke-dashoffset 1.9s cubic-bezier(.16,1,.3,1)';
    loopP.style.strokeDashoffset = 0;
  }
  let pending = false, relap = false;
  function schedule(lap) {
    if (lap) relap = true;
    if (pending) return; pending = true;
    requestAnimationFrame(() => {
      pending = false; build(); if (!geo) return;
      if (relap && loopShown) runLoop(); else if (!loopShown) loopP.style.strokeDashoffset = geo.loopLen + 1;
      relap = false; frame(performance.now());
    });
  }
  addEventListener('scroll', () => { if (geo) frame(performance.now()); }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => schedule(), 120); });
  new ResizeObserver(() => schedule()).observe(document.body);
  $$('img').forEach(im => { if (!im.complete) im.addEventListener('load', () => schedule(), { once: true }); });
  if (document.fonts) document.fonts.ready.then(() => schedule());

  /* ================= start ================= */
  $$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));
  applyLang(lang);
  if (picker) setStage(current, false);
  // order page: a choice made on another page arrives in the URL; a quote arrives through sessionStorage
  if (form) {
    const qs = new URLSearchParams(location.search);
    if (qs.get('kind')) preset(qs.get('kind'), qs.get('item'));
    const fromQuote = qs.get('from') === 'quote' && sessionStorage.getItem('shiro-quote');
    if (fromQuote) { $('#f-place').value = fromQuote; const n = $('#q-from'); if (n) n.hidden = false; }
  }
  schedule();
  // the hero carries the wordmark: the bar shows only the mark while it is in view
  const bar = $('.bar');
  if ($('.hero .wordmark') && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => bar.classList.toggle('in-hero', e.isIntersecting), { rootMargin: '-80px 0px 0px 0px', threshold: 0 }).observe($('.hero .wordmark'));
})();
