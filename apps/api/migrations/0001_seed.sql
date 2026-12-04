-- 生成物。編集しないこと（src/db/seed.ts から npm run db:seed -w @grek/api で作る）
INSERT INTO `axes` (`id`, `name`, `negative_label`, `positive_label`, `negative_code`, `positive_code`, `default_pole`, `sort_order`) VALUES ('good', '善の所在', '禁欲・徳', '快楽・平静', 'A', 'H', 'negative', 1);
--> statement-breakpoint
INSERT INTO `axes` (`id`, `name`, `negative_label`, `positive_label`, `negative_code`, `positive_code`, `default_pole`, `sort_order`) VALUES ('knowledge', '知の源泉', '観想・理論', '経験・実践', 'T', 'E', 'negative', 2);
--> statement-breakpoint
INSERT INTO `axes` (`id`, `name`, `negative_label`, `positive_label`, `negative_code`, `positive_code`, `default_pole`, `sort_order`) VALUES ('society', '社会との距離', '隠遁・自足', '参与・義務', 'L', 'P', 'positive', 3);
--> statement-breakpoint
INSERT INTO `axes` (`id`, `name`, `negative_label`, `positive_label`, `negative_code`, `positive_code`, `default_pole`, `sort_order`) VALUES ('stance', '世界への構え', '秩序への信頼', '懐疑・吟味', 'K', 'S', 'positive', 4);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('ATLK', '星辰の観想者', '欲を抑え、ひとり静かに世界の理を思索する。宇宙には秩序があると信じ、それを理解することを徳とする', 1);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('ATLS', '沈黙の探究者', '欲を抑えて独りで考え抜くが、答えを急がない。確かに見えるものほど疑ってかかる', 2);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('ATPK', '理想国家の設計者', '正しい理念を頭で描き、それに沿って社会を形づくろうとする。秩序と徳を重んじる', 3);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('ATPS', '広場の問答家', '人々の中に入り、問いを投げかけて当たり前を揺さぶる。原理を求めつつ、安易な答えは信じない', 4);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('AELK', '山野の修行者', '経験から学んだ節度ある暮らしを、ひとりで淡々と守る。自然の決まりに身を委ねる', 5);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('AELS', '樽に住む自由人', '慣習や持ち物を捨て、実地で確かめたものだけを信じる。世間の常識を笑い飛ばす', 6);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('AEPK', '柱廊の守り手', '務めを果たすことを徳とし、現場で役割を担う。世界は理にかなって動いていると信じる', 7);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('AEPS', '現場の批評家', '社会に関わりながら、経験をもとに制度や慣習を吟味し続ける。正しさのためなら耳の痛いことも言う', 8);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HTLK', '書斎の楽天家', '静かな思索そのものを楽しみとし、世界の調和に安らぎを見いだす', 9);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HTLS', '夢想する懐疑家', 'ひとりで考えることを楽しみつつ、どんな説にも距離を置く。判断を保留して心の平静を保つ', 10);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HTPK', '饗宴の語り手', '人と語らい、美しい理念を分かち合うことに喜びを感じる。調和のとれた社会を思い描く', 11);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HTPS', '談論の遊び手', '議論そのものを楽しむ。人の集まる場で、常識をひっくり返す問いを投げて面白がる', 12);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HELK', '庭園の友', '親しい人との穏やかな日々を何より大切にする。経験に学び、余計な欲や不安から離れて暮らす', 13);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HELS', '気ままな旅人', '自分の目で見て楽しいものを選び、しがらみからは距離を置く。決まりごとより実感を信じる', 14);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HEPK', '学園の実務家', '観察と経験から物事を体系立て、社会の中で役立てる。よく生きることを人々と共に楽しむ', 15);
--> statement-breakpoint
INSERT INTO `types` (`code`, `name`, `description`, `sort_order`) VALUES ('HEPS', '市場の実験家', '人と関わりながら、試して確かめることを楽しむ。うまくいかなければやり方ごと変える', 16);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('socrates', 'ソクラテス', NULL, '無知の知を自覚し、問答によって吟味し続けた哲学者', '単に生きることではなく、善く生きることが大切である', 'socrates', -1, 0, 1, 3, 1);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('plato', 'プラトン', 'アカデメイア派', 'イデアを善とするプラトン学派の祖', '自分自身に打ち勝つことは、最高で、最も崇高な勝利である', 'plato', -2, -3, 1, -1, 2);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('aristotle', 'アリストテレス', '逍遙学派', '観察と経験をもとに学問を体系化した逍遙学派の祖', 'プラトンは私の友である。しかし、彼よりも真実を私は友とする', 'aristotle', 0, 3, 3, -1, 3);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('diogenes', 'ディオゲネス', 'キュニコス派', '慣習を捨て、自然に従う簡素な生き方を実践したキュニコス派の哲学者', 'そこに立たれると日が当たらないから、どいてくれ', 'diogenes', -3, 1, -2, 2, 4);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('epicurus', 'エピクロス', 'エピクロス派', '心の平穏を善とする学派の祖', '私にパンと水さえあれば、ゼウスと幸福を競うことができる', 'epicurus', 3, 1, -3, -1, 5);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('zeno', 'ゼノン（キティオン）', 'ストア派', '理性に従って生きることを善とするストア派の祖', '自然（理性）に従って生きよ', 'zeno', -2, 0, 2, -3, 6);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('96784649-fe53-4cd9-b353-3f0d01a5484f', 'good', '人生でいちばん大切なのは、心穏やかに楽しく過ごすことだと思う', 0, 1, 1, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('4d20c17f-6ecd-40f8-8e85-2fb6eb1c0f00', 'knowledge', '理屈を学ぶより、実際にやってみて覚えるほうが身につく', 0, 1, 2, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('8bc4446f-496b-4aae-9d28-823f0e1e0769', 'society', '社会の中で自分の役割を果たすことに、生きがいを感じる', 0, 1, 3, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('19334a64-5a73-4ea3-915d-87ab82e5b838', 'stance', 'みんなが当たり前だと思っていることも、本当にそうか疑ってみたくなる', 0, 1, 4, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('434f9680-8102-44bc-8fbc-affd048c7f33', 'good', '欲しいものがあっても、自分で決めた我慢は守り通したい', 1, 0, 5, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('e7e84004-2d87-4d03-8954-d39d899839fe', 'knowledge', '人から聞いた話より、自分で体験したことのほうが信頼できる', 0, 0, 6, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('50c049bb-2d37-47c0-b8cf-8bd89c8440b2', 'society', '気の合う少数の人と静かに暮らせれば、それで十分だ', 1, 0, 7, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('37284446-1b0b-4c69-a74b-73bb475741ef', 'stance', '世の中の出来事は、おおむね筋道や決まりに沿って動いていると思う', 1, 0, 8, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('ed85a496-2da5-4a33-9198-118d6c4a31dc', 'good', 'ぜいたくなものでも、気に入ったなら遠慮せず手に入れたい', 0, 0, 9, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('65ba73b3-c9ca-4111-88f3-d414f74643eb', 'knowledge', '新しいことは、まず原理や仕組みを理解してから取りかかりたい', 1, 0, 10, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('5a8cf0e4-97a0-4588-ad7f-8780cadfa2d2', 'society', '地域や職場で頼まれた役目は、できるだけ引き受けたい', 0, 0, 11, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('5dd958ca-07fb-40fd-a235-60d9c7ff51f9', 'stance', 'ある考えを聞いたら、まず反対の立場から考えてみる', 0, 0, 12, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('94df5687-327a-41b7-bced-03f304f1a52f', 'good', 'つらい思いをしてまで立派になるより、気楽に暮らしたい', 0, 0, 13, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('53a4b019-388b-4dff-bb48-087febf58aaa', 'knowledge', '理屈を考えるより、たくさんの実例を集めたほうが正しい答えに近づける', 0, 0, 14, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('ac71b609-66fa-4f02-888a-39822dcdf264', 'society', '社会の課題は、自分も関わって良くしていく責任があると思う', 0, 0, 15, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('dd56164d-0876-4967-a822-525001140d85', 'stance', 'うまくいかないことが起きても、いずれ何か意味があったと思える', 1, 0, 16, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('82d78f8a-e68c-4a18-977f-f3434fafe0bf', 'good', '楽な道があっても、苦しくても努力する道を選びたい', 1, 0, 17, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('9db1c48d-2c92-418a-a89a-915429c16000', 'knowledge', '見たり試したりしなくても、じっくり考えれば分かることは多い', 1, 0, 18, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('19f410d0-e32e-49a1-9d92-d96f080ed90e', 'society', 'ひとりで過ごす時間があれば、人づきあいは多くなくてよい', 1, 0, 19, 1);
--> statement-breakpoint
INSERT INTO `questions` (`id`, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active`) VALUES ('bc07666b-5a67-417f-aa19-f9e8ec08d7f3', 'stance', '「確かだ」と言い切れることは、ほとんどないと思う', 0, 0, 20, 1);
