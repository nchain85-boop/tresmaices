// Menu, prices and every word on the site. Prices are in pence.
const CORN = {
  white: { zh: '白玉米', en: 'White', note: { zh: '清甜，最百搭', en: 'Mild and sweet. Goes with everything' } },
  blue: { zh: '蓝玉米', en: 'Blue', note: { zh: '带一点坚果香', en: 'A little nutty' } },
  red: { zh: '红玉米', en: 'Red', note: { zh: '味道更厚实', en: 'Deeper and earthier' } }
};
const HEAT = [
  { zh: '不要辣酱', en: 'No salsa' }, { zh: '微辣', en: 'Mild salsa' }, { zh: '中辣', en: 'Medium salsa' }, { zh: '特辣', en: 'Hot salsa' }
];
const ALLERGENS = {
  gluten: { zh: '麸质', en: 'gluten' }, milk: { zh: '牛奶', en: 'milk' }, egg: { zh: '鸡蛋', en: 'egg' }, fish: { zh: '鱼', en: 'fish' },
  nuts: { zh: '坚果', en: 'nuts' }, sesame: { zh: '芝麻', en: 'sesame' }, mustard: { zh: '芥末', en: 'mustard' }
};
const SECTIONS = [
  { id: 'tacos', es: 'Tacos', zh: '塔可', note: { zh: '每份三个。饼是店里现压现烤的，先选玉米。', en: 'Three to a plate, on tortillas pressed and cooked here. Choose your corn first.' } },
  { id: 'antojitos', es: 'Antojitos', zh: '小食', note: { zh: '适合放在桌子中间，大家一起吃。', en: 'Small plates for the middle of the table.' } },
  { id: 'fuerte', es: 'Plato fuerte', zh: '主菜', note: { zh: '每天只熬一锅，卖完就没有了。', en: 'We make one pot a day. When it\u2019s gone, it\u2019s gone.' } },
  { id: 'postres', es: 'Postres', zh: '甜品', note: { zh: '', en: '' } },
  { id: 'aguas', es: 'Aguas frescas', zh: '冷饮', note: { zh: '每天早上现做，不含酒精。', en: 'Made each morning. No alcohol.' } }
];
const MENU = [
  { id: 'pastor', sec: 'tacos', p: 950, size: 1, taco: true, has: [], es: 'Al pastor', zh: '菠萝烤肉塔可', d: { zh: '墨西哥城的经典。辣椒酱腌过的猪肉边转边烤，配菠萝、洋葱和香菜。', en: 'A Mexico City classic. Chilli-marinated pork from the spit, with pineapple, onion and coriander.' } },
  { id: 'cochinita', sec: 'tacos', p: 950, size: 1, taco: true, has: [], es: 'Cochinita pibil', zh: '尤卡坦慢烤猪肉塔可', d: { zh: '猪肉用胭脂树籽和酸橙腌过，裹上蕉叶慢烤，再配粉色腌洋葱。', en: 'Yucatán pork marinated in achiote and sour orange, slow-cooked in banana leaf, with pink pickled onion.' } },
  { id: 'rajas', sec: 'tacos', p: 850, size: 1, taco: true, veg: 'V', has: ['milk'], es: 'Rajas con crema', zh: '奶油烤椒塔可', d: { zh: '烤过的波布拉诺辣椒切成条，加玉米粒和奶油，撒上鲜奶酪。', en: 'Strips of roasted poblano pepper with sweetcorn, cream and fresh cheese.' } },
  { id: 'baja', sec: 'tacos', p: 1000, size: 1, taco: true, has: ['gluten', 'fish', 'milk', 'egg', 'mustard'], es: 'Pescado estilo Baja', zh: '下加州炸鱼塔可', d: { zh: '裹面糊炸到酥脆的白鱼，配卷心菜丝和烟熏辣椒蛋黄酱。', en: 'Crisp battered white fish with shredded cabbage and chipotle mayonnaise, as in Baja California.' } },
  { id: 'guac', sec: 'antojitos', p: 800, size: 1, veg: 'VG', has: [], es: 'Guacamole', zh: '石臼鳄梨酱', d: { zh: '点单后现捣，用石臼上桌，配三种颜色的玉米片。', en: 'Pounded to order and served in the stone bowl, with chips in all three corns.' } },
  { id: 'tinga', sec: 'antojitos', p: 800, size: 1, has: ['milk'], es: 'Tostada de tinga', zh: '烟熏辣椒鸡丝脆饼', d: { zh: '整张脆玉米饼，铺上番茄和烟熏辣椒煮的鸡丝，加鳄梨和奶油。', en: 'A whole crisp tortilla with chicken stewed in tomato and chipotle, avocado and cream.' } },
  { id: 'sope', sec: 'antojitos', p: 700, size: 1, veg: 'V', has: ['milk'], es: 'Sopes de frijol', zh: '黑豆厚玉米饼', d: { zh: '捏出边的厚玉米饼，填满黑豆泥，配樱桃萝卜和鲜奶酪。', en: 'Thick corn cakes with a pinched rim, filled with black beans, radish and fresh cheese.' } },
  { id: 'esquites', sec: 'antojitos', p: 600, size: .74, veg: 'V', has: ['milk', 'egg', 'mustard'], es: 'Esquites', zh: '青柠辣椒玉米粒', d: { zh: '墨西哥街头小吃：热玉米粒拌蛋黄酱、奶酪、辣椒粉和青柠。', en: 'A street snack of hot corn kernels with mayonnaise, cheese, chilli and lime.' } },
  { id: 'mole', sec: 'fuerte', p: 1700, size: 1.08, has: ['nuts', 'sesame', 'gluten'], es: 'Mole negro con pollo', zh: '瓦哈卡黑酱鸡', d: { zh: '瓦哈卡的黑色酱汁，用几种干辣椒、坚果、芝麻、香料和一点黑巧克力慢慢熬成，淋在鸡肉上，配米饭。', en: 'Oaxaca\u2019s black sauce: dried chillies, nuts, sesame, spices and a little dark chocolate, cooked slowly and poured over chicken, with rice.' } },
  { id: 'churros', sec: 'postres', p: 700, size: .92, veg: 'V', has: ['gluten', 'milk', 'egg'], es: 'Churros con cajeta', zh: '吉事果配羊奶焦糖', d: { zh: '现炸，裹肉桂糖，蘸山羊奶熬的焦糖。', en: 'Fried to order, rolled in cinnamon sugar, with goat\u2019s milk caramel for dipping.' } },
  { id: 'flan', sec: 'postres', p: 650, size: .86, veg: 'V', has: ['milk', 'egg'], es: 'Flan', zh: '焦糖布丁', d: { zh: '鸡蛋和牛奶做的凉布丁，浇深色焦糖。', en: 'Cold set custard under dark caramel.' } },
  { id: 'jamaica', sec: 'aguas', p: 400, size: .5, veg: 'VG', has: [], es: 'Agua de jamaica', zh: '洛神花冰饮', d: { zh: '洛神花泡的，酸酸甜甜。', en: 'Hibiscus flowers, sharp and a little sweet.' } },
  { id: 'horchata', sec: 'aguas', p: 400, size: .5, veg: 'VG', has: [], es: 'Horchata', zh: '肉桂米浆', d: { zh: '大米和肉桂做的，不加牛奶。', en: 'Rice and cinnamon. No dairy.' } }
];
// Two invented tickets so the kitchen screen has something to compare with.
const SAMPLE = [
  { id: 'a', table: 3, ago: 9, status: 1, avoid: ['nuts'], lines: [{ dish: 'baja', corn: 'white', heat: 1, qty: 1, who: 1 }, { dish: 'guac', qty: 1, who: 0 }, { dish: 'horchata', qty: 2, who: 0 }] },
  { id: 'b', table: 11, ago: 3, status: 0, avoid: [], lines: [{ dish: 'mole', qty: 2, who: 0 }, { dish: 'jamaica', qty: 2, who: 0 }] }
];
const T = {
  concept: ['概念作品：三色玉米是虚构的餐厅，点单和付款都是演示。', 'Concept work: Tres Maíces is an invented restaurant. Orders and payments are a demo.'],
  skip: ['跳到菜单', 'Skip to the menu'], kitchen: ['看厨房屏幕', 'See the kitchen'], back: ['回到菜单', 'Back to the menu'], langBtn: ['English', '中文'],
  h1: ['三种玉米，一张桌子。', 'Three corns, one table.'], lead: ['用手机点菜，整桌的菜都看得见，一点发送，厨房就收到。', 'Order from your phone and watch the table fill up. Press send and the kitchen has it.'],
  tableNo: ['{n} 号桌', 'Table {n}'], howMany: ['几位用餐？', 'How many of you?'], fewer: ['减少一位', 'One fewer'], more: ['增加一位', 'One more'], seeMenu: ['看菜单', 'See the menu'],
  seat: ['{n} 号位', 'Seat {n}'], share: ['大家分', 'To share'], shareTag: ['分', 'All'],
  filter: ['忌口', 'Diet'], filterT: ['有什么不能吃？', 'Anything you can\u2019t eat?'], filterP: ['含有这些的菜会标出来，厨房的单子上也会写明。', 'We\u2019ll mark the dishes that contain it, and print it on your kitchen ticket.'],
  veg: ['只看素食', 'Vegetarian only'], kitchenWarn: ['所有菜都在同一个厨房做，无法保证完全不含过敏原。过敏的话，点单前请告诉服务员。', 'Everything is cooked in one kitchen, so we can\u2019t promise any dish is free from an allergen. If you have an allergy, tell a member of staff before you order.'],
  done: ['好了', 'Done'], clear: ['清除', 'Clear'], close: ['关闭', 'Close'],
  contains: ['含{x}', 'Contains {x}'], noAll: ['配料里没有我们列出的七种过敏原。', 'None of the seven allergens we list are in the recipe.'], notVeg: ['不是素食', 'Not vegetarian'], V: ['素食', 'Vegetarian'], VG: ['纯素', 'Vegan'],
  add: ['加菜', 'Add'], sold: ['今天卖完了', 'Sold out today'], whichCorn: ['选玉米', 'Which corn?'], heat: ['辣酱另放', 'Salsa on the side'], who: ['谁的？', 'Who\u2019s it for?'], qty: ['几份？', 'How many?'], less1: ['少一份', 'One less'], more1: ['多一份', 'One more'],
  note: ['给厨房留言（可不填）', 'Note for the kitchen (optional)'], addTable: ['放上桌', 'Put it on the table'], warnAvoid: ['你说过不能吃{x}，这道菜里有。', 'You told us you can\u2019t eat {x}, and this has it in.'],
  yourTable: ['你们的桌子', 'Your table'], empty: ['桌上还没有菜。加一道试试。', 'Nothing on the table yet. Add a dish and it\u2019ll appear here.'], orderFor: ['给谁点', 'Ordering for'],
  notSent: ['还没发给厨房', 'Not sent yet'], send: ['发给厨房', 'Send to the kitchen'], round: ['第 {n} 单', 'Order {n}'], st: [['厨房收到了', '正在做', '上菜了'], ['The kitchen has it', 'Being cooked', 'Served']],
  call: ['叫服务员', 'Call someone over'], called: ['服务员马上来', 'Someone\u2019s on their way'], bill: ['买单', 'Get the bill'], viewTable: ['看桌子', 'See the table'], dishes: ['{n} 道', '{n} on the table'],
  remove: ['删除', 'Remove'], sent: ['厨房收到了。', 'The kitchen has your order.'], added: ['{x}放上桌了。', '{x} is on the table.'], soldLine: ['刚刚卖完，请删除', 'Just sold out. Please remove it'], soldSend: ['有菜刚卖完，删掉后再发送。', 'Something just sold out. Remove it, then send.'],
  sendFirst: ['还有菜没发给厨房。先发送或删除，再买单。', 'Some dishes haven\u2019t been sent. Send or remove them before the bill.'], nothing: ['还没有点菜。', 'You haven\u2019t ordered anything yet.'], paying: ['正在买单，要加菜请叫服务员。', 'The bill is being paid. Call someone over to add more.'],
  billT: ['怎么付？', 'How would you like to pay?'], modes: [['一起付', '平分', '各付各的'], ['All together', 'Split evenly', 'By seat']], service: ['加 10% 服务费（自愿）', 'Add 10% service (optional)'], shareNote: ['大家分的菜由每位平摊。', 'Shared dishes are divided between everyone.'],
  total: ['合计', 'Total'], pay: ['付 {x}', 'Pay {x}'], paid: ['已付', 'Paid'], person: ['第 {n} 位', 'Person {n}'], whole: ['整桌', 'The whole table'], test: ['演示付款，不用填卡号，也不会收钱。', 'Demo payment. No card needed and nothing is charged.'], left: ['还差 {x}', '{x} to go'],
  thanks: ['付好了，谢谢！', 'All paid. Thank you!'], thanksP: ['桌子收拾好了，可以重新开始。', 'Clear the table to start again.'], fresh: ['收拾桌子', 'Clear the table'],
  cornT: ['玉米怎么变成饼', 'From corn to tortilla'], cornP: [[['煮', '干玉米加水和一点食用石灰煮，再泡一夜，外皮就松了。这一步叫 nixtamal。'], ['磨', '洗干净，磨成湿面团，叫 masa。颜色就是玉米本来的颜色。'], ['烤', '压成薄饼，放在热铁板（comal）上，每面烤不到一分钟。']], [['Cook', 'Dried corn is simmered in water with a little food-grade lime, then left overnight to loosen the skins. That\u2019s nixtamal.'], ['Grind', 'It\u2019s rinsed and ground into a wet dough called masa. The colour is the corn\u2019s own.'], ['Toast', 'Pressed thin, then cooked on a hot plate, the comal, for under a minute a side.']]],
  cornAlt: ['白、蓝、红三种玉米饼', 'White, blue and red corn tortillas'],
  kT: ['厨房', 'Kitchen'], kLead: ['客人点单后，单子会出现在这里。在另一个标签页打开菜单，可以看到两边同步。', 'Orders land here as guests send them. Open the menu in another tab to watch both sides update.'], kNone: ['还没有新单。去菜单点几道菜试试。', 'No orders from your table yet. Go to the menu and send one.'], kNext: [['开始做', '上菜', ''], ['Start cooking', 'Served', '']], kAllergy: ['过敏或忌口：{x}', 'Allergy or diet: {x}'], kHas: ['注意，含{x}', 'Check: contains {x}'], kSample: ['示例', 'Sample'], kSold: ['今天卖完了吗？', 'Sold out?'], kSoldP: ['关掉的菜会马上在菜单上显示卖完。', 'Turn a dish off and the menu shows it as sold out straight away.'], kCall: ['{n} 号桌叫服务员', 'Table {n} is asking for someone'], kGone: ['过去了', 'On my way'], kDone: ['已上菜', 'Served'], on: ['有', 'On'], off: ['卖完', 'Sold out'], minAgo: ['{n} 分钟前', '{n} min ago'],
  credit: ['概念作品，由 Tidewright 设计和开发。菜品图片是三维渲染，不是照片。', 'Concept site designed and built by Tidewright. The dishes are 3D renders, not photographs.'], reset: ['重置演示', 'Reset the demo'], title: ['三色玉米｜在桌边点菜', 'Tres Maíces: order from your table']
};
