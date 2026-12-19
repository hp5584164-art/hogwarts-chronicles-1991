import type { HogwartsHouse, PlayerProfile, WandInfo } from '../types/game';

export interface SortingQuestion {
  id: string;
  title: string;
  scenario: string;
  options: {
    id: string;
    text: string;
    weights: Record<HogwartsHouse, number>;
    traitTag: string;
  }[];
}

export const SORTING_QUESTIONS: SortingQuestion[] = [
  {
    id: 'q1_courage_vs_prudence',
    title: 'Khoảnh khắc trên hành lang tối',
    scenario:
      'Một học sinh năm hai làm rơi hộp nguyên liệu Độc dược dễ nổ ngay trước giờ giới nghiêm. Một giáo sư khó tính đang đi tới từ góc hành lang phía xa.',
    options: [
      {
        id: 'q1_a',
        text: 'Lao tới thu dọn giúp bạn ấy ngay lập tức, chấp nhận nguy cơ bị liên lụy điểm nhà.',
        weights: { gryffindor: 4, hufflepuff: 2, ravenclaw: 0, slytherin: 0 },
        traitTag: 'gan dạ',
      },
      {
        id: 'q1_b',
        text: 'Nhanh trí dùng áo choàng che ánh sáng lóe lên và dẫn cả hai rẽ vào hốc tường khuất.',
        weights: { slytherin: 3, ravenclaw: 3, gryffindor: 1, hufflepuff: 0 },
        traitTag: 'mưu trí',
      },
      {
        id: 'q1_c',
        text: 'Phân tích nhanh phản ứng các lọ thuốc để vô hiệu hóa lọ sắp nổ trước khi ai kịp lại gần.',
        weights: { ravenclaw: 4, slytherin: 2, gryffindor: 0, hufflepuff: 1 },
        traitTag: 'sắc sảo',
      },
      {
        id: 'q1_d',
        text: 'Ở lại cùng bạn ấy gánh chung trách nhiệm và giải thích trung thực nếu bị phát hiện.',
        weights: { hufflepuff: 4, gryffindor: 2, ravenclaw: 0, slytherin: 0 },
        traitTag: 'trung nghĩa',
      },
    ],
  },
  {
    id: 'q2_knowledge_motive',
    title: 'Cuốn sách không tên trong thư viện',
    scenario:
      'Bạn phát hiện một cuốn sổ tay cổ ghi chú các biến thể bùa chú chưa từng có trong giáo trình năm nhất. Bạn muốn làm gì với nó?',
    options: [
      {
        id: 'q2_a',
        text: 'Đọc ngấu nghiến để hiểu nguyên lý vận hành phép thuật đằng sau từng dòng ghi chú.',
        weights: { ravenclaw: 4, slytherin: 1, gryffindor: 0, hufflepuff: 0 },
        traitTag: 'hiếu học',
      },
      {
        id: 'q2_b',
        text: 'Giữ kín làm lợi thế riêng và luyện tập những bùa chú hữu ích nhất khi cần khẳng định bản thân.',
        weights: { slytherin: 4, ravenclaw: 1, gryffindor: 0, hufflepuff: 0 },
        traitTag: 'tham vọng',
      },
      {
        id: 'q2_c',
        text: 'Thử nghiệm một bùa chú an toàn ngay để xem cảm giác vượt giới hạn ra sao.',
        weights: { gryffindor: 4, ravenclaw: 1, slytherin: 1, hufflepuff: 0 },
        traitTag: 'táo bạo',
      },
      {
        id: 'q2_d',
        text: 'Trao lại cho thủ thư hoặc chia sẻ với những bạn đang chật vật trong giờ thực hành.',
        weights: { hufflepuff: 4, gryffindor: 1, ravenclaw: 1, slytherin: 0 },
        traitTag: 'vị tha',
      },
    ],
  },
  {
    id: 'q3_conflict_handling',
    title: 'Lời chế giễu giữa sân trường',
    scenario:
      'Một học sinh lớn hơn công khai hạ thấp xuất thân hoặc điểm yếu của một người bạn vừa quen với bạn.',
    options: [
      {
        id: 'q3_a',
        text: 'Bước thẳng lên đối mặt, không lùi bước dù đối phương cao lớn và biết nhiều phép hơn.',
        weights: { gryffindor: 4, hufflepuff: 1, slytherin: 0, ravenclaw: 0 },
        traitTag: 'bảo vệ kẻ yếu',
      },
      {
        id: 'q3_b',
        text: 'Đáp trả bằng một câu nhận xét điềm tĩnh nhưng đánh trúng sơ hở khiến kẻ kia tự mất mặt.',
        weights: { slytherin: 3, ravenclaw: 3, gryffindor: 0, hufflepuff: 0 },
        traitTag: 'sắc bén',
      },
      {
        id: 'q3_c',
        text: 'Kéo bạn mình rời đi một cách điềm tĩnh, sau đó âm thầm ở bên an ủi và giúp họ vững tâm.',
        weights: { hufflepuff: 4, ravenclaw: 1, gryffindor: 0, slytherin: 0 },
        traitTag: 'trắc ẩn',
      },
      {
        id: 'q3_d',
        text: 'Ghi nhớ khuôn mặt kẻ đó và tìm hiểu quy định của trường để khiến họ phải trả giá đúng luật.',
        weights: { slytherin: 4, hufflepuff: 0, ravenclaw: 2, gryffindor: 0 },
        traitTag: 'kiên quyết',
      },
    ],
  },
  {
    id: 'q4_leadership_style',
    title: 'Bài tập nhóm Độc dược',
    scenario:
      'Cả nhóm đang có nguy cơ làm hỏng vạc thuốc trước khi hết giờ vì hai thành viên bất đồng cách khuấy vạc.',
    options: [
      {
        id: 'q4_a',
        text: 'Đứng ra nhận trách nhiệm quyết định, truyền sự tự tin để mọi người hành động theo một hướng.',
        weights: { gryffindor: 3, slytherin: 3, hufflepuff: 1, ravenclaw: 0 },
        traitTag: 'quyết đoán',
      },
      {
        id: 'q4_b',
        text: 'Lập tức kiểm tra lại sắc thuốc và chỉ ra phương án tối ưu dựa trên lý thuyết chính xác.',
        weights: { ravenclaw: 4, slytherin: 1, hufflepuff: 1, gryffindor: 0 },
        traitTag: 'lý trí',
      },
      {
        id: 'q4_c',
        text: 'Lắng nghe cả hai, phân chia lại việc nhỏ để ai cũng góp sức và không ai bị gạt ra ngoài.',
        weights: { hufflepuff: 4, ravenclaw: 1, gryffindor: 1, slytherin: 0 },
        traitTag: 'gắn kết',
      },
      {
        id: 'q4_d',
        text: 'Thuyết phục thành viên giỏi nhất phối hợp với mình để cứu phần kết quả chung trước tiên.',
        weights: { slytherin: 4, ravenclaw: 2, gryffindor: 0, hufflepuff: 0 },
        traitTag: 'thực tế',
      },
    ],
  },
  {
    id: 'q5_core_motivation',
    title: 'Điều khiến bạn trăn trở trước giấc ngủ',
    scenario:
      'Trong đêm đầu tiên đặt chân vào lâu đài cổ ngàn năm tuổi, điều gì khiến trái tim bạn đập mạnh nhất?',
    options: [
      {
        id: 'q5_a',
        text: 'Khát khao tạo dựng dấu ấn riêng, chứng minh năng lực và không bao giờ chịu đứng dưới bóng người khác.',
        weights: { slytherin: 4, gryffindor: 2, ravenclaw: 0, hufflepuff: 0 },
        traitTag: 'khát vọng vươn lên',
      },
      {
        id: 'q5_b',
        text: 'Nỗi háo hức được giải mã những bí mật ngàn năm ẩn sau từng bức tường đá của Hogwarts.',
        weights: { ravenclaw: 4, gryffindor: 1, slytherin: 1, hufflepuff: 0 },
        traitTag: 'tò mò sâu sắc',
      },
      {
        id: 'q5_c',
        text: 'Mong muốn tìm thấy những người bạn thật lòng, một nơi mình thực sự thuộc về và được tin cậy.',
        weights: { hufflepuff: 4, gryffindor: 1, ravenclaw: 0, slytherin: 0 },
        traitTag: 'chân thành',
      },
      {
        id: 'q5_d',
        text: 'Ngọn lửa thử thách bản thân trước những cuộc phiêu lưu và sẵn sàng bảo vệ điều đúng đắn.',
        weights: { gryffindor: 4, hufflepuff: 1, ravenclaw: 0, slytherin: 1 },
        traitTag: 'chính trực',
      },
    ],
  },
  {
    id: 'q6_secret_loyalty',
    title: 'Lời hứa và sự thật',
    scenario:
      'Một người bạn tin cậy lỡ vi phạm nội quy nghiêm trọng vì muốn cứu một sinh vật nhỏ bị thương, và nhờ bạn giữ kín.',
    options: [
      {
        id: 'q6_a',
        text: 'Giữ lời hứa tuyệt đối và đứng cạnh họ nếu mọi chuyện bị phanh phui.',
        weights: { hufflepuff: 3, gryffindor: 3, slytherin: 1, ravenclaw: 0 },
        traitTag: 'giữ lời hứa',
      },
      {
        id: 'q6_b',
        text: 'Giữ kín chuyện nhưng âm thầm tìm cách xử lý hậu quả sao cho cả hai đều an toàn.',
        weights: { slytherin: 4, ravenclaw: 2, hufflepuff: 1, gryffindor: 0 },
        traitTag: 'khôn khéo',
      },
      {
        id: 'q6_c',
        text: 'Thuyết phục bạn ấy cùng tìm giáo sư nhân hậu như cô Sprout hoặc bác Hagrid để cứu sinh vật đúng cách.',
        weights: { ravenclaw: 3, hufflepuff: 3, gryffindor: 1, slytherin: 0 },
        traitTag: 'sáng suốt',
      },
      {
        id: 'q6_d',
        text: 'Nhận phần xử lý trực tiếp nếu cần, vì cứu một sinh mạng xứng đáng hơn nỗi sợ bị phạt.',
        weights: { gryffindor: 4, hufflepuff: 2, ravenclaw: 0, slytherin: 0 },
        traitTag: 'nghĩa khí',
      },
    ],
  },
];

export const HOUSE_INFO: Record<
  HogwartsHouse,
  {
    name: string;
    englishName: string;
    founder: string;
    colors: string;
    accentHex: string;
    bgTint: string;
    motto: string;
    hatSpeech: string;
  }
> = {
  gryffindor: {
    name: 'Gryffindor',
    englishName: 'Gryffindor',
    founder: 'Godric Gryffindor',
    colors: 'Đỏ thẫm & Vàng đồng',
    accentHex: '#B91C1C',
    bgTint: 'rgba(127, 29, 29, 0.25)',
    motto: 'Nơi ngự trị của những trái tim quả cảm, nghĩa khí và không khuất phục.',
    hatSpeech:
      'Ồ... ta thấy ngọn lửa không chịu ngồi yên trước điều bất công! Trong tâm trí ngươi có sự liều lĩnh nhưng cũng đầy chính trực. Đừng ngần ngại khi bước ra ánh sáng—GRYFFINDOR!',
  },
  slytherin: {
    name: 'Slytherin',
    englishName: 'Slytherin',
    founder: 'Salazar Slytherin',
    colors: 'Xanh lục bảo & Bạc',
    accentHex: '#15803D',
    bgTint: 'rgba(20, 83, 45, 0.25)',
    motto: 'Nơi tôn vinh khát vọng lớn lao, sự mưu trí và bản lĩnh tự định đoạt số phận.',
    hatSpeech:
      'Thú vị lắm... Ngươi biết rõ mình muốn gì và không dễ để cảm xúc che mờ phán đoán. Tham vọng không phải tội lỗi khi nó được dẫn dắt bởi trí tuệ và tự trọng. Hãy chứng minh giá trị của mình tại... SLYTHERIN!',
  },
  ravenclaw: {
    name: 'Ravenclaw',
    englishName: 'Ravenclaw',
    founder: 'Rowena Ravenclaw',
    colors: 'Xanh lam thẫm & Đồng cổ',
    accentHex: '#1D4ED8',
    bgTint: 'rgba(30, 58, 138, 0.25)',
    motto: 'Trí tuệ vượt mọi giới hạn là kho báu vĩ đại nhất của loài người.',
    hatSpeech:
      'Một tâm trí sắc bén, luôn đặt câu hỏi trước mọi cánh cửa đóng kín! Ngươi không thỏa mãn với những câu trả lời hời hợt. Những tòa tháp cao và tri thức vô tận đang chờ ngươi ở... RAVENCLAW!',
  },
  hufflepuff: {
    name: 'Hufflepuff',
    englishName: 'Hufflepuff',
    founder: 'Helga Hufflepuff',
    colors: 'Vàng mật ong & Đen tuyền',
    accentHex: '#CA8A04',
    bgTint: 'rgba(133, 77, 14, 0.25)',
    motto: 'Nơi hội tụ của lòng trung thành, sự kiên trì và tấm lòng công bằng nhân hậu.',
    hatSpeech:
      'À, thật hiếm có một tâm hồn biết lắng nghe và kiên định đến vậy. Ngươi không phô trương sức mạnh, nhưng khi bão giông kéo đến, ngươi là người cuối cùng đứng vững bên bạn bè mình... HUFFLEPUFF!',
  },
};

export function evaluateSortingHouse(
  answers: Record<string, string>,
  profile: PlayerProfile
): { house: HogwartsHouse; scores: Record<HogwartsHouse, number>; personalizedNote: string } {
  const scores: Record<HogwartsHouse, number> = {
    gryffindor: 0,
    slytherin: 0,
    ravenclaw: 0,
    hufflepuff: 0,
  };

  for (const q of SORTING_QUESTIONS) {
    const chosenId = answers[q.id];
    const opt = q.options.find((o) => o.id === chosenId);
    if (opt) {
      scores.gryffindor += opt.weights.gryffindor;
      scores.slytherin += opt.weights.slytherin;
      scores.ravenclaw += opt.weights.ravenclaw;
      scores.hufflepuff += opt.weights.hufflepuff;
    }
  }

  // Factor in Player Profile (Single Source of Truth!)
  const combinedProfileText = `${profile.strengths} ${profile.virtues} ${profile.ambitions} ${profile.coreValues} ${profile.fears} ${profile.favoriteMagicFields}`.toLowerCase();

  if (
    combinedProfileText.includes('dũng') ||
    combinedProfileText.includes('can đảm') ||
    combinedProfileText.includes('bảo vệ') ||
    combinedProfileText.includes('phiêu lưu')
  ) {
    scores.gryffindor += 2;
  }
  if (
    combinedProfileText.includes('tham vọng') ||
    combinedProfileText.includes('quyền lực') ||
    combinedProfileText.includes('dẫn đầu') ||
    combinedProfileText.includes('độc dược') ||
    combinedProfileText.includes('khẳng định')
  ) {
    scores.slytherin += 2;
  }
  if (
    combinedProfileText.includes('trí tuệ') ||
    combinedProfileText.includes('học') ||
    combinedProfileText.includes('sách') ||
    combinedProfileText.includes('bí ẩn') ||
    combinedProfileText.includes('bùa')
  ) {
    scores.ravenclaw += 2;
  }
  if (
    combinedProfileText.includes('trung thành') ||
    combinedProfileText.includes('kiên trì') ||
    combinedProfileText.includes('tử tế') ||
    combinedProfileText.includes('thảo dược') ||
    combinedProfileText.includes('gia đình')
  ) {
    scores.hufflepuff += 2;
  }

  if (profile.temperament === 'introvert') {
    scores.ravenclaw += 1;
    scores.hufflepuff += 1;
  } else if (profile.temperament === 'extrovert') {
    scores.gryffindor += 1;
  }

  const ordered = (Object.entries(scores) as [HogwartsHouse, number][]).sort((a, b) => b[1] - a[1]);
  const winner = ordered[0][0];

  const runnerUp = ordered[1];
  const closeCall = ordered[0][1] - runnerUp[1] <= 2;

  const personalizedNote = closeCall
    ? `Mũ Phân Loại khẽ thì thầm về tên "${profile.fullName}", cân nhắc khá lâu giữa phẩm chất ${HOUSE_INFO[winner].name} và ${HOUSE_INFO[runnerUp[0]].name}, trước khi nhận ra điều cốt lõi trong "${profile.coreValues || 'trái tim bạn'}" thuộc về ${HOUSE_INFO[winner].name}.`
    : `Vừa chạm lên mái tóc ${profile.hairColor || 'của bạn'}, Chiếc Mũ đã đọc thấy rõ dấu ấn từ "${profile.coreValues || 'những lựa chọn của bạn'}" và cất tiếng vang dội khắp Đại Sảnh Đường.`;

  return { house: winner, scores, personalizedNote };
}

export function matchWandForProfile(profile: PlayerProfile): WandInfo {
  const seedText = `${profile.fullName}|${profile.birthDate}|${profile.coreValues}|${profile.favoriteMagicFields}|${profile.temperament}`;
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }

  const woods = [
    { wood: 'Gỗ Sồi Anh (English Oak)', trait: 'hợp với người có nội lực vững vàng và lòng trung thành sâu sắc' },
    { wood: 'Gỗ Bạch Dương Bạc (Silver Lime)', trait: 'thường chọn những tâm hồn nhạy bén với điềm báo và trực giác tinh tế' },
    { wood: 'Gỗ Liễu (Willow)', trait: 'đồng điệu với người mang nhiều ẩn ức sâu kín nhưng giàu khả năng chữa lành' },
    { wood: 'Gỗ Thông Tuyết (Cedar)', trait: 'nhạy cảm với sự tinh tường và lòng kiên định không dễ lung lay' },
    { wood: 'Gỗ Tần Bì (Ash)', trait: 'gắn bó bền chặt với chủ nhân trung thực với lý tưởng của mình' },
    { wood: 'Gỗ Hạt Dẻ (Chestnut)', trait: 'thích nghi linh hoạt theo bản chất người cầm đũa và yêu sự công bằng' },
    { wood: 'Gỗ Hắc Đào (Black Walnut)', trait: 'đòi hỏi sự tự nhận thức cao và phản ứng rất mạnh với sự thành thật nội tâm' },
    { wood: 'Gỗ Thanh Lương Trà (Rowan)', trait: 'nổi tiếng với các bùa chú bảo vệ trong sáng và tinh tế' },
  ];

  const cores = [
    { core: 'Lông đuôi Kỳ lân', note: 'tạo ra phép thuật ổn định, ít dao động và rất trung thành với chủ nhân đầu tiên' },
    { core: 'Sợi tim Rồng', note: 'mang lại độ nhạy bén mạnh mẽ trong thực hành phép thuật, dù đôi lúc phản ứng khá quyết liệt' },
    { core: 'Lông đuôi Phượng hoàng', note: 'khá kén chọn nhưng có khả năng thích ứng rộng với nhiều lĩnh vực phép thuật khác nhau' },
  ];

  const flexibilities = ['Dẻo dai vừa phải', 'Khá linh hoạt', 'Cứng cáp nhưng cân bằng', 'Đàn hồi tinh tế'];

  const woodChoice = woods[hash % woods.length];
  const coreChoice = cores[(hash >> 3) % cores.length];
  const lengthInches = (10 + ((hash >> 5) % 6) * 0.5).toFixed(1).replace('.0', '');
  const flexibility = flexibilities[(hash >> 7) % flexibilities.length];

  return {
    wood: woodChoice.wood,
    core: coreChoice.core,
    length: `${lengthInches} inch (~${Math.round(Number(lengthInches) * 2.54)} cm)`,
    flexibility,
    description: `${woodChoice.wood}, lõi ${coreChoice.core.toLowerCase()}, dài ${lengthInches} inch, ${flexibility.toLowerCase()} — ${woodChoice.trait}; ${coreChoice.note}.`,
  };
}
