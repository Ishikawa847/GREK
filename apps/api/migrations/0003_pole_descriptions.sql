ALTER TABLE `axes` ADD `negative_description` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `axes` ADD `positive_description` text DEFAULT '' NOT NULL;--> statement-breakpoint
-- 結果画面の「性格特性」で出す極の解説を入れる（#55）
--> statement-breakpoint
UPDATE `axes` SET `negative_description` = '欲しいものより、「どう生きるのが正しいか」を先に考えます。楽ができる場面でも、自分で決めた筋を通すことに満足を覚えます。誘惑や損得に流されない、ぶれない芯を持っています。', `positive_description` = 'よく生きるとは、心が穏やかで満ち足りていることだと考えます。おいしい食事や気の合う人との時間を大切にし、いらない苦しみは避けて通ります。ここでいう快楽はぜいたくではなく、不安や痛みのない落ち着いた状態のことです。' WHERE `id` = 'good';
--> statement-breakpoint
UPDATE `axes` SET `negative_description` = '物事の背後にある原理や、「そもそもそれは何か」を考えることに惹かれます。手を動かす前に頭の中で筋道を組み立て、納得できる説明を求めます。一つひとつの例より、それらを貫く法則に関心が向きます。', `positive_description` = '自分の目で見て、やってみて確かめたことを信じます。理屈がきれいでも、現実でうまくいかなければ考え直します。観察と試行錯誤を重ねて、知恵を身につけていきます。' WHERE `id` = 'knowledge';
--> statement-breakpoint
UPDATE `axes` SET `negative_description` = '世間の評価や広い人づきあいから少し距離を置き、自分の手の届く範囲を満たすことを大切にします。ひとりの時間や、少数の親しい人との関係の中で、心の自由を保ちます。「隠れて生きよ」というエピクロスの言葉のように、目立たない暮らしに豊かさを見いだします。', `positive_description` = '人は社会の中で生きるものだと考え、集まりの中での役割や責任を引き受けます。話し合いの場に加わり、周りをよくするために動くことにやりがいを感じます。古代ギリシャの人々がポリス（都市国家）の一員であることを誇ったように、自分の居場所との関わりを大切にします。' WHERE `id` = 'society';
--> statement-breakpoint
UPDATE `axes` SET `negative_description` = '世界には筋の通った秩序があり、物事はおおむね理にかなって動いていると考えます。ルールや仕組みを信頼し、その流れの中で自分の役割を果たそうとします。先が読めることに安心を覚え、確かな土台の上に物事を積み上げていきます。', `positive_description` = '当たり前とされていることほど、本当にそうかと問い直します。結論を急がず、別の見方や反対の例を探すことを楽しみます。「懐疑」のもとになったギリシャ語のスケプシスは、もともと「よく見て調べること」という意味です。' WHERE `id` = 'stance';
