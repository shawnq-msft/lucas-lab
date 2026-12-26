// Original bilingual lessons. In editorial rows, the first option is the key.
// Choice order is mixed when building the cards, never when changing questions.
const PETContent = (() => {
  const lessons = [], items = {};
  const papers = {
    D:{title:'入门诊断',minutes:0,ids:[]},
    A:{title:'专项测评 A 卷',minutes:25,ids:[]},
    B:{title:'专项测评 B 卷',minutes:25,ids:[]}
  };
  function add(id, topic, [stem, key, why], extra = {}) {
    const opts = key.split('|');
    const answers = opts[0].split('~');
    const choices = opts.length > 1 ? opts : null;
    if (choices) {
      const index = Object.keys(items).length;
      const order = [2,0,3,1,0,2,1,3,2,1,3,0,2,3,1,0,3,0,1,2,0,3,1,2,3,2,1,0,1,2,0];
      const slot = order[index % order.length] % choices.length;
      choices.splice(slot, 0, choices.shift());
    }
    items[id] = {id,topic,stem,answers,why,choices,...extra};
    return id;
  }
  function lesson(title, cue, guide, rule, examples, pitfall, transfer, rows) {
    const n=lessons.length;
    const practice=rows.slice(0,6).map((row,i)=>add(`p${n}-${i}`,n,row));
    ['D','A','B'].forEach((key,i)=>papers[key].ids.push(add(key+n,n,rows[6+i])));
    lessons.push({title,cue,guide,rule,examples,pitfall,transfer,practice});
  }

  lesson('一般现在时与现在进行时','I ride / I’m riding','是在讲平时的习惯，还是眼前这一刻？',
    '说习惯或事实，用动词原形；主语是 he、she、it 时通常加 -s。说正在进行或暂时的活动，用 am / is / are + 动词-ing。',[
      ['I *ride* to school every day.','我每天骑车上学。','把一周拍成一张日程表，就能看出这个习惯。'],
      ['I *am riding* home right now.','我现在正骑车回家。','想象一段正在直播的视频，动作还没结束。']],
    'know、believe、belong 等表示状态时，通常不用进行时。即使有 now，也说 I know the answer now.',
    '给笔友写两句：你平时如何上学？今天有什么不同？用 usually 和 today 串起来。',[
      ['My brother usually ___ to school with me.','walks|walk|is walk|walking','usually 表示习惯。主语 my brother 是单数第三人称，walk 加 -s。'],
      ['Quiet, please! We ___ a podcast right now.','are recording|records|recorded|recording','此刻正在录音，we 后用 are + recording。单独的 recording 缺少助动词。'],
      ['Mia ___ (watch) the news every morning.','watches','表示每天的习惯。watch 以 -ch 结尾，第三人称单数加 -es。'],
      ['I ___ what you mean now.','understand|am understanding|understands|understanding','understand 在这里是理解的状态，now 不一定表示要用进行时。'],
      ['Why ___ the twins wearing their coats indoors?','are','wearing 前缺 be。the twins 是复数，疑问句把 are 提到主语前。'],
      ['Does Lily ___ (take) the bus on Fridays?','take','第三人称单数已经体现在 Does 上，后面用动词原形 take。'],
      ['Look! A fox ___ across the playground.','is running|run|are running|running','Look! 提示动作正在发生。a fox 是单数，选 is running。'],
      ['Our science teacher ___ us every other Wednesday.','meets|meet|meeting|is meet','every other Wednesday 表示每隔一周的周三，是有规律的安排。主语 Our science teacher 是第三人称单数，一般现在时用 meets。'],
      ['This backpack ___ to my cousin, not to me.','belongs|is belonging|belong|belonging','belong to 表示所属关系，用一般现在时。backpack 是单数。']]);

  lesson('过去的动作与背景','were crossing / had crossed','故事里，哪件事正在发生，哪件事突然插了进来？',
    '用 was / were + 动词-ing 铺开当时的背景，用一般过去时交代发生的事。若强调在过去某个时点之前已经完成，用 had + 过去分词。',[
      ['We *were crossing* the bridge when it started to rain.','下起雨时，我们正在过桥。','雨开始下时，过桥还没结束。'],
      ['We *had crossed* the bridge by the time it started to rain.','等到下雨时，我们已经过了桥。','以开始下雨为参照，过桥发生得更早。']],
    '不要看到 when 就自动选过去时。先想动作先后：When I arrived, Jo was cooking. 和 Jo had cooked. 画面不同。',
    '用 While I was …, I suddenly … 开头，写下昨天发生的一件意外。',[
      ['I ___ my teeth when the lights went out.','was brushing|am brushing|brush|have brushed','灯灭是插入事件。当时正在刷牙，用 was brushing。'],
      ['Last Saturday, we ___ (go) to the lake.','went','last Saturday 是结束了的过去时间，go 的过去式是不规则的 went。'],
      ['While we were waiting, the bus finally ___.','arrived|arrives|has arrived|arrive','车到达是等待期间发生的事件，叙事用一般过去时。'],
      ['What ___ you doing at eight last night?','were','过去进行时的问句：What + were + you + doing…？'],
      ['By the time I got to the cinema, the film ___ already started.','had|has|is|was','电影在我到达影院前就开始了，过去之前用 had started。'],
      ['I did not ___ (hear) the alarm yesterday.','hear','did 已经标明过去，后面的动词不再变成 heard。'],
      ['Max ___ his bike when a dog ran out in front of him.','was riding|is riding|rides|has ridden','狗跑出来时骑车动作正在进行，过去进行时作背景。'],
      ['By the time we reached the platform, the train ___ already left.','had|is|has|was','火车离开早于我们到达车站，用 had left。'],
      ['We ___ (see) a shooting star on our camping trip last May.','saw','last May 把时间定在过去，see 的过去式是 saw，不是 seen。']]);

  lesson('现在完成时与一般过去时','I lost / I’ve lost','你在讲过去的时间，还是它和现在的联系？',
    '具体的过去时间配一般过去时；强调截至现在的经历、结果或持续状态，用 have / has + 过去分词。since 接起点，for 接时长。',[
      ['I *lost* my key yesterday.','我昨天丢了钥匙。','重点是昨天发生了什么，没说后来有没有找到。'],
      ['I *have lost* my key. I can’t get in.','我把钥匙弄丢了，现在进不了门。','第二句告诉你现在的影响；have lost 把两件事连起来。']],
    '不能说 I have lost it yesterday. 若接着追问丢失的具体时间，就用 When did you lose it?',
    '说一件你做过的事，用 I’ve … 开头。再补上具体时间，用 I … last year.',[
      ['We ___ this robot in 2022.','built|have built|build|are building','in 2022 指定过去的一年。build 的过去式是 built。'],
      ['Ella has lived here ___ she was six.','since|for|during|while','she was six 是开始居住的时间点，since 后可以接从句。'],
      ['Have you ever ___ (fly) in a helicopter?','flown','have 后用过去分词。fly、flew、flown 分别是原形、过去式和过去分词。'],
      ['Tom is still in Paris. He has ___ to France.','gone|been|went|go','has gone to 表示去了还没回来；has been to 通常表示去过并回来了。'],
      ['I have known Jo ___ nearly ten years.','for','nearly ten years 是一段时长，和 for 搭配。'],
      ['How many books ___ you read so far this term?','have|did|are|do','so far 表示截至现在。read 是过去分词，主语 you 配 have。'],
      ['My uncle has worked at the museum ___ 2019.','since|for|during|until','2019 是持续到现在的起点，填 since。for 后应跟一段时间。'],
      ['I ___ my first swimming medal two years ago.','won|have won|win|am winning','two years ago 是明确的过去时间，win 的过去式是 won。'],
      ['This is the first time I have ___ (write) a play.','written','have 后要用过去分词 written；wrote 是一般过去时。']]);

  lesson('计划、预测与将来时间','will answer / am meeting','这是刚作的决定，还是已经有了安排？',
    '临时决定常用 will + 原形，有计划或眼前有证据时常用 be going to。已约好的安排可用现在进行时。说将来的时间从句时，when、as soon as 后通常用一般现在时。',[
      ['The phone’s ringing. I *will answer* it.','电话响了，我来接吧。','听见铃声才决定去接。'],
      ['I *am meeting* Jo at four. We booked a court.','我四点要和乔见面，我们订好了球场。','有明确约定，用现在进行时说未来。']],
    'I’ll call when she arrives. 里的 when 表时间；I don’t know when she will arrive. 是间接问句，可以用 will。',
    '邀请朋友周末见面，说出已订好的活动，再用 I’ll text you as soon as … 约定联系。',[
      ['I’ll send a photo as soon as we ___ at the camp.','arrive|will arrive|arrived|arriving','as soon as 引导将来时间从句，用一般现在时 arrive。'],
      ['Look at those black clouds! It is going ___ rain.','to','眼前有乌云，be going to 后接动词原形 rain。'],
      ['“I can’t carry this box.” “I ___ help you!”','will|am going|am|going to','听到请求后主动提供帮助，will 后直接接 help。'],
      ['We are ___ (meet) our coach at six tomorrow.','meeting','已约好见面，are 后补 meeting 构成现在进行时。'],
      ['According to the timetable, the last bus ___ at nine every night.','leaves|leave|leaving|is leave','时刻表中的固定安排用一般现在时，bus 是单数。'],
      ['Please wait here until Dad ___ (come) back.','comes','until 引导时间从句，用一般现在时表示将来；Dad 后加 -s。'],
      ['I will tell Kim the news when she ___ home.','gets|will get|getting|get','when 引导将来时间从句，用一般现在时；she 后用 gets。'],
      ['We’re going ___ build a tree house this summer.','to','表示计划的 be going to 后接原形 build，不能漏掉 to。'],
      ['The match will begin as soon as the players ___ ready.','are|will be|were|being','as soon as 后用一般现在时，players 是复数，选 are。']]);

  lesson('情态动词与规则','mustn’t / don’t have to','是“不许做”，还是“可以不做”？',
    '先判断说话人的意思：must / have to 是必须，mustn’t 是禁止，don’t have to 是没有必要。should 是建议，might 表示可能。情态动词后直接接动词原形。',[
      ['You *mustn’t* bring food into the lab.','实验室禁止带食物。','这是安全规定，带进去就违反规定。'],
      ['You *don’t have to* bring lunch. We’ll provide it.','你不必带午饭，我们会提供。','没有这个必要，但没有禁止自己带。']],
    'must 没有表示过去义务的过去式。说“昨天不得不”用 had to；说“昨天不必”用 didn’t have to。',
    '替学校图书馆写两条说明：禁止做什么？什么东西可以不用带？',[
      ['The sign says “No swimming”. You ___ swim here.','mustn’t|don’t have to|might|should','No swimming 是禁止游泳；不必游和禁止游意思不同。'],
      ['Entry is free. We ___ pay anything.','don’t have to|must|should|have to','free 说明没有付款的必要，不是要求付款。'],
      ['Can Leo ___ (play) the drums?','play','can 后面直接接原形 play，不用 to，也不用 plays。'],
      ['You look tired. I think you ___ get some rest.','should|mustn’t|can’t|shouldn’t','疲劳时建议休息。should 是肯定的建议。'],
      ['Yesterday we ___ (have) to walk home because the last bus was cancelled.','had','过去的客观需要用 had to，后接 walk。'],
      ['I’m not certain. It ___ snow tonight.','might|mustn’t|has to|shouldn’t to','not certain 表示没把握，might 表示有可能。'],
      ['You ___ touch the paintings. It is strictly forbidden.','mustn’t|needn’t|don’t have to|may','strictly forbidden 是严格禁止，不能误选表示不必的 needn’t。'],
      ['The school provides helmets, so you ___ bring your own, but you can.','needn’t|mustn’t|must|can’t','but you can 表示允许。学校提供头盔，所以自己带并非必要。'],
      ['When Dad was five, he ___ already swim across the pool.','could|can|has to|will','说过去已有的能力，can 要换成 could。']]);

  lesson('主动语态与被动语态','made / was made','句子的主语是做事的人，还是受动作影响的事物？',
    '主语承受动作时，用 be + 过去分词。根据时间和单复数改变 be，过去分词不变。要交代执行者，就用 by + 人。',[
      ['Our class *made* this film.','我们班拍了这部电影。','先说创作者，用主动语态。'],
      ['This film *was made* by our class.','这部电影由我们班拍摄。','先说电影。单数、过去，所以用 was，再接 made。']],
    '别把过去式当作过去分词。The book was written in English. 不能用 was wrote。will 或 must 后用 be + 过去分词。',
    '挑一件身边的物品，用 It was made … 介绍它，再把制作者放到句首说一次。',[
      ['Our sports hall ___ in 1998.','was built|built|is building|has built','体育馆是被建造的。in 1998 提示过去，用 was built。'],
      ['The rooms are ___ (clean) every day.','cleaned','房间接受清扫。are 后需要过去分词 cleaned。'],
      ['English ___ in many countries.','is spoken|speaks|is speaking|are spoken','English 是一种语言，单数；它被使用，选 is spoken。'],
      ['All the bikes must ___ returned by six.','be','情态动词 must 后用 be 原形，be returned 表示被归还。'],
      ['These photos ___ taken by my sister yesterday.','were|was|are|have','photos 是复数，yesterday 是过去，be 要用 were。'],
      ['The story was ___ (write) by a teenager.','written','was 后用 write 的过去分词 written，不能用过去式 wrote。'],
      ['The winners will ___ announced on Friday.','be|been|being|are','will 后用原形 be，winners 是被公布的对象。'],
      ['The first email ___ (be) sent many years ago.','was','email 是单数，many years ago 指过去，填 was 构成被动。'],
      ['These tickets ___ online every spring.','are sold|is sold|sell them|have selling','票是被出售的，every spring 指常规做法，复数主语用 are sold。']]);

  lesson('动名词与不定式','doing / to do','第二个动词该变形吗？先看它前面的词。',
    'enjoy、finish、avoid、mind 后常接 -ing；hope、plan、decide、want 后接 to + 原形。介词后跟动词时一般用 -ing。少数词换结构也会换意思。',[
      ['I stopped *taking* photos.','我不再拍照了。','stop doing 表示停止正在做的事。'],
      ['I stopped *to take* a photo.','我停下来拍了一张照片。','stop to do 表示停下原来的事，目的是做另一件事。']],
    'look forward to 中的 to 是介词，所以写 I look forward to seeing you. 不能写 to see you。',
    '给英语社写两句自我介绍：I enjoy … 和 I hope …，检查第二个动词。',[
      ['We enjoy ___ stories together.','writing|to write|write|wrote','enjoy 后用动名词；write 去掉结尾 e 再加 -ing。'],
      ['Mina decided ___ join the chess club.','to','decide to do 表示决定做某事。join 是原形，前面缺 to。'],
      ['Would you mind ___ (open) the window?','opening','mind 后接动名词。Would you mind opening…? 是礼貌请求。'],
      ['We stopped ___ a drink, then continued cycling.','to buy|buy|bought|to buying','骑车途中停下来，目的是买水，用 stop to do。'],
      ['Thanks for ___ (help) me with my project.','helping','for 是介词，后面接动名词 helping。'],
      ['They hope ___ the final this year.','to reach|reaching|reach|reached','hope 后跟动词时用 to + 原形，表示希望实现的目标。'],
      ['I’m looking forward to ___ you again.','seeing|see|saw|seen','look forward to 中 to 是介词，后接 seeing。'],
      ['Have you finished ___ (read) my book?','reading','finish 后接动名词，表示做完阅读这件事。'],
      ['We agreed ___ at the library after class.','to meet|meeting|meet|met','agree to do 表示同意做某事，这里要用 to meet。']]);

  lesson('真实条件与假设','have … will / had … would','这是明天真可能发生的事，还是和现在不同的想象？',
    '真实的将来可能：If + 一般现在时，主句常用 will + 原形。想象现在或将来：If + 一般过去时，主句用 would + 原形。unless 常相当于 if … not。',[
      ['If I *have* time tomorrow, I *will help* you.','如果明天有空，我就会帮你。','有空是现实可能，if 后不用 will 表普通条件。'],
      ['If I *had* more time, I *would help* you.','要是我有更多时间，我就会帮你。','实际时间不够。这里的过去式表示假设，不是昨天。']],
    'Unless you hurry, you’ll miss the bus. 已经是“如果不赶快”，不要再加一个 don’t。',
    '假如你能在月球住一天，你会做什么？用 If I could …, I would … 回答。',[
      ['If the weather ___ fine tomorrow, we’ll go sailing.','is|will be|would be|be','真实条件句，if 后用一般现在时，weather 配 is。'],
      ['If I had wings, I ___ fly to school.','would|will|am|have','长翅膀是想象，If I had… 的结果用 would + 原形。'],
      ['Unless you ___ (leave) now, you’ll be late.','leave','unless 表示如果不。将来可能发生的条件用一般现在时。'],
      ['If I ___ you, I would apologise.','were|am|will be|have been','提出假设性的建议时，常用固定句式 If I were you。'],
      ['If it rains, we will ___ (stay) inside.','stay','will 已表达将来，后面直接接动词原形 stay。'],
      ['You can’t borrow books ___ you have a library card.','unless|so|because|but','借书的必要条件是持卡。unless you have 表示如果你没有。'],
      ['If he ___ hard this week, he’ll finish on time.','works|will work|work|worked','真实条件句的 if 部分用一般现在时，he 后用 works。'],
      ['If we lived by the sea, we ___ swim every morning.','would|will|are|have','lived 描写与现实不同的假设，结果用 would swim。'],
      ['Unless Jo ___ (run), she’ll miss the train.','runs','unless 相当于 if … not；Jo 是单数，一般现在时用 runs。']]);

  lesson('定语从句与连接词','where / which','空格在补充说明一个名词，还是连接两件事？',
    '修饰人用 who，修饰物用 which，限定性从句里两者常可换成 that。所属关系用 whose，地点作状语用 where。连接两件事时，because 讲原因，so 讲结果，although 讲让步。',[
      ['This is the park *where* we met.','这就是我们见面的公园。','we met 已有主语和动词，缺的是“在这里”。'],
      ['This is the park *which* we visited.','这是我们参观过的公园。','visited 后缺参观的对象，which 指代公园，也可换成 that。']],
    '不要只看前面的地点名词就选 where。也不要把 although 和 but 同时放在同一个让步句里。',
    '介绍一位朋友和一个常去的地方，各用一个定语从句。检查有没有重复写 he 或 there。',[
      ['My aunt, ___ is a pilot, lives in York.','who|which|whose|where','两逗号之间补充说明人，缺主语，用 who，不能用 that。'],
      ['That is the boy ___ dog won the prize.','whose','dog 前缺表示所属的词，whose dog 就是那个男孩的狗。'],
      ['I stayed indoors ___ I had a cold.','because|so|but|unless','感冒是没有出门的原因，所以原因前用 because。'],
      ['The camera ___ fell into the lake was new.','which~that','camera 是物，从句缺主语，限定性从句可用 which 或 that。'],
      ['___ it was cold, we enjoyed the walk.','Although|Because of|But|So','天冷和玩得开心形成让步关系，although 后接完整分句。'],
      ['This is the café ___ we first met.','where|which|whose|who','we first met 缺地点状语，where 表示在这家咖啡馆。'],
      ['The girl ___ bike was stolen called the police.','whose|which|who|where','bike 前需要表示所属的关系词 whose。'],
      ['My new watch, ___ was a gift from Dad, is waterproof.','which|that|who|whose','逗号间补充说明物，用 which。非限定性定语从句不用 that。'],
      ['The student ___ designed this poster is in my class.','who~that','先行词是人，关系词作 designed 的主语，可用 who 或 that。']]);

  lesson('冠词与数量词','a few / a little','听的人知道你指哪一个吗？这个东西能逐个数吗？',
    '首次提到一个非特指的单数可数名词，用 a / an；双方都知道是哪一个时用 the。many、a few 后接可数名词复数；much、a little 后接不可数名词。',[
      ['We have *a few* apples left.','我们还剩几个苹果。','苹果一个个数，a few 表示还有一些。'],
      ['We have *a little* juice left.','我们还剩一点果汁。','果汁作为液体不可数，a little 表示还有一点。']],
    'a / an 取决于紧跟着的发音：an hour，a university。few / little 不加 a 时偏向“几乎没有”。',
    '打开冰箱，列出两种可数和两种不可数的食物，再用 We’ve got … 说说还剩多少。',[
      ['I waited for ___ hour outside the shop.','an|a|some|many','hour 的 h 不发音，开头是元音音素，用 an。'],
      ['How ___ luggage can we take?','much','luggage 作行李总称，不可数，询问数量用 How much。'],
      ['I bought a notebook. ___ notebook has a green cover.','The|An|Some|Many','第二次提及同一本笔记本，听者知道所指，用 the。'],
      ['We have only a ___ minutes before the bus leaves.','few','minutes 能逐个数，a few minutes 表示几分钟。'],
      ['There is still ___ milk in the fridge, enough for one cup.','a little|a few|many|few','milk 不可数，还有一点且够一杯，用 a little。'],
      ['My cousin studies at ___ university in Wales.','a|an|many|some of','university 的开头是辅音音素 /j/，看读音而不是字母 u。'],
      ['How ___ pieces of advice did she give you?','many|much|little|any','advice 本身不可数，但这里数的是可数的 pieces。'],
      ['It was ___ unusual day for our town.','an|a|many|few','unusual 的开头是元音音素，修饰单数 day，用 an。'],
      ['We have very ___ information about the trip.','little|few|a few|many','information 不可数。very little 意为非常少。']]);

  lesson('比较级与程度','too heavy / light enough','是两个对象在比较，还是在判断够不够？',
    '两者比用比较级 + than；同样程度用 as + 原级 + as；一组中最高用 the + 最高级。too + 形容词表示过了头，形容词 + enough 表示达标。',[
      ['The case is *too heavy* for me to lift.','箱子太重了，我抬不起来。','too 指超出了我能抬起的重量。'],
      ['The case is *light enough* for me to lift.','箱子够轻，我抬得动。','enough 在形容词后面，表示条件已经满足。']],
    'enough 修饰形容词放后面，修饰名词放前面：fast enough，enough time。不要把 more 和 -er 叠加。',
    '比较两条上学路线：哪条更短？哪条更安全？试用 shorter 和 more。',[
      ['Today is ___ (hot) than yesterday.','hotter','than 提示比较级。hot 双写最后一个 t，再加 -er。'],
      ['My bag is not as heavy ___ yours.','as','not as + 形容词原级 + as，表示不如另一方那么重。'],
      ['This is the ___ exciting match I’ve ever seen.','most|more|much|very','范围是我看过的全部比赛，exciting 的最高级用 the most exciting。'],
      ['The shelf is ___ high for me to reach. I need a ladder.','too|enough|such|so much','够不到说明高度超过了能力范围，too high to reach。'],
      ['My score was ___ (good) than last time.','better','good 的比较级是不规则的 better，不是 gooder。'],
      ['Are you ___ to ride on your own?','old enough|enough old|old too|old as','enough 修饰形容词 old，放在它后面。'],
      ['This puzzle is ___ difficult than the last one.','more|most|as|too','than 提示比较，difficult 这种较长的形容词前加 more。'],
      ['Our new tent is twice as big ___ our old one.','as','倍数 + as + 形容词原级 + as 表示大小关系。'],
      ['That was the ___ (bad) meal of the whole trip.','worst','整次旅行中的一顿，范围明确，用 bad 的最高级 worst。']]);

  lesson('介词与固定搭配','in / on','空格是在标时间，还是被前一个词选中的？',
    '具体钟点前用 at，日期、星期或特定某天的上下午前用 on，月份、年份和泛指的早晚前用 in。遇到词组，整组记住：good at、interested in、depend on、listen to。',[
      ['We practise *in* the morning.','我们在早上练习。','泛指一天中的某个时段。'],
      ['We practise *on* Monday morning.','我们在周一早上练习。','加上 Monday 后指特定一天的早晨，改用 on。']],
    '不是每个时间词前都要介词。next Friday、last week、every evening 前通常不加。arrive at 用于车站等地点，arrive in 常用于城市或国家。',
    '用英语写出下次社团活动的星期和钟点，再用 interested in 邀请同学参加。',[
      ['The concert starts ___ half past seven.','at|in|on|for','half past seven 是钟点，前面用 at。'],
      ['My sister is interested ___ astronomy.','in','be interested in 是固定搭配，表示对某事感兴趣。'],
      ['Our trip begins ___ Friday afternoon.','on|at|in|to','特定某一天的下午用 on，不能只看 afternoon。'],
      ['It depends ___ the weather.','on~upon','depend on 或 depend upon 都表示取决于。'],
      ['They arrived ___ London just before lunch.','in|at|to|on','到达一座城市用 arrive in；arrive at 常接车站等具体地点。'],
      ['Please listen ___ the instructions carefully.','to','listen 是不及物动词，接听的内容时需要 to。'],
      ['Are you good ___ solving puzzles?','at|in|for|on','be good at 表示擅长，at 后面可接动名词。'],
      ['The festival takes place ___ July every year.','in~during','in July 表示“在七月”，是说月份时的常用表达。during July 表示“在七月期间”，这里也可以用。'],
      ['We’ll meet ___ the station entrance at six.','at|to|for|by means of','把车站入口看作一个约定会合的地点，用 at。']]);

  // The brief context around each gap is retained in the correction notebook.
  function cloze(key, title, intro, rows, end) {
    const passage = [intro,...rows.map(row=>row[1]),end].join(' ');
    rows.forEach(([n,...row],gap)=>{
      const ids=papers[key].ids;
      ids.push(add(key+'c'+ids.length,n-1,row,{title,passage,gap}));
    });
  }
  cloze('A','A garden above the street','Last spring our school started a garden on a flat roof. At first it was just a place to sit at break time.',[
    [12,'Our science teacher came ___ with the idea of growing food there.','up|across|out|off','come up with an idea 是想出主意。come across 则表示偶然遇到。'],
    [7,'We decided ___ with a few pots of tomatoes.','to start|starting|start|started','decide 后用 to + 原形；start with 即从某物开始。'],
    [10,'There was very ___ space, so we hung some pots on the wall.','little|few|many|several','space 表示空间时不可数，very little 解释了为什么要利用墙面。'],
    [6,'The plants ___ watered by a different team each day that summer.','were|was|have|did','植物被浇水。that summer 是过去，plants 为复数，选 were。'],
    [11,'Our tomatoes tasted much ___ than the ones from the shop.','better|best|good|well','than 前用比较级；much 可以修饰比较级 better，表示好得多。'],
    [9,'We shared them with the cook, ___ made a huge bowl of soup.','who|which|whose|where','cook 在这里指厨师。逗号后补充说明这位厨师做了什么，用 who。']],
    'By lunchtime there was nothing left in the bowl!');
  cloze('A','My first radio show','Hi Ben,\nRemember that radio club I told you about? I finally got to present a show!',[
    [3,'I have been a member ___ September.','since','September 指开始的月份，持续到现在用 since。'],
    [2,'Last Thursday, while we ___ getting ready, our guest called to say she was ill.','were','while 后描述那时正在准备，主语 we 配 were。'],
    [5,'With five minutes left, we had ___ find a new guest.','to','had to do 表示当时不得不做某事。'],
    [9,'I rang my neighbour, ___ runs a small theatre.','who','逗号后补充介绍邻居，关系词作 runs 的主语，用 who。'],
    [11,'She was just as nervous ___ I was at first.','as','just as nervous as 意为和我一样紧张，补齐第二个 as。'],
    [12,'You can listen ___ the whole show on our website.','to','listen to 后面接收听的节目，to 不能省。']],
    'Let me know what you think!\nSam');
  cloze('B','A bike repair club','Until recently, there were several broken bikes behind our school. Nobody knew what to do with them.',[
    [9,'A parent ___ daughter rides to school suggested a repair club.','whose|which|who|where','daughter 前缺表示所属的关系词。whose daughter 指这位家长的女儿。'],
    [12,'Our weekly meeting takes ___ in the old gym on Tuesdays.','place|part|time|care','take place 表示举行。take part in 后接参加的活动，而不是场地。'],
    [7,'We learn how to avoid ___ the same mistake twice.','making|doing|taking|putting','avoid 后接动名词，犯错的搭配是 make a mistake。'],
    [5,'For safety, everyone ___ wear gloves. It’s a strict rule.','must|might|needn’t|could','strict rule 说明是必须遵守的要求，选 must。'],
    [6,'So far, eight bikes have been ___ by club members.','repaired|repairing|repair|repairs','车被修好，用 have been + 过去分词，repair 变成 repaired。'],
    [8,'If we find more old bikes, we ___ give them to a local charity after repairing them.','will|would have|did|are','if 从句描述真实的可能，主句用 will give 说计划的结果。']],
    'That way, more students will be able to cycle to school.');
  cloze('B','A night at the museum','Dear Alex,\nOur class spent Friday night at the science museum. Sleeping under a model of the moon felt very strange.',[
    [10,'It was such ___ exciting experience that I hardly slept.','an','such + a / an + 形容词 + 单数可数名词，exciting 以元音音素开头。'],
    [6,'We were shown around ___ a young scientist.','by','were shown 是被动结构，by 引出带我们参观的人。'],
    [3,'She has worked there ___ more than ten years.','for','more than ten years 是持续时间，用 for。'],
    [12,'She told us what life is like ___ board a spaceship.','on','on board a spaceship 意为在宇宙飞船上，是固定搭配。'],
    [11,'The model spaceship was smaller ___ I had expected.','than','比较级 smaller 之后用 than 引出比较对象。'],
    [7,'I’d love ___ go back and see the new space exhibition.','to','would love to do 表示很想做某事，love 后补 to。']],
    'Would you like to come with me next time?\nNina');
  return {lessons, items, papers};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PETContent;