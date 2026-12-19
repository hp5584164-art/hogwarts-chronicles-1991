import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, RefreshCw, ShieldAlert, Trash2, Volume2, VolumeX, Wifi } from 'lucide-react';
import { testGeminiConnection } from '../../services/aiClient';
import { clearUserApiKey, getSavedUserApiKey, saveUserApiKey } from '../../services/storageManager';
import type { GameState } from '../../types/game';

interface SettingsTabProps {
  state: GameState;
  onUpdateSettings: (partial: Partial<GameState['settings']>) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ state, onUpdateSettings }) => {
  const [apiKeyInput, setApiKeyInput] = useState<string>(() => getSavedUserApiKey());
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleSaveKey = () => {
    if (!apiKeyInput.trim()) {
      setFeedback('Vui lòng nhập API key hoặc xóa key nếu muốn dùng chế độ không cần key.');
      return;
    }
    const ok = saveUserApiKey(apiKeyInput);
    setFeedback(
      ok
        ? 'Đã lưu API key cục bộ trên trình duyệt của bạn. Hãy bấm "Kiểm tra kết nối" để xác nhận.'
        : 'Không thể lưu vào trình duyệt.'
    );
  };

  const handleDeleteKey = () => {
    clearUserApiKey();
    setApiKeyInput('');
    onUpdateSettings({
      connectionStatus: 'untested',
      lastConnectionMessage: 'Đã xóa API key cá nhân. Có thể tiếp tục chơi bằng Story Engine.',
    });
    setFeedback('Đã xóa Gemini API key khỏi bộ nhớ cục bộ.');
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setFeedback('');
    // Save current typed key if not saved yet
    if (apiKeyInput.trim()) {
      saveUserApiKey(apiKeyInput);
    }
    const result = await testGeminiConnection();
    setTesting(false);

    if (result.ok) {
      onUpdateSettings({
        connectionStatus: 'connected',
        lastConnectionMessage: result.message,
      });
      setFeedback(result.message);
    } else {
      onUpdateSettings({
        connectionStatus: 'error',
        lastConnectionMessage: result.message,
      });
      setFeedback(result.message);
    }
  };

  const statusText =
    state.settings.connectionStatus === 'connected'
      ? 'Đã kết nối Gemini AI'
      : state.settings.connectionStatus === 'fallback'
        ? 'Đang dùng chế độ dự phòng Story Engine'
        : state.settings.connectionStatus === 'error'
          ? 'Lỗi kết nối (Story Engine vẫn sẵn sàng)'
          : 'Chưa kiểm tra / Chạy ngoại tuyến';

  return (
    <div className="space-y-6">
      {/* Mode & Audio Preferences */}
      <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6">
        <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
          Cài đặt Trò chơi & Chế độ Kể chuyện
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#C59B27]/15 bg-[#1B1814] p-4">
            <div>
              <div className="text-sm font-semibold text-[#F5ECD8]">AI Storytelling (Gemini)</div>
              <div className="mt-0.5 text-xs text-[#A99E8D]">
                Khi tắt hoặc khi lỗi mạng/429/503, trò chơi tự động chuyển sang Story Engine nội bộ.
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ aiEnabled: !state.settings.aiEnabled })}
              className={`min-h-[40px] shrink-0 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                state.settings.aiEnabled
                  ? 'bg-[#C59B27] text-[#0B0A09]'
                  : 'border border-[#C59B27]/30 bg-[#141210] text-[#A99E8D]'
              }`}
            >
              {state.settings.aiEnabled ? 'Đang bật' : 'Đã tắt'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#C59B27]/15 bg-[#1B1814] p-4">
            <div className="flex items-center gap-3">
              {state.settings.soundEnabled ? (
                <Volume2 className="h-5 w-5 text-[#E0BA53]" />
              ) : (
                <VolumeX className="h-5 w-5 text-[#A99E8D]" />
              )}
              <div>
                <div className="text-sm font-semibold text-[#F5ECD8]">Âm thanh Ma thuật</div>
                <div className="mt-0.5 text-xs text-[#A99E8D]">
                  Âm vang nhẹ khi Phân loại, lật trang và lưu dữ liệu.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ soundEnabled: !state.settings.soundEnabled })}
              className={`min-h-[40px] shrink-0 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                state.settings.soundEnabled
                  ? 'bg-[#C59B27] text-[#0B0A09]'
                  : 'border border-[#C59B27]/30 bg-[#141210] text-[#A99E8D]'
              }`}
            >
              {state.settings.soundEnabled ? 'Bật' : 'Tắt'}
            </button>
          </div>
        </div>
      </div>

      {/* Gemini API Key Management */}
      <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#E0BA53]" />
            <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
              Quản lý Gemini API Key (Tùy chọn)
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#C9BDA9]">
            <Wifi className="h-4 w-4 text-[#C59B27]" />
            <span>Trạng thái: {statusText}</span>
          </div>
        </div>

        <p className="mt-2 text-xs text-[#A99E8D]">
          Không bắt buộc nhập API key mới vào được game. Nếu bạn muốn trải nghiệm hội thoại tự do bằng key cá nhân, hãy nhập bên dưới.
        </p>

        <div className="mt-4 rounded-lg border border-[#D97706]/35 bg-[#451A03]/25 p-3.5 text-xs text-[#FCD34D]">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Lưu ý bảo mật: Khi bấm Lưu, API key được lưu cục bộ trên trình duyệt của chính bạn (LocalStorage) và chỉ gửi tới máy chủ của ứng dụng khi gọi AI — không bao giờ hiển thị trong nhật ký hay gửi vào nội dung NPC. Hãy cân nhắc bảo mật khi sử dụng thiết bị công cộng.
            </span>
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-1.5 block text-xs font-medium text-[#C9BDA9]">
            Gemini API Key
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza..."
                autoComplete="off"
                className="w-full rounded-lg border border-[#C59B27]/25 bg-[#12100E] py-2.5 pl-3.5 pr-11 text-sm text-[#EAE0D0] placeholder-[#7D7366] focus:border-[#C59B27] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                aria-label={showKey ? 'Ẩn API key' : 'Hiện API key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A99E8D] hover:text-[#EAE0D0]"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <button
              type="button"
              onClick={handleSaveKey}
              className="min-h-[44px] shrink-0 rounded-lg bg-[#C59B27] px-4 py-2 text-xs font-semibold text-[#0B0A09] hover:bg-[#E0BA53]"
            >
              Lưu key
            </button>
            <button
              type="button"
              onClick={handleDeleteKey}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#991B1B]/50 px-4 py-2 text-xs text-[#FCA5A5] hover:bg-[#450A0A]/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa key
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={testing}
              onClick={handleTestConnection}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#C59B27]/45 bg-[#1B1814] px-4 py-2 text-xs font-medium text-[#E0BA53] hover:bg-[#C59B27]/15 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
              {testing ? 'Đang kiểm tra...' : state.settings.connectionStatus === 'error' ? 'Thử lại kết nối' : 'Kiểm tra kết nối'}
            </button>
            <span className="text-xs text-[#C9BDA9]">{state.settings.lastConnectionMessage}</span>
          </div>

          {feedback && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#E0BA53]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
