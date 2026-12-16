/* 게임 설명글 7개 언어 — 뜻 언어(MEAN)에 맞춰 바뀜 */
window.TTK_GUIDE = {
ko: {
 h1:'다국어 단어 벽돌깨기',
 doc:'다국어 단어 벽돌깨기 | 똑똑게임',
 html:`<h2>게임 방법</h2>
<p>받침대로 공을 튕겨서 단어가 적힌 벽돌을 깨요. 벽돌이 깨지면 그 단어의 발음을 먼저 들려주고, 이어서 뜻을 읽어줘요. 단어는 모두 3,000개로, 쉬운 단어부터 어려운 단어까지 10단계에 300개씩 들어 있어요. 한 판에 단어 12개가 나오고, 다음 판에는 아직 안 배운 단어가 먼저 나와요.</p>
<h4>조작법</h4>
<ul><li>폰: 화면을 끌어서 받침대를 움직이고, 탭하면 공이 나가요.</li><li>PC: ← → 키로 움직이고, 스페이스바로 공을 발사해요.</li></ul>
<h4>7개 언어로 공부해요</h4>
<p>처음 화면의 🌐 버튼에서 <b>배울 언어</b>와 <b>뜻 언어</b>를 따로 고를 수 있어요. 영어, 한국어, 일본어, 중국어, 베트남어, 러시아어, 프랑스어를 지원해요. 예를 들어 배울 언어를 일본어, 뜻 언어를 한국어로 하면 일본어 단어가 벽돌에 나오고 일본어 발음과 한국어 뜻을 읽어줘요. 게임 화면과 이 설명글도 뜻 언어로 바뀌어요. 진행 기록은 배울 언어마다 따로 저장돼요.</p>
<h4>단계를 골라서 시작할 수 있어요</h4>
<p>1단계를 꼭 깨지 않아도 원하는 단계부터 바로 할 수 있어요. 단계마다 몇 개를 배웠는지 기록되고, 300개를 다 배우면 별(★)이 붙어요. 기록은 이 기기에 저장돼요.</p>
<h4>재미 요소</h4>
<ul>
<li><b>🔩 쇠벽과 동굴</b>: 판마다 벽돌 모양이 바뀌어요. 회색 쇠벽은 깨지지 않아요. 쇠벽 동굴의 작은 구멍으로 공을 넣으면 안에서 튕기며 한꺼번에 와르르 깨요.</li><li><b>📝 판 끝 퀴즈</b>: 경기 중에는 멈추지 않아요. 한 판을 다 깨면 방금 깬 단어 2개의 뜻을 골라요. 맞히면 보너스 점수, 틀리면 '틀린 단어 복습'에 모아둬요.</li>
<li><b>⚪ 공 추가 벽돌</b>: 깨면 공이 세 개로 늘어나요.</li>
<li><b>↔ 받침대 벽돌</b>: 깨면 10초 동안 받침대가 길어져요.</li>
<li><b>단단한 벽돌</b>: 테두리가 은색인 벽돌은 두 번 맞혀야 깨져요. 단계가 올라갈수록 많아지고, 공은 빨라지고 받침대는 짧아져요.</li>
<li><b>콤보</b>: 공을 놓치지 않고 계속 깨면 5개마다 점수가 2배, 3배로 올라가요.</li>
<li><b>📅 오늘의 도전</b>: 매일 새 단어 12개가 골라져요. 하루 한 판으로 꾸준히 해 보세요.</li>
<li><b>📝 틀린 단어 복습</b>: 퀴즈에서 틀린 단어만 모아서 다시 나와요. 맞히면 목록에서 빠져요.</li>
<li><b>🏆 순위표</b>: 오늘의 도전과 단계별로 다른 사람과 점수를 겨뤄요.</li>
</ul>
<h4>이렇게 하면 더 잘 외워져요</h4>
<ul><li>소리를 따라 소리 내어 말해 보세요. 듣고 말하면 기억에 오래 남아요.</li><li>게임이 끝나면 '오늘 배운 단어'를 하나씩 눌러 다시 들어 보세요.</li><li>하루 5분씩 매일 하는 게 한 번에 오래 하는 것보다 효과가 좋아요.</li></ul>
<h4>단계 구성</h4>
<p id="themeList"></p>`,
 levels:'{n}단계 {s}', per:'(단계마다 300개)',
 foot1:'발음은 기기에 들어 있는 음성으로 읽어줘요. 기기마다 목소리가 조금 다를 수 있어요.'
},
en: {
 h1:'Multilingual Word Bricks',
 doc:'Multilingual Word Bricks | TtokTtok Game',
 html:`<h2>How to play</h2>
<p>Bounce the ball with the paddle to break bricks that carry words. When a brick breaks, you first hear the word pronounced, then its meaning. There are 3,000 words in total, 300 in each of 10 levels from easy to hard. Each round shows 12 words, and words you haven't learned yet come first in the next round.</p>
<h4>Controls</h4>
<ul><li>Phone: drag to move the paddle, tap to launch the ball.</li><li>PC: move with the ← → keys, launch with the space bar.</li></ul>
<h4>Learn in 7 languages</h4>
<p>With the 🌐 button on the start screen you choose the <b>language to learn</b> and the <b>meaning language</b> separately: English, Korean, Japanese, Chinese, Vietnamese, Russian and French. For example, learn Japanese with English meanings, and Japanese words appear on the bricks with Japanese pronunciation and English meanings. The game screen and this guide switch to your meaning language. Progress is saved separately for each language you learn.</p>
<h4>Start at any level</h4>
<p>You don't have to clear level 1 first. The game records how many words you've learned in each level, and a star (★) appears when you finish all 300. Progress is saved on this device.</p>
<h4>Fun features</h4>
<ul>
<li><b>🔩 Steel walls and caves</b>: the brick layout changes every round. Grey steel never breaks. Sneak the ball through a cave's small hole and it bounces around inside, smashing everything.</li><li><b>📝 End-of-round quiz</b>: play never stops mid-round. After you clear a round, pick the meaning of 2 words you just broke. Correct answers earn bonus points; wrong ones go to your review list.</li>
<li><b>⚪ Multi-ball brick</b>: turns your ball into three.</li>
<li><b>↔ Paddle brick</b>: makes the paddle longer for 10 seconds.</li>
<li><b>Tough bricks</b>: silver-edged bricks need two hits. Higher levels bring more of them, a faster ball and a shorter paddle.</li>
<li><b>Combo</b>: keep breaking without dropping the ball and your score multiplies every 5 bricks.</li>
<li><b>📅 Daily challenge</b>: 12 new words every day. One round a day keeps you going.</li>
<li><b>📝 Missed-word review</b>: replay only the words you got wrong. Answer correctly and they leave the list.</li>
<li><b>🏆 Leaderboard</b>: compete with others in the daily challenge and each level.</li>
</ul>
<h4>Tips to remember more</h4>
<ul><li>Repeat each word out loud. Hearing and saying it helps it stick.</li><li>After a game, tap the words in "Today's words" to hear them again.</li><li>Five minutes a day works better than one long session.</li></ul>
<h4>Levels</h4>
<p id="themeList"></p>`,
 levels:'Level {n} {s}', per:'(300 words each)',
 foot1:'Pronunciation uses the voices installed on your device, so it may sound a little different on each device.'
},
ja: {
 h1:'多言語 単語ブロック崩し',
 doc:'多言語 単語ブロック崩し | トクトクゲーム',
 html:`<h2>遊び方</h2>
<p>パドルでボールを跳ね返して、単語が書かれたブロックを壊します。ブロックが壊れると、まず単語の発音を聞かせ、続けて意味を読み上げます。単語は全部で3,000語、やさしい単語から難しい単語まで10レベルに300語ずつ入っています。1回に12語が出て、次の回にはまだ覚えていない単語が先に出ます。</p>
<h4>操作方法</h4>
<ul><li>スマホ：画面をドラッグしてパドルを動かし、タップでボールを発射します。</li><li>PC：← → キーで動かし、スペースキーで発射します。</li></ul>
<h4>7つの言語で学べます</h4>
<p>最初の画面の 🌐 ボタンで<b>学ぶ言語</b>と<b>意味の言語</b>を別々に選べます。英語、韓国語、日本語、中国語、ベトナム語、ロシア語、フランス語に対応しています。たとえば学ぶ言語を英語、意味の言語を日本語にすると、英語の単語がブロックに出て、英語の発音と日本語の意味を読み上げます。ゲーム画面とこの説明も意味の言語に変わります。記録は学ぶ言語ごとに別々に保存されます。</p>
<h4>好きなレベルから始められます</h4>
<p>レベル1をクリアしなくても、好きなレベルからすぐ遊べます。レベルごとに覚えた数が記録され、300語すべて覚えると星（★）が付きます。記録はこの端末に保存されます。</p>
<h4>楽しい要素</h4>
<ul>
<li><b>🔩 鉄の壁と洞窟</b>：ラウンドごとにブロックの形が変わります。灰色の鉄の壁は壊れません。洞窟の小さな穴にボールを入れると、中で跳ね回って一気に壊れます。</li><li><b>📝 ラウンド後クイズ</b>：プレイ中は止まりません。ラウンドをクリアすると、壊した単語2つの意味を選びます。正解でボーナス、間違えると「間違えた単語の復習」に入ります。</li>
<li><b>⚪ ボール追加ブロック</b>：ボールが3つに増えます。</li>
<li><b>↔ パドルブロック</b>：10秒間パドルが長くなります。</li>
<li><b>硬いブロック</b>：銀色の縁のブロックは2回当てないと壊れません。レベルが上がるほど増え、ボールは速く、パドルは短くなります。</li>
<li><b>コンボ</b>：ボールを落とさずに壊し続けると、5個ごとに得点が2倍、3倍になります。</li>
<li><b>📅 今日のチャレンジ</b>：毎日新しい12語が選ばれます。1日1回、続けてみましょう。</li>
<li><b>📝 間違えた単語の復習</b>：クイズで間違えた単語だけがもう一度出ます。正解すると一覧から消えます。</li>
<li><b>🏆 ランキング</b>：今日のチャレンジとレベルごとに、ほかの人と点数を競えます。</li>
</ul>
<h4>もっと覚えるコツ</h4>
<ul><li>音声に合わせて声に出して言ってみましょう。</li><li>ゲームの後、「今日覚えた単語」を押してもう一度聞きましょう。</li><li>1日5分を毎日続けるほうが、一度に長くやるより効果的です。</li></ul>
<h4>レベル構成</h4>
<p id="themeList"></p>`,
 levels:'レベル{n} {s}', per:'（各300語）',
 foot1:'発音は端末に入っている音声で読み上げます。端末によって声が少し違うことがあります。'
},
zh: {
 h1:'多语言单词打砖块',
 doc:'多语言单词打砖块 | 똑똑游戏',
 html:`<h2>玩法</h2>
<p>用挡板反弹小球，打碎写着单词的砖块。砖块碎掉时，会先读出单词的发音，再读出它的意思。一共3,000个单词，从简单到困难分为10个等级，每级300个。每局出现12个单词，下一局会优先出现还没学过的单词。</p>
<h4>操作方法</h4>
<ul><li>手机：拖动屏幕移动挡板，轻点发球。</li><li>电脑：用 ← → 键移动，按空格键发球。</li></ul>
<h4>用7种语言学习</h4>
<p>在开始画面的 🌐 按钮里，可以分别选择<b>要学的语言</b>和<b>释义语言</b>：英语、韩语、日语、中文、越南语、俄语、法语。例如要学的语言选英语、释义语言选中文，砖块上就会出现英语单词，并读出英语发音和中文意思。游戏画面和这段说明也会换成释义语言。学习记录按要学的语言分别保存。</p>
<h4>可以从任意等级开始</h4>
<p>不用先通过第1级，可以直接从想玩的等级开始。每个等级会记录学了多少个，300个全部学完会得到一颗星（★）。记录保存在这台设备上。</p>
<h4>趣味元素</h4>
<ul>
<li><b>🔩 铁墙和洞穴</b>：每一局砖块的形状都不同。灰色铁墙打不碎。把球从洞穴的小洞打进去，球会在里面来回弹，一下子打碎很多砖块。</li><li><b>📝 局末测验</b>：游戏中不会停下来。打完一局后，选出刚打碎的2个单词的意思。答对加分，答错会放进"错词复习"。</li>
<li><b>⚪ 加球砖块</b>：小球变成三个。</li>
<li><b>↔ 挡板砖块</b>：挡板变长10秒。</li>
<li><b>坚硬砖块</b>：银色边框的砖块要打两次才会碎。等级越高越多，球越快，挡板越短。</li>
<li><b>连击</b>：不漏球连续打碎，每5个得分翻2倍、3倍。</li>
<li><b>📅 每日挑战</b>：每天选出12个新单词。每天玩一局，坚持下去。</li>
<li><b>📝 错词复习</b>：只重新出现测验中答错的单词。答对就会从列表中移除。</li>
<li><b>🏆 排行榜</b>：在每日挑战和各个等级与其他人比拼分数。</li>
</ul>
<h4>记得更牢的方法</h4>
<ul><li>跟着声音大声读出来，听和说能记得更久。</li><li>游戏结束后，点"今天学的单词"再听一遍。</li><li>每天5分钟，比一次玩很久效果更好。</li></ul>
<h4>等级构成</h4>
<p id="themeList"></p>`,
 levels:'第{n}级 {s}', per:'（每级300个）',
 foot1:'发音使用设备自带的语音，不同设备的声音可能略有不同。'
},
vi: {
 h1:'Phá gạch từ vựng đa ngôn ngữ',
 doc:'Phá gạch từ vựng đa ngôn ngữ | TtokTtok Game',
 html:`<h2>Cách chơi</h2>
<p>Dùng thanh đỡ để đánh bóng phá những viên gạch có ghi từ vựng. Khi gạch vỡ, trò chơi đọc cách phát âm của từ trước, rồi đọc nghĩa. Có tổng cộng 3.000 từ, chia thành 10 cấp độ từ dễ đến khó, mỗi cấp 300 từ. Mỗi lượt có 12 từ, và lượt sau sẽ ưu tiên những từ bạn chưa học.</p>
<h4>Cách điều khiển</h4>
<ul><li>Điện thoại: kéo màn hình để di chuyển thanh đỡ, chạm để phóng bóng.</li><li>Máy tính: dùng phím ← → để di chuyển, phím cách để phóng bóng.</li></ul>
<h4>Học bằng 7 ngôn ngữ</h4>
<p>Ở nút 🌐 trên màn hình đầu, bạn chọn riêng <b>ngôn ngữ cần học</b> và <b>ngôn ngữ nghĩa</b>: tiếng Anh, tiếng Hàn, tiếng Nhật, tiếng Trung, tiếng Việt, tiếng Nga và tiếng Pháp. Ví dụ chọn học tiếng Hàn với nghĩa tiếng Việt, gạch sẽ hiện từ tiếng Hàn, đọc phát âm tiếng Hàn và nghĩa tiếng Việt. Màn hình trò chơi và phần hướng dẫn này cũng đổi sang ngôn ngữ nghĩa. Tiến độ được lưu riêng cho từng ngôn ngữ học.</p>
<h4>Bắt đầu từ cấp bất kỳ</h4>
<p>Không cần qua cấp 1 trước, bạn có thể chơi ngay cấp mình muốn. Mỗi cấp ghi lại số từ đã học, học đủ 300 từ sẽ được một ngôi sao (★). Tiến độ được lưu trên thiết bị này.</p>
<h4>Điểm thú vị</h4>
<ul>
<li><b>🔩 Tường thép và hang</b>: mỗi màn hình dạng gạch lại khác. Tường thép xám không vỡ. Đưa bóng qua lỗ nhỏ của hang, bóng sẽ nảy bên trong và phá vỡ hàng loạt.</li><li><b>📝 Câu đố cuối màn</b>: khi chơi không bị dừng. Phá xong một màn, hãy chọn nghĩa của 2 từ vừa phá. Đúng được điểm thưởng, sai sẽ vào danh sách ôn tập.</li>
<li><b>⚪ Gạch thêm bóng</b>: bóng tăng lên thành ba quả.</li>
<li><b>↔ Gạch thanh đỡ</b>: thanh đỡ dài ra trong 10 giây.</li>
<li><b>Gạch cứng</b>: gạch viền bạc cần đánh hai lần mới vỡ. Cấp càng cao càng nhiều, bóng nhanh hơn và thanh đỡ ngắn hơn.</li>
<li><b>Combo</b>: phá liên tục không để rơi bóng, cứ 5 viên điểm nhân 2, nhân 3.</li>
<li><b>📅 Thử thách hôm nay</b>: mỗi ngày chọn 12 từ mới. Mỗi ngày một lượt để học đều đặn.</li>
<li><b>📝 Ôn từ đã sai</b>: chỉ những từ trả lời sai mới xuất hiện lại. Trả lời đúng thì từ đó rời khỏi danh sách.</li>
<li><b>🏆 Bảng xếp hạng</b>: thi điểm với người khác ở thử thách hôm nay và từng cấp độ.</li>
</ul>
<h4>Mẹo nhớ lâu hơn</h4>
<ul><li>Đọc to theo giọng đọc. Nghe và nói giúp nhớ lâu hơn.</li><li>Sau khi chơi, chạm vào "Từ học hôm nay" để nghe lại.</li><li>Mỗi ngày 5 phút hiệu quả hơn chơi một lần thật lâu.</li></ul>
<h4>Các cấp độ</h4>
<p id="themeList"></p>`,
 levels:'Cấp {n} {s}', per:'(mỗi cấp 300 từ)',
 foot1:'Phát âm dùng giọng đọc có sẵn trên thiết bị, nên mỗi thiết bị có thể nghe hơi khác nhau.'
},
ru: {
 h1:'Многоязычные слова-кирпичики',
 doc:'Многоязычные слова-кирпичики | TtokTtok Game',
 html:`<h2>Как играть</h2>
<p>Отбивайте мяч платформой и разбивайте кирпичики со словами. Когда кирпичик разбивается, сначала звучит произношение слова, а затем его перевод. Всего 3 000 слов: 10 уровней от простого к сложному, по 300 слов в каждом. В каждом раунде 12 слов, а в следующем раунде первыми идут слова, которые вы ещё не выучили.</p>
<h4>Управление</h4>
<ul><li>Телефон: двигайте платформу пальцем, касание запускает мяч.</li><li>Компьютер: клавиши ← → двигают платформу, пробел запускает мяч.</li></ul>
<h4>Учите 7 языков</h4>
<p>Кнопкой 🌐 на стартовом экране можно отдельно выбрать <b>изучаемый язык</b> и <b>язык перевода</b>: английский, корейский, японский, китайский, вьетнамский, русский и французский. Например, если изучать английский с переводом на русский, на кирпичиках появятся английские слова, а игра прочитает английское произношение и русский перевод. Экран игры и это описание тоже переключаются на язык перевода. Прогресс сохраняется отдельно для каждого изучаемого языка.</p>
<h4>Начинайте с любого уровня</h4>
<p>Не обязательно проходить первый уровень. Для каждого уровня записывается, сколько слов вы выучили, а за все 300 слов ставится звезда (★). Прогресс хранится на этом устройстве.</p>
<h4>Что интересного</h4>
<ul>
<li><b>🔩 Стальные стены и пещеры</b>: в каждом раунде кирпичи выстроены по-новому. Серая сталь не разбивается. Загоните мяч в маленькое отверстие пещеры — он будет отскакивать внутри и разобьёт всё сразу.</li><li><b>📝 Викторина после раунда</b>: игра не останавливается посреди раунда. После раунда выберите перевод 2 только что разбитых слов. За верный ответ — бонус, ошибки попадают в повторение.</li>
<li><b>⚪ Кирпичик «ещё мячи»</b>: мячей становится три.</li>
<li><b>↔ Кирпичик платформы</b>: платформа удлиняется на 10 секунд.</li>
<li><b>Прочные кирпичики</b>: с серебряной рамкой, разбиваются с двух ударов. Чем выше уровень, тем их больше, мяч быстрее, а платформа короче.</li>
<li><b>Комбо</b>: разбивайте без потери мяча — каждые 5 кирпичиков очки умножаются на 2, на 3.</li>
<li><b>📅 Задание дня</b>: каждый день 12 новых слов. Одна игра в день — и вы двигаетесь вперёд.</li>
<li><b>📝 Повторение ошибок</b>: снова появляются только слова с ошибками. Ответили верно — слово уходит из списка.</li>
<li><b>🏆 Рейтинг</b>: соревнуйтесь с другими в задании дня и на каждом уровне.</li>
</ul>
<h4>Как запоминать лучше</h4>
<ul><li>Повторяйте слова вслух за голосом.</li><li>После игры нажмите на слова в «Сегодняшних словах», чтобы услышать их снова.</li><li>Пять минут каждый день полезнее, чем одно долгое занятие.</li></ul>
<h4>Уровни</h4>
<p id="themeList"></p>`,
 levels:'Уровень {n} {s}', per:'(по 300 слов)',
 foot1:'Произношение озвучивается голосами, установленными на устройстве, поэтому на разных устройствах звучит немного по-разному.'
},
fr: {
 h1:'Casse-briques de mots multilingue',
 doc:'Casse-briques de mots multilingue | TtokTtok Game',
 html:`<h2>Comment jouer</h2>
<p>Renvoyez la balle avec la raquette pour casser les briques qui portent des mots. Quand une brique se casse, vous entendez d'abord la prononciation du mot, puis son sens. Il y a 3 000 mots au total, répartis en 10 niveaux de 300 mots, du plus facile au plus difficile. Chaque partie propose 12 mots, et les mots pas encore appris passent en premier à la partie suivante.</p>
<h4>Commandes</h4>
<ul><li>Téléphone : faites glisser pour déplacer la raquette, touchez pour lancer la balle.</li><li>Ordinateur : touches ← → pour bouger, barre d'espace pour lancer.</li></ul>
<h4>Apprenez en 7 langues</h4>
<p>Avec le bouton 🌐 de l'écran d'accueil, choisissez séparément la <b>langue à apprendre</b> et la <b>langue du sens</b> : anglais, coréen, japonais, chinois, vietnamien, russe et français. Par exemple, apprenez l'anglais avec le sens en français : les briques affichent des mots anglais, avec la prononciation anglaise et le sens en français. L'écran de jeu et ce guide passent aussi dans la langue du sens. La progression est enregistrée séparément pour chaque langue apprise.</p>
<h4>Commencez au niveau de votre choix</h4>
<p>Inutile de finir le niveau 1 d'abord. Le jeu note combien de mots vous avez appris dans chaque niveau, et une étoile (★) apparaît quand les 300 sont appris. La progression est enregistrée sur cet appareil.</p>
<h4>Les petits plus</h4>
<ul>
<li><b>🔩 Murs d'acier et grottes</b> : la forme des briques change à chaque manche. L'acier gris ne casse jamais. Faites passer la balle par le petit trou d'une grotte : elle rebondit à l'intérieur et casse tout.</li><li><b>📝 Quiz de fin de manche</b> : le jeu ne s'arrête jamais en pleine partie. Après chaque manche, choisissez le sens de 2 mots que vous venez de casser. Bonne réponse = points bonus ; les erreurs vont dans la révision.</li>
<li><b>⚪ Brique multi-balles</b> : vous avez trois balles.</li>
<li><b>↔ Brique raquette</b> : la raquette s'allonge pendant 10 secondes.</li>
<li><b>Briques solides</b> : bordées d'argent, il faut les toucher deux fois. Plus le niveau monte, plus il y en a, la balle accélère et la raquette raccourcit.</li>
<li><b>Combo</b> : cassez sans perdre la balle et le score est multiplié tous les 5 briques.</li>
<li><b>📅 Défi du jour</b> : 12 nouveaux mots chaque jour. Une partie par jour pour progresser.</li>
<li><b>📝 Révision des erreurs</b> : seuls les mots ratés reviennent. Bonne réponse = le mot quitte la liste.</li>
<li><b>🏆 Classement</b> : mesurez-vous aux autres dans le défi du jour et à chaque niveau.</li>
</ul>
<h4>Pour mieux retenir</h4>
<ul><li>Répétez chaque mot à voix haute.</li><li>Après une partie, touchez les « Mots du jour » pour les réécouter.</li><li>Cinq minutes par jour valent mieux qu'une longue séance.</li></ul>
<h4>Niveaux</h4>
<p id="themeList"></p>`,
 levels:'Niveau {n} {s}', per:'(300 mots chacun)',
 foot1:"La prononciation utilise les voix installées sur votre appareil ; elle peut donc varier légèrement d'un appareil à l'autre."
}
};
