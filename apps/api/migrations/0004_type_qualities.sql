CREATE TABLE `type_qualities` (
	`type_code` text NOT NULL,
	`kind` text NOT NULL,
	`sort_order` integer NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	PRIMARY KEY(`type_code`, `kind`, `sort_order`),
	FOREIGN KEY (`type_code`) REFERENCES `types`(`code`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "type_qualities_kind" CHECK("type_qualities"."kind" in ('strength', 'weakness'))
);
--> statement-breakpoint
-- 16タイプの強み・弱み（各4つ）を入れる（#56）
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('ATLK', 'strength', 1, '深い集中力', 'ひとつの問いに、時間を忘れて向き合えます。'),
	('ATLK', 'strength', 2, '筋の通った考え', '物事を原理から組み立てるので、説明にぶれがありません。'),
	('ATLK', 'strength', 3, '誘惑に強い', '目先の楽しみより大事なことを選び、こつこつ続けられます。'),
	('ATLK', 'strength', 4, '落ち着いた判断', '世界には秩序があると信じているので、騒ぎの中でも慌てません。'),
	('ATLK', 'weakness', 1, '頭の中で完結しがち', '考えがまとまるまで、人に話したり試したりするのが遅れます。'),
	('ATLK', 'weakness', 2, '人づきあいが後回し', '思索に没頭するあまり、周りとの連絡が途切れがちです。'),
	('ATLK', 'weakness', 3, '自分に厳しすぎる', '基準が高く、できたことより足りない点に目が向きます。'),
	('ATLK', 'weakness', 4, '想定外に弱い', '決まった筋道から外れる出来事に、戸惑いやすいところがあります。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('ATLS', 'strength', 1, '鋭い問い', '誰もが見過ごす前提のほころびに気づきます。'),
	('ATLS', 'strength', 2, '流されない', '多数派の意見や流行に、簡単には乗りません。'),
	('ATLS', 'strength', 3, '考え抜く粘り強さ', '答えの出ない問いにも、あきらめずに向き合えます。'),
	('ATLS', 'strength', 4, '慎重な判断', '確かめるまで結論を出さないので、早とちりが少ないです。'),
	('ATLS', 'weakness', 1, '決めきれない', '疑いを重ねるうちに、動く時機を逃すことがあります。'),
	('ATLS', 'weakness', 2, '考えが伝わりにくい', '頭の中で考えを進めるので、周りには結論だけが唐突に見えます。'),
	('ATLS', 'weakness', 3, '孤立しやすい', '人に頼らず考えるうちに、相談できる相手が減っていきます。'),
	('ATLS', 'weakness', 4, '自分も疑ってしまう', '自分の判断にも確信が持てず、迷い続けることがあります。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('ATPK', 'strength', 1, '大きな構想力', '社会や組織の「あるべき姿」を、全体として描けます。'),
	('ATPK', 'strength', 2, '筋を通す', '正しいと決めたことは、周りの空気に流されず守ります。'),
	('ATPK', 'strength', 3, '仕組みづくり', '理念をルールや役割に落とし込み、人が動ける形にします。'),
	('ATPK', 'strength', 4, '責任感', '引き受けた役目を、最後まで投げ出さずに果たします。'),
	('ATPK', 'weakness', 1, '理想を押しつけがち', '自分の描いた正しさを、他人にも求めすぎることがあります。'),
	('ATPK', 'weakness', 2, '現場の声を聞き逃す', '構想を優先して、実際に困っている人の声が届きにくくなります。'),
	('ATPK', 'weakness', 3, '融通がきかない', '決めたルールの例外を認めるのが苦手です。'),
	('ATPK', 'weakness', 4, '失望しやすい', '現実が理想に届かないと、人や社会に落胆しがちです。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('ATPS', 'strength', 1, '問いで考えを深める', '鋭い質問で、相手も気づいていなかった考えを引き出します。'),
	('ATPS', 'strength', 2, '正直さ', '都合のいい答えでごまかさず、分からないことは分からないと言えます。'),
	('ATPS', 'strength', 3, '考えるきっかけをつくる', '人の集まる場で、みんなが立ち止まって考える機会を生みます。'),
	('ATPS', 'strength', 4, '根拠へのこだわり', '表面の結論より、それを支える理由をはっきりさせようとします。'),
	('ATPS', 'weakness', 1, '相手を追い詰めがち', '問いを重ねるうちに、相手が責められていると感じることがあります。'),
	('ATPS', 'weakness', 2, '煙たがられやすい', '当たり前を問い直す姿勢が、場の空気を乱すと受け取られます。'),
	('ATPS', 'weakness', 3, '話がまとまらない', '問うこと自体に夢中になり、話し合いが結論に届かないことがあります。'),
	('ATPS', 'weakness', 4, '自分の暮らしが後回し', '議論や正しさを優先して、自分の生活や損得に無頓着になりがちです。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('AELK', 'strength', 1, '習慣の力', 'よいと分かったことを、毎日淡々と続けられます。'),
	('AELK', 'strength', 2, '足るを知る', '多くを持たなくても、身の回りのもので満ち足りていられます。'),
	('AELK', 'strength', 3, '体で覚えた知恵', '本で読んだことより、自分で試して身につけたことを頼りにします。'),
	('AELK', 'strength', 4, '動じない心', '季節の移り変わりを受け入れるように、思いどおりにいかないことも受け止めます。'),
	('AELK', 'weakness', 1, '変化を避けがち', '慣れたやり方が崩れるのを嫌い、新しいことに手を出しにくいです。'),
	('AELK', 'weakness', 2, '助けを求めない', '自分でなんとかしようとして、困っていても人に頼りません。'),
	('AELK', 'weakness', 3, '理屈の話が苦手', '経験の裏付けがない話には、関心を持ちにくいところがあります。'),
	('AELK', 'weakness', 4, '周りから分かりにくい', '口数が少なく淡々としているので、何を考えているか伝わりにくいです。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('AELS', 'strength', 1, '身軽さ', '持ち物や肩書きに縛られず、必要ならすぐに身を移せます。'),
	('AELS', 'strength', 2, '本音で話す', '相手の地位や場の空気に関係なく、思ったことをはっきり言えます。'),
	('AELS', 'strength', 3, '自分で確かめる', '世間の常識も、試して納得するまでは鵜呑みにしません。'),
	('AELS', 'strength', 4, '逆境に強い', '少ないもので暮らせるので、失うことをあまり恐れません。'),
	('AELS', 'weakness', 1, '角が立ちやすい', '率直すぎる物言いが、相手を怒らせることがあります。'),
	('AELS', 'weakness', 2, 'ルールを軽く見る', '意味が分からない決まりごとを、守らずに済ませがちです。'),
	('AELS', 'weakness', 3, '協力が続かない', '人と足並みをそろえるのが苦手で、共同作業が長続きしにくいです。'),
	('AELS', 'weakness', 4, '冷めた目になりやすい', '物事を笑い飛ばすうちに、何に対しても距離を置いてしまうことがあります。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('AEPK', 'strength', 1, '頼れる実行力', '任された仕事を、現場で着実に形にします。'),
	('AEPK', 'strength', 2, '変えられないことに動じない', '自分の力の及ばないことに振り回されず、できることに集中します。'),
	('AEPK', 'strength', 3, '黙って引き受ける誠実さ', '目立たない仕事でも、必要なら進んで担います。'),
	('AEPK', 'strength', 4, '場を安定させる', 'ルールと手順を守り、周りが安心して動ける土台をつくります。'),
	('AEPK', 'weakness', 1, '抱え込みがち', '務めを優先するあまり、無理をしていても弱音を吐きません。'),
	('AEPK', 'weakness', 2, '気持ちを抑えすぎる', '冷静でいようとして、自分の感情を後回しにしてしまいます。'),
	('AEPK', 'weakness', 3, '仕組みを疑いにくい', '決まったやり方を信頼するぶん、仕組みそのものを見直すのが遅れます。'),
	('AEPK', 'weakness', 4, '人にも同じ水準を求める', '自分が果たしている務めを、周りにも当然のように期待しがちです。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('AEPS', 'strength', 1, '現場からの改善', '実際に見た問題をもとに、具体的な直し方を示せます。'),
	('AEPS', 'strength', 2, '言うべきことを言う', '誰もが黙っているおかしな点を、はっきり指摘します。'),
	('AEPS', 'strength', 3, '事実に基づく判断', '印象や評判ではなく、自分で確かめた事実をもとに考えます。'),
	('AEPS', 'strength', 4, '弱い立場への目配り', '制度のすき間で困っている人に、いち早く気づきます。'),
	('AEPS', 'weakness', 1, '批判が先に立つ', '良い点より問題点が目につき、否定的に見られることがあります。'),
	('AEPS', 'weakness', 2, '反発を招きやすい', '耳の痛い指摘を続けるうちに、敵をつくってしまうことがあります。'),
	('AEPS', 'weakness', 3, '気が休まらない', '直すべきことが次々に見えて、なかなか肩の力を抜けません。'),
	('AEPS', 'weakness', 4, '妥協が苦手', '正しさにこだわるあまり、落としどころを探すのが遅れます。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HTLK', 'strength', 1, '考えることを楽しめる', '難しい問題も、苦行ではなく楽しみとして向き合えます。'),
	('HTLK', 'strength', 2, '穏やかな楽観', '世界はおおむねうまくできていると感じ、不安に飲まれにくいです。'),
	('HTLK', 'strength', 3, '豊かな内面', 'ひとりの時間を退屈せず、本や考えごとで満たせます。'),
	('HTLK', 'strength', 4, '調和を見つける目', 'ばらばらに見える物事の間に、つながりや美しさを見いだします。'),
	('HTLK', 'weakness', 1, '腰が重い', '考えるのが楽しくて、実際に動き出すのが後回しになりがちです。'),
	('HTLK', 'weakness', 2, '楽観しすぎる', '「なんとかなる」と思うあまり、問題への備えが甘くなることがあります。'),
	('HTLK', 'weakness', 3, '出不精', '居心地のいい場所から出るのがおっくうで、新しい出会いを逃しがちです。'),
	('HTLK', 'weakness', 4, '不快なことを先送りする', '平穏を保とうとして、向き合うべき問題から目をそらしてしまいます。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HTLS', 'strength', 1, '心の平静', 'どの説にも振り回されないので、議論が荒れても落ち着いていられます。'),
	('HTLS', 'strength', 2, '自由な発想', '決まった答えに縛られず、思いがけない見方を楽しめます。'),
	('HTLS', 'strength', 3, '押しつけない', '自分の考えを人に強いず、相手の考えもそのまま受け止めます。'),
	('HTLS', 'strength', 4, '頭の中で遊べる', 'ひとりで空想や思考実験を広げ、退屈することがありません。'),
	('HTLS', 'weakness', 1, '立場を決めない', '判断を保留し続けて、何を考えているのか分からないと思われがちです。'),
	('HTLS', 'weakness', 2, '現実感が薄れる', '空想に浸るうちに、目の前の用事を忘れることがあります。'),
	('HTLS', 'weakness', 3, '関わりを避ける', '面倒な議論や対立から、早めに身を引いてしまいます。'),
	('HTLS', 'weakness', 4, 'やる気に波がある', '興味が向かないことには、なかなか手がつきません。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HTPK', 'strength', 1, '場を和ませる', '人の集まりで、誰もが話しやすい空気をつくります。'),
	('HTPK', 'strength', 2, '理念を語る力', '大切な考えを、聞き手の心が動く言葉で伝えられます。'),
	('HTPK', 'strength', 3, '人をつなぐ', '違う立場の人たちの共通点を見つけ、橋渡しをします。'),
	('HTPK', 'strength', 4, '美しいものへの感受性', '言葉や芸術、よくできた仕組みの美しさを、人と分かち合えます。'),
	('HTPK', 'weakness', 1, '対立を避けがち', '和やかさを守ろうとして、言うべき反対意見を飲み込みます。'),
	('HTPK', 'weakness', 2, '話が理想に寄る', '美しい理念を語るぶん、実際の段取りが後回しになりがちです。'),
	('HTPK', 'weakness', 3, '楽しい場に流される', '語らいが楽しくて、やるべきことを先延ばしにしてしまいます。'),
	('HTPK', 'weakness', 4, '人の目が気になる', '場の調和を大事にするあまり、どう見られているかを気にしすぎます。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HTPS', 'strength', 1, '議論を楽しくする', '堅い話し合いにも、遊び心と笑いを持ち込めます。'),
	('HTPS', 'strength', 2, '発想の転換', '常識をひっくり返す問いで、行き詰まった話に新しい道を開きます。'),
	('HTPS', 'strength', 3, '頭の回転の速さ', 'その場で論点をつかみ、すぐに切り返せます。'),
	('HTPS', 'strength', 4, '勝ち負けにこだわらない', '議論の勝敗より、やり取りそのものを味わえます。'),
	('HTPS', 'weakness', 1, '茶化しているように見える', '面白がる姿勢が、真剣な相手には不誠実に映ることがあります。'),
	('HTPS', 'weakness', 2, '本音が見えにくい', '議論のためにあえて反対側に立つうちに、自分の考えがどこにあるか分かりにくくなります。'),
	('HTPS', 'weakness', 3, '飽きやすい', '答えが見えた話題には興味を失い、最後まで付き合わないことがあります。'),
	('HTPS', 'weakness', 4, '言いすぎる', '面白さを優先して、相手を傷つける一言を口にしてしまうことがあります。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HELK', 'strength', 1, '友情を育てる', '少数の親しい人との関係を、長く大切に保てます。'),
	('HELK', 'strength', 2, '小さな幸せに気づく', 'おいしい食事や穏やかな会話など、日々の喜びを味わえます。'),
	('HELK', 'strength', 3, '不安に強い', '余計な心配を手放し、今ここの暮らしに心を向けられます。'),
	('HELK', 'strength', 4, '無理をしない', '自分にとって心地よい暮らしの加減を、経験から知っています。'),
	('HELK', 'weakness', 1, '内輪にこもりがち', '親しい人との時間を優先して、外の世界との関わりが薄くなります。'),
	('HELK', 'weakness', 2, '挑戦を避ける', '今の穏やかさを守りたくて、リスクのある変化に踏み出しにくいです。'),
	('HELK', 'weakness', 3, '社会の問題に距離を置く', '自分の手の届かないことだと考え、関わらずに済ませがちです。'),
	('HELK', 'weakness', 4, '現状に満足しすぎる', '満ち足りているぶん、伸ばせる力をそのままにしてしまうことがあります。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HELS', 'strength', 1, '好奇心の強さ', '新しい場所や体験に、気軽に飛び込めます。'),
	('HELS', 'strength', 2, '切り替えの早さ', '合わないと分かれば、こだわらずに次へ移れます。'),
	('HELS', 'strength', 3, '実感で選ぶ', '評判や決まりより、自分が見て感じたことを信じて選べます。'),
	('HELS', 'strength', 4, '人の肩の力を抜く', '堅苦しさがなく、一緒にいる人を気楽にさせます。'),
	('HELS', 'weakness', 1, '長続きしにくい', '楽しさが薄れると、途中で興味を手放してしまいます。'),
	('HELS', 'weakness', 2, '約束が軽くなる', 'その場の気分を優先して、先の予定や決まりを後回しにしがちです。'),
	('HELS', 'weakness', 3, '根を張りにくい', 'しがらみを避けるうちに、深い関係や居場所が育ちにくくなります。'),
	('HELS', 'weakness', 4, '先の備えが甘い', '今の楽しさを優先して、将来の準備がおろそかになることがあります。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HEPK', 'strength', 1, '整理して形にする', '観察した物事を分類し、誰にでも使える形にまとめます。'),
	('HEPK', 'strength', 2, 'ほどよい加減を見つける', '極端に走らず、ちょうどよい中間を見つけられます。'),
	('HEPK', 'strength', 3, '周りと楽しむ', '仕事も学びも、仲間と一緒に楽しみながら進められます。'),
	('HEPK', 'strength', 4, '教えるのがうまい', '経験から得た知識を、筋道を立てて人に伝えられます。'),
	('HEPK', 'weakness', 1, '何でも分類したがる', '整理にこだわるあまり、型にはまらない物事を取りこぼすことがあります。'),
	('HEPK', 'weakness', 2, '無難にまとまりがち', '中庸を大事にするぶん、思い切った案を出しにくいです。'),
	('HEPK', 'weakness', 3, '手を広げすぎる', '役に立ちそうなことに次々と関わり、忙しくなりすぎます。'),
	('HEPK', 'weakness', 4, '常識を前提にしがち', '今の仕組みがうまく回っていると考え、根本から問い直すのが遅れます。');
--> statement-breakpoint
INSERT INTO `type_qualities` (`type_code`, `kind`, `sort_order`, `title`, `description`) VALUES
	('HEPS', 'strength', 1, 'まず試す行動力', '考え込むより先に、小さく試して確かめます。'),
	('HEPS', 'strength', 2, '失敗から学ぶ', 'うまくいかなくても落ち込まず、やり方を変えて次に生かします。'),
	('HEPS', 'strength', 3, '人と組むのがうまい', 'いろいろな人と気軽に関わり、一緒に新しいことを始められます。'),
	('HEPS', 'strength', 4, '柔軟さ', '状況が変われば、決めていた方針にもこだわらずに変えられます。'),
	('HEPS', 'weakness', 1, 'ひとつを深めきれない', '次々と新しいことを試すうちに、どれも途中になることがあります。'),
	('HEPS', 'weakness', 2, '行き当たりばったりに見える', 'やりながら考えるので、周りには計画がないように映ります。'),
	('HEPS', 'weakness', 3, '方針が変わりすぎる', '柔軟さが行きすぎて、一緒に動く人を振り回すことがあります。'),
	('HEPS', 'weakness', 4, '長い目で見るのが苦手', '目の前の手応えを追ううちに、遠い先の影響を見落としがちです。');
