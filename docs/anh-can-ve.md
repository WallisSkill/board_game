# Hình cần vẽ theo tên thật

Danh sách này dùng khi đổi tên toàn bộ game. Hình phải là tranh tự vẽ: lấy ý từ tên và tác dụng của lá, không chép
hay vẽ lại tranh, logo, khung bài của bản in (Mattel, dV Giochi, Exploding Kittens). Khoá (cột đầu) giữ nguyên để
file mới nằm đúng chỗ cũ.

## UNO: không cần tranh

Mặt bài vẽ bằng code (`public/art.js`, `public/cm-cards.js`), số, màu và ký hiệu đã khớp tên lá. Chỉ có 4 hình tròn
trong `public/img/cards/`: `flip`, `flip-dk`, `roul`, `wcol-dk`, dùng tiếp được.

## BANG!: `public/art/mien-tay/`

Đang có đủ 30 lá, 24 nhân vật, 13 sự kiện, 9 món đồ. Những hình lệch tên mới:

| File | Tên mới | Đang vẽ | Cần |
|---|---|---|---|
| `card/coach` | Wells Fargo | xe ngựa (đang hiện `mail`, gói bưu kiện) | hòm tiền sắt của hãng xe ngựa |
| `card/mail` | Stagecoach | gói bưu kiện (đang hiện `coach`, xe ngựa) | chép hình xe ngựa sang đây |
| `card/fire` | Brawl | nhà cháy | ẩu đả trong quán, ghế bay |
| `event/heat` | The Reverend | mặt trời trên hẻm núi | mục sư cầm sách, chặn cốc bia (đang tạm dùng hình `sunday`) |
| `event/rain` | Train Arrival | phố mưa đêm | tàu hơi nước vào ga (đang tạm dùng hình `rail`) |
| `event/dust` | Ambush | bão cát | bóng người nấp hai bên phố hẹp |
| `event/fest` | Shootout | phố treo cờ | đấu súng giữa phố |
| `event/moon` | Blessing | trăng đỏ | luồng sáng ấm chiếu xuống thị trấn |
| `event/rail` | Lasso | tàu hỏa | dây thòng lọng quăng trên không (đang tạm dùng hình `calm`) |
| `event/dusk` | High Noon | hoàng hôn đỏ | phố vắng giữa trưa, tháp đồng hồ (đang tạm dùng hình `heat`) |
| `item/whistle` | Union Pacific | còi đồng | đầu máy hơi nước |
| `item/lens` | Binocular | ống kính tròn | ống nhòm hai mắt |

Những hình đang mượn tạm nằm trong bảng `SWAP` của `public/mien-tay-art.js`: có hình mới thì xoá dòng đó, không thì hình cũ vẫn hiện.

Bốn chân dung đã hoán cho hợp tên trong `mien-tay-art.js` (`SWAP`): `chi-dao` với `mat-ung`, `co-dan` với `ong-mo`.

## Ma Sói: `public/img/roles/`

Đủ chân dung cho mọi vai. Những hình lệch tên mới:

| File | Tên mới | Đang vẽ | Cần |
|---|---|---|---|
| `crier` | Kẻ gây rối | ông gõ mõ | kẻ xúi giục cười nham hiểm giữa đám đông |
| `cupid` | Thần tình yêu | Ông Tơ | thiên thần nhỏ cầm cung (tạm dùng hình `matchmaker`) |
| `fortune` | Tiên tri hào quang | thầy bói bưng đĩa bánh | nhà tiên tri nhìn thấy vầng sáng quanh người |
| `weigher` | Thám tử | cô gái cầm cân | thám tử cầm kính lúp |
| `geomancer` | Thám tử siêu nhiên | thầy địa lý cầm la bàn | người săn điều kỳ bí cầm đèn và sổ |
| `ghoul` | Ma cà rồng | Ma lai | ma cà rồng áo choàng, răng nanh |
| `heir` | Kẻ nhân bản | người cầm thư | một người và bản sao mờ của chính mình |
| `glutton` | Sói to xấu xa | sói béo ngậm xương | sói khổng lồ đứng hai chân, cười gian |
| `priest` | Linh mục | nhà sư | linh mục cầm bình nước thánh |

Hiệu ứng của Ma cà rồng (`public/img/fx/`: `ghoul`, `ghoul_head`, `win_ghoul`) cũng đang theo Ma lai.

## Mèo Nổ: `public/art/meo-min/`

Chưa có tranh nào, cả bộ đang vẽ bằng SVG. Cần 36 lá, 5 lá ma, 1 mặt sau.

| Khoá | Tên thật | Gợi ý tự vẽ |
|---|---|---|
| `tin` | Exploding Kitten | mèo con ôm bom đang xì khói |
| `snip` | Defuse | kìm cắt dây ngòi |
| `slip` | Skip | mèo rón rén bước qua |
| `shift` | Attack | mèo nhảy bổ, móng vuốt |
| `lamp` | See the Future | mèo nhìn quả cầu pha lê |
| `churn` | Shuffle | chân mèo xáo tung bài |
| `beg` | Favor | mèo mắt long lanh xin xỏ |
| `hiss` | Nope | chân mèo giơ ra chặn |
| `muop` | Tacocat | mèo cuộn trong bánh taco |
| `mun` | Cattermelon | mèo hình quả dưa hấu |
| `tamthe` | Hairy Potato Cat | mèo hình củ khoai xù lông |
| `xiem` | Beard Cat | mèo râu quai nón |
| `vang` | Rainbow-Ralphing Cat | mèo phun cầu vồng |
| `drum` | Imploding Kitten | mèo bị hút vào hố đen |
| `back` | Reverse | mèo đuổi đuôi, mũi tên vòng |
| `under` | Draw from the Bottom | chân mèo rút lá dưới đáy |
| `sort` | Alter the Future | mèo xếp lại ba lá |
| `point` | Targeted Attack | mèo ngắm hồng tâm |
| `stray` | Feral Cat | mèo hoang xù lông |
| `sand` | Streaking Kitten | mèo chạy vụt, ôm bom |
| `flip` | Swap Top and Bottom | hai mèo đổi chỗ trên dưới |
| `gone` | Super Skip | mèo khoác áo choàng bay qua |
| `owl` | See the Future (5x) | quả cầu pha lê, năm lá bài |
| `chief` | Alter the Future (5x) | mèo xếp năm lá |
| `sack` | Curse of the Cat Butt | mông mèo che kín mắt |
| `rig` | Catomic Bomb | mèo và đám mây hình nấm |
| `dab` | Mark | dấu chân mèo bằng sơn |
| `recall` | Garbage Collection | mèo đẩy xe rác |
| `growl` | Barking Kitten | mèo con sủa như chó |
| `belt` | Tower of Power | mèo đội vương miện cao chồng bài |
| `bury` | Bury | mèo đào hố chôn lá bài |
| `share` | Share the Future | hai mèo chung quả cầu pha lê |
| `net` | I'll Take That | chân mèo thò ra cướp |
| `swipe` | Cuỗm | mèo trộm bịt mặt |
| `ninth` | Zombie Kitten | mèo thây ma đội đất chui lên |
| `dive` | Bới thùng rác | mèo chui trong thùng rác |

Lá ma (`chill`, `gust`, `dark`, `rattle`, `nudge`) giữ tên cũ: Lạnh gáy, Gió lùa, Tắt đèn, Khua xích, Hích nhẹ.
