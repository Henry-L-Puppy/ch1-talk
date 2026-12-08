/* 第一章 1.1–1.5 讲题网页 · 全部文案
   改内容只改这里（知识页）和 questions.js（题目，由 questions.md 生成）。
   字段：
     k      'cover' | 'html' | 'q'（题目页，id 指向 questions.js）| 'mind' | 'end'
     sec    进度条分段：0 开场 1 1.1–1.2 2 1.3 3 1.4 4 1.5 5 结语
     plate  版画文件名（assets/img/plate-*.webp 的 * 部分）；pm 版画摆法 side|faint|corner|none
     frags  按“下一步”逐步出现的步数（元素 data-f="n" 在第 n 步出现；data-lit="n" 只在第 n 步高亮）
     acts   手机上的点按按钮 [{id,label}]：点一下切换大屏上 data-act="id" 的元素（.rev 显示 / .hl-t 高亮 / .mind 展开）
     min    建议用时（分钟），手机端据此提示快慢
     notes  讲稿，只在手机上显示
*/
window.TALK = {
  title: '第一章 Invitations to Linguistics · 1.1–1.5',
  topic: 'lingtalk-ch1',
  brokers: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
  students: { from: 1, to: 30, exclude: [9] },
  totalMin: 25,
  secs: ['开场', '1.1–1.2', '1.3 识别特征', '1.4', '1.5 功能', '结语'],

  slides: [
  /* ───────── 开场 ───────── */
  { k:'cover', sec:0, plate:'ranunculus', pm:'side', min:0.3, kick:'Cover',
    notes:'大家好，我们组讲第一章 1.1 到 1.5。先用一分钟过一遍这五节的逻辑主线，然后按小节讲知识点，题目穿插在中间，<b>随机抽学号</b>回答。题干和答案都是英文，跟期末一样。' },

  { k:'html', sec:0, plate:'iris', pm:'faint', min:0.8, kick:'The Main Line', frags:1,
    acts:[{id:'r3',label:'高亮 1.3 识别特征'},{id:'r5',label:'高亮 1.5 功能'}],
    html:`<h1>五节课，其实在回答五个问题</h1>
<div class="route">
 <div class="stop" data-act="r1"><div class="num">1.1</div><h3>为什么学</h3><div class="rq">Why study language?</div><p>语言太熟悉，反而被当成理所当然。五个迷思、八条基本观点。</p></div>
 <div class="stop" data-act="r2"><div class="num">1.2</div><h3>它是什么</h3><div class="rq">What is language?</div><p>最简定义：a means of <i class="en">verbal communication</i>。</p></div>
 <div class="stop" data-act="r3" data-actcls="lit"><div class="num">1.3</div><h3>凭什么特别</h3><div class="rq">Design features</div><p>跟动物交流比，人类语言多了四样：任意性、二层性、创造性、移位性。</p></div>
 <div class="stop" data-act="r4"><div class="num">1.4</div><h3>从哪里来</h3><div class="rq">Origin</div><p>三种假说，都没法证实。</p></div>
 <div class="stop" data-act="r5" data-actcls="lit"><div class="num">1.5</div><h3>拿来干什么</h3><div class="rq">Functions</div><p>Jakobson 六功能、Halliday 三元功能、课本七功能。</p></div>
</div>
<div class="thread" data-f="1">一条线串起来：<b>先问值不值得学 → 给语言下定义 → 用识别特征把人和动物分开 → 追问起源 → 落到用途。</b><br><span class="small">今天重点讲两块：1.3 的四个识别特征，和 1.5 那几套功能框架怎么对应。</span></div>`,
    notes:'<p>这五节其实是五个问题：为什么学、语言是什么、人类语言凭什么特别、从哪来、拿来干什么。</p><p><span class="cue">下一步</span>出现串线那句话，读一遍。</p><p>强调今天的两个难点：<b>1.3 四个识别特征</b>，<b>1.5 功能框架</b>。可以点按钮把这两块高亮。</p>' },

  /* ───────── 1.1 ───────── */
  { k:'html', sec:1, plate:'aloe', pm:'side', min:0.5, kick:'1.1 · Why Study Language?', frags:2,
    acts:[{id:'v8',label:'高亮 “Writing is derivative of speech”'}],
    html:`<h1>语言太熟悉，所以常被误解</h1>
<div class="sub">Much about language has been taken for granted.</div>
<ul class="pts">
 <li data-f="1"><b>五个迷思</b> <span class="small">myths</span>：语言只是交际手段；形式和意义一一对应；功能就是交换信息；英语比汉语难学；黑人英语不标准。<span class="small">（课本说法，今称 African American English）</span></li>
 <li data-f="2"><b>八条基本观点</b>里最常考的两条：<br><span class="en hl-t" data-act="v8">Writing is derivative of speech.</span> 文字派生于口语。<br><span class="en">Children learn their native language swiftly, efficiently and without instruction.</span></li>
</ul>`,
    notes:'<p>1.1 讲得快。作者先说语言太日常，很多人只把它当工具。</p><p><span class="cue">下一步</span>五个迷思，这一章后面会一个个推翻，比如“功能就是交换信息”，到 1.5 我们会看到信息交换只占两成。</p><p><span class="cue">下一步</span>八条观点里最常考：<b>文字派生于口语</b>，口语是第一位的。点按钮高亮这句，下面两道判断题都考它。</p>' },

  { k:'q', id:'TF1', sec:1 },

  /* ───────── 1.2 ───────── */
  { k:'html', sec:1, plate:'sunflower', pm:'corner', min:0.8, kick:'1.2 · What Is Language?', frags:1,
    acts:[{id:'d1',label:'高亮课本最简定义'},{id:'d2',label:'高亮 “arbitrary”'}],
    html:`<h1>给语言下定义</h1>
<p style="margin:0 0 6px">课本的最简定义：<span class="en hl-t" data-act="d1" style="font-size:32px">Language is a means of <b>verbal communication</b>.</span></p>
<p class="small" style="margin:0 0 14px">它是 <span class="en">instrumental</span>（有目的的行为），也是 <span class="en">social and conventional</span>（社会符号，要靠共同的约定），还受生物、认知、心理社会、环境多种因素影响。</p>
<div class="small" style="margin-bottom:4px">题库里更常见的经典定义，每个词都对应后面一块内容：</div>
<div class="defn">Language is a <span class="w">system</span> of <span class="w hl-t" data-act="d2">arbitrary</span> <span class="w">vocal</span> <span class="w">symbols</span> used for <span class="w">human</span> <span class="w">communication</span>.</div>
<div class="wmap" data-f="1" style="margin-right:300px">
 <div><span class="k">system</span>有规则、成层级 → <b>二层性、创造性</b></div>
 <div><span class="k">arbitrary</span>音义没有天然联系 → <b>任意性</b></div>
 <div><span class="k">vocal</span>口语第一，文字派生</div>
 <div><span class="k">symbols</span>能代表不在眼前的东西 → <b>移位性</b></div>
 <div><span class="k">human</span>人类特有 → 和动物交流的区别</div>
 <div><span class="k">communication</span>拿来干什么 → <b>1.5 功能</b></div>
</div>`,
    notes:'<p>课本给的是最简定义：语言是<b>言语交际的手段</b>，verbal communication。注意 verbal 指“用词语的”，手语也算。</p><p>题库里更常见的是经典定义：a system of arbitrary vocal symbols used for human communication。</p><p><span class="cue">下一步</span>这个定义每个词都对应后面一块：system 对应二层性和创造性，arbitrary 对应任意性，symbols 对应移位性，communication 对应 1.5。记住这句就记住了整条线。</p>' },

  { k:'q', id:'BF1', sec:1 },
  { k:'q', id:'TF2', sec:1 },
  { k:'q', id:'MCQ1', sec:1 },
  { k:'q', id:'TF3', sec:1 },
  { k:'q', id:'ESSAY1', sec:1 },
  { k:'q', id:'TF4', sec:1 },

  /* ───────── 1.3 总览 ───────── */
  { k:'html', sec:2, plate:'tulip', pm:'side', min:0.6, kick:'1.3 · Design Features', frags:1,
    acts:[{id:'rs',label:'高亮罗素那句话'}],
    html:`<h1>鸟会唱、蜂会跳，<br>人类语言凭什么不一样？</h1>
<div class="sub">Design features: the features that define our human languages.</div>
<p class="en hl-t" data-act="rs" style="font-size:28px;font-style:italic;line-height:1.45">“No matter how eloquently a dog may bark, he cannot tell you that his parents were poor but honest.” <span class="small">— Bertrand Russell</span></p>
<table class="t" data-f="1" style="margin-top:14px">
<tr><th>特征</th><th>一句话</th><th>动物做不到的地方</th></tr>
<tr><td><b>任意性</b> <span class="en small">arbitrariness</span></td><td>音和义没有天然联系</td><td class="small">—</td></tr>
<tr><td><b>二层性</b> <span class="en small">duality</span></td><td>无意义的音 → 有意义的词</td><td class="small">叫声只有一层，拆不开</td></tr>
<tr><td><b>创造性</b> <span class="en small">creativity</span></td><td>说出从没说过的句子</td><td class="small">信息量很少、固定</td></tr>
<tr><td><b>移位性</b> <span class="en small">displacement</span></td><td>谈论不在眼前的东西</td><td class="small">只对眼前刺激反应</td></tr>
</table>`,
    notes:'<p>1.3 先抛问题：鸟和蜜蜂也交流，那它们算有语言吗？课本说不算。</p><p>罗素这句话很妙：“父母虽穷却诚实”，需要谈不在眼前的父母、谈过去、用抽象词、用 but，狗都做不到。</p><p>这些把人类语言和动物交流区分开的特征叫 <b>design features</b>，来自 Hockett（1960），课本只讲四条。</p><p><span class="cue">下一步</span>四条一览表。</p>' },

  { k:'q', id:'TE1', sec:2 },
  { k:'q', id:'TF5', sec:2 },

  /* 任意性 */
  { k:'html', sec:2, plate:'lily', pm:'corner', min:1.2, kick:'1.3.1 · Arbitrariness', frags:3,
    acts:[{id:'mm',label:'展开 murmurous → murderous 替换测试'},{id:'pb',label:'高亮：最任意的是 pin / bin 这种语音单位'}],
    html:`<h1>任意性：有，但分程度</h1>
<p style="margin:0 0 14px">Saussure：<span class="en">the forms of linguistic signs bear <b>no natural relationship</b> to their meaning.</span> <span class="small">书叫 /bʊk/，笔叫 /pen/，说不出理由。</span></p>
<div class="cols3" style="margin-right:250px">
 <div class="card" data-f="1"><h3>① 词的音义<span class="en">sound–meaning</span></h3><p>拟声词像反例，其实也任意：狗叫英语 <i class="en">bowwow</i>，汉语“汪汪”。</p>
  <p class="rev" data-act="mm">Keats：<i class="en">The <u>murmurous</u> haunt of flies…</i> 换成 <i class="en">murderous</i>，“像声音”的感觉就没了。<b>先懂意思，才觉得音义相配。</b></p></div>
 <div class="card" data-f="2"><h3>② 句法<span class="en">syntax</span></h3><p>句法<b>没那么任意</b>：语序跟着事件顺序走。</p><p class="ex">He came in and sat down.<br>≠ He sat down and came in.</p><p class="small hl-t" data-act="pb">最任意的一层：区别性语音单位，如 <i class="en">pin / bin</i>。</p></div>
 <div class="card" data-f="3"><h3>③ 另一面：规约<span class="en">convention</span></h3><p>一旦约定，就得照着用，比如习语。</p><p><span class="en small">Arbitrariness makes language creative; conventionality makes learning laborious.</span></p></div>
</div>`,
    notes:'<p>任意性是 Saussure 讲得最有名的：形式和意义没有天然联系。最好的证据是同一个东西各语言叫法完全不同。</p><p>课本的重点是：<b>任意性分三层</b>。</p><p><span class="cue">下一步</span>①词的层面。拟声词看着像反例，但狗叫英语 bowwow、汉语汪汪，照样不一样。<span class="cue">点按钮</span>展开 Widdowson 的论证：把 murmurous 换成 murderous，声音几乎一样，“像飞虫嗡嗡”的感觉就没了，说明是先懂意思才觉得像。</p><p><span class="cue">下一步</span>②句法层面就没那么任意，came in and sat down 顺序一换意思就变。功能学派说最任意的是 pin/bin 这种语音单位。</p><p><span class="cue">下一步</span>③任意性的另一面是规约性：任意让语言有创造力，规约让学外语很累。</p>' },

  { k:'q', id:'MCQ2', sec:2 },
  { k:'q', id:'TE2', sec:2 },

  /* 二层性 */
  { k:'html', sec:2, plate:'rose', pm:'corner', min:1.0, kick:'1.3.2 · Duality', frags:2,
    acts:[{id:'mk',label:'高亮：猴子叫声只有一层'},{id:'fm',label:'高亮 “infinite use of finite means”'}],
    html:`<h1>二层性：没意义的音，拼成有意义的词</h1>
<p style="margin:0 0 10px" class="small">Lyons：two levels of structure, units of the primary level are composed of elements of the secondary level, each level with its own principles of organization.</p>
<div style="display:grid;grid-template-columns:600px 1fr;gap:34px;margin-right:250px">
 <div class="ladder" data-f="1">
  <div class="lv nomean"><span class="n">sounds 音</span><span class="ex">/k/ /æ/ /t/</span><span class="small">约 40 个，本身没意义</span></div>
  <div class="lv nomean"><span class="n">syllables 音节</span><span class="ex">trans</span></div>
  <div class="divider"><span>↑ 下面无意义 · 上面有意义 ↓</span></div>
  <div class="lv mean"><span class="n">morphemes 语素</span><span class="ex">trans-, -ism</span></div>
  <div class="lv mean"><span class="n">words 词</span><span class="ex">cat, act, tack</span><span class="small">几万个</span></div>
  <div class="lv mean"><span class="n">sentences / texts</span><span class="small">无穷多</span></div>
 </div>
 <div>
  <div class="card" data-f="2"><h3>动物呢？</h3><p class="hl-t" data-act="mk">长尾猴的“豹子来了”“鹰来了”各是一整声，<b>拆不开</b>，只有一层。几种叫声就只有几种意思。</p></div>
  <div class="card" data-f="2" style="margin-top:16px"><h3>好处</h3><p>少量元素 → 大量单位：<span class="en hl-t" data-act="fm"><i>“the infinite use of finite means”</i></span></p><p class="small">易错：二层性说的是<b>结构有两层</b>，跟“一词两义”无关。</p></div>
 </div>
</div>`,
    notes:'<p>二层性最好用乐高理解：积木本身不代表什么，拼起来才是房子。</p><p><span class="cue">下一步</span>看这个阶梯：最底下是音，大约 40 个，本身没意义；往上到语素、词就有意义了。<b>虚线就是两层的分界</b>。/k/ /æ/ /t/ 三个音能拼成 cat、act、tack。</p><p><span class="cue">下一步</span>动物叫声只有一层：猴子“豹子来了”是一整声，拆不开再组合，所以表达力有限。好处一句话：有限手段的无限运用。</p><p>易错点：二层性跟“一个词两个意思”没关系。</p>' },

  /* 创造性 */
  { k:'html', sec:2, plate:'martagon', pm:'corner', min:0.6, kick:'1.3.3 · Creativity', frags:3,
    acts:[{id:'tl',label:'高亮：交通灯只有三个信号'}],
    html:`<h1>创造性 = 二层性 + 递归性</h1>
<div class="sub">Language is resourceful because of its duality and its recursiveness.</div>
<ul class="pts" style="margin-right:250px">
 <li>旧词新用，一听就懂：<span class="small">“内卷”“种草”“凡尔赛”。</span><span class="hl-t" data-act="tl">交通灯只有红黄绿三个信号，永远不会出第四种意思。</span></li>
 <li data-f="1"><b>递归</b> <span class="en small">recursiveness</span>：一个结构里套同类结构，句子可以无限加长。</li>
</ul>
<div class="rec" style="margin-right:250px">He bought a book <span data-f="1">which was written by a teacher</span> <span data-f="2">who taught in a school</span> <span data-f="3">which was known for its graduates who …</span></div>`,
    notes:'<p>创造性有两个来源：<b>二层性和递归性</b>。填空题就考这个。</p><p>第一层意思：旧词能表达新意思，别人一听就懂，比如“内卷”。交通灯只有三种信号，鸟叫也只有那几种。</p><p><span class="cue">下一步 ×3</span>递归：每个 which / who 从句里又有名词，还能再带从句，可以一直套下去。</p>' },

  { k:'q', id:'BF2', sec:2 },
  { k:'q', id:'TE3', sec:2 },
  { k:'q', id:'ESSAY2', sec:2 },

  /* 移位性 */
  { k:'html', sec:2, plate:'narcissus', pm:'corner', min:0.7, kick:'1.3.4 · Displacement', frags:2,
    acts:[{id:'cf',label:'展开：课本“250 years”是笔误'},{id:'sf',label:'高亮 stimulus-free'}],
    html:`<h1>移位性：谈论不在此时此地的东西</h1>
<p class="en" style="margin:0 0 16px;font-size:28px">…symbolize objects, events and concepts which are <b>not present (in time and space)</b> at the moment of communication.</p>
<div class="cols" style="margin-right:250px">
 <div class="card" data-f="1"><h3>动物<span class="en">immediate stimulus control</span></h3><p>鸟看到危险才叫警报，狗看见陌生人才叫。</p><p>蜜蜂舞蹈有<b>一点</b>移位性：能报告远处的花蜜。</p><p class="small">狗说不出“主人过几天回来”。</p></div>
 <div class="card" data-f="1"><h3>人类<span class="en hl-t" data-act="sf">stimulus-free</span></h3><p>晴天聊台风，吃饱聊火锅，聊孔子、北极、“如果穿越回唐朝”。</p><p>好处：能谈 <i class="en">truth</i>、<i class="en">beauty</i> 这类抽象概念。</p></div>
</div>
<div class="card bad rev" data-act="cf" style="margin:16px 250px 0 0"><h3>† 课本笔误</h3><p>“Confucius… dead for over <b>250</b> years” 应为约 <b>2,500</b> 年（孔子卒于公元前 479 年）。</p></div>
<div class="small" data-f="2" style="margin-top:14px">考题信号词：<b>time and place / here and now / not present</b> → 移位性。</div>`,
    notes:'<p>移位性：能谈论不在当时当地的东西，时间上、空间上都算。</p><p><span class="cue">下一步</span>动物受“即时刺激控制”，看到才叫；人类语言不受刺激约束。蜜蜂舞蹈算有一点移位性。</p><p><span class="cue">点按钮</span>顺便纠正课本：孔子去世 250 年是笔误，应该是约 2500 年。</p><p><span class="cue">下一步</span>做题信号词：time and place、here and now。</p>' },

  { k:'html', sec:2, plate:'none', pm:'none', min:0.4, kick:'1.3 · How to Spot Them', frags:0,
    acts:[{id:'k1',label:'高亮 任意性 行'},{id:'k2',label:'高亮 二层性 行'},{id:'k3',label:'高亮 创造性 行'},{id:'k4',label:'高亮 移位性 行'}],
    html:`<h1>看到这些词，就是在考它</h1>
<table class="t" style="margin-top:20px;font-size:25px">
<tr><th style="width:230px">识别特征</th><th>题干里的信号</th><th style="width:420px">典型例子</th></tr>
<tr class="hl-t" data-act="k1"><td><b>任意性</b></td><td class="en">no natural / logical connection between sound and meaning; convention</td><td><i class="en">tree</i> vs <i class="en">bang</i>；bowwow / 汪汪</td></tr>
<tr class="hl-t" data-act="k2"><td><b>二层性</b></td><td class="en">meaningless sounds combine into meaningful units; two levels</td><td>40 个音 → 几万个词</td></tr>
<tr class="hl-t" data-act="k3"><td><b>创造性</b></td><td class="en">new sentences never heard before; recursive; innumerable</td><td>which… who… 无限嵌套</td></tr>
<tr class="hl-t" data-act="k4"><td><b>移位性</b></td><td class="en">not present; time and place; here and now</td><td>孔子、北极；狗只叫眼前的事</td></tr>
</table>
<p class="small" style="margin-top:18px">记关系：<b>二层性</b>是<b>创造性</b>的来源之一；<b>任意性</b>让语言有创造潜力，<b>规约性</b>让学习费力。</p>`,
    notes:'<p>四个特征做题时靠信号词判断，这张表就是做题口诀。可以逐行点高亮。</p><p>最后记两个关系：二层性是创造性的来源之一；任意性和规约性是一枚硬币的两面。</p>' },

  { k:'q', id:'MCQ3', sec:2 },
  { k:'q', id:'TE4', sec:2 },
  { k:'q', id:'MCQ4', sec:2 },

  /* ───────── 1.4 ───────── */
  { k:'html', sec:3, plate:'crown', pm:'side', min:0.5, kick:'1.4 · Origin of Language', frags:3,
    html:`<h1>语言起源：三种猜想，都没证据</h1>
<div style="display:flex;flex-direction:column;gap:14px;margin-top:10px">
 <div class="card" data-f="1"><h3>“Bow-wow” 汪汪说</h3><p>模仿动物叫声。<span class="g">问题：</span>拟声词像自然声音的程度差别很大。</p></div>
 <div class="card" data-f="2"><h3>“Pooh-pooh” 呸呸说</h3><p>本能的痛、怒、喜的叫声。<span class="g">问题：</span>感叹词很少，也不太守语音系统（<i class="en">Oh, Ah, Aiyo</i>）。</p></div>
 <div class="card" data-f="3"><h3>“Yo-he-ho” 哟嘿嗬说</h3><p>集体干重活时的号子。<span class="g">问题：</span>号子离真正的语言太远。</p></div>
</div>
<p class="small" style="margin-top:14px">唯一能确定的：语言在具体的历史、社会、文化语境中演变。</p>`,
    notes:'<p>1.4 很短。三种假说，名字对应内容要记住，填空题考的就是名字。</p><p><span class="cue">下一步 ×3</span>汪汪说是模仿动物；呸呸说是本能感叹；哟嘿嗬说是干活的号子。三个都只是猜测。</p>' },

  { k:'q', id:'BF3', sec:3 },

  /* ───────── 1.5 ───────── */
  { k:'mind', sec:4, plate:'peony', pm:'faint', min:0.6, kick:'1.5 · Functions: Why It Feels Messy', act:'mindopen',
    acts:[{id:'mindopen',label:'展开 / 收起思维导图'}],
    title:'课本乱，是因为三套清单摆在一起',
    mind:{ root:'Functions of Language', branches:[
      { t:'Jakobson（1960）', en:'six speech-event factors', leaves:['referential','emotive','conative','phatic','poetic','metalingual'] },
      { t:'Halliday 元功能', en:'metafunctions', leaves:['ideational','interpersonal','textual'] },
      { t:'课本七功能', en:'the textbook’s working list', leaves:['informative','interpersonal','performative','emotive','phatic communion','recreational','metalingual'] }
    ]},
    foot:'分类标准各不相同：Jakobson 看<b>交际要素</b>，Halliday 看<b>一句话同时做的三件事</b>，课本是两家的<b>综合清单</b>，类别会重叠。',
    notes:'<p>很多人觉得 1.5 乱，原因是课本把三套清单放在一起讲，名字又有重复。</p><p><span class="cue">点按钮</span>展开思维导图：左边 Jakobson 六个，中间 Halliday 三个，右边课本自己的七个。</p><p>三套的分类标准不一样：Jakobson 按交际要素分，Halliday 说每句话同时干三件事，课本是综合两家的清单，课本自己也说类别有重叠。接下来分别讲。</p>' },

  { k:'html', sec:4, plate:'columbine', pm:'none', min:1.2, kick:'1.5 · Jakobson’s Six Functions', frags:6,
    acts:[{id:'jkall',label:'展开全部例句'},{id:'jkrule',label:'高亮记忆口诀'}],
    html:`<h1>Jakobson：突出哪个要素，就是哪个功能</h1>
<div style="display:grid;grid-template-columns:940px 1fr;gap:30px">
<div class="jk" data-act="jkall" data-actcls="all">
 <div class="cell c1" data-lit="1"><div class="f">context 语境</div><div class="fn">REFERENTIAL</div><div class="zh">指称：传递信息</div><div class="eg">Water boils at 100 °C.</div></div>
 <div class="cell c2" data-lit="2"><div class="f">addresser 发话人</div><div class="fn">EMOTIVE</div><div class="zh">表达情感态度</div><div class="eg">Wow! / Damn it!</div></div>
 <div class="cell c3" data-lit="5"><div class="f">message 信息本身</div><div class="fn">POETIC</div><div class="zh">诗学：玩语言本身</div><div class="eg">I like Ike. / 诗、对歌</div></div>
 <div class="cell c4" data-lit="3"><div class="f">addressee 受话人</div><div class="fn">CONATIVE</div><div class="zh">意动：命令、请求、劝说</div><div class="eg">Close the door, please.</div></div>
 <div class="cell c5" data-lit="4"><div class="f">contact 接触</div><div class="fn">PHATIC</div><div class="zh">寒暄：保持联系</div><div class="eg">Nice day, isn’t it?</div></div>
 <div class="cell c6" data-lit="6"><div class="f">code 代码</div><div class="fn">METALINGUAL</div><div class="zh">元语言：谈论语言本身</div><div class="eg">What do you mean by “phatic”?</div></div>
</div>
<div>
 <div class="card hl-t" data-act="jkrule"><h3>记法</h3><p>发话人 → emotive<br>受话人 → conative<br>语境 → referential<br>信息 → poetic<br>接触 → phatic<br>代码 → metalingual</p></div>
 <p class="small" style="margin-top:14px">出处：“Linguistics and Poetics”（1960）。一句话可以同时有好几种功能，看哪个<b>占主导</b>。</p>
</div></div>`,
    notes:'<p>Jakobson 的思路：任何一次说话都有六个要素：说话人、听话人、语境、信息、接触渠道、代码。<b>话语突出哪个要素，哪个功能就占主导</b>。</p><p><span class="cue">下一步</span>语境 → referential，讲事实，Water boils at 100°C。</p><p><span class="cue">下一步</span>说话人 → emotive，表达情绪。</p><p><span class="cue">下一步</span>听话人 → conative，要对方做事，祈使句。</p><p><span class="cue">下一步</span>接触 → phatic，寒暄，确认渠道通着。</p><p><span class="cue">下一步</span>信息本身 → poetic，玩语言的形式，比如押韵口号 I like Ike。</p><p><span class="cue">下一步</span>代码 → metalingual，谈论语言本身，“你说的 phatic 是什么意思”。</p>' },

  { k:'html', sec:4, plate:'carnation', pm:'corner', min:0.8, kick:'1.5 · Halliday’s Metafunctions', frags:3,
    acts:[{id:'hint',label:'展开：课本 lion / unicorn 例子其实是 textual'}],
    html:`<h1>Halliday：一句话同时做三件事</h1>
<div class="utt"><span data-lit="3">Honestly,</span> <span data-lit="2">I think</span> <span data-lit="1">the exam will be easy tomorrow</span><span data-lit="2">.</span></div>
<div class="cols3" style="margin-right:250px">
 <div class="card" data-f="1"><h3>概念<span class="en">ideational</span></h3><p>讲经验和逻辑：什么事、谁、何时。</p><p class="small">= 课本的 informative</p></div>
 <div class="card" data-f="2"><h3>人际<span class="en">interpersonal</span></h3><p>建立关系、表态度：<i class="en">I think</i> 是我的看法，陈述语气。</p><p class="small">课本的 interpersonal 等都在这里</p></div>
 <div class="card" data-f="3"><h3>语篇<span class="en">textual</span></h3><p>组织信息、贴合语境：把 <i class="en">Honestly</i> 放句首当出发点（主位）。</p></div>
</div>
<div class="card bad rev" data-act="hint" style="margin:16px 250px 0 0"><h3>† 课本 1.5.7 的例子放错了地方</h3><p class="en">The lion chased the unicorn all round the town. → All around the town the lion chased the unicorn.</p><p>只是换了语序、换了出发点，属于 <b>textual</b>（主位）。元语言功能是谈论语言本身，比如 <i class="en">the word “book”</i>。考试按课本答 metalingual，自己心里知道区别。</p></div>`,
    notes:'<p>Halliday 的元功能，“元”是概括一层的意思。关键：<b>每句话同时实现三种</b>，不是三选一。</p><p><span class="cue">下一步</span>概念功能：讲了什么事，考试明天会简单。它就是课本的信息功能。</p><p><span class="cue">下一步</span>人际功能：I think 表明这是我的看法，在跟听的人互动。</p><p><span class="cue">下一步</span>语篇功能：Honestly 放句首，组织信息。</p><p><span class="cue">点按钮</span>纠正课本：lion 和 unicorn 的例子只是改语序，属于 textual，不算元语言。考试照课本写 metalingual。</p>' },

  { k:'q', id:'BF4', sec:4 },

  { k:'html', sec:4, plate:'marigold', pm:'none', min:1.0, kick:'1.5 · The Textbook’s Seven, Mapped', frags:0,
    acts:[{id:'m1',label:'高亮 informative 行'},{id:'m3',label:'高亮 performative 行'},{id:'m5',label:'高亮 phatic 行'},{id:'m7',label:'高亮 metalingual 行'}],
    html:`<h1>课本七功能，各挂在哪</h1>
<table class="t" style="margin-top:12px;font-size:22px">
<tr><th style="width:250px">课本功能</th><th style="width:250px">Jakobson</th><th style="width:240px">Halliday</th><th>一眼认出它</th></tr>
<tr class="hl-t" data-act="m1"><td><b>informative</b> 信息</td><td>referential</td><td>ideational</td><td class="en">Water boils at 100 °C.</td></tr>
<tr><td><b>interpersonal</b> 人际</td><td>conative 等</td><td>interpersonal</td><td><i class="en">Dear Professor</i>；口号、口音标身份</td></tr>
<tr class="hl-t" data-act="m3"><td><b>performative</b> 施为</td><td class="small">（来自 Austin / Searle）</td><td class="small">人际的一面</td><td>宣判、命名、婚礼；“碎碎（岁岁）平安”</td></tr>
<tr><td><b>emotive</b> 感情</td><td>emotive</td><td class="small">人际的一面</td><td class="en">Ouch! Damn it! Wow!</td></tr>
<tr class="hl-t" data-act="m5"><td><b>phatic communion</b> 寒暄</td><td>phatic</td><td class="small">人际的一面</td><td><i class="en">Nice day. / Bless you.</i>；吃了吗</td></tr>
<tr><td><b>recreational</b> 娱乐</td><td>接近 poetic</td><td class="small">—</td><td>婴儿咿呀、对歌《刘三姐》、写诗</td></tr>
<tr class="hl-t" data-act="m7"><td><b>metalingual</b> 元语言</td><td>metalingual</td><td class="small">课本例子实为 textual</td><td><i class="en">the word “book”</i></td></tr>
</table>
<p class="small" style="margin-top:12px">课本原话：人际功能是个大类，<b>施为、感情、寒暄</b>都可看作它的不同侧面。Nida：信息交换大概<b>不到 20%</b>。</p>`,
    notes:'<p>把课本七个功能挂到两套框架上，乱的感觉就没了。</p><p>informative 对 Jakobson 的 referential、Halliday 的 ideational；performative 来自 Austin 和 Searle 的言语行为理论，比如“碎碎平安”是想用话控制现实；phatic 就是 Jakobson 的 phatic，马林诺夫斯基提出的；recreational 接近 poetic。</p><p>课本说人际功能是大类，施为、感情、寒暄是它的侧面。最后记 Nida 的数字：信息交换不到两成。</p><p>接下来一串 1.5 的题。</p>' },

  { k:'q', id:'MCQ5', sec:4 },
  { k:'q', id:'TF6', sec:4 },
  { k:'q', id:'MCQ6', sec:4 },
  { k:'q', id:'BF5', sec:4 },
  { k:'q', id:'MCQ7', sec:4 },
  { k:'q', id:'TE5', sec:4 },
  { k:'q', id:'BF6', sec:4 },

  /* ───────── 结语 ───────── */
  { k:'mind', sec:5, plate:'anemone', pm:'faint', min:0.4, kick:'Summary', act:'endopen',
    acts:[{id:'endopen',label:'展开 / 收起全章思维导图'}],
    title:'1.1–1.5 一张图',
    mind:{ root:'第一章 1.1–1.5', branches:[
      { t:'1.1 为什么学', en:'Why study', leaves:['五个迷思','八条观点','文字派生于口语'] },
      { t:'1.2 是什么', en:'What is language', leaves:['verbal communication','instrumental','social & conventional'] },
      { t:'1.3 识别特征', en:'Design features', leaves:['arbitrariness','duality','creativity','displacement'] },
      { t:'1.4 起源', en:'Origin', leaves:['bow-wow','pooh-pooh','yo-he-ho'] },
      { t:'1.5 功能', en:'Functions', leaves:['Jakobson 六功能','Halliday 三元功能','课本七功能'] }
    ]},
    foot:'谢谢大家！',
    notes:'<p>最后一张图收尾。<span class="cue">点按钮</span>展开全章思维导图，用一句话串：为什么学、是什么、凭什么特别、从哪来、干什么。</p><p>谢谢大家。</p>' }
  ]
};
