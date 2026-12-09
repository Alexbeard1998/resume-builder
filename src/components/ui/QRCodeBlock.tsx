import { QRCodeSVG } from "qrcode.react";
import { useToast } from "./ToastContext";

interface QRCodeBlockProps {
  url: string;
  size?: number;
}

export const QRCodeBlock = ({ url, size = 128 }: QRCodeBlockProps) => {
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Ссылка скопирована", "success");
    } catch {
      showToast("Не удалось скопировать", "error");
    }
  };

  return (
    <div className="qr-code-block flex flex-col items-center gap-3 p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800">
      <QRCodeSVG
        value={url}
        size={size}
        bgColor="#ffffff"
        fgColor="#111827"
        level="M"
      />
      <p className="text-xs text-gray-500 dark:text-gray-400 text-center break-all max-w-[200px]">
        {url}
      </p>
      <button
        onClick={handleCopy}
        className="text-sm text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
      >
        Скопировать ссылку
      </button>
    </div>
  );
};