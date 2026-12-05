-- Custom SQL migration file, put your code below! --
-- 哲学者を16人にし、16タイプに1人ずつ置く（#47）。各軸の座標は ±2 にそろえる
--> statement-breakpoint
UPDATE `philosophers` SET `coord_good` = -2, `coord_knowledge` = -2, `coord_society` = 2, `coord_stance` = 2 WHERE `id` = 'socrates';
--> statement-breakpoint
UPDATE `philosophers` SET `coord_good` = -2, `coord_knowledge` = -2, `coord_society` = 2, `coord_stance` = -2 WHERE `id` = 'plato';
--> statement-breakpoint
UPDATE `philosophers` SET `coord_good` = 2, `coord_knowledge` = 2, `coord_society` = 2, `coord_stance` = -2 WHERE `id` = 'aristotle';
--> statement-breakpoint
UPDATE `philosophers` SET `coord_good` = -2, `coord_knowledge` = 2, `coord_society` = -2, `coord_stance` = 2 WHERE `id` = 'diogenes';
--> statement-breakpoint
UPDATE `philosophers` SET `coord_good` = 2, `coord_knowledge` = 2, `coord_society` = -2, `coord_stance` = -2 WHERE `id` = 'epicurus';
--> statement-breakpoint
UPDATE `philosophers` SET `coord_good` = -2, `coord_knowledge` = 2, `coord_society` = 2, `coord_stance` = -2 WHERE `id` = 'zeno';
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('pythagoras', 'ピタゴラス', 'ピタゴラス派', '数のうちに宇宙の調和を見いだし、戒律を守る共同体を率いた哲学者', '万物は数である', 'pythagoras', -2, -2, -2, -2, 7);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('pyrrho', 'ピュロン', '懐疑派', 'あらゆる判断を保留することで、心の平静に至ると説いた懐疑派の祖', 'どれ一つとして、こうである以上にそうであるわけではない', 'pyrrho', -2, -2, -2, 2, 8);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('heraclitus', 'ヘラクレイトス', NULL, '万物の流転と、その変化を貫くロゴスを説いた孤高の哲学者', '同じ川に二度入ることはできない', 'heraclitus', -2, 2, -2, -2, 9);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('crates', 'クラテス（テーバイ）', 'キュニコス派', '財産を捨て、人々の家を訪ねては諭して回ったキュニコス派の哲学者', '私の祖国は無名と貧しさであり、それは運命にも奪われない', 'crates', -2, 2, 2, 2, 10);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('democritus', 'デモクリトス', '原子論', '万物を原子と空虚から説明し、快活な心を善とした「笑う哲学者」', '祝祭のない人生は、宿屋のない長い旅路である', 'democritus', 2, -2, -2, -2, 11);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('timon', 'ティモン（プレイウス）', '懐疑派', 'ピュロンの教えを風刺詩に託して広めた懐疑派の詩人哲学者', '現れているものは、どこへ行っても力を持つ', 'timon', 2, -2, -2, 2, 12);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('plutarch', 'プルタルコス', 'プラトン派', '『英雄伝』『食卓歓談集』を著し、故郷の公職とデルポイの神官を務めたプラトン派の哲学者', '精神は、器のように満たすものではなく、薪のように火をつけるものである', 'plutarch', 2, -2, 2, -2, 13);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('protagoras', 'プロタゴラス', 'ソフィスト', '人間を万物の尺度とし、弁論と徳を教えたソフィスト', '人間は万物の尺度である', 'protagoras', 2, -2, 2, 2, 14);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('aristippus', 'アリスティッポス', 'キュレネ派', '目の前の快楽を善とし、どんな境遇にも身を合わせたキュレネ派の祖', '私は持つが、持たれはしない', 'aristippus', 2, 2, -2, 2, 15);
--> statement-breakpoint
INSERT INTO `philosophers` (`id`, `name`, `school`, `description`, `quote`, `image_key`, `coord_good`, `coord_knowledge`, `coord_society`, `coord_stance`, `sort_order`) VALUES ('thales', 'タレス', 'ミレトス派', '万物の根源を水とし、日食を予言したと伝わる最初の哲学者', '最も難しいのは自分自身を知ることであり、最も易しいのは他人に忠告することである', 'thales', 2, 2, 2, 2, 16);
