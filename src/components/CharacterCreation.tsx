import React, { useState } from 'react';
import { BookOpen, ChevronRight, FolderOpen, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import type { BloodStatus, PlayerProfile, SaveSlotRecord, Temperament } from '../types/game';

interface CharacterCreationProps {
  onStartGame: (profile: PlayerProfile) => void;
  savedSlots: Record<string, SaveSlotRecord>;
  onLoadSlot: (slotId: string) => void;
}

type SectionKey = 'basic' | 'personality' | 'family' | 'past' | 'magic';

const SECTIONS: { key: SectionKey; title: string }[] = [
  { key: 'basic', title: '1. Thông tin cơ bản' },
  { key: 'personality', title: '2. Tính cách' },
  { key: 'family', title: '3. Gia đình & Xuất thân' },
  { key: 'past', title: '4. Quá khứ & Bí mật' },
  { key: 'magic', title: '5. Đặc điểm phép thuật' },
];

export const CharacterCreation: React.FC<CharacterCreationProps> = ({
  onStartGame,
  savedSlots,
  onLoadSlot,
}) => {
  const [activeSection, setActiveSection] = useState<SectionKey>('basic');
  const [showLoadDrawer, setShowLoadDrawer] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Strictly blank initial state — zero pre-filled sample character
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [age, setAge] = useState('');
  const [appearance, setAppearance] = useState('');
  const [height, setHeight] = useState('');
  const [hairColor, setHairColor] = useState('');
  const [eyeColor, setEyeColor] = useState('');
  const [distinguishingMarks, setDistinguishingMarks] = useState('');

  const [temperament, setTemperament] = useState<Temperament | ''>('');
  const [strengths, setStrengths] = useState('');
  const [weaknesses, setWeaknesses] = useState('');
  const [virtues, setVirtues] = useState('');
  const [flaws, setFlaws] = useState('');
  const [fears, setFears] = useState('');
  const [ambitions, setAmbitions] = useState('');
  const [coreValues, setCoreValues] = useState('');

  const [bloodStatus, setBloodStatus] = useState<BloodStatus | ''>('');
  const [familyBackground, setFamilyBackground] = useState('');
  const [parentRelationship, setParentRelationship] = useState('');
  const [siblings, setSiblings] = useState('');
  const [familyTradition, setFamilyTradition] = useState('');

  const [childhood, setChildhood] = useState('');
  const [keyExperiences, setKeyExperiences] = useState('');
  const [personalSecret, setPersonalSecret] = useState('');
  const [formativeEvents, setFormativeEvents] = useState('');
  const [hiddenTruth, setHiddenTruth] = useState('');

  const [initialAptitude, setInitialAptitude] = useState('');
  const [favoriteMagicFields, setFavoriteMagicFields] = useState('');
  const [specialAbility, setSpecialAbility] = useState('');
  const [magicWeakness, setMagicWeakness] = useState('');

  const availableSaves = Object.values(savedSlots).filter((s) => s?.meta && s?.state?.player);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setActiveSection('basic');
      setErrorMsg('Vui lòng nhập Họ và tên nhân vật trước khi bắt đầu.');
      return;
    }
    if (!gender.trim() || !pronouns.trim()) {
      setActiveSection('basic');
      setErrorMsg('Vui lòng điền Giới tính và Đại từ xưng hô.');
      return;
    }
    if (!temperament) {
      setActiveSection('personality');
      setErrorMsg('Vui lòng chọn xu hướng tính cách (Hướng nội / Hướng ngoại / Trung dung).');
      return;
    }
    if (!bloodStatus) {
      setActiveSection('family');
      setErrorMsg('Vui lòng chọn xuất thân gia đình (Thuần chủng / Lai / Muggle-born).');
      return;
    }

    const parsedAge = Number(age) >= 10 && Number(age) <= 13 ? Number(age) : 11;

    const profile: PlayerProfile = {
      id: `player_${Date.now()}`,
      createdAt: new Date().toISOString(),
      fullName: fullName.trim(),
      gender: gender.trim(),
      pronouns: pronouns.trim(),
      birthDate: birthDate.trim() || 'Chưa ghi rõ (1980)',
      age: parsedAge,
      appearance: appearance.trim(),
      height: height.trim(),
      hairColor: hairColor.trim(),
      eyeColor: eyeColor.trim(),
      distinguishingMarks: distinguishingMarks.trim(),
      temperament,
      strengths: strengths.trim(),
      weaknesses: weaknesses.trim(),
      virtues: virtues.trim(),
      flaws: flaws.trim(),
      fears: fears.trim(),
      ambitions: ambitions.trim(),
      coreValues: coreValues.trim(),
      bloodStatus,
      familyBackground: familyBackground.trim(),
      parentRelationship: parentRelationship.trim(),
      siblings: siblings.trim(),
      familyTradition: familyTradition.trim(),
      childhood: childhood.trim(),
      keyExperiences: keyExperiences.trim(),
      personalSecret: personalSecret.trim(),
      formativeEvents: formativeEvents.trim(),
      hiddenTruth: hiddenTruth.trim(),
      initialAptitude: initialAptitude.trim(),
      favoriteMagicFields: favoriteMagicFields.trim(),
      specialAbility: specialAbility.trim(),
      magicWeakness: magicWeakness.trim(),
      wand: null,
    };

    onStartGame(profile);
  };

  const inputClass =
    'w-full rounded-lg border border-[#C59B27]/25 bg-[#12100E] px-3.5 py-2.5 text-sm text-[#EAE0D0] placeholder-[#7D7366] focus:border-[#C59B27] focus:outline-none focus:ring-1 focus:ring-[#C59B27]/50';
  const labelClass = 'mb-1.5 block text-xs font-medium text-[#C9BDA9]';

  return (
    <div className="min-h-screen bg-[#0B0A09] text-[#EAE0D0]">
      {/* Hero Banner Header */}
      <div className="relative h-64 w-full overflow-hidden border-b border-[#C59B27]/20 md:h-72">
        <img
          src="/src/assets/images/hogwarts_castle_night_1797679640100.jpg"
          alt="Lâu đài Hogwarts năm 1991"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/65 to-[#0B0A09]/40" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-4 pb-6 md:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs text-[#C59B27]">Năm học 1991–1992 · Nhập vai tương tác</p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F5ECD8] md:text-4xl">
                Biên Niên Sử Hogwarts 1991
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-[#C9BDA9]">
                Khởi tạo hồ sơ tân sinh độc lập của riêng bạn. Mọi lựa chọn, mối quan hệ và Chiếc Mũ Phân Loại đều vận hành từ chính bản sắc này.
              </p>
            </div>
            {availableSaves.length > 0 && (
              <button
                type="button"
                onClick={() => setShowLoadDrawer(!showLoadDrawer)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#C59B27]/40 bg-[#1B1814]/90 px-4 py-2 text-sm font-medium text-[#E0BA53] transition-colors hover:bg-[#26211B]"
              >
                <FolderOpen className="h-4 w-4" />
                Tải Game đã lưu ({availableSaves.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Saved Games Drawer */}
      {showLoadDrawer && availableSaves.length > 0 && (
        <div className="mx-auto mt-6 max-w-5xl px-4 md:px-8">
          <div className="rounded-xl border border-[#C59B27]/30 bg-[#15120F] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#E0BA53]">
                Khôi phục hành trình đã lưu
              </h2>
              <button
                type="button"
                onClick={() => setShowLoadDrawer(false)}
                className="text-xs text-[#A99E8D] hover:text-[#EAE0D0]"
              >
                Đóng
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {availableSaves.map((slot) => (
                <button
                  key={slot.meta.slotId}
                  type="button"
                  onClick={() => onLoadSlot(slot.meta.slotId)}
                  className="flex min-h-[44px] items-center justify-between rounded-lg border border-[#C59B27]/20 bg-[#1B1814] px-4 py-3 text-left transition-colors hover:border-[#C59B27]/60"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#F5ECD8]">{slot.meta.playerName}</div>
                    <div className="mt-0.5 text-xs text-[#A99E8D]">
                      {slot.meta.label} · Chương {slot.meta.chapter} · {slot.meta.locationName}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#C59B27]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Form Container */}
      <form onSubmit={handleSubmit} className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        {/* Section Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {SECTIONS.map((sec) => {
            const active = activeSection === sec.key;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setActiveSection(sec.key)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-[#C59B27] bg-[#C59B27]/15 text-[#F5ECD8]'
                    : 'border-[#C59B27]/15 bg-[#141210] text-[#A99E8D] hover:border-[#C59B27]/40 hover:text-[#EAE0D0]'
                }`}
              >
                {sec.title}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="mb-6 rounded-lg border border-[#991B1B]/60 bg-[#450A0A]/40 px-4 py-3 text-sm text-[#FCA5A5]">
            {errorMsg}
          </div>
        )}

        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6 md:p-8">
          {/* SECTION 1: BASIC INFO */}
          {activeSection === 'basic' && (
            <div className="space-y-5">
              <div className="border-b border-[#C59B27]/15 pb-3">
                <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
                  Thông tin cơ bản
                </h2>
                <p className="mt-1 text-xs text-[#A99E8D]">
                  Biểu mẫu để trống hoàn toàn — hãy tự do khắc họa nhân vật của bạn trước ngày nhập học 1991.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Họ và tên *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Clara Vance hoặc Minh An Nguyễn..."
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Giới tính *</label>
                    <input
                      type="text"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      placeholder="Nữ / Nam / Phi nhị nguyên..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Đại từ xưng hô *</label>
                    <input
                      type="text"
                      value={pronouns}
                      onChange={(e) => setPronouns(e.target.value)}
                      placeholder="Tôi – cậu / Em – anh..."
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Ngày sinh</label>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    placeholder="Ví dụ: 14/10/1979 hoặc 03/04/1980"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tuổi (năm 1991)</label>
                  <input
                    type="number"
                    min={10}
                    max={13}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="11"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Chiều cao</label>
                  <input
                    type="text"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="Ví dụ: 1m42, mảnh khảnh..."
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Màu tóc</label>
                    <input
                      type="text"
                      value={hairColor}
                      onChange={(e) => setHairColor(e.target.value)}
                      placeholder="Đen tuyền / Nâu hạt dẻ..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Màu mắt</label>
                    <input
                      type="text"
                      value={eyeColor}
                      onChange={(e) => setEyeColor(e.target.value)}
                      placeholder="Hổ phách / Xám tro / Nâu sẫm..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Ngoại hình tổng thể</label>
                  <textarea
                    rows={3}
                    value={appearance}
                    onChange={(e) => setAppearance(e.target.value)}
                    placeholder="Mô tả phong thái, nét mặt, trang phục thường ngày..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Đặc điểm nhận dạng</label>
                  <textarea
                    rows={3}
                    value={distinguishingMarks}
                    onChange={(e) => setDistinguishingMarks(e.target.value)}
                    placeholder="Ví dụ: vết tàn nhang dưới mắt trái, chiếc nhẫn bạc cũ, thói quen xoay bút..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: PERSONALITY */}
          {activeSection === 'personality' && (
            <div className="space-y-5">
              <div className="border-b border-[#C59B27]/15 pb-3">
                <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
                  Tính cách & Nội tâm
                </h2>
                <p className="mt-1 text-xs text-[#A99E8D]">
                  Những nét tính cách này sẽ ảnh hưởng trực tiếp tới phản ứng của Chiếc Mũ Phân Loại và NPC.
                </p>
              </div>

              <div>
                <label className={labelClass}>Xu hướng giao tiếp *</label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { id: 'introvert', label: 'Hướng nội (Trầm lắng, quan sát sâu)' },
                    { id: 'ambivert', label: 'Trung dung (Linh hoạt theo hoàn cảnh)' },
                    { id: 'extrovert', label: 'Hướng ngoại (Cởi mở, giàu năng lượng)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTemperament(opt.id as Temperament)}
                      className={`min-h-[44px] rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                        temperament === opt.id
                          ? 'border-[#C59B27] bg-[#C59B27]/15 text-[#F5ECD8]'
                          : 'border-[#C59B27]/20 bg-[#12100E] text-[#A99E8D] hover:border-[#C59B27]/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Điểm mạnh</label>
                  <input
                    type="text"
                    value={strengths}
                    onChange={(e) => setStrengths(e.target.value)}
                    placeholder="Ví dụ: giữ bình tĩnh khi gặp nguy, trí nhớ tốt..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Điểm yếu</label>
                  <input
                    type="text"
                    value={weaknesses}
                    onChange={(e) => setWeaknesses(e.target.value)}
                    placeholder="Ví dụ: dễ tự ái, hay cả tin hoặc quá đa nghi..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Ưu điểm nổi bật</label>
                  <input
                    type="text"
                    value={virtues}
                    onChange={(e) => setVirtues(e.target.value)}
                    placeholder="Ví dụ: trung thực, kiên trì, luôn bảo vệ bạn bè..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Khuyết điểm</label>
                  <input
                    type="text"
                    value={flaws}
                    onChange={(e) => setFlaws(e.target.value)}
                    placeholder="Ví dụ: bướng bỉnh, khó nói lời xin lỗi..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Nỗi sợ</label>
                  <input
                    type="text"
                    value={fears}
                    onChange={(e) => setFears(e.target.value)}
                    placeholder="Ví dụ: sợ bị bỏ rơi, sợ thất bại trước kỳ vọng gia đình..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tham vọng</label>
                  <input
                    type="text"
                    value={ambitions}
                    onChange={(e) => setAmbitions(e.target.value)}
                    placeholder="Ví dụ: trở thành nhà nghiên cứu Bùa chú, bảo vệ người thân..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Giá trị sống cốt lõi</label>
                <input
                  type="text"
                  value={coreValues}
                  onChange={(e) => setCoreValues(e.target.value)}
                  placeholder="Ví dụ: Công bằng, tri thức, tự do hay lòng trung thành..."
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* SECTION 3: FAMILY & BLOODLINE */}
          {activeSection === 'family' && (
            <div className="space-y-5">
              <div className="border-b border-[#C59B27]/15 pb-3">
                <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
                  Gia đình và Xuất thân
                </h2>
                <p className="mt-1 text-xs text-[#A99E8D]">
                  Chương 1 sẽ diễn biến khác nhau tùy thuộc vào huyết thống và mối quan hệ gia đình bạn chọn.
                </p>
              </div>

              <div>
                <label className={labelClass}>Xuất thân huyết thống *</label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { id: 'pureblood', label: 'Thuần chủng (Pure-blood)' },
                    { id: 'halfblood', label: 'Lai (Half-blood)' },
                    { id: 'muggleborn', label: 'Gốc Muggle (Muggle-born)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBloodStatus(opt.id as BloodStatus)}
                      className={`min-h-[44px] rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                        bloodStatus === opt.id
                          ? 'border-[#C59B27] bg-[#C59B27]/15 text-[#F5ECD8]'
                          : 'border-[#C59B27]/20 bg-[#12100E] text-[#A99E8D] hover:border-[#C59B27]/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Hoàn cảnh gia đình</label>
                  <textarea
                    rows={3}
                    value={familyBackground}
                    onChange={(e) => setFamilyBackground(e.target.value)}
                    placeholder="Ví dụ: Gia đình tiệm sách cũ ở ngoại ô London, hoặc gia tộc nhỏ có nghề điều chế dược..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Quan hệ với cha mẹ</label>
                  <textarea
                    rows={3}
                    value={parentRelationship}
                    onChange={(e) => setParentRelationship(e.target.value)}
                    placeholder="Ví dụ: Cha nghiêm khắc nhưng thương con, mẹ luôn lo lắng..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Anh chị em</label>
                  <input
                    type="text"
                    value={siblings}
                    onChange={(e) => setSiblings(e.target.value)}
                    placeholder="Ví dụ: Con một, hoặc có một em gái nhỏ..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Truyền thống gia đình</label>
                  <input
                    type="text"
                    value={familyTradition}
                    onChange={(e) => setFamilyTradition(e.target.value)}
                    placeholder="Ví dụ: Coi trọng chữ tín, giữ thư viện gia đình hoặc kỷ luật nghiêm..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: PAST & SECRETS */}
          {activeSection === 'past' && (
            <div className="space-y-5">
              <div className="border-b border-[#C59B27]/15 pb-3">
                <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
                  Quá khứ và Bí mật cá nhân
                </h2>
                <p className="mt-1 text-xs text-[#A99E8D]">
                  NPC không tự biết những bí mật này trừ khi bạn lựa chọn chia sẻ hoặc họ tự phát hiện manh mối.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Tuổi thơ</label>
                  <textarea
                    rows={3}
                    value={childhood}
                    onChange={(e) => setChildhood(e.target.value)}
                    placeholder="Ký ức những năm đầu đời trước khi nhận thư..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Những trải nghiệm quan trọng</label>
                  <textarea
                    rows={3}
                    value={keyExperiences}
                    onChange={(e) => setKeyExperiences(e.target.value)}
                    placeholder="Lần đầu phát hiện phép thuật bộc phát trong vô thức..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Bí mật cá nhân</label>
                  <textarea
                    rows={3}
                    value={personalSecret}
                    onChange={(e) => setPersonalSecret(e.target.value)}
                    placeholder="Điều riêng tư bạn không dễ kể cho người mới quen..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Sự kiện đã ảnh hưởng đến tính cách</label>
                  <textarea
                    rows={3}
                    value={formativeEvents}
                    onChange={(e) => setFormativeEvents(e.target.value)}
                    placeholder="Một biến cố hoặc lời hứa đã định hình con người bạn hôm nay..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Điều nhân vật muốn che giấu</label>
                <input
                  type="text"
                  value={hiddenTruth}
                  onChange={(e) => setHiddenTruth(e.target.value)}
                  placeholder="Ví dụ: Nỗi bất an về xuất thân, một sai lầm nhỏ trong quá khứ..."
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* SECTION 5: MAGIC TRAITS */}
          {activeSection === 'magic' && (
            <div className="space-y-5">
              <div className="border-b border-[#C59B27]/15 pb-3">
                <h2 className="font-display text-xl font-semibold text-[#F5ECD8]">
                  Đặc điểm phép thuật
                </h2>
                <p className="mt-1 text-xs text-[#A99E8D]">
                  Mọi năng lực ban đầu đều cân bằng theo lứa tuổi tân sinh năm Nhất (1991), không vượt quá quy luật thế giới.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Năng khiếu ban đầu</label>
                  <input
                    type="text"
                    value={initialAptitude}
                    onChange={(e) => setInitialAptitude(e.target.value)}
                    placeholder="Ví dụ: Nhạy bén với âm thanh bùa chú, hoặc khéo tay khi pha chế..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Lĩnh vực phép thuật yêu thích</label>
                  <input
                    type="text"
                    value={favoriteMagicFields}
                    onChange={(e) => setFavoriteMagicFields(e.target.value)}
                    placeholder="Ví dụ: Bùa chú, Biến hình, Thảo dược học, Độc dược..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Khả năng đặc biệt (có giới hạn)</label>
                  <input
                    type="text"
                    value={specialAbility}
                    onChange={(e) => setSpecialAbility(e.target.value)}
                    placeholder="Ví dụ: Cảm nhận cảm xúc thoáng qua qua ánh mắt, trí nhớ thị giác tốt..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Điểm yếu trong phép thuật</label>
                  <input
                    type="text"
                    value={magicWeakness}
                    onChange={(e) => setMagicWeakness(e.target.value)}
                    placeholder="Ví dụ: Mất kiểm soát khi hoảng loạn, sợ độ cao khi bay..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-[#C59B27]/20 bg-[#1B1814] p-4 text-xs text-[#C9BDA9]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C59B27]" />
                  <span>
                    Cam kết Canon 1991: Nhân vật của bạn là một tân sinh độc lập sống song song với Harry Potter, tự xây dựng hành trình, bạn bè và bí mật riêng mà không thay thế vai trò nguyên tác.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation & Primary CTA */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#C59B27]/15 pt-5">
            <div className="flex items-center gap-2 text-xs text-[#A99E8D]">
              <BookOpen className="h-4 w-4 text-[#C59B27]" />
              <span>Có thể chơi hoàn toàn ngoại tuyến hoặc kết nối Gemini AI trong Cài đặt.</span>
            </div>

            <div className="flex items-center gap-3">
              {activeSection !== 'magic' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = SECTIONS.findIndex((s) => s.key === activeSection);
                    if (idx < SECTIONS.length - 1) setActiveSection(SECTIONS[idx + 1].key);
                  }}
                  className="min-h-[44px] rounded-lg border border-[#C59B27]/35 px-4 py-2 text-sm font-medium text-[#E0BA53] transition-colors hover:bg-[#C59B27]/10"
                >
                  Tiếp mục sau
                </button>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C59B27] px-6 py-2.5 text-sm font-semibold text-[#0B0A09] transition-colors hover:bg-[#E0BA53]"
              >
                <Sparkles className="h-4 w-4" />
                CHƠI NGAY
                <UserCheck className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
