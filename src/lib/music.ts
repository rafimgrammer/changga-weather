import type { Condition, Phase, Weather } from './sky';

/**
 * 하늘 라디오: 장르별 노래 목록 + 날씨에 맞춰 고르기
 *
 * 노래 한 줄 = "제목|가수|꼬리표"
 * 꼬리표 (여러 개 붙여 씀):
 *   s 맑은 날·산뜻   r 비      w 눈·겨울    c 추운 날·포근
 *   n 밤            d 새벽·아침  e 노을·저녁  h 여름·더운 날
 *   l 흐림·쓸쓸     f 안개·몽환  x 신나는·바람·천둥
 *   p 봄            a 가을
 *   * 요즘 차트 곡 (2026년 11월 멜론 TOP 100 · 써클차트 주간 1위 기준)
 */

export type GenreId =
  | 'chart' | 'kpop' | 'ballad' | 'rnb' | 'indie' | 'acoustic' | 'hiphop'
  | 'ost' | 'pop' | 'jpop' | 'jazz' | 'retro' | 'trot';

export interface Genre {
  id: GenreId;
  label: string;
  desc: string;
}

export const GENRES: Genre[] = [
  { id: 'chart', label: '지금 차트', desc: '요즘 제일 많이 듣는 곡' },
  { id: 'kpop', label: 'K-POP', desc: '아이돌 · 댄스' },
  { id: 'ballad', label: '발라드', desc: '감성 발라드' },
  { id: 'rnb', label: 'R&B', desc: 'R&B · 소울' },
  { id: 'indie', label: '인디·밴드', desc: '밴드 · 인디' },
  { id: 'acoustic', label: '어쿠스틱', desc: '어쿠스틱 · 포크' },
  { id: 'hiphop', label: '힙합', desc: '힙합 · 랩' },
  { id: 'ost', label: 'OST', desc: '드라마 · 영화 · 애니' },
  { id: 'pop', label: '해외 팝', desc: '팝송' },
  { id: 'jpop', label: 'J-POP', desc: '일본 노래' },
  { id: 'jazz', label: '재즈', desc: '재즈 · 스탠더드' },
  { id: 'retro', label: '레트로', desc: '옛 가요 · 시티팝' },
  { id: 'trot', label: '트로트', desc: '신나는 트로트' },
];

const RAW: Record<GenreId, string> = {
  chart: `
꿈꾸던 어른이 되었나요?|머무르|*na
NEON|A2O LITE|*xn
With|RESCENE|*
체포하겠어|ILLIT|*s
연애의 조건 (Love Options)|베스티|*
LOVE ATTACK|RESCENE|*sx
퇴사할게여 (Narr. 기안84)|SOYEON|*x
백화요란 (Inside Out)|RESCENE|*
Deja Vu|RESCENE|*
생각을 멈추다 보면|최유리|*nl
기립 (GiiiRIP)|BIGBANG|*x
갑자기|I.O.I|*
Pretty Girl|RESCENE|*s
Looks Can Kill|IVE|*x
BAD|ATEEZ|*x
Drowning|WOODZ|*rln
삐그덕 (Feat. 아이유)|Crush|*
REDRED|CORTIS|*x
만찬가|TAEYEON|*
어떻게 이별까지 사랑하겠어, 널 사랑하는 거지|AKMU|*le
Runaway|RESCENE|*
It's Me|ILLIT|*
Good Goodbye|HWASA|*ln
내게 사랑이 뭐냐고 물어본다면|로이킴|*
사랑하게 될 거야|한로로|*
너의 모든 순간|성시경|*n
기쁨, 슬픔, 아름다운 마음|AKMU|*
BiiiG|BIGBANG|*x
타임캡슐|다비치|*
LEMONADE|aespa|*sh
Popcorn|D.O.|*s
0+0|한로로|*
캐치 캐치|YENA|*s
Finest Thing|RESCENE|*
HOME SWEET HOME (feat. 태양, 대성)|G-DRAGON|*
RUDE!|Hearts2Hearts|*x
어제보다 슬픈 오늘|Woody|*lr
봄 내음보다 너를|김나영|*p
천상연|이창섭|*
Pinball|RESCENE|*
MEME|RESCENE|*
그대만 있다면 (여름날 우리 X 너드커넥션)|너드커넥션|*e
모든 날, 모든 순간|폴킴|*
소문의 낙원|AKMU|*
Blue Valentine|NMIXX|*
노스탈지아|BIG Naughty|*n
Dragon|RESCENE|*
모르시나요|조째즈|*n
사랑은 늘 도망가|임영웅|*
소나기|ECLIPSE|*rh
Heavy Serenade|NMIXX|*
이 밤을 빌려 말해요|PLAVE|*n
멸종위기사랑|이찬혁|*
주저하는 연인들을 위해|잔나비|*en
toxic till the end|ROSÉ|*
청춘만화|이무진|*s
외사랑 (feat. 최유리)|진영|*l
헤어지자 말해요|박재정|*l
BANG BANG|IVE|*x
404 (New Era)|KiiiKiii|*x
그대 작은 나의 세상이 되어|카더가든|*n
CRASH|ALLDAY PROJECT|*x
너에게 닿기를|10CM|*
한 페이지가 될 수 있게|DAY6|*sx
나는 반딧불|황가람|*n
첫 만남은 계획대로 되지 않아|TWS|*ps
청혼하지 않을 이유를 못 찾았어|이무진|*
Whiplash|aespa|*x
사랑인가 봐|멜로망스|*sp
예뻤어|DAY6|*l
Love wins all|아이유|*l
Dear my crazy soulmate|아이유|*
HAPPY|DAY6|*s
봄날|방탄소년단|*wc
뛰어(JUMP)|BLACKPINK|*xh
다정히 내 이름을 부르면|경서예지, 전건호|*n
Pop Off Pop Off|KiiiKiii|*x
Seven (feat. Latto)|정국|*sh
Dynamite|방탄소년단|*s
첫 눈|EXO|*w
Lemon Tang|Hearts2Hearts|*s
입춘|한로로|*p
Angel Bite|투모로우바이투게더|*
Skibidi|소녀시대-효리수|*x
SWIM|방탄소년단|*h
Golden|HUNTR/X, EJAE, AUDREY NUN|*xs
Blingy|NCT 127|*x
Float|태민|*n
또또|임영웅|*x
Tic Tac Toe|온유, 지코|*
`,
  kpop: `
LOVE ATTACK|RESCENE|*sx
체포하겠어|ILLIT|*s
NEON|A2O LITE|*xn
RUDE!|Hearts2Hearts|*x
REDRED|CORTIS|*x
Looks Can Kill|IVE|*x
BANG BANG|IVE|*x
LEMONADE|aespa|*sh
Whiplash|aespa|*x
404 (New Era)|KiiiKiii|*x
CRASH|ALLDAY PROJECT|*x
첫 만남은 계획대로 되지 않아|TWS|*ps
Golden|HUNTR/X, EJAE, AUDREY NUN|*xs
Supernova|aespa|x
Next Level|aespa|x
Drama|aespa|xw
Armageddon|aespa|x
Spicy|aespa|hs
Dirty Work|aespa|x
Hype Boy|NewJeans|s
Ditto|NewJeans|wc
OMG|NewJeans|s
Super Shy|NewJeans|hs
ETA|NewJeans|h
How Sweet|NewJeans|sh
Supernatural|NewJeans|n
Attention|NewJeans|s
LOVE DIVE|IVE|x
After LIKE|IVE|s
I AM|IVE|sx
HEYA|IVE|x
ATTITUDE|IVE|s
REBEL HEART|IVE|x
Magnetic|ILLIT|sp
Cherish (My Love)|ILLIT|s
APT.|로제, Bruno Mars|xs
Antifragile|LE SSERAFIM|x
EASY|LE SSERAFIM|n
CRAZY|LE SSERAFIM|x
UNFORGIVEN|LE SSERAFIM|x
HOT|LE SSERAFIM|h
Queencard|(여자)아이들|s
TOMBOY|(여자)아이들|x
Nxde|(여자)아이들|x
Klaxon|(여자)아이들|hs
FANCY|TWICE|sp
TT|TWICE|
Feel Special|TWICE|
Alcohol-Free|TWICE|h
Strategy|TWICE|x
Pink Venom|BLACKPINK|x
Shut Down|BLACKPINK|x
뚜두뚜두 (DDU-DU DDU-DU)|BLACKPINK|x
마지막처럼|BLACKPINK|sh
Butter|방탄소년단|sh
작은 것들을 위한 시 (Boy With Luv)|방탄소년단|sp
Dynamite|방탄소년단|*s
Celebrity|아이유|s
SPOT!|지코 (feat. JENNIE)|x
아무노래|지코|xs
God of Music|세븐틴|x
아주 NICE|세븐틴|s
손오공|세븐틴|x
MAESTRO|세븐틴|x
우리의 새벽은 낮보다 뜨겁다|세븐틴|d
Sticker|NCT 127|x
영웅 (英雄; Kick It)|NCT 127|x
Candy|NCT DREAM|w
Psycho|Red Velvet|nw
빨간 맛 (Red Flavor)|Red Velvet|hs
Feel My Rhythm|Red Velvet|p
으르렁 (Growl)|EXO|x
Get A Guitar|RIIZE|s
Love 119|RIIZE|w
Boom Boom Bass|RIIZE|h
Dash|NMIXX|x
O.O|NMIXX|x
SHEESH|BABYMONSTER|x
DRIP|BABYMONSTER|x
like JENNIE|JENNIE|x
Mantra|JENNIE|x
SOLO|JENNIE|x
Chk Chk Boom|Stray Kids|x
특 (S-Class)|Stray Kids|x
WANNABE|ITZY|x
달라달라|ITZY|x
Cupid (Twin Ver.)|FIFTY FIFTY|sh
Plot Twist|TWS|sp
Seven (feat. Latto)|정국|*sh
Standing Next to You|정국|x
`,
  ballad: `
꿈꾸던 어른이 되었나요?|머무르|*na
너의 모든 순간|성시경|*n
내게 사랑이 뭐냐고 물어본다면|로이킴|*
타임캡슐|다비치|*
모든 날, 모든 순간|폴킴|*
헤어지자 말해요|박재정|*l
봄 내음보다 너를|김나영|*p
어제보다 슬픈 오늘|Woody|*lr
천상연|이창섭|*
모르시나요|조째즈|*n
나는 반딧불|황가람|*n
청혼하지 않을 이유를 못 찾았어|이무진|*
다정히 내 이름을 부르면|경서예지, 전건호|*n
생각을 멈추다 보면|최유리|*nl
외사랑 (feat. 최유리)|진영|*l
Love wins all|아이유|*l
만찬가|TAEYEON|*
눈의 꽃|박효신|wc
야생화|박효신|l
숨|박효신|n
첫눈처럼 너에게 가겠다|에일리|w
밤편지|아이유|n
Love poem|아이유|n
겨울잠|아이유|wc
사건의 지평선|윤하|nx
비밀번호 486|윤하|s
좋니|윤종신|l
이별택시|김연우|nr
취중고백|김민석|n
너였다면|정승환|l
눈사람|정승환|wc
그날에 나는 맘이 편했을까|이예준|l
그때 헤어지면 돼|로이킴|l
봄봄봄|로이킴|p
안아줘|정준일|n
매일 듣는 노래 (A Daily Song)|황치열|l
다시 사랑한다 말할까|김동률|
취중진담|김동률|n
감사|김동률|
너의 의미 (Feat. 김창완)|아이유|
비가 오는 날엔|비스트|r
눈이 오잖아 (Feat. 헤이즈)|이무진|w
Rain|태연|r
Fine|태연|l
11:11|태연|an
To. X|태연|n
한숨|이하이|nl
나의 X에게|경서|n
너의 번호를 누르고|#안녕|n
Untitled, 2014|G-DRAGON|n
사랑하기 때문에|유재하|l
비처럼 음악처럼|김현식|r
`,
  rnb: `
Good Goodbye|HWASA|*ln
삐그덕 (Feat. 아이유)|Crush|*
비도 오고 그래서 (Feat. 신용재)|헤이즈|r
저 별|헤이즈|n
And July (Feat. DEAN, DJ Friz)|헤이즈|h
널 너무 모르고|헤이즈|l
instagram|DEAN|n
D (half moon) (Feat. 개코)|DEAN|n
가끔|Crush|rn
어떻게 지내|Crush|wc
잊어버리지마 (Feat. 태연)|Crush|
Rush Hour (Feat. j-hope)|Crush|x
Some|소유, 정기고|ps
Still With You|정국|rn
Love Me Again|V|n
Slow Dancing|V|ne
Rainy Days|V|r
오늘 취하면 (Feat. 창모)|SURAN|n
바람기억|나얼|xa
누구 없소 (NO ONE) (Feat. B.I)|이하이|n
양화대교|자이언티|n
꺼내 먹어요|자이언티|
눈 (Feat. 이문세)|자이언티|w
와르르♥|Colde|ps
Jasmine|DPR LIVE|n
Martini Blue|DPR LIVE|n
Snooze|SZA|n
Kill Bill|SZA|x
Die For You|The Weeknd|n
Best Part (feat. H.E.R.)|Daniel Caesar|nr
Get You (feat. Kali Uchis)|Daniel Caesar|n
Redbone|Childish Gambino|n
Leave The Door Open|Bruno Mars, Anderson .Paak, Silk Sonic|n
Location|Khalid|n
Bad Habit|Steve Lacy|s
Dark Red|Steve Lacy|
the feeling|Steve Lacy|n
luther|Kendrick Lamar, SZA|n
`,
  indie: `
사랑하게 될 거야|한로로|*
0+0|한로로|*
입춘|한로로|*p
주저하는 연인들을 위해|잔나비|*en
그대만 있다면 (여름날 우리 X 너드커넥션)|너드커넥션|*e
그대 작은 나의 세상이 되어|카더가든|*n
한 페이지가 될 수 있게|DAY6|*sx
예뻤어|DAY6|*l
HAPPY|DAY6|*s
Drowning|WOODZ|*rln
청춘만화|이무진|*s
너에게 닿기를|10CM|*
뜨거운 여름밤은 가고 남은 건 볼품없지만|잔나비|hn
꿈과 책과 힘과 벽|잔나비|
TOMBOY|혁오|e
위잉위잉|혁오|s
LOVE YA!|혁오|
와리가리|혁오|x
Antifreeze|검정치마|wc
기다린 만큼, 더|검정치마|n
EVERYTHING|검정치마|n
나랑 아니면|검정치마|s
Welcome to the Show|DAY6|x
행복했던 날들이었다|DAY6|e
녹아내려요|DAY6|w
Zombie|DAY6|l
고민중독|QWER|xs
내 이름 맑음|QWER|s
개화|LUCY|p
NO PAIN|실리카겔|x
난춘|새소년|pe
좋은 밤 좋은 꿈|너드커넥션|n
seasons|wave to earth|fa
bad|wave to earth|n
봄이 좋냐??|10CM|p
스토커|10CM|n
그라데이션|10CM|s
여행|볼빨간사춘기|sh
우주를 줄게|볼빨간사춘기|n
썸 탈꺼야|볼빨간사춘기|ps
벚꽃 엔딩|버스커 버스커|p
여수 밤바다|버스커 버스커|nh
흔들리는 꽃들 속에서 네 샴푸향이 느껴진거야|장범준|p
기억을 걷는 시간|넬|al
Square (2017)|백예린|fs
그건 아마 우리의 잘못은 아닐 거야|백예린|n
Bye bye my blue|백예린|n
신호등|이무진|sx
명동콜링|카더가든|ln
행운을 빌어요|페퍼톤스|s
옥탑방 (Rooftop)|N.Flying|n
하늘을 달리다|이적|sx
그대에게|신해철|x
`,
  acoustic: `
어떻게 이별까지 사랑하겠어, 널 사랑하는 거지|AKMU|*le
기쁨, 슬픔, 아름다운 마음|AKMU|*
소문의 낙원|AKMU|*
200%|AKMU|sp
다리꼬지마|AKMU|s
Love Lee|AKMU|s
낙하 (with 아이유)|AKMU|x
오랜 날 오랜 밤|AKMU|n
시간과 낙엽|AKMU|a
가을 아침|아이유|ad
마음|아이유|n
서른 즈음에|김광석|a
사랑했지만|김광석|lr
바람이 불어오는 곳|김광석|xs
너무 아픈 사랑은 사랑이 아니었음을|김광석|l
잊어야 한다는 마음으로|김광석|n
별 보러 가자|적재|nc
나랑 같이 걸을래|적재|s
겨울을 걷는다|윤딴딴|w
숲|최유리|f
수고했어, 오늘도|옥상달빛|en
오래된 노래|스탠딩 에그|n
도망가자|선우정아|n
바람이 분다|이소라|xa
제주도의 푸른 밤|성시경|hn
걱정말아요 그대|이적|
나의 사춘기에게|볼빨간사춘기|l
`,
  hiphop: `
노스탈지아|BIG Naughty|*n
정이라고 하자 (Feat. 10CM)|BIG Naughty|n
우산 (Feat. 윤하)|에픽하이|r
Fly|에픽하이|xs
새삥 (Prod. ZICO) (Feat. 호미들)|지코|x
Aqua Man|빈지노|h
METEOR|창모|nx
Homebody|pH-1|n
All I Wanna Do|박재범|sh
죽일 놈|다이나믹 듀오|n
출첵|다이나믹 듀오|x
Forever|BewhY|x
삐딱하게 (Crooked)|G-DRAGON|x
봄여름가을겨울 (Still Life)|BIGBANG|p
뱅뱅뱅 (BANG BANG BANG)|BIGBANG|x
FANTASTIC BABY|BIGBANG|x
Not Like Us|Kendrick Lamar|x
HUMBLE.|Kendrick Lamar|x
SICKO MODE|Travis Scott|x
Sunflower|Post Malone, Swae Lee|sh
Circles|Post Malone|a
`,
  ost: `
소나기|ECLIPSE|*rh
사랑인가 봐|멜로망스|*sp
Golden|HUNTR/X, EJAE, AUDREY NUN|*xs
Soda Pop|Saja Boys|s
Your Idol|Saja Boys|n
How It's Done|HUNTR/X|x
What It Sounds Like|HUNTR/X|
Beautiful|Crush|w
I Miss You|소유|w
Stay With Me|찬열, 펀치|w
시간을 거슬러|린|
우연히 봄|로꼬, 유주|p
아로하|조정석|s
사랑하게 될 줄 알았어|전미도|
시작|가호|x
Sweet Night|V|n
돌덩이|하현우|x
그대라는 시|태연|
너를 사랑하고 있어|백현|
夜に駆ける (밤을 달리다)|YOASOBI|nx
アイドル (아이돌)|YOASOBI|x
KICK BACK|米津玄師 (요네즈 켄시)|x
紅蓮華 (홍련화)|LiSA|x
前前前世|RADWIMPS|xs
なんでもないや|RADWIMPS|e
すずめ (feat. 十明)|RADWIMPS|
Let It Go|Idina Menzel|w
City of Stars|Ryan Gosling, Emma Stone|n
Another Day of Sun|La La Land Cast|sh
인생의 회전목마|久石譲 (히사이시 조)|a
One Summer's Day|久石譲 (히사이시 조)|h
Shallow|Lady Gaga, Bradley Cooper|
`,
  pop: `
toxic till the end|ROSÉ|*
APT.|로제, Bruno Mars|xs
Die With A Smile|Lady Gaga, Bruno Mars|n
Espresso|Sabrina Carpenter|sh
Please Please Please|Sabrina Carpenter|
BIRDS OF A FEATHER|Billie Eilish|s
WILDFLOWER|Billie Eilish|e
ocean eyes|Billie Eilish|n
Flowers|Miley Cyrus|s
As It Was|Harry Styles|s
Watermelon Sugar|Harry Styles|h
Anti-Hero|Taylor Swift|
Cruel Summer|Taylor Swift|h
Love Story|Taylor Swift|p
august|Taylor Swift|he
cardigan|Taylor Swift|ac
Snow On The Beach (feat. Lana Del Rey)|Taylor Swift|w
Shape of You|Ed Sheeran|s
Perfect|Ed Sheeran|w
Blinding Lights|The Weeknd|nx
Levitating|Dua Lipa|s
Get Lucky|Daft Punk|s
STAY|The Kid LAROI, Justin Bieber|x
Beautiful Things|Benson Boone|l
Good Luck, Babe!|Chappell Roan|
drivers license|Olivia Rodrigo|n
good 4 u|Olivia Rodrigo|x
vampire|Olivia Rodrigo|n
hate that i made you love me|Ariana Grande|
Santa Tell Me|Ariana Grande|w
Rain On Me|Lady Gaga, Ariana Grande|rx
All I Want for Christmas Is You|Mariah Carey|w
Last Christmas|Wham!|w
Snowman|Sia|w
Lose Control|Teddy Swims|l
A Bar Song (Tipsy)|Shaboozey|s
Viva La Vida|Coldplay|s
Yellow|Coldplay|n
Fix You|Coldplay|l
Sunroof|Nicky Youre, dazy|sh
Riptide|Vance Joy|s
Here Comes The Sun|The Beatles|sd
Set Fire to the Rain|Adele|r
Someone Like You|Adele|l
Easy On Me|Adele|
Counting Stars|OneRepublic|s
Summertime Sadness|Lana Del Rey|h
Young and Beautiful|Lana Del Rey|n
Kiss Me|Sixpence None the Richer|p
Glimpse of Us|Joji|n
SLOW DANCING IN THE DARK|Joji|n
double take|dhruv|n
Lovers Rock|TV Girl|n
Sweater Weather|The Neighbourhood|ca
Apocalypse|Cigarettes After Sex|fn
Sunsetz|Cigarettes After Sex|e
Heat Waves|Glass Animals|h
Mr. Brightside|The Killers|x
Creep|Radiohead|l
Wonderwall|Oasis|
Don't Look Back In Anger|Oasis|
`,
  jpop: `
Pretender|Official髭男dism|n
Subtitle|Official髭男dism|w
Lemon|米津玄師 (요네즈 켄시)|rl
マリーゴールド (마리골드)|あいみょん (아이묭)|hs
裸の心|あいみょん (아이묭)|
怪獣の花唄|Vaundy|xs
NIGHT DANCER|imase|n
死ぬのがいいわ (Shinunoga E-Wa)|藤井風 (후지이 카제)|n
夜に駆ける (밤을 달리다)|YOASOBI|nx
アイドル (아이돌)|YOASOBI|x
青と夏|Mrs. GREEN APPLE|h
ケセラセラ|Mrs. GREEN APPLE|s
ライラック|Mrs. GREEN APPLE|p
Bling-Bang-Bang-Born|Creepy Nuts|x
水平線|back number|e
クリスマスソング|back number|w
白日|King Gnu|w
飛行艇|King Gnu|x
366日|HY|l
第ゼロ感|10-FEET|x
真夜中のドア (Stay With Me)|松原みき (마츠바라 미키)|n
Plastic Love|竹内まりや (다케우치 마리야)|n
`,
  jazz: `
Fly Me to the Moon|Frank Sinatra|n
Autumn Leaves|Nat King Cole|a
Feeling Good|Nina Simone|s
Misty|Ella Fitzgerald|f
Moon River|Audrey Hepburn|n
What a Wonderful World|Louis Armstrong|s
La Vie En Rose|Louis Armstrong|
Dream a Little Dream of Me|Ella Fitzgerald, Louis Armstrong|n
Cheek to Cheek|Ella Fitzgerald, Louis Armstrong|s
My Funny Valentine|Chet Baker|n
Take Five|The Dave Brubeck Quartet|
Don't Know Why|Norah Jones|r
Come Away With Me|Norah Jones|n
Sunrise|Norah Jones|d
L-O-V-E|Nat King Cole|s
The Christmas Song|Nat King Cole|w
Let It Snow! Let It Snow! Let It Snow!|Dean Martin|w
Lullaby of Birdland|Sarah Vaughan|n
From The Start|Laufey|s
Valentine|Laufey|
Bewitched|Laufey|n
Let You Break My Heart Again|Laufey|r
Waltz for Debby|Bill Evans|d
Blue in Green|Miles Davis|rf
So What|Miles Davis|n
`,
  retro: `
Plastic Love|竹内まりや (다케우치 마리야)|n
真夜中のドア (Stay With Me)|松原みき (마츠바라 미키)|n
안개|정훈희|f
춘천 가는 기차|김현철|a
샴푸의 요정|빛과 소금|s
아파트|윤수일|x
여름 안에서|듀스|h
응급실|izi|l
가리워진 길|유재하|f
사랑하기 때문에|유재하|l
비처럼 음악처럼|김현식|r
내 사랑 내 곁에|김현식|
그것만이 내 세상|들국화|x
여행을 떠나요|조용필|s
바람의 노래|조용필|xa
Bounce|조용필|s
희망사항|변진섭|s
너에게로 또다시|변진섭|
Tell Me|원더걸스|s
`,
  trot: `
사랑은 늘 도망가|임영웅|*
또또|임영웅|*x
모래 알갱이|임영웅|
이제 나만 믿어요|임영웅|
별빛 같은 나의 사랑아|임영웅|n
가인이어라|송가인|
어머나|장윤정|s
초혼|장윤정|l
사랑의 배터리|홍진영|x
무조건|박상철|x
찐이야|영탁|x
니가 왜 거기서 나와|영탁|x
막걸리 한잔|영탁|r
진또배기|이찬원|x
아모르 파티|김연자|xs
테스형!|나훈아|
사랑은 아무나 하나|태진아|
네박자|송대관|
보릿고개|진성|l
바램|노사연|
`,
};

export interface Song {
  title: string;
  artist: string;
  genre: GenreId;
  tags: string;
  hot: boolean;
}

const SONGS: Record<GenreId, Song[]> = Object.fromEntries(
  (Object.keys(RAW) as GenreId[]).map((g) => [
    g,
    RAW[g]
      .trim()
      .split('\n')
      .map((line) => {
        const [title, artist, tags = ''] = line.split('|');
        return { title: title.trim(), artist: artist.trim(), genre: g, tags: tags.replace('*', ''), hot: tags.includes('*') };
      }),
  ]),
) as Record<GenreId, Song[]>;

export const songCount = () => new Set(Object.values(SONGS).flat().map((s) => `${s.title}|${s.artist}`)).size;

/* ---------- 날씨 → 원하는 꼬리표 ---------- */

function wantedTags(w: Weather, c: Condition, p: Phase) {
  const want: Record<string, number> = {};
  const add = (t: string, v: number) => (want[t] = (want[t] ?? 0) + v);
  if (c === 'rain' || c === 'storm') add('r', 3), add('l', 1);
  if (c === 'storm') add('x', 2);
  if (c === 'snow') add('w', 3), add('c', 1);
  if (c === 'fog') add('f', 3), add('l', 1), add('d', 0.5);
  if (c === 'cloudy') add('l', 1.5), add('f', 0.5);
  if (c === 'clear') add('s', p === 'night' ? 0.5 : 2);
  if (p === 'night') add('n', 2.5);
  if (p === 'dawn') add('d', 2.5), add('n', 0.5);
  if (p === 'dusk') add('e', 2.5);
  if (p === 'day') add('s', 1);
  if (w.feels >= 27) add('h', 2), add('s', 0.5);
  if (w.feels <= 5) add('c', 2), add('w', 1);
  if (w.windSpeed >= 7) add('x', 1);
  const m = new Date(w.now).getUTCMonth() + 1;
  if (m >= 3 && m <= 5) add('p', 1.5);
  if (m >= 6 && m <= 8) add('h', 1.5);
  if (m >= 9 && m <= 11) add('a', 1.5);
  if (m === 12 || m <= 2) add('w', 1.5), add('c', 0.5);
  return { want, month: m };
}

/** 같은 입력이면 같은 값 (variant를 바꾸면 순서가 섞임) */
function jitter(s: string, seed: number) {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

function scoreSong(s: Song, want: Record<string, number>, month: number, seed: number) {
  let v = 0;
  for (const t of s.tags) v += want[t] ?? 0;
  // 계절이 안 맞는 곡은 뒤로 (한여름 캐럴, 한겨울 여름 노래)
  if (s.tags.includes('w') && month >= 4 && month <= 10) v -= 4;
  if (s.tags.includes('h') && (month >= 11 || month <= 3)) v -= 2.5;
  if (s.tags.includes('p') && !(month >= 2 && month <= 5)) v -= 1.5;
  if (s.tags.includes('a') && !(month >= 8 && month <= 11)) v -= 1;
  if (s.hot) v += 1.2;
  return v + jitter(`${s.title}${s.artist}`, seed) * 2.2;
}

/** 장르별 첫 화면 추천 순서 */
function genreFit(id: GenreId, c: Condition, p: Phase, w: Weather) {
  const prefs: GenreId[] =
    c === 'rain' || c === 'storm' ? ['rnb', 'ballad', 'acoustic', 'jazz'] :
    c === 'snow' ? ['ballad', 'ost', 'acoustic', 'jazz'] :
    c === 'fog' ? ['jazz', 'indie', 'acoustic'] :
    p === 'night' ? ['rnb', 'indie', 'ballad', 'jazz'] :
    p === 'dawn' ? ['acoustic', 'jazz', 'indie'] :
    p === 'dusk' ? ['indie', 'retro', 'acoustic'] :
    w.feels >= 27 ? ['kpop', 'pop', 'chart'] :
    c === 'cloudy' ? ['indie', 'ballad', 'rnb'] : ['chart', 'kpop', 'indie'];
  const i = prefs.indexOf(id);
  return i < 0 ? 99 : i;
}

const SCENE_WORD: Record<string, string> = {
  rain: '비 오는', storm: '천둥 치는', snow: '눈 오는', fog: '안개 낀', cloudy: '구름 낀', clear: '맑은',
};
const WHEN: Record<Phase, string> = { dawn: '새벽', day: '낮', dusk: '저녁', night: '밤' };

export interface Station {
  id: GenreId;
  label: string;
  desc: string;
  mood: string; // "비 오는 밤의 R&B"
  songs: Song[];
  why: string;
}

/** 장르마다 오늘 날씨에 맞춘 곡 (variant가 바뀌면 다른 곡들로) */
export function stationsFor(w: Weather, c: Condition, p: Phase, variant = 0, count = 6): Station[] {
  const { want, month } = wantedTags(w, c, p);
  const scene = `${SCENE_WORD[c]} ${WHEN[p]}`;
  return GENRES.map((g) => {
    const ranked = SONGS[g.id]
      .map((s) => ({ s, v: scoreSong(s, want, month, variant * 7919 + 17) }))
      .sort((a, b) => b.v - a.v)
      .map((x) => x.s);
    // variant마다 한 바퀴씩 밀어서 같은 장르 안에서도 계속 새 곡이 나오게
    const start = (variant * count) % Math.max(1, ranked.length);
    const songs = [...ranked.slice(start), ...ranked.slice(0, start)].slice(0, count);
    return {
      id: g.id,
      label: g.label,
      desc: g.desc,
      mood: `${scene}의 ${g.label}`,
      songs,
      why: `${scene}에 어울리는 ${g.label} 곡으로 골랐어요.`,
    };
  });
}

/** 오늘 날씨에 제일 어울리는 장르 */
export function bestStation(w: Weather, c: Condition, p: Phase) {
  let best = 0;
  GENRES.forEach((g, i) => {
    if (genreFit(g.id, c, p, w) < genreFit(GENRES[best].id, c, p, w)) best = i;
  });
  return best;
}

/* ---------- 음원 사이트 링크 (검색 결과로 연결) ---------- */

/** "제목 (feat. …)" → "제목", "가수 (설명)" → "가수" 처럼 검색이 잘 되게 */
function query(s: Song) {
  const title = s.title.replace(/\s*\((feat|Feat|Prod|Narr|with)[^)]*\)/g, '').trim();
  const artist = s.artist.split(/,| \(/)[0].trim();
  return `${title} ${artist}`;
}

export function songLinks(s: Song) {
  const q = query(s);
  return [
    { id: 'melon', name: '멜론', url: `https://www.melon.com/search/total/index.htm?q=${encodeURIComponent(q)}` },
    { id: 'ytm', name: '유튜브 뮤직', url: `https://music.youtube.com/search?q=${encodeURIComponent(q)}` },
    { id: 'spotify', name: '스포티파이', url: `https://open.spotify.com/search/${encodeURIComponent(q)}` },
  ];
}

export const songLabel = (s: Song) => `${s.title} - ${s.artist}`;
