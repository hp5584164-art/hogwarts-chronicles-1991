import type { GameState, SceneChoice } from '../types/game';

export interface StoryNode {
  id: string;
  chapter: number;
  locationId: string;
  title: string;
  speaker: string;
  speakerNpcId?: string;
  buildNarrative: (state: GameState) => string;
  choices: SceneChoice[];
}

export const STORY_NODES: Record<string, StoryNode> = {
  // ================= CHƯƠNG 1: BỨC THƯ NHẬP HỌC =================
  ch1_letter_arrival: {
    id: 'ch1_letter_arrival',
    chapter: 1,
    locationId: 'home',
    title: 'Chương 1: Bức thư nhập học',
    speaker: 'Người dẫn chuyện',
    buildNarrative: (state) => {
      const p = state.player!;
      const blood = p.bloodStatus;
      if (blood === 'muggleborn') {
        return `Một buổi sáng cuối tháng Bảy năm 1991, có tiếng gõ cửa dứt khoát vang lên. Không phải người đưa thư quen thuộc, mà là một người phụ nữ dáng vẻ nghiêm trang trong chiếc áo choàng xanh ngọc lục bảo — Giáo sư Minerva McGonagall — cầm trên tay phong thư giấy da dày dặn đề tên "${p.fullName}".\n\nGiữa căn phòng quen thuộc mang dấu ấn tuổi thơ (${p.childhood || 'nơi bạn lớn lên trong thế giới Muggle'}), bà kiên nhẫn giải thích cho gia đình bạn rằng những hiện tượng kỳ lạ bạn từng gặp không phải ngẫu nhiên. Bạn là một phù thủy, và Trường Phù thủy và Pháp sư Hogwarts đang chờ đợi bạn vào ngày 1 tháng 9.`;
      }
      if (blood === 'pureblood') {
        return `Tiếng vỗ cánh trầm đục vang lên bên khung cửa sổ buổi sớm cuối tháng Bảy năm 1991. Một con cú nâu lớn thả xuống bàn ăn phong thư giấy da niêm phong sáp tím in huy hiệu Hogwarts dành cho "${p.fullName}".\n\nTrong một gia đình coi trọng truyền thống phép thuật (${p.familyTradition || 'nhiều thế hệ từng theo học tại Hogwarts'}), khoảnh khắc này vừa như một niềm tự hào tất yếu vừa mang theo sức nặng kỳ vọng. Ánh mắt gia đình hướng về bạn, chờ xem phản ứng đầu tiên của người sắp bước tiếp con đường phù thủy.`;
      }
      return `Ánh nắng cuối tháng Bảy năm 1991 rọi qua rèm cửa khi một con cú xám lặng lẽ đáp xuống bậu cửa sổ, mang theo bức thư giấy da dày niêm phong sáp tím đề tên "${p.fullName}".\n\nLớn lên giữa hai thế giới (${p.familyBackground || 'mang trong mình cả dòng máu phù thủy lẫn nhịp sống đời thường'}), bạn từng nghe kể về Hogwarts nhưng cầm tấm thư thật sự trên tay vẫn khiến tim đập rộn ràng. Mối quan hệ với cha mẹ (${p.parentRelationship || 'ấm áp nhưng có những trăn trở riêng'}) dường như đang bước sang một ngã rẽ mới.`;
    },
    choices: [
      {
        id: 'ch1_c_open_eager',
        text: 'Mở ngay bức thư, đọc từng dòng danh sách sách vở và thì thầm về kỳ vọng của bản thân.',
        intent: 'accept_eager',
        nextSceneId: 'ch1_family_talk',
      },
      {
        id: 'ch1_c_ask_worried',
        text: 'Do dự nhìn cha mẹ, hỏi thẳng liệu việc rời nhà tới Hogwarts có an toàn và phù hợp với mình không.',
        intent: 'ask_family',
        nextSceneId: 'ch1_family_talk',
      },
      {
        id: 'ch1_c_hide_secret',
        text: 'Giữ vẻ điềm tĩnh, cất kỹ lá thư và kiểm tra lại xem bí mật riêng của mình có bị lộ ra ngoài không.',
        intent: 'guarded_secret',
        nextSceneId: 'ch1_family_talk',
      },
    ],
  },

  ch1_family_talk: {
    id: 'ch1_family_talk',
    chapter: 1,
    locationId: 'home',
    title: 'Chương 1: Lời dặn trước chuyến đi',
    speaker: 'Gia đình',
    buildNarrative: (state) => {
      const p = state.player!;
      const fearNote = p.fears ? `Bạn thoáng nhớ tới nỗi sợ âm thầm trong lòng ("${p.fears}"),` : 'Bạn hít một hơi thật sâu,';
      if (p.bloodStatus === 'muggleborn') {
        return `${fearNote} trong khi cha mẹ bạn vẫn còn nửa tin nửa ngờ cho đến khi Giáo sư McGonagall nhẹ nhàng biến chiếc tách trà trên bàn thành một con chim sẻ nhỏ rồi trả lại nguyên vẹn.\n\nTrước khi rời đi, Giáo sư dặn ngày mai sẽ có hướng dẫn để gia đình bạn tới quán Cái Vạc Lủng tại London, mở lối vào Hẻm Xéo chuẩn bị hành trang năm Nhất.`;
      }
      return `${fearNote} gia đình bạn bắt đầu thu xếp túi tiền Galleon và dặn dò tỉ mỉ về Hẻm Xéo. Cha mẹ nhắc rằng năm nay Hogwarts chắc chắn sẽ rất đông đúc, và dặn bạn tự lập chọn bạn mà chơi thay vì chạy theo lời đồn đại.\n\nMọi thứ đã sẵn sàng cho chuyến mua sắm đầu tiên tại con phố phù thủy ẩn mình giữa lòng London.`;
    },
    choices: [
      {
        id: 'ch1_c_go_diagon',
        text: 'Thu dọn hành trang và bước tới Hẻm Xéo ngay.',
        intent: 'advance_chapter_2',
        nextSceneId: 'ch2_diagon_arrive',
      },
    ],
  },

  // ================= CHƯƠNG 2: HẺM XÉO =================
  ch2_diagon_arrive: {
    id: 'ch2_diagon_arrive',
    chapter: 2,
    locationId: 'diagon_alley',
    title: 'Chương 2: Nhịp sống Hẻm Xéo',
    speaker: 'Người dẫn chuyện',
    buildNarrative: (state) => {
      const p = state.player!;
      return `Những viên gạch sau sân sau quán Cái Vạc Lủng tách ra, mở trước mắt "${p.fullName}" con đường lát đá cuội uốn lượn của Hẻm Xéo. Mùi thảo mộc khô, giấy da mới, đồng thau đánh bóng và hơi bánh nướng quyện vào nhau dưới ánh đèn lồng vàng ấm.\n\nỞ đằng xa trước tiệm kem Florean Fortescue, bạn thoáng thấy một cậu bé gầy gò tóc đen rối bù đang đi cạnh một người khổng lồ hiền lành ôm lồng cú tuyết trắng — nhưng dòng người tấp nập nhanh chóng tách hai hướng. Bạn có danh sách đồ dùng dài dằng dặc cần mua, và quan trọng nhất là tiệm đũa phép Ollivanders đang mở cửa chờ đón.`;
    },
    choices: [
      {
        id: 'ch2_c_supplies_first',
        text: 'Ghé tiệm Phu nhân Malkin may áo choàng đồng phục và tiệm sách Phú Quý & Cơ Hàn trước.',
        intent: 'buy_supplies',
        nextSceneId: 'ch2_malkin_books',
      },
      {
        id: 'ch2_c_ollivanders_first',
        text: 'Đi thẳng tới tiệm đũa phép cổ kính Ollivanders — nơi có tấm biển vàng bong tróc từ năm 382 TCN.',
        intent: 'visit_ollivanders',
        nextSceneId: 'ch2_ollivanders',
      },
    ],
  },

  ch2_malkin_books: {
    id: 'ch2_malkin_books',
    chapter: 2,
    locationId: 'diagon_alley',
    title: 'Chương 2: Giữa tiệm áo choàng và hiệu sách',
    speaker: 'Draco Malfoy',
    speakerNpcId: 'draco_malfoy',
    buildNarrative: (state) => {
      const p = state.player!;
      const bloodReaction =
        p.bloodStatus === 'pureblood'
          ? 'Cậu ta liếc nhìn huy hiệu gia tộc và cách phục sức của bạn với ánh mắt dò xét pha chút tán thưởng lịch sự.'
          : 'Cậu ta nheo mắt đánh giá vẻ ngoài của bạn từ đầu đến chân với giọng điệu kiêu kỳ thường thấy của các gia đình thuần chủng lâu đời.';
      return `Trong tiệm may Phu nhân Malkin, một cậu bé có gương mặt nhọn và mái tóc vàng bạch kim chải mượt đang đứng trên bục thử áo choàng. ${bloodReaction}\n\n"Cậu cũng vào Hogwarts năm nay à?" Draco Malfoy hỏi, giọng kéo dài đầy tự mãn. "Cha tôi bảo trừ phi vào Slytherin, bằng không học ở đây cũng chẳng thú vị gì. Còn cậu định nhắm vào nhà nào?"\n\nSau khi rời tiệm áo choàng, bạn ghé Phú Quý & Cơ Hàn nhận trọn bộ sách giáo khoa Năm Nhất, vạc thiếc, cân đồng và tình cờ nhặt được một mảnh ghi chú kẹp dưới kệ sách cũ.`;
    },
    choices: [
      {
        id: 'ch2_c_draco_polite',
        text: 'Đáp lại điềm tĩnh rằng Chiếc Mũ Phân Loại sẽ tự nhìn ra nơi phù hợp nhất với mình.',
        intent: 'draco_neutral_calm',
        nextSceneId: 'ch2_ollivanders',
      },
      {
        id: 'ch2_c_draco_pushback',
        text: 'Nhún vai nói thẳng: "Giá trị của một phù thủy đâu chỉ nằm ở cái tên Nhà trên huy hiệu."',
        intent: 'draco_pushback',
        nextSceneId: 'ch2_ollivanders',
      },
      {
        id: 'ch2_c_draco_ambitious',
        text: 'Gật đầu đồng tình rằng người có tham vọng luôn biết cách chọn chỗ đứng tốt nhất.',
        intent: 'draco_agree',
        nextSceneId: 'ch2_ollivanders',
      },
    ],
  },

  ch2_ollivanders: {
    id: 'ch2_ollivanders',
    chapter: 2,
    locationId: 'diagon_alley',
    title: 'Chương 2: Cây đũa phép chọn phù thủy',
    speaker: 'Ông Ollivander',
    buildNarrative: (state) => {
      const p = state.player!;
      return `Chuông cửa reo khẽ khi bạn bước vào không gian hẹp tĩnh lặng chất cao tới tận trần hàng ngàn hộp đũa phép phủ bụi. Ông Ollivander với đôi mắt bạc sáng quắc lặng lẽ bước ra, đo tay cầm đũa của bạn và quan sát kỹ nét tính cách ("${p.temperament === 'introvert' ? 'trầm lắng nhưng sâu sắc' : p.temperament === 'extrovert' ? 'cởi mở và giàu năng lượng' : 'cân bằng giữa nội tâm và hành động'}") cùng năng khiếu tự nhiên ("${p.initialAptitude || 'sự tập trung tĩnh tại'}") của bạn.\n\nSau vài lần thử nghiệm hụt với những tia lửa xám và làn khói mỏng, ông rút ra một chiếc hộp dài phủ nhung sẫm. Khoảnh khắc ngón tay bạn chạm vào thân gỗ, một luồng hơi ấm dịu dàng chạy dọc cánh tay, đầu đũa phát ra vài tia sáng vàng đồng trong veo.`;
    },
    choices: [
      {
        id: 'ch2_c_claim_wand',
        text: 'Cảm nhận sự kết nối với cây đũa phép và hoàn tất chuẩn bị cho ngày tựu trường 1/9.',
        intent: 'claim_wand_advance_ch3',
        nextSceneId: 'ch3_platform_arrival',
      },
    ],
  },

  // ================= CHƯƠNG 3: HOGWARTS EXPRESS =================
  ch3_platform_arrival: {
    id: 'ch3_platform_arrival',
    chapter: 3,
    locationId: 'platform_934',
    title: 'Chương 3: Sân ga 9¾ ngày 1 tháng 9 năm 1991',
    speaker: 'Người dẫn chuyện',
    buildNarrative: (state) => {
      const p = state.player!;
      return `Đúng 10 giờ 45 sáng ngày 1 tháng 9 năm 1991, bạn đẩy chiếc rương gỗ xuyên qua bức tường gạch giữa sân ga 9 và 10. Đầu máy hơi nước đỏ thẫm Hogwarts Express đang nhả những cuộn khói trắng dày đặc lên mái vòm sắt.\n\nTrên sân ga, bà Weasley đang dặn dò một cậu bé tóc đỏ mũi còn lấm vết nhọ (Ron), hai anh em sinh đôi tóc đỏ giống hệt nhau (Fred và George) trêu chọc rộn ràng, trong khi cô bé út Ginny Weasley (năm nay mới 10 tuổi, chưa được nhập học) níu tay áo mẹ đầy tiếc nuối. Phía cuối toa tàu, Harry Potter vừa đẩy vali lên bậc cửa.\n\n"${p.fullName}" kéo rương bước lên khoang tàu. Bạn muốn ngồi ở đâu trong suốt hành trình về phía Bắc?`;
    },
    choices: [
      {
        id: 'ch3_c_help_neville',
        text: 'Đi dọc hành lang, giúp cậu bạn Neville Longbottom tìm con cóc Trevor và làm quen với Hermione Granger.',
        intent: 'train_neville_hermione',
        nextSceneId: 'ch3_train_neville',
      },
      {
        id: 'ch3_c_quiet_peers',
        text: 'Chọn một khoang yên tĩnh gần cuối toa nơi Eleanor Finch và Julian Sterling đang đọc sách.',
        intent: 'train_eleanor_julian',
        nextSceneId: 'ch3_train_peers',
      },
      {
        id: 'ch3_c_greet_harry_ron',
        text: 'Gõ cửa khoang nơi Harry Potter và Ron Weasley đang ngồi xem có còn chỗ trống hoặc ghé chào hỏi.',
        intent: 'train_harry_ron',
        nextSceneId: 'ch3_train_harry',
      },
      {
        id: 'ch3_c_talk_twins_ginny',
        text: 'Trò chuyện ngắn với Fred, George và cô bé Ginny trên sân ga trước khi tàu lăn bánh.',
        intent: 'train_weasley_twins',
        nextSceneId: 'ch3_train_twins',
      },
    ],
  },

  ch3_train_neville: {
    id: 'ch3_train_neville',
    chapter: 3,
    locationId: 'platform_934',
    title: 'Chương 3: Cuộc tìm kiếm Trevor trên tàu',
    speaker: 'Hermione Granger',
    speakerNpcId: 'hermione_granger',
    buildNarrative: () =>
      `Bạn bắt gặp Neville đang cuống quýt bò tìm dưới gầm ghế, bên cạnh là một cô bé tóc nâu xù đã mặc sẵn áo choàng Hogwarts.\n\n"Mình đang giúp cậu ấy hỏi từng khoang xem có ai thấy con cóc không," Hermione Granger nói dứt khoát, ánh mắt sắc sảo nhìn bạn. "Cậu cũng năm nhất phải không? Hy vọng cậu không quên mang theo sách giáo khoa, vì mình nghe nói nhiều bạn còn chưa đọc qua trang nào đâu."\n\nNeville ngước lên đầy biết ơn khi bạn kiên nhẫn cùng tìm giúp quanh hành lang toa tàu.`,
    choices: [
      {
        id: 'ch3_c_neville_kind',
        text: 'Động viên Neville bình tĩnh và chia cho cậu ấy viên Sô-cô-la Ếch từ xe đẩy kẹo.',
        intent: 'bond_neville_hermione',
        nextSceneId: 'ch3_train_evening',
      },
      {
        id: 'ch3_c_hermione_study',
        text: 'Thảo luận với Hermione về vài câu thần chú mở đầu trong sách Bùa chú Căn bản.',
        intent: 'impress_hermione',
        nextSceneId: 'ch3_train_evening',
      },
    ],
  },

  ch3_train_peers: {
    id: 'ch3_train_peers',
    chapter: 3,
    locationId: 'platform_934',
    title: 'Chương 3: Khoang tàu tĩnh lặng',
    speaker: 'Eleanor Finch',
    speakerNpcId: 'eleanor_finch',
    buildNarrative: () =>
      `Trong khoang tàu nhìn ra những cánh đồng xanh mướt đang lùi lại phía sau, Eleanor Finch đang ghi chép vài dòng vào cuốn sổ bìa da đen, còn Julian Sterling chia sẻ hai tách trà thảo mộc ấm.\n\n"Ngoài hành lang đang ồn ào lắm, hình như ai đó bảo Harry Potter cũng ở trên chuyến tàu này," Julian nói nhỏ nhẹ. "Còn với mình, điều hồi hộp nhất vẫn là tối nay khi nhìn thấy tòa lâu đài lần đầu tiên."\n\nEleanor gật đầu, ánh mắt tò mò nhìn bạn như muốn hiểu bạn là kiểu người như thế nào trước khi bước qua cánh cổng Hogwarts.`,
    choices: [
      {
        id: 'ch3_c_peers_open',
        text: 'Chia sẻ chân thành cảm xúc về gia đình và kỳ vọng của bản thân trong năm nhất.',
        intent: 'bond_eleanor_julian',
        nextSceneId: 'ch3_train_evening',
      },
      {
        id: 'ch3_c_peers_observe',
        text: 'Hỏi Eleanor về những tin đồn và lịch sử lâu đài mà cậu ấy vừa ghi chép.',
        intent: 'curious_eleanor',
        nextSceneId: 'ch3_train_evening',
      },
    ],
  },

  ch3_train_harry: {
    id: 'ch3_train_harry',
    chapter: 3,
    locationId: 'platform_934',
    title: 'Chương 3: Khoang giữa chuyến tàu',
    speaker: 'Ron Weasley',
    speakerNpcId: 'ron_weasley',
    buildNarrative: () =>
      `Khi bạn kéo cửa khoang, Harry Potter và Ron Weasley vừa mở một chồng bánh bí ngô và Sô-cô-la Ếch từ xe đẩy. Không khí giữa hai cậu bạn khá tự nhiên dù mới quen nhau được ít phút.\n\n"Cứ vào ngồi tạm đi nếu hành lang chật," Ron nói, thoáng gãi đầu khi nhìn chiếc hộp kẹo. Harry khẽ gật đầu thân thiện, đôi mắt xanh sau cặp kính tròn trông có vẻ nhẹ nhõm vì bạn không nhìn chằm chằm vào vết sẹo trên trán cậu ấy.\n\nMột lát sau, cánh cửa lại kéo ra — Draco Malfoy cùng Crabbe và Goyle lướt qua buông lời khiêu khích khiến bầu không khí trở nên căng thẳng trước khi bọn chúng bỏ đi.`,
    choices: [
      {
        id: 'ch3_c_harry_respect',
        text: 'Trò chuyện bình đẳng như bạn đồng lứa, không tò mò hỏi chuyện vết sẹo hay gia thế của Harry.',
        intent: 'respect_harry_ron',
        nextSceneId: 'ch3_train_evening',
      },
      {
        id: 'ch3_c_harry_depart',
        text: 'Chào tạm biệt lịch sự sau một lát để không làm phiền không gian riêng của hai cậu ấy và về khoang khác.',
        intent: 'independent_leave',
        nextSceneId: 'ch3_train_evening',
      },
    ],
  },

  ch3_train_twins: {
    id: 'ch3_train_twins',
    chapter: 3,
    locationId: 'platform_934',
    title: 'Chương 3: Tiếng cười của anh em nhà Weasley',
    speaker: 'Fred & George Weasley',
    speakerNpcId: 'fred_weasley',
    buildNarrative: () =>
      `Fred và George nháy mắt ra hiệu với nhau ngay khi thấy bạn đứng gần cửa toa. "Tân sinh năm nhất à? Đừng tin bất kỳ ai bảo phải đánh vật với quỷ khổng lồ trong Lễ Phân Loại nhé," Fred cười khì.\n\n"Nhưng chuyện vài cầu thang biến mất giữa chừng thì là thật đấy," George bổ sung với nụ cười tinh quái. Cô bé Ginny Weasley đứng dưới sân ga giơ tay vẫy chào khi tiếng còi tàu rền vang, hứa hẹn sẽ chờ thư kể về Hogwarts.`,
    choices: [
      {
        id: 'ch3_c_twins_laugh',
        text: 'Cười đáp lại và hỏi xem anh em nhà Weasley có mẹo gì cho tuần đầu tiên ở lâu đài.',
        intent: 'bond_twins',
        nextSceneId: 'ch3_train_evening',
      },
    ],
  },

  ch3_train_evening: {
    id: 'ch3_train_evening',
    chapter: 3,
    locationId: 'platform_934',
    title: 'Chương 3: Hoàng hôn trên vùng cao nguyên Scotland',
    speaker: 'Người dẫn chuyện',
    buildNarrative: () =>
      `Bầu trời ngoài cửa sổ tàu chuyển dần sang màu tím thẫm. Tiếng loa vang lên nhắc nhở mọi học sinh thay áo choàng đồng phục Hogwarts khi đoàn tàu chuẩn bị giảm tốc vào ga Hogsmeade.\n\nGió đêm se lạnh phả vào mặt khi bạn bước xuống sân ga tối mờ ánh đèn bão của bác Hagrid. Dòng tân sinh năm nhất nối đuôi nhau xuống bến thuyền gỗ, ngước nhìn lên vách đá sừng sững nơi Lâu đài Hogwarts rực rỡ hàng trăm ô cửa sáng đèn vàng ấm áp soi bóng xuống mặt Hồ Đen tĩnh lặng.`,
    choices: [
      {
        id: 'ch3_c_enter_castle',
        text: 'Bước lên thuyền qua Hồ Đen, tiến vào Đại Sảnh Đường dự Lễ Phân Loại.',
        intent: 'enter_great_hall',
        nextSceneId: 'ch4_great_hall_entry',
      },
    ],
  },

  // ================= CHƯƠNG 4: ĐẠI SẢNH ĐƯỜNG & LỄ PHÂN LOẠI =================
  ch4_great_hall_entry: {
    id: 'ch4_great_hall_entry',
    chapter: 4,
    locationId: 'great_hall',
    title: 'Chương 4: Dưới vòm trời sao Đại Sảnh Đường',
    speaker: 'Giáo sư Minerva McGonagall',
    speakerNpcId: 'minerva_mcgonagall',
    buildNarrative: (state) => {
      const p = state.player!;
      return `Cánh cửa gỗ sồi khổng lồ mở toang. Hàng trăm ngọn nến lơ lửng giữa không trung dưới trần nhà phù phép đen thẫm lấp lánh ánh sao, chiếu sáng bốn dãy bàn dài kín học sinh của Gryffindor, Hufflepuff, Ravenclaw và Slytherin.\n\n"${p.fullName}" cảm nhận rõ từng nhịp tim dồn dập khi Giáo sư McGonagall đặt chiếc ghế đẩu ba chân bằng gỗ chạm cổ ngữ cùng Chiếc Mũ Phân Loại sờn cũ lên chính giữa bục đá. Trên bàn Giáo sư, Hiệu trưởng Albus Dumbledore mỉm cười hiền hậu, bên cạnh là Giáo sư Snape ánh mắt lạnh như băng và Giáo sư Quirrell trông có phần căng thẳng trong chiếc khăn xếp tím.\n\nSau bài hát cổ xưa của Chiếc Mũ, từng cái tên vang lên. Đến lượt tên bạn được gọi bước lên bục đá.`;
    },
    choices: [
      {
        id: 'ch4_c_start_sorting',
        text: 'Bước lên chiếc ghế đẩu gỗ, hít sâu và đội Chiếc Mũ Phân Loại lên đầu.',
        intent: 'trigger_sorting_ceremony',
        nextSceneId: 'ch4_post_sorting_feast',
      },
    ],
  },

  ch4_post_sorting_feast: {
    id: 'ch4_post_sorting_feast',
    chapter: 4,
    locationId: 'great_hall',
    title: 'Chương 4: Bữa tiệc Khai giảng 1991',
    speaker: 'Albus Dumbledore',
    speakerNpcId: 'albus_dumbledore',
    buildNarrative: (state) => {
      const houseName =
        state.house === 'gryffindor'
          ? 'Gryffindor'
          : state.house === 'slytherin'
            ? 'Slytherin'
            : state.house === 'ravenclaw'
              ? 'Ravenclaw'
              : 'Hufflepuff';
      return `Tiếng vỗ tay vang dậy từ dãy bàn nhà ${houseName} khi bạn bước xuống với màu huy hiệu mới trên ngực áo. Những đĩa vàng lập tức hiện ra đầy ắp thịt quay, khoai tây nghiền, bánh pudding và nước bí ngô.\n\nCuối buổi tiệc, Hiệu trưởng Albus Dumbledore đứng dậy phát biểu ngắn gọn, nhắc nhở mọi học sinh rằng Rừng Cấm hoàn toàn bị cấm với toàn bộ học sinh, và đặc biệt nhấn mạnh một lời cảnh báo lạ lùng: **"Hành lang tầng ba bên tay phải bị cấm đối với bất kỳ ai không muốn chết một cái chết đau đớn nhất."**\n\nTrong khi các anh chị khóa trên cười ồ vì nghĩ đó là lời đùa, bạn khẽ nhìn thấy Harry Potter và một vài học sinh khác trao đổi ánh mắt nghiêm túc.`;
    },
    choices: [
      {
        id: 'ch4_c_to_common_room',
        text: 'Theo chân Huynh trưởng về Phòng sinh hoạt chung của Nhà và chuẩn bị cho những ngày học đầu tiên.',
        intent: 'advance_chapter_5',
        nextSceneId: 'ch5_first_days',
      },
    ],
  },

  // ================= CHƯƠNG 5: NHỮNG NGÀY ĐẦU Ở HOGWARTS =================
  ch5_first_days: {
    id: 'ch5_first_days',
    chapter: 5,
    locationId: 'great_hall',
    title: 'Chương 5: Tuần lễ đầu tiên tại Hogwarts',
    speaker: 'Người dẫn chuyện',
    buildNarrative: (state) => {
      const p = state.player!;
      const houseName =
        state.house === 'gryffindor'
          ? 'Gryffindor'
          : state.house === 'slytherin'
            ? 'Slytherin'
            : state.house === 'ravenclaw'
              ? 'Ravenclaw'
              : 'Hufflepuff';
      return `Ánh nắng sớm mai tháng Chín tràn qua các khung cửa vòm đá. "${p.fullName}" thức dậy trong ký túc xá ${houseName} với tấm thời khóa biểu năm Nhất đặt gọn trên bàn đầu giường: Bùa chú cùng Giáo sư Flitwick, Biến hình với Giáo sư McGonagall, Thảo dược học tại Nhà kính của Cô Sprout, và tiết Độc dược khét tiếng dưới hầm tối của Giáo sư Snape.\n\nBắt đầu từ hôm nay, lâu đài Hogwarts mở ra trước mắt bạn với nhịp sống độc lập. Bạn có thể tham dự lớp học, ghé Thư viện nghiên cứu, trò chuyện với các nhân vật quanh trường hoặc tự do khám phá khuôn viên.`;
    },
    choices: [
      {
        id: 'ch5_c_attend_charms',
        text: 'Đến khu Phòng học dự tiết Bùa chú đầu tiên cùng Giáo sư Flitwick.',
        intent: 'attend_charms_intro',
        nextSceneId: 'ch5_potions_trial',
      },
      {
        id: 'ch5_c_visit_library',
        text: 'Tranh thủ ghé Thư viện Hogwarts đọc tài liệu trước giờ điểm danh.',
        intent: 'visit_library_intro',
        nextSceneId: 'ch5_potions_trial',
      },
      {
        id: 'ch5_c_talk_housemates',
        text: 'Ở lại Đại Sảnh Đường ăn sáng và trò chuyện làm quen với các bạn cùng lứa.',
        intent: 'socialize_morning',
        nextSceneId: 'ch5_potions_trial',
      },
    ],
  },

  ch5_potions_trial: {
    id: 'ch5_potions_trial',
    chapter: 5,
    locationId: 'classrooms',
    title: 'Chương 5: Hơi lạnh trong hầm Độc dược',
    speaker: 'Severus Snape',
    speakerNpcId: 'severus_snape',
    buildNarrative: (state) => {
      const p = state.player!;
      return `Giờ Độc dược dưới hầm đá lạnh toát. Áo choàng đen của Giáo sư Severus Snape lướt qua giữa những hàng vạc thiếc đang sôi lụp bụp. Khi đi ngang bàn của "${p.fullName}", ông dừng lại một nhịp, ánh mắt đen sâu thẳm nhìn xuống vạc thuốc trị mụn nhọt của bạn.\n\nỞ bàn phía trước, Snape vừa quay sang gây khó dễ cho Harry Potter bằng loạt câu hỏi hóc búa về ngải cứu và sỏi dê Bezoar — đúng như không khí ngột ngạt của tiết Độc dược đầu tiên. Sau khi hạ bút trừ điểm bàn bên cạnh, Snape quay lại ra hiệu cho bạn tiếp tục thao tác với lông nhím và rễ cây khô.`;
    },
    choices: [
      {
        id: 'ch5_c_snape_careful',
        text: 'Giữ im lặng tuyệt đối, nhấc vạc khỏi lửa trước khi rắc lông nhím đúng quy trình sách giáo khoa.',
        intent: 'potions_precision',
        nextSceneId: 'ch6_first_night_secret',
      },
      {
        id: 'ch5_c_help_neville_potions',
        text: 'Khẽ nhắc Neville Longbottom ở bàn kế bên đừng bỏ lông nhím khi vạc đang đun sôi.',
        intent: 'potions_help_neville',
        nextSceneId: 'ch6_first_night_secret',
      },
    ],
  },

  // ================= CHƯƠNG 6: ĐÊM ĐẦU TIÊN VÀ NHỮNG BÍ MẬT =================
  ch6_first_night_secret: {
    id: 'ch6_first_night_secret',
    chapter: 6,
    locationId: 'corridors',
    title: 'Chương 6: Đêm đầu tiên và Hành lang thì thầm',
    speaker: 'Người dẫn chuyện',
    buildNarrative: (state) => {
      const p = state.player!;
      return `Màn đêm buông xuống Hogwarts, tiếng chuông đồng hồ điểm giờ giới nghiêm. Do lỡ mải sắp xếp sách vở (hoặc đi theo một luồng gió lạnh kỳ lạ mang theo tiếng thì thầm từ các bức tranh), "${p.fullName}" nhận ra mình đang đứng trên hành lang đá vắng lặng của tầng hai.\n\nỞ cuối hành lang, ánh đèn dầu leo lét của Giám thị Argus Filch và đôi mắt vàng rực của con mèo Bà Norris vừa quét qua góc cầu thang. Ngay sát bên tay phải bạn, một tấm thảm thêu cổ hơi xô lệch để lộ khe đá tối màu cùng một góc giấy da cũ thò ra ngoài — trong khi từ hướng hành lang tầng ba phía trên thoảng xuống một tiếng gầm trầm đục rất khẽ.`;
    },
    choices: [
      {
        id: 'ch6_c_grab_parchment',
        text: 'Nhanh tay rút mảnh giấy da cũ 1978 giấu vào áo choàng rồi nép vào hốc đá tránh Filch.',
        intent: 'discover_secret_parchment',
        nextSceneId: 'ch6_epilogue_sandbox',
      },
      {
        id: 'ch6_c_silent_retreat',
        text: 'Dùng bùa Lumos tắt sáng ngay, lặng lẽ quay về Phòng sinh hoạt chung an toàn tuyệt đối.',
        intent: 'safe_retreat',
        nextSceneId: 'ch6_epilogue_sandbox',
      },
      {
        id: 'ch6_c_investigate_whisper',
        text: 'Nín thở lắng nghe âm thanh từ hành lang tầng ba trong vài giây để ghi nhớ manh mối, bất chấp rủi ro.',
        intent: 'investigate_clue',
        nextSceneId: 'ch6_epilogue_sandbox',
      },
    ],
  },

  ch6_epilogue_sandbox: {
    id: 'ch6_epilogue_sandbox',
    chapter: 6,
    locationId: 'great_hall',
    title: 'Khởi đầu một năm học đáng nhớ (1991–1992)',
    speaker: 'Người dẫn chuyện',
    buildNarrative: (state) => {
      const p = state.player!;
      return `Chương Mở Đầu năm học 1991–1992 đã khép lại, nhưng cuộc sống thực sự của "${p.fullName}" tại Hogwarts giờ mới bắt đầu.\n\nTừ thời điểm này, bạn hoàn toàn tự do điều khiển từng ngày trôi qua: di chuyển qua Bản đồ giữa các địa điểm được phép, tham dự các tiết học tại tab Học tập, nuôi dưỡng tình bạn hoặc rung động học đường tự nhiên trong tab Quan hệ & Romance, thực hiện các nhiệm vụ và viết tiếp câu chuyện bằng cả lựa chọn lẫn hành động tự do ("Bạn muốn nói hoặc làm gì?").`;
    },
    choices: [
      {
        id: 'ch6_c_free_explore',
        text: 'Dạo quanh lâu đài khám phá nhịp sống thường nhật của ngày hôm nay.',
        intent: 'free_explore',
      },
      {
        id: 'ch6_c_free_study',
        text: 'Ghé Thư viện tìm hiểu thêm về các bí mật lịch sử Hogwarts.',
        intent: 'free_library',
      },
      {
        id: 'ch6_c_free_social',
        text: 'Tìm một người bạn cùng lứa để trò chuyện và trao đổi câu chuyện hôm nay.',
        intent: 'free_social',
      },
    ],
  },
};
