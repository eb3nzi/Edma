// Edma menu. Edit names, prices and descriptions here, nothing else is needed.
//   p     one price in SAR
//   opts  choices that change the price: {l: Arabic label, en: English label, p: price}
//   temps second choice, hot or iced. Each option then has two prices: p:[hot, iced]
//   fresh shows the "new" tag
//   sample marks a picture that is illustrative until Edma photographs the item
'use strict';
const sections = [
  {key:'hot', ar:'المشروبات الساخنة', en:'Hot beverages', items:[
    {cup:'espresso', ar:'إسبريسو', en:'Espresso', opts:[{l:'سنقل',en:'Single',p:9},{l:'دبل شوت',en:'Double',p:11}],
      about:['جرعة قهوة مركّزة بقوام غني وطبقة كريما ذهبية.','An intense shot of espresso with a golden layer of crema.']},
    {cup:'italian', ar:'إيطالي', en:'Italian Coffee', p:15, fresh:true, sample:true,
      about:['قهوة على الطريقة الإيطالية بنكهة غنية وقوام واضح.','Coffee the Italian way, rich and full in body.']},
    {cup:'americano', ar:'أمريكانو', en:'Americano', p:12,
      about:['إسبريسو مع ماء ساخن لمذاق أخف.','Espresso softened with hot water.']},
    {cup:'cortado', ar:'كورتادو', en:'Cortado', p:12,
      about:['توازن بين نكهة الإسبريسو والحليب الدافئ.','A short, balanced blend of espresso and warm milk.']},
    {cup:'macchiato', ar:'ماكياتو', en:'Espresso Macchiato', p:11,
      about:['إسبريسو تعلوه لمسة من رغوة الحليب.','An espresso marked with a spoonful of milk foam.']},
    {cup:'today', ar:'قهوة اليوم الحارة', en:'Hot Coffee of the Day', p:10,
      about:['قهوتنا المختارة لليوم، تُقدَّم حارّة.','Our daily coffee selection, served hot.']},
    {cup:'turkish', ar:'قهوة تركية', en:'Turkish Coffee', p:9, note:['سفري','Takeaway'], fresh:true,
      about:['قهوة تركية تُغلى على مهل بوجه كثيف.','Turkish coffee, brewed slowly under a thick foam.']}
  ]},
  {key:'milk', ar:'مشروبات الحليب', en:'Milk beverages', items:[
    {cup:'latte', ar:'لاتيه', en:'Latte', p:15,
      about:['إسبريسو مع حليب مبخّر وطبقة خفيفة من الرغوة.','Espresso with silky steamed milk and a fine layer of foam.']},
    {cup:'cappuccino', ar:'كابتشينو', en:'Cappuccino', p:15,
      about:['إسبريسو غني مع حليب مبخّر ورغوة مخملية كثيفة.','Rich espresso with steamed milk and a thick, velvety foam.']},
    {cup:'spanishhot', ar:'سبانش لاتيه حار', en:'Hot Spanish Latte', p:15,
      about:['إسبريسو وحليب دافئ مع حلاوة الحليب المكثّف.','Espresso and warm milk sweetened with condensed milk.']},
    {cup:'mocha', ar:'هوت شوكليت بالإسبريسو', en:'Hot Chocolate with Espresso', p:15, fresh:true, sample:true,
      about:['شوكولاتة ساخنة يوقظها شوت إسبريسو.','Hot chocolate lifted by a shot of espresso.']},
    {cup:'flatwhite', ar:'فلات وايت', en:'Flat White', p:14,
      about:['إسبريسو مزدوج مع حليب ناعم الرغوة.','Double espresso with velvety microfoam.']},
    {cup:'hotchoc', ar:'هوت شوكليت', en:'Hot Chocolate', p:12, fresh:true, sample:true,
      about:['شوكولاتة ساخنة بحليب مبخّر وقوام حريري.','Hot chocolate with silky steamed milk.']}
  ]},
  {key:'drip', ar:'القهوة المقطّرة', en:'Drip coffee', items:[
    {cup:'drip', ar:'قهوة مقطّرة حارة', en:'Hot Drip Coffee', p:15,
      about:['نحضّرها على القمع، قطرة بقطرة.','Hand-poured through a filter, one drop at a time.']},
    {cup:'dripice', ar:'قهوة مقطّرة باردة', en:'Iced Drip Coffee', p:17,
      about:['قهوة مقطّرة على الثلج، صافية ومنعشة.','Drip coffee over ice, clear and refreshing.']}
  ]},
  {key:'cold', ar:'المشروبات الباردة', en:'Cold beverages', items:[
    {cup:'coldbrew', ar:'كولد برو', en:'Cold Brew', p:18,
      about:['قهوة تُستخلص على البارد ببطء.','Coffee steeped slowly in cold water.']},
    {cup:'iceamericano', ar:'أمريكانو بارد', en:'Iced Americano', p:13,
      about:['إسبريسو مع ماء بارد وثلج.','Espresso over cold water and ice.']},
    {cup:'alfredo', ar:'إسبريسو ألفريدو', en:'Espresso Alfredo', p:12,
      about:['إسبريسو بارد بطبقة رغوة خفيفة ومنعشة.','Chilled espresso finished with a light froth.']},
    {cup:'todayice', ar:'قهوة اليوم الباردة', en:'Iced Coffee of the Day', p:10,
      about:['قهوتنا المختارة لليوم على الثلج.','Our daily coffee selection over ice.']}
  ]},
  {key:'icemilk', ar:'مشروبات الحليب الباردة', en:'Iced milk beverages', items:[
    {cup:'matchavanilla', ar:'ماتشا لاتيه بالفانيلا', en:'Iced Vanilla Matcha', p:19, fresh:true, sample:true,
      about:['ماتشا وحليب بارد مع لمسة فانيلا.','Matcha and cold milk with a touch of vanilla.']},
    {cup:'matchacaramel', ar:'ماتشا لاتيه بالكراميل', en:'Iced Caramel Matcha', p:19, fresh:true, sample:true,
      about:['ماتشا وحليب بارد فوق طبقة كراميل.','Matcha and cold milk over a layer of caramel.']},
    {cup:'matcha', ar:'ماتشا لاتيه', en:'Iced Matcha Latte', p:17,
      about:['ماتشا مع حليب بارد وثلج.','Matcha with cold milk and ice.']},
    {cup:'icespanish', ar:'سبانش لاتيه بارد', en:'Iced Spanish Latte', p:15,
      about:['حليب مكثّف وحليب بارد مع إسبريسو فوق الثلج.','Condensed milk, cold milk and espresso over ice.']},
    {cup:'icelatte', ar:'لاتيه بارد', en:'Iced Latte', p:14,
      about:['حليب بارد وإسبريسو فوق الثلج.','Cold milk and espresso poured over ice.']}
  ]},
  {key:'fresh', ar:'المنعشات', en:'Refreshers', items:[
    {cup:'mojito', ar:'موهيتو', en:'Mojito', p:13,
      about:['انتعاش الليمون والنعناع مع الثلج.','A bright mix of lime, mint and ice.']},
    {cup:'icetea', ar:'آيس تي', en:'Iced Tea', p:13,
      about:['شاي بارد بنكهة خفيفة ومنعشة.','An easy, refreshing iced tea.']},
    {cup:'roselle', ar:'كركديه بارد', en:'Iced Hibiscus', opts:[{l:'وسط',en:'Medium',p:11},{l:'كبير',en:'Large',p:13}],
      about:['كركديه مثلّج بلون الياقوت وحموضة لطيفة.','Ruby red hibiscus with a gentle tang.']}
  ]},
  {key:'sweets', ar:'الحلويات', en:'Desserts', items:[
    {cup:'kinder', ar:'كرانشي كيندر', en:'Crunchy Kinder', p:24, fresh:true,
      about:['كيك شوكولاتة بصوصين ورقائق مقرمشة على الوجه.','Chocolate cake with two sauces and crisp flakes on top.']},
    {cup:'london', ar:'كيكة لندن', en:'London Cake', p:22,
      about:['طبقات كيك شوكولاتة بينها كريمة وكراميل.','Chocolate cake layered with cream and caramel.']},
    {cup:'caramelripple', ar:'كراميل ريبل دارك', en:'Dark Caramel Ripple', p:22,
      about:['كيك شوكولاتة داكنة بقلب كراميل وبرش شوكولاتة.','Dark chocolate cake with a caramel heart and shavings.']},
    {cup:'raspberry', ar:'راز بيري', en:'Raspberry', p:22,
      about:['توت العليق تحت طبقة شوكولاتة غنية.','Raspberry beneath a rich layer of chocolate.']},
    {cup:'madriddate', ar:'مدريد تمر وسمح', en:'Madrid Date & Samh', p:22,
      about:['تشيزكيك مدريد بنكهة التمر والسمح.','Madrid cheesecake with dates and samh.']},
    {cup:'madrid', ar:'تشيزكيك مدريد', en:'Madrid Cheesecake', p:19,
      about:['وجه محمّر وقلب كريمي ينساب مع أول لقمة.','A browned top and a soft, creamy center.']},
    {cup:'blackforest', ar:'كيكة بلاك فورست', en:'Black Forest Cake', p:18,
      about:['كيك شوكولاتة وكريمة بيضاء وبرش شوكولاتة.','Chocolate cake, white cream and chocolate curls.']},
    {cup:'pecan', ar:'تشيزكيك البيكان', en:'Pecan Cheesecake', p:18,
      about:['تشيزكيك كريمي تغطيه طبقة بيكان.','Creamy cheesecake under a pecan topping.']},
    {cup:'blueberry', ar:'تشيزكيك التوت الأزرق', en:'Blueberry Cheesecake', p:18,
      about:['حلاوة التشيزكيك مع حموضة التوت الأزرق.','Cheesecake with a tart blueberry topping.']},
    {cup:'mango', ar:'ترايفل مانجو', en:'Mango Trifle', p:16,
      about:['طبقات مانجو وكريمة تُؤكل بالملعقة.','Layers of mango and cream, eaten with a spoon.']},
    {cup:'scoop', ar:'سكوب كوكيز', en:'Cookie Scoop', p:16,
      about:['كوكيز في كأس معدني يعلوه فتات مقرمش.','Cookie served in a steel coupe with a crisp topping.']},
    {cup:'cookie', ar:'كوكيز', en:'Cookie', p:12,
      about:['أطراف مقرمشة ووسط طري بقطع الشوكولاتة.','Crisp edges, a soft center and chocolate pieces.']},
    {cup:'magicbar', ar:'ماجيك بار', en:'Magic Bar', p:10,
      about:['قاعدة غنية بوجه مكرمل ومقرمش.','A rich base with a crisp, caramelized top.']},
    {cup:'crunchy', ar:'كرانشي شوكليت', en:'Crunchy Chocolate', p:15, note:['3 قطع','3 pieces'],
      about:['ثلاث حبات شوكولاتة مقرمشة.','Three crunchy chocolate bites.']},
    {cup:'crunchybox', ar:'بوكس كرانشي شوكليت', en:'Crunchy Chocolate Box', p:50, note:['12 قطعة','12 pieces'],
      about:['علبة إدما الكحلية، هدية جاهزة للجمعات.','The navy Edma box, ready to gift or share.']}
  ]},
  {key:'box', ar:'بوكسات إدما', en:'Edma boxes', items:[
    {cup:'box', ar:'بوكس قهوة', en:'Coffee Box', opts:[{l:'1 لتر',en:'1 L',p:35},{l:'2 لتر',en:'2 L',p:65}],
      about:['قهوة إدما بحجم يكفي جمعتكم.','Edma coffee in a size made for sharing.']},
    {cup:'boxcocoa', ar:'بوكس هوت شوكليت', en:'Hot Chocolate Box', opts:[{l:'1 لتر',en:'1 L',p:45},{l:'2 لتر',en:'2 L',p:85}],
      about:['شوكولاتة ساخنة تكفي الجميع.','Hot chocolate for the whole group.']},
    {cup:'boxhibiscus', ar:'بوكس كركديه', en:'Hibiscus Box', opts:[{l:'1 لتر',en:'1 L',p:40},{l:'2 لتر',en:'2 L',p:80}],
      about:['كركديه بلون الياقوت لجلستكم.','Ruby red hibiscus for your gathering.']}
  ]},
  {key:'thermos', ar:'تعبئة الترامس', en:'Thermos refills', items:[
    {cup:'thermos', ar:'تعبئة ترمس قهوة', en:'Coffee Thermos Refill', sample:true,
      temps:[['حارة','Hot'],['باردة','Iced']],
      opts:[{l:'1 لتر',en:'1 L',p:[30,30]},{l:'2 لتر',en:'2 L',p:[55,55]},{l:'2.5 لتر',en:'2.5 L',p:[70,75]},{l:'5 لتر',en:'5 L',p:[135,140]}],
      about:['جيب ترمسك ونعبّيه لك بقهوة إدما.','Bring your thermos and we fill it with Edma coffee.']}
  ]}
];
// The six tabs. Each one opens the sections it lists.
const groups = [
  {key:'hot', ar:'الساخنة', en:'Hot', short:'Hot', of:['hot','milk']},
  {key:'cold', ar:'الباردة', en:'Cold', short:'Cold', of:['cold','icemilk','fresh']},
  {key:'drip', ar:'المقطّرة', en:'Drip coffee', short:'Drip', of:['drip']},
  {key:'sweets', ar:'الحلويات', en:'Desserts', short:'Sweets', of:['sweets']},
  {key:'box', ar:'البوكسات', en:'Boxes', short:'Boxes', of:['box']},
  {key:'thermos', ar:'الترامس', en:'Thermos', short:'Thermos', of:['thermos']}
];
// A dessert that goes well with each drink family, and a drink for a tray of desserts only.
const pairs = {hot:'caramelripple', milk:'madrid', drip:'madriddate', cold:'cookie', icemilk:'pecan', fresh:'blueberry', sweets:'latte'};

// "محتار؟ نختار لك": what the helper offers for each answer.
const advice={
  hot:{strong:['turkish','espresso','drip','today','americano','macchiato','italian'],milk:['flatwhite','spanishhot','cappuccino','latte','cortado','mocha'],none:['hotchoc']},
  cold:{strong:['coldbrew','dripice','iceamericano','alfredo','todayice'],milk:['icespanish','icelatte'],none:['matchacaramel','mojito','matcha','roselle','matchavanilla','icetea']},
  sweet:{chocolate:['kinder','caramelripple','london','blackforest','raspberry','crunchy'],cheese:['madrid','pecan','madriddate','blueberry'],light:['magicbar','cookie','mango','scoop']}
};
// Other words guests search with.
const alsoCalled={
  americano:'سوداء امريكي',iceamericano:'سوداء امريكي ايس',coldbrew:'سوداء ايس',drip:'سوداء فلتر v60 في60 مقطره',dripice:'سوداء فلتر v60 في60 ايس مقطره',today:'سوداء فلتر',todayice:'سوداء فلتر ايس',
  mocha:'موكا mocha شوكولاته كاكاو',hotchoc:'شوكولاته كاكاو cocoa',spanishhot:'سبانيش اسباني',icespanish:'سبانيش اسباني ايس',icelatte:'ايس لاتيه',macchiato:'مكيات',icetea:'شاي ايس tea',mojito:'موهيتو نعناع ليمون',
  roselle:'كركديه hibiscus',matcha:'ماتشا ايس',thermos:'ترمس ترامس',crunchybox:'هديه',kinder:'كندر kinder شوكولاته',boxcocoa:'شوكولاته'
};

/* Where each drink sits in its photo, in pixels of the 1254 px picture.
   top: liquid surface, bed: the ground coffee in the filter, where the water lands, obj: circle around the product, so that only the table around it moves with the light,
   fold: below 1 the table beyond the right edge is stretched and not mirrored, so that a handle near the edge never shows twice.
   art: the drawing a barista pours, on the surface given in [x, y, radius x, radius y], with milk of this colour. */
const cupOf = (x,y,rx,ry,more) => ({top:[x,y,rx,ry], obj:[624,600,470], ...more});
const glassOf = (...top) => ({top, obj:[630,620,470], ice:true});
const drawing = (art,surface,milk,more) => ({art,surface,milk,...more});
const places = {
  espresso:cupOf(622,599,212,211),
  italian:cupOf(619,590,222,220),
  americano:cupOf(619,590,222,220),
  macchiato:cupOf(625,591,234,230,drawing('dot',[625,590,230,226],'#f7f1e6')),
  latte:cupOf(624,586,242,240,drawing('tulip',[624,587.5,240,240],'#f1e8da')),
  cappuccino:cupOf(625,588,243,241,drawing('rosetta',[624.5,587.5,239,239],'#f6ecdc')),
  flatwhite:cupOf(624,586,242,240,drawing('heart',[624,588,240,240],'#f1e8da')),
  hotchoc:cupOf(624,586,242,240,drawing('tulip',[624,587.5,240,240],'#eadccb')),
  mocha:cupOf(625,588,243,241,drawing('rosetta',[624.5,587.5,239,239],'#f1e4d2')),
  cortado:{top:[624,396,224,124], obj:[630,620,470], ...drawing('heart',[624,396,226,126],'#f8f1e6',{view:'side',scale:160,tail:.46})},
  spanishhot:{top:[636,330,262,122], obj:[630,620,470]},
  today:{top:[628,450,250,143], obj:[630,650,440]},
  turkish:{top:[641,440,206,176], obj:[640,610,500]},
  drip:{top:[624,815,262,80], bed:[630,266,200,62], obj:[640,620,500], fold:.35},
  dripice:glassOf(626,362,278,131),
  iceamericano:glassOf(626,362,278,131),
  todayice:glassOf(626,362,278,131),
  coldbrew:glassOf(633,438,281,155),
  alfredo:glassOf(627,436,267,136),
  icelatte:glassOf(626,356,277,126),
  icespanish:glassOf(626,346,277,131),
  matcha:glassOf(626,347,277,133),
  matchavanilla:glassOf(626,347,277,133),
  matchacaramel:glassOf(626,347,277,133),
  mojito:glassOf(627,371,281,124),
  icetea:glassOf(626,352,278,122),
  roselle:glassOf(626,355,279,135)
};
/* What is inside. Shown when the guest presses "وش داخلها؟".
   layers: a cup seen from the side, from the bottom up: [Arabic, English, colour, rough share, how softly it meets the layer below (0 for foam)].
   parts: what the photo of a glass shows: [Arabic, English, height in the photo, and how far across when it is not the glass wall]. */
const espressoTone='#37190a',cremaTone='#c17a33',milkTone='#edd6b6',foamTone='#f8efe1',chocolateTone='#3b1a0e';
const layers={
  espresso:[['إسبريسو','Espresso',espressoTone,.80,.2],['كريما ذهبية','Golden crema',cremaTone,.20,.05]],
  americano:[['ماء ساخن','Hot water','#5a2c12',.62,.2],['إسبريسو','Espresso',espressoTone,.38,.42]],
  macchiato:[['إسبريسو','Espresso',espressoTone,.74,.2],['رغوة الحليب','Milk foam',foamTone,.26,0]],
  latte:[['إسبريسو','Espresso','#3f1c0a',.24,.2],['حليب مبخّر','Steamed milk',milkTone,.63,.34],['رغوة خفيفة','Thin foam',foamTone,.13,0]],
  cappuccino:[['إسبريسو','Espresso','#3f1c0a',.28,.2],['حليب مبخّر','Steamed milk',milkTone,.36,.30],['رغوة كثيفة','Thick foam',foamTone,.36,0]],
  flatwhite:[['إسبريسو مزدوج','Double espresso','#3f1c0a',.36,.2],['حليب مبخّر','Steamed milk',milkTone,.55,.34],['رغوة ناعمة','Microfoam',foamTone,.09,0]],
  hotchoc:[['شوكولاتة','Chocolate',chocolateTone,.34,.2],['حليب مبخّر','Steamed milk','#ecd6bd',.52,.38],['رغوة','Foam',foamTone,.14,0]],
  mocha:[['شوكولاتة','Chocolate',chocolateTone,.24,.2],['إسبريسو','Espresso','#7b4018',.22,.14],['حليب مبخّر','Steamed milk',milkTone,.41,.30],['رغوة','Foam',foamTone,.13,0]],
  turkish:[['البن بعد ما يركد','Settled coffee','#1f0f07',.15,.1],['قهوة تركية','Turkish coffee','#4a2410',.67,.14],['الوجه','Thick foam','#a8703c',.18,0]]
};
const parts={
  cortado:[['إسبريسو وحليب دافئ','Espresso and warm milk',745,.645],['رغوة ناعمة','Fine foam',545,.690]],
  spanishhot:[['حليب مكثّف','Condensed milk',870],['حليب','Milk',752],['إسبريسو','Espresso',560],['رغوة الحليب','Milk foam',470]],
  drip:[['بن مطحون','Ground coffee',300,.555],['قمع وفلتر','Dripper and filter',330,.655],['قهوة مقطّرة','Drip coffee',850,.70]],
  dripice:[['ثلج','Ice',330],['قهوة مقطّرة','Drip coffee',690]],
  todayice:[['ثلج','Ice',330],['قهوة اليوم','Coffee of the day',690]],
  coldbrew:[['ثلج','Ice',372,.735],['قهوة على البارد','Cold-steeped coffee',720,.725]],
  iceamericano:[['ثلج','Ice',330],['إسبريسو وماء بارد','Espresso and cold water',690]],
  alfredo:[['رغوة القهوة','Coffee froth',545],['إسبريسو بارد','Chilled espresso',790]],
  icelatte:[['ثلج','Ice',330],['إسبريسو','Espresso',520],['حليب بارد','Cold milk',860]],
  icespanish:[['ثلج','Ice',330],['إسبريسو','Espresso',560],['حليب بارد','Cold milk',735],['حليب مكثّف','Condensed milk',880]],
  matcha:[['ثلج','Ice',330],['ماتشا','Matcha',520],['حليب بارد','Cold milk',860]],
  matchavanilla:[['ثلج','Ice',330],['ماتشا','Matcha',520],['حليب بارد','Cold milk',745],['فانيلا','Vanilla',885]],
  matchacaramel:[['ثلج','Ice',330],['ماتشا','Matcha',520],['حليب بارد','Cold milk',745],['كراميل','Caramel',890]],
  mojito:[['نعناع','Mint',330,.68],['ليمون','Lime',560],['ثلج','Ice',790]],
  icetea:[['ثلج','Ice',345],['شاي بارد','Iced tea',700]],
  roselle:[['ثلج','Ice',330],['كركديه','Hibiscus',690]]
};
// Where a still product sits.
const stills = {scoop:[610,620,360], mango:[610,610,390], crunchybox:[628,640,560], thermos:[650,640,500], box:[645,650,505], boxcocoa:[645,650,505], boxhibiscus:[645,650,505]};
