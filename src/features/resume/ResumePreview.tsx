import { memo } from "react";
import { useAppSelector } from "../../app/hooks";

export const ResumePreview = memo(() => {
  const personalInfo = useAppSelector((state) => state.resume.personalInfo);
  const experience = useAppSelector((state) => state.resume.experience);
  const education = useAppSelector((state) => state.resume.education);
  const template = useAppSelector((state) => state.resume.template);
  const skills = useAppSelector((state) => state.resume.skills);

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
    <div
      className={`${styles.container} rounded-lg shadow-lg p-6 min-h-[500px]`}
    >
      <h1 className={`text-2xl font-bold mb-2 ${styles.title}`}>
        {personalInfo.fullName || "Ваше имя"}
      </h1>
      <p className="text-gray-600 dark:text-gray-400 mb-4">
        {personalInfo.email} • {personalInfo.phone} • {personalInfo.location}
      </p>

      {personalInfo.summary && (
        <div className="mb-6">
          <h4 className={`font-semibold mb-2 ${styles.accent}`}>
            О себе
          </h4>
          <p className="text-gray-700 dark:text-gray-300 text-sm">
            {personalInfo.summary}
          </p>
        </div>
      )}

      {experience.length > 0 && (
        <div className="mb-6">
          <h4 className={`font-semibold mb-2 ${styles.accent}`}>
            Опыт работы
          </h4>
          {experience.map((exp) => (
            <div key={exp.id} className="mb-3">
              <p className="font-medium text-gray-900 dark:text-white">
                {exp.position}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {exp.company} • {exp.startDate} - {exp.endDate}
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {exp.description}
              </p>
            </div>
          ))}
        </div>
      )}

      {education.length > 0 && (
        <div className="mb-6">
          <h4 className={`font-semibold mb-2 ${styles.accent}`}>
            Образование
          </h4>
          {education.map((edu) => (
            <div key={edu.id} className="mb-2">
              <p className="font-medium text-gray-900 dark:text-white">
                {edu.degree}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {edu.institution} • {edu.year}
              </p>
            </div>
          ))}
        </div>
      )}

      {skills.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">
            Навыки
          </h4>
          <div className="flex flex-wrap gap-1">
            {skills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

ResumePreview.displayName = "ResumePreview";
