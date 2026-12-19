import type { GameState } from '../types/game';

export interface GameLocation {
  id: string;
  name: string;
  region: 'muggle_london' | 'hogwarts' | 'grounds' | 'forbidden' | 'village';
  shortSubtitle: string;
  description: string;
  imageUrl?: string;
  svgSceneKey:
    | 'castle'
    | 'great_hall'
    | 'diagon_alley'
    | 'express'
    | 'library'
    | 'common_room'
    | 'classroom'
    | 'corridor'
    | 'black_lake'
    | 'greenhouse'
    | 'quidditch'
    | 'forest'
    | 'hogsmeade'
    | 'room_requirement'
    | 'home';
  actions: { id: string; label: string; description: string }[];
  secrets: string[];
  accessCheck?: (state: GameState) => { allowed: boolean; reason?: string };
}

export const LOCATIONS: Record<string, GameLocation> = {
  home: {
    id: 'home',
    name: 'Ngôi nhà thời thơ ấu',
    region: 'muggle_london',
    shortSubtitle: 'Tháng 7–8 năm 1991',
    description:
      'Căn phòng quen thuộc nơi lá thư niêm phong sáp tím mang huy hiệu Hogwarts vừa đặt bước chân đầu tiên của bạn vào thế giới phép thuật.',
    svgSceneKey: 'home',
    actions: [
      { id: 'inspect_letter', label: 'Đọc kỹ lại bức thư nhập học', description: 'Kiểm tra danh sách đồ dùng và dấu sáp Hogwarts.' },
      { id: 'talk_family', label: 'Trò chuyện với gia đình', description: 'Lắng nghe phản ứng và lời dặn dò trước khi rời đi.' },
    ],
    secrets: ['Một mảnh ghi chú cũ về ngày nhập học năm xưa nằm kẹp trong ngăn kéo bàn.'],
  },
  diagon_alley: {
    id: 'diagon_alley',
    name: 'Hẻm Xéo',
    region: 'muggle_london',
    shortSubtitle: 'Con phố phù thủy London',
    description:
      'Con đường lát đá cuội quanh co ẩn sau bức tường gạch quán Cái Vạc Lủng, rực rỡ ánh đèn lồng từ tiệm sách Phú Quý & Cơ Hàn, tiệm áo choàng Phu nhân Malkin và tiệm đũa phép Ollivanders.',
    imageUrl: '/src/assets/images/diagon_alley_twilight_1797679639523.jpg',
    svgSceneKey: 'diagon_alley',
    actions: [
      { id: 'visit_ollivanders', label: 'Ghé tiệm đũa phép Ollivanders', description: 'Tìm cây đũa phép đầu tiên chọn bạn.' },
      { id: 'buy_books', label: 'Mua sách giáo khoa & dụng cụ', description: 'Chuẩn bị hành trang cho năm nhất Hogwarts.' },
    ],
    secrets: ['Trên kệ bụi bặm góc tiệm Phú Quý & Cơ Hàn có một trang nhật ký cũ về các hành lang chuyển động tại Hogwarts.'],
    accessCheck: (state) =>
      state.currentChapter >= 2 && state.currentChapter <= 2
        ? { allowed: true }
        : { allowed: state.currentChapter === 2, reason: 'Khi đã lên tàu tới Hogwarts, bạn không thể tự ý quay lại London giữa học kỳ.' },
  },
  platform_934: {
    id: 'platform_934',
    name: 'Sân ga 9¾ & Tàu Hogwarts Express',
    region: 'muggle_london',
    shortSubtitle: 'Ngày 1 tháng 9 năm 1991 · 11:00',
    description:
      'Làn khói trắng cuộn lên từ đầu máy hơi nước đỏ thẫm mang tên Hogwarts Express, hòa cùng tiếng cú kêu, tiếng vali lạch cạch và lời tạm biệt đầy hồi hộp.',
    imageUrl: '/src/assets/images/hogwarts_express_platform_1797679641796.jpg',
    svgSceneKey: 'express',
    actions: [
      { id: 'walk_corridor', label: 'Đi dọc hành lang toa tàu', description: 'Tìm một khoang thích hợp hoặc làm quen với các tân sinh.' },
      { id: 'buy_trolley', label: 'Mua kẹo từ xe đẩy', description: 'Sô-cô-la Ếch và Kẹo Đủ Vị Bertie Bott.' },
    ],
    secrets: ['Trên tấm thẻ Sô-cô-la Ếch đầu tiên có ghi một dòng trích dẫn nhỏ về lòng kiên định.'],
    accessCheck: (state) =>
      state.currentChapter === 3
        ? { allowed: true }
        : { allowed: false, reason: 'Chuyến tàu tốc hành chỉ khởi hành vào ngày tựu trường hoặc kỳ nghỉ.' },
  },
  great_hall: {
    id: 'great_hall',
    name: 'Đại Sảnh Đường',
    region: 'hogwarts',
    shortSubtitle: 'Trái tim của Lâu đài Hogwarts',
    description:
      'Hàng trăm ngọn nến sáp lơ lửng dưới trần nhà phù phép phản chiếu bầu trời đêm đầy sao. Bốn dãy bàn gỗ sồi dài trải dọc theo sắc cờ của bốn Nhà.',
    imageUrl: '/src/assets/images/great_hall_candles_1797679640015.jpg',
    svgSceneKey: 'great_hall',
    actions: [
      { id: 'observe_tables', label: 'Quan sát bốn dãy bàn Nhà', description: 'Lắng nghe tin tức mới và cảm nhận bầu không khí trong sảnh.' },
      { id: 'share_meal', label: 'Dùng bữa cùng bạn bè', description: 'Tăng thêm thiện cảm qua những câu chuyện thường nhật.' },
    ],
    secrets: ['Dưới chân bục đá của bàn Giáo sư có khắc cổ ngữ Latin mờ về lời thề bảo vệ trường.'],
    accessCheck: (state) =>
      state.currentChapter >= 4
        ? { allowed: true }
        : { allowed: false, reason: 'Bạn chưa đặt chân tới lâu đài Hogwarts.' },
  },
  library: {
    id: 'library',
    name: 'Thư viện Hogwarts',
    region: 'hogwarts',
    shortSubtitle: 'Khu vực đọc sách & nghiên cứu',
    description:
      'Những giá sách gỗ gụ cao chạm vòm đá Gothic, mùi giấy da cổ quyện với ánh đèn dầu chụp xanh dịu mắt. Bà Pince luôn để mắt tới từng tiếng lật trang.',
    imageUrl: '/src/assets/images/hogwarts_library_archive_1797679641821.jpg',
    svgSceneKey: 'library',
    actions: [
      { id: 'research_lore', label: 'Tra cứu tài liệu năm nhất', description: 'Mở rộng hiểu biết về các môn học và lịch sử lâu đài.' },
      { id: 'quiet_study', label: 'Tự học trong góc yên tĩnh', description: 'Củng cố kiến thức lý thuyết và điểm học tập.' },
    ],
    secrets: ['Gần Khu Hạn Chế có một tấm bản đồ phác thảo tay cũ ghi chú vài cầu thang hay đổi hướng vào thứ Tư.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Thư viện chỉ mở cửa cho bạn sau Lễ Phân Loại.' },
  },
  classrooms: {
    id: 'classrooms',
    name: 'Khu Phòng học & Hầm Độc dược',
    region: 'hogwarts',
    shortSubtitle: 'Giảng đường học thuật',
    description:
      'Từ lớp Bùa chú ấm áp trên tầng ba cho tới hầm Độc dược lạnh giá khắc nghiệt nơi những chiếc lọ ngâm tiêu bản xếp kín dọc tường đá.',
    svgSceneKey: 'classroom',
    actions: [
      { id: 'practice_wandwork', label: 'Luyện động tác cổ tay và câu thần chú', description: 'Rèn độ chính xác với cây đũa phép của bạn.' },
      { id: 'review_notes', label: 'Kiểm tra sổ ghi chép phép thuật', description: 'Chuẩn bị trước cho buổi kiểm tra sắp tới.' },
    ],
    secrets: ['Một viên gạch lỏng gần cửa hầm Độc dược giấu tờ công thức chép tay cẩn thận cách nghiền hạt Sopophorous.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Các lớp học bắt đầu sau đêm Lễ Phân Loại.' },
  },
  corridors: {
    id: 'corridors',
    name: 'Hành lang & Cầu thang chuyển động',
    region: 'hogwarts',
    shortSubtitle: 'Mạng lưới đá cổ kính',
    description:
      '142 chiếc cầu thang dịch chuyển theo nhịp riêng, những bức chân dung thì thầm bình phẩm người qua lại, và đâu đó luôn có tiếng bước chân của Giám thị Filch.',
    svgSceneKey: 'corridor',
    actions: [
      { id: 'listen_portraits', label: 'Lắng nghe các bức chân dung', description: 'Thu thập tin đồn và manh mối về lối đi tắt.' },
      { id: 'explore_carefully', label: 'Thăm dò các ngách hành lang', description: 'Quan sát cẩn thận mà không gây chú ý.' },
    ],
    secrets: ['Sau tấm thảm thêu hình kỵ sĩ ở tầng hai có một hốc tường hẹp dẫn thẳng xuống gần nhà bếp.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Bạn cần hoàn tất Lễ Phân Loại trước khi tự do đi lại trong lâu đài.' },
  },
  courtyard: {
    id: 'courtyard',
    name: 'Sân trường & Tháp Đồng hồ',
    region: 'grounds',
    shortSubtitle: 'Không gian thoáng đãng giữa các dãy tháp',
    description:
      'Sân lát đá rộng lớn nối liền các cánh lâu đài, nơi học sinh tụ tập trò chuyện giữa giờ nghỉ, trao đổi thẻ Sô-cô-la Ếch và ngắm mây trời Scotland.',
    imageUrl: '/src/assets/images/hogwarts_castle_night_1797679640100.jpg',
    svgSceneKey: 'castle',
    actions: [
      { id: 'breath_fresh_air', label: 'Dạo quanh sân lát đá', description: 'Quan sát nhịp sinh hoạt thường ngày của các học sinh.' },
      { id: 'chat_peers', label: 'Tìm bạn đồng lứa trò chuyện', description: 'Mở rộng các mối quan hệ tự nhiên.' },
    ],
    secrets: ['Trên bệ đá gần vòm cổng phía Tây có khắc chữ cái lồng nhau từ thập niên 1970.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Khuôn viên sân trường mở ra sau khi nhập học chính thức.' },
  },
  black_lake: {
    id: 'black_lake',
    name: 'Bờ Hồ Đen',
    region: 'grounds',
    shortSubtitle: 'Mặt nước sẫm màu tĩnh lặng',
    description:
      'Mặt hồ sâu thẳm phản chiếu những tòa tháp Hogwarts cao vút. Làn sương mỏng lướt trên mặt nước nơi đôi khi xúc tu con Mực Khổng Lồ khẽ khuấy động.',
    imageUrl: '/src/assets/images/hogwarts_castle_night_1797679640100.jpg',
    svgSceneKey: 'black_lake',
    actions: [
      { id: 'skip_stones', label: 'Ngồi bên bờ hồ tĩnh tâm', description: 'Suy ngẫm về những lựa chọn và lá thư từ gia đình.' },
      { id: 'watch_water', label: 'Quan sát mặt nước hồ Đen', description: 'Tìm kiếm dấu vết sinh vật dưới đáy hồ.' },
    ],
    secrets: ['Dưới gốc cây sồi già ven hồ có một chiếc vỏ sò óng ánh bị sóng đánh dạt vào bờ.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Chỉ có thể dạo quanh bờ hồ sau ngày tựu trường.' },
  },
  greenhouses: {
    id: 'greenhouses',
    name: 'Nhà kính Thảo dược',
    region: 'grounds',
    shortSubtitle: 'Vương quốc thực vật của Cô Sprout',
    description:
      'Không khí ẩm ấm mang hương đất, bạc hà và nhựa cây ma thuật. Những khung kính phủ sương che chở cho hàng chục loài thảo mộc kỳ lạ.',
    svgSceneKey: 'greenhouse',
    actions: [
      { id: 'tend_herbs', label: 'Quan sát và chăm sóc thảo mộc', description: 'Tích lũy kinh nghiệm Thảo dược học.' },
    ],
    secrets: ['Trong góc khuất sau chậu cây Ngải cứu có mẫu đất phát huỳnh quang nhẹ.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Nhà kính mở cửa từ ngày học đầu tiên.' },
  },
  quidditch_pitch: {
    id: 'quidditch_pitch',
    name: 'Sân Quidditch',
    region: 'grounds',
    shortSubtitle: 'Khán đài bốn Nhà & bãi cỏ xanh',
    description:
      'Sáu vòng gôn vàng vươn cao trên nền trời gió lộng, nơi các tuyển thủ tập luyện và tân sinh năm nhất bắt đầu những buổi học bay đầu đời cùng Cô Hooch.',
    svgSceneKey: 'quidditch',
    actions: [
      { id: 'watch_practice', label: 'Ngắm sân tập từ khán đài', description: 'Quan sát các đội nhà tập luyện đội hình.' },
    ],
    secrets: ['Dưới hàng ghế gỗ khán đài Hufflepuff có chiếc phù hiệu đồng bị bỏ quên từ mùa giải trước.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Sân Quidditch chỉ mở khi học kỳ bắt đầu.' },
  },
  grounds: {
    id: 'grounds',
    name: 'Bãi cỏ & Chòi Bác Hagrid',
    region: 'grounds',
    shortSubtitle: 'Rìa khuôn viên lâu đài',
    description:
      'Căn chòi gỗ ấm áp khói bếp nghi ngút nằm ngay rìa những trảng cỏ dốc thoai thoải, sát cạnh đường biên của Rừng Cấm rậm rạp.',
    svgSceneKey: 'castle',
    actions: [
      { id: 'visit_hagrid', label: 'Gõ cửa chòi bác Hagrid', description: 'Uống trà và hỏi thăm tin tức quanh khuôn viên.' },
    ],
    secrets: ['Bên hông vườn bí ngô có dấu chân lạ hằn sâu trên bùn ẩm.'],
    accessCheck: (state) =>
      state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Bạn chỉ có thể ghé thăm khu đất ngoài lâu đài sau ngày nhập học.' },
  },
  gryffindor_common: {
    id: 'gryffindor_common',
    name: 'Phòng sinh hoạt chung Gryffindor',
    region: 'hogwarts',
    shortSubtitle: 'Tháp Gryffindor · Sau chân dung Bà Béo',
    description:
      'Căn phòng tròn ấm cúng ngập tràn sắc đỏ thẫm và vàng đồng, lò sưởi đá bập bùng bên những chiếc ghế bành êm ái.',
    svgSceneKey: 'common_room',
    actions: [
      { id: 'warm_hearth', label: 'Ngồi sưởi ấm bên lò sưởi', description: 'Trò chuyện cùng các bạn cùng nhà.' },
    ],
    secrets: ['Bảng thông báo luôn cập nhật lịch trực đêm và tin đồn mới nhất của tháp.'],
    accessCheck: (state) =>
      state.house === 'gryffindor' && state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Chỉ học sinh nhà Gryffindor mới biết mật khẩu vào tháp này.' },
  },
  slytherin_common: {
    id: 'slytherin_common',
    name: 'Phòng sinh hoạt chung Slytherin',
    region: 'hogwarts',
    shortSubtitle: 'Hầm ngầm dưới lòng Hồ Đen',
    description:
      'Ánh sáng xanh lục huyền ảo hắt xuyên qua những khung cửa sổ đá dưới đáy Hồ Đen, chiếu lên bộ sofa da tối màu và lò sưởi chạm trổ tinh xảo.',
    svgSceneKey: 'common_room',
    actions: [
      { id: 'watch_lake_glass', label: 'Ngắm mặt nước xanh qua ô kính ngầm', description: 'Lắng nghe những toan tính thầm lặng dưới hầm đá.' },
    ],
    secrets: ['Trong góc thư phòng hầm có cuốn sổ ghi tên các huynh trưởng qua nhiều thập kỷ.'],
    accessCheck: (state) =>
      state.house === 'slytherin' && state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Lối vào hầm ngầm chỉ mở cho học sinh nhà Slytherin.' },
  },
  ravenclaw_common: {
    id: 'ravenclaw_common',
    name: 'Phòng sinh hoạt chung Ravenclaw',
    region: 'hogwarts',
    shortSubtitle: 'Tháp Tây · Cánh cửa đố chữ đại bàng đồng',
    description:
      'Không gian cao vút thoáng đãng với màn lụa xanh thẫm thêu sao, trần vòm vẽ chòm sao cổ và bức tượng cẩm thạch của Rowena Ravenclaw.',
    svgSceneKey: 'common_room',
    actions: [
      { id: 'solve_riddle', label: 'Chiêm ngưỡng thư phòng trên tháp cao', description: 'Trao đổi câu đố trí tuệ cùng bạn đồng môn.' },
    ],
    secrets: ['Khung cửa sổ phía Bắc cho tầm nhìn bao quát cả dãy núi bao quanh Hogwarts.'],
    accessCheck: (state) =>
      state.house === 'ravenclaw' && state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Cánh cửa đại bàng đồng chỉ mở cho người trả lời câu đố của nhà Ravenclaw.' },
  },
  hufflepuff_common: {
    id: 'hufflepuff_common',
    name: 'Phòng sinh hoạt chung Hufflepuff',
    region: 'hogwarts',
    shortSubtitle: 'Tầng hầm ấm áp gần Nhà bếp',
    description:
      'Những khung cửa sổ tròn nhìn ra thảm cỏ xanh, cây cối treo đầy xà nhà gỗ mật ong, lò sưởi bằng đồng sáng bóng và hương bánh nướng thoang thoảng.',
    svgSceneKey: 'common_room',
    actions: [
      { id: 'relax_hearth', label: 'Thư giãn giữa cây xanh và hơi ấm', description: 'Gắn kết tình bạn chân thành với các bạn cùng nhà.' },
    ],
    secrets: ['Hương thơm thoang thoảng dẫn lối tới bức tranh tĩnh vật bát trái cây gần hành lang nhà bếp.'],
    accessCheck: (state) =>
      state.house === 'hufflepuff' && state.currentChapter >= 5
        ? { allowed: true }
        : { allowed: false, reason: 'Chỉ học sinh nhà Hufflepuff mới biết nhịp gõ lên thùng gỗ.' },
  },
  forbidden_forest: {
    id: 'forbidden_forest',
    name: 'Rìa Rừng Cấm',
    region: 'forbidden',
    shortSubtitle: 'Khu vực bị nghiêm cấm tự ý đặt chân',
    description:
      'Những tán cây cổ thụ rậm rạp nuốt chửng ánh trăng, sương lạnh quấn quanh rễ cây xoắn xuýt. Học sinh bị nghiêm cấm bước vào khi không có giáo sư đi kèm.',
    svgSceneKey: 'forest',
    actions: [
      { id: 'observe_edge', label: 'Quan sát từ đường biên an toàn', description: 'Lắng nghe âm thanh từ bóng tối rậm rạp.' },
    ],
    secrets: ['Ánh bạc lướt qua kẽ lá khiến bạn nhớ tới lời đồn về đàn nhân mã và kỳ lân.'],
    accessCheck: (state) =>
      state.storyFlags['forest_permitted'] === true
        ? { allowed: true }
        : { allowed: false, reason: 'Nội quy Hogwarts nghiêm cấm tân sinh tự ý vào Rừng Cấm (chỉ mở khi có sự kiện hoặc giáo sư cho phép).' },
  },
  hogsmeade: {
    id: 'hogsmeade',
    name: 'Làng Hogsmeade',
    region: 'village',
    shortSubtitle: 'Ngôi làng phù thủy toàn phần',
    description:
      'Những mái nhà phủ tuyết và cửa hiệu ấm áp như Quán Ba Cây Chổi hay Tiệm Công Tước Mật. Theo quy định Hogwarts, chỉ học sinh từ năm Ba trở lên có chữ ký phụ huynh mới được phép tới đây.',
    svgSceneKey: 'hogsmeade',
    actions: [],
    secrets: [],
    accessCheck: () => ({
      allowed: false,
      reason: 'Theo đúng quy định Hogwarts năm 1991, tân sinh năm nhất chưa được phép đến làng Hogsmeade.',
    }),
  },
  room_of_requirement: {
    id: 'room_of_requirement',
    name: 'Phòng Cần Thiết',
    region: 'hogwarts',
    shortSubtitle: 'Căn phòng chỉ hiện ra khi thật sự cần',
    description:
      'Nằm đối diện bức thảm dệt gã khổng lồ Barnabas Điên rồ ở tầng bảy, cánh cửa đá chỉ hiện hình khi người đi qua ba lượt mang trong lòng một nhu cầu khẩn thiết.',
    svgSceneKey: 'room_requirement',
    actions: [
      { id: 'search_room', label: 'Tìm kiếm công dụng của căn phòng', description: 'Khám phá những đồ vật kỳ lạ ẩn trong bóng tối.' },
    ],
    secrets: ['Một chiếc tủ gỗ cũ lưu lại dòng chữ mờ của một học sinh nhiều năm trước.'],
    accessCheck: (state) =>
      state.storyFlags['discovered_room_of_requirement'] === true
        ? { allowed: true }
        : { allowed: false, reason: 'Bạn chưa phát hiện ra manh mối về căn phòng bí mật ở tầng bảy.' },
  },
};

export function getHomeCommonRoomId(house: GameState['house']): string {
  switch (house) {
    case 'gryffindor':
      return 'gryffindor_common';
    case 'slytherin':
      return 'slytherin_common';
    case 'ravenclaw':
      return 'ravenclaw_common';
    case 'hufflepuff':
      return 'hufflepuff_common';
    default:
      return 'great_hall';
  }
}
