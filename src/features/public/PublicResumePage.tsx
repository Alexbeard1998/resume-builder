import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import { api } from "../../api/client";
import { useToast } from "../../components/ui/ToastContext";
import { Modal } from "../../components/ui/Modal";
import { Input, Textarea } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { QRCodeBlock } from "../../components/ui/QRCodeBlock";

interface PublicResumeData {
  user: {
    name: string;
    username: string;
  };
  resume: {
    id: string;
    title: string;
    template: "classic" | "modern" | "minimal";
    personalInfo: {
      fullName: string;
      email: string;
      phone: string;
      location: string;
      summary: string;
    };
    experience: Array<{
      id: string;
      company: string;
      position: string;
      startDate: string;
      endDate: string;
      description: string;
    }>;
    education: Array<{
      id: string;
      institution: string;
      degree: string;
      year: string;
    }>;
    skills: string[];
  };
}

export const PublicResumePage = () => {
  const { username } = useParams<{ username: string }>();
  const [data, setData] = useState<PublicResumeData | null>(null);
  const [status, setStatus] = useState<"loading" | "succeeded" | "failed">(
    "loading",
  );
  const [error, setError] = useState<string | null>(null);

  const resumeRef = useRef<HTMLDivElement>(null);

  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  const handlePrint = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: data
      ? `${data.resume.personalInfo.fullName || data.user.name} - резюме`
      : "resume",
    bodyClass: isDark ? "dark" : "",
    pageStyle: `
      @page {
        size: A4;
        margin: 0;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          margin: 15mm 15mm;
          padding: 2;
        }
        /* Стили для тёмной темы внутри PDF */
        .dark {
          background-color: #1e2023 !important;
          color: #ffffff !important;
        }
        .dark .text-gray-900, .dark .text-black {
          color: #ffffff !important;
        }
        .dark .text-gray-700 {
          color: #d1d5db !important;
        }
        .dark .text-gray-600, .dark .text-gray-500 {
          color: #9ca3af !important;
        }
        .dark .bg-white {
          background-color: #2C2F33 !important;
        }
        .dark .bg-blue-100 {
          background-color: #1e3a8a !important;
        }
        .dark .text-blue-800 {
          color: #bfdbfe !important;
        }
        
        /* Прячем кнопки и QR-код из PDF */
        button, .qr-code-block, .qr-code-block * {
          display: none !important;
        }
      }
    `,
  });

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const { showToast } = useToast();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    hrName: "",
    hrEmail: "",
    message: "",
  });
  const [isSending, setIsSending] = useState(false);

  const handleSendInvite = async () => {
    if (!inviteForm.hrName || !inviteForm.hrEmail || !inviteForm.message) {
      showToast("Заполните все поля", "error");
      return;
    }

    if (!data) return;

    setIsSending(true);
    try {
      await api.sendInvitation({
        resumeId: data.resume.id,
        hrName: inviteForm.hrName,
        hrEmail: inviteForm.hrEmail,
        message: inviteForm.message,
      });
      showToast("Приглашение отправлено!", "success");
      setIsInviteModalOpen(false);
      setInviteForm({ hrName: "", hrEmail: "", message: "" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Ошибка отправки";
      showToast(message, "error");
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    const loadResume = async () => {
      if (!username) return;

      try {
        setStatus("loading");
        const result = await api.getPublicResume(username);
        setData(result);
        setStatus("succeeded");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ошибка загрузки");
        setStatus("failed");
      }
    };

    loadResume();
  }, [username]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black">
        <p className="text-gray-500 dark:text-gray-400">Загрузка резюме...</p>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
            Резюме не найдено
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{error}</p>
          <Link
            to="/"
            className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            ← На главную
          </Link>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { user, resume } = data;
  const { personalInfo, experience, education, skills } = resume;
  const template = resume.template || "classic";

  const templateStyles = {
    classic: {
      container: "bg-white dark:bg-gray-900",
      title: "text-gray-900 dark:text-white",
      accent: "text-blue-500",
    },
    modern: {
      container:
        "bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-black border-l-4 border-blue-500",
      title: "text-blue-600 dark:text-blue-400 font-bold",
      accent: "text-blue-600",
    },
    minimal: {
      container:
        "bg-white dark:bg-black border border-gray-200 dark:border-gray-800",
      title: "text-black dark:text-white font-light",
      accent: "text-gray-500",
    },
  } as const;
  const styles = templateStyles[template];
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black py-12">
      {/* Кнопка печати */}
      <div className="max-w-3xl mx-auto mb-4 flex justify-end">
        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          📄 Скачать PDF
        </button>
      </div>
      <div
        ref={resumeRef}
        className={`max-w-3xl mx-auto rounded-lg shadow-lg p-8 ${styles.container}`}
      >
        {/* Шапка */}
        <div className="border-b border-gray-200 dark:border-gray-800 pb-6 mb-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
            {/* Левая часть — информация */}
            <div className="flex-1">
              <h1 className={`text-3xl font-bold mb-2 ${styles.title}`}>
                {personalInfo.fullName || user.name}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
                {resume.title}
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                {personalInfo.email && <span>✉️ {personalInfo.email}</span>}
                {personalInfo.phone && <span>📱 {personalInfo.phone}</span>}
                {personalInfo.location && (
                  <span>📍 {personalInfo.location}</span>
                )}
              </div>
              <button
                onClick={() => setIsInviteModalOpen(true)}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                📩 Пригласить на собеседование
              </button>
            </div>

            {/* Правая часть — QR */}
            <div className="flex-shrink-0 md:ml-4">
              <QRCodeBlock url={window.location.href} size={128} />
            </div>
          </div>
        </div>

        {/* О себе */}
        {personalInfo.summary && (
          <section className="mb-8">
            <h2 className={`text-xl font-semibold ${styles.accent} mb-3`}>
              О себе
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {personalInfo.summary}
            </p>
          </section>
        )}

        {/* Опыт работы */}
        {experience.length > 0 && (
          <section className="mb-8">
            <h2 className={`text-xl font-semibold ${styles.accent} mb-3`}>
              Опыт работы
            </h2>
            <div className="space-y-6">
              {experience.map((exp) => (
                <div key={exp.id} className="border-l-2 border-blue-500 pl-4">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {exp.position}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                    {exp.company} • {exp.startDate} - {exp.endDate}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Образование */}
        {education.length > 0 && (
          <section className="mb-8">
            <h2 className={`text-xl font-semibold ${styles.accent} mb-3`}>
              Образование
            </h2>
            <div className="space-y-4">
              {education.map((edu) => (
                <div key={edu.id}>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {edu.degree}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {edu.institution} • {edu.year}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Навыки */}
        {skills.length > 0 && (
          <section>
            <h2 className={`text-xl font-semibold ${styles.accent} mb-3`}>
              Навыки
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Футер */}
      <div className="text-center mt-6">
        <Link
          to="/"
          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm"
        >
          ← Создайте своё резюме
        </Link>
      </div>

      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Пригласить на собеседование"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsInviteModalOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleSendInvite} isLoading={isSending}>
              Отправить
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <Input
            label="Ваше имя"
            value={inviteForm.hrName}
            onChange={(e) =>
              setInviteForm({ ...inviteForm, hrName: e.target.value })
            }
            placeholder="Иван HR"
          />
          <Input
            label="Ваш Email"
            type="email"
            value={inviteForm.hrEmail}
            onChange={(e) =>
              setInviteForm({ ...inviteForm, hrEmail: e.target.value })
            }
            placeholder="hr@company.com"
          />
          <Textarea
            label="Сообщение"
            value={inviteForm.message}
            onChange={(e) =>
              setInviteForm({ ...inviteForm, message: e.target.value })
            }
            rows={4}
            placeholder="Здравствуйте! Мы хотим пригласить вас..."
          />
        </div>
      </Modal>
    </div>
  );
};
