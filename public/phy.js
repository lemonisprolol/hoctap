const origins='d3-l12-ck1-thanh-mien-2-1001 d3-l12-ck1-binh-chieu-1221 d3-l12-ck1-nguyen-hien-420 d10-so-hai-duong-2025 d10-so-nam-dinh-2025 d10-so-vinh-phuc-2025 d10-so-ha-tinh-2025 d9-l12-boyle-kho-so-2 d10-so-yen-bai-2025 d10-so-ninh-binh-2025 d9-l12-hsg-xilanh-pit-tong d10-so-bac-giang-2025-1 d9-l12-hsg-hut-bom-khi d10-so-quang-binh-2025 d9-l12-skkn-pttt-luc-co-hoc d10-so-ha-nam-2025 d10-so-bac-giang-2025-2 d10-so-bac-ninh-2025 d10-so-dong-nai-2025 d10-so-phu-tho-2025 d10-so-thanh-hoa-2025'.split(' ')
const schools='Thanh Miện II · 1001|Bình Chiểu · 1221|Nguyễn Hiền · 420|Hải Dương|Nam Định|Vĩnh Phúc|Hà Tĩnh|Boyle nâng cao|Yên Bái|Ninh Bình|Xilanh, pittông|Bắc Giang 1|Bơm hút khí|Quảng Bình|Phương trình trạng thái và cơ học|Hà Nam|Bắc Giang 2|Bắc Ninh|Đồng Nai|Phú Thọ|Thanh Hóa'.split('|')
const phyNames=['Cấu trúc chất','Chuyển thể','Nội năng','Thang nhiệt độ','Cân bằng nhiệt','Nhiệt chuyển thể','Động học phân tử','Boyle','Charles','Phương trình trạng thái','Áp suất và động năng','Động cơ nhiệt','Đề học kỳ I']
let groups=`A103 B102 A118 C108
C113 C114 C202
C104 A105 C204 C117 A102 A304
C115 A112 C102 C305
A302 C301 D305 E305
C116 A201 F306
B104 B203 C106 B105 A109 A202
A104 A113 A111 B117 C118 G202 B305 A116 A303 H210 H213 H214 H215 H222 H226 G303 I305 H218 H219 H220 J301 H205 H206 K02 K04 L202 J302 H114 M04 N305 M03 M01 M02 M07 M08 M09
B108 A115 A101 C105 A117 B109 B112 B302 J204
B110 C101 C112 A110 O06 N306 F301 B106 B118 C109 B111 A301 B301 F203 P304 O05 Q117 R306 P204 G302 E306 K01 O07 S306 K03 K05 K09 O04 T305 B202 C110 A108 C303 Q203 U115 F302
B115 C103 B306 C302 B201 C111 A107 A114 B113 B101 A106 A306
E202`.split('\n').map(x=>x.split(' '))
const finals=['C','B','A'].map(x=>[18,4,6].flatMap((n,i)=>Array.from({length:n},(_,j)=>x+(i+1)+String(j+1).padStart(2,'0'))))
const hardSets=['C201 C203 C204 C301 C303 C304','H215 H222 H226 H219 H220 H206 M02 M09','K01 K02 K03 K04 K05 O04 O05 O07','U115 N305 N306 J301 J302 T305 G202 G302 G303 J204 E202 D305 E305 E306','I305 L202 S306 F301 P304 R306 F306 Q203 F203 P204 Q117 F302'].map(x=>x.split(' '))
const phyIds=Array.from(new Set([...groups.flat(),...finals.flat(),...hardSets.flat()]))
function info(key){
let index=key.charCodeAt(0)-65,t=groups.findIndex(g=>g.includes(key)),part=key.length==4?Number(key[1]):0,n=key.slice(-2)
let suffix=(part?'p'+part+'-':'')+'c'+n
return {url:'https://phyly.pages.dev/#/bai/vl.'+origins[index]+'.'+suffix,school:schools[index],name:phyNames[t<0?12:t],number:(part?['','I','II','III'][part]+'.':'')+Number(n),t,index}}
