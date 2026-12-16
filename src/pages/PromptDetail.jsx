import { useState, useRef } from "react";
import { useParams } from "react-router";
import { PROMPTS } from "../data/prompts";
import Header from "../components/Header";
import NotFound from "./NotFound";
import Input from "../components/Input";
import Toast from "../components/Toast";
import styles from "./PromptDetail.module.css";

// attachment 값 → 화면 문구
const ATTACHMENT_LABELS = {
  photo: "사진 필요",
  file: "파일 필요",
};

const PromptDetail = () => {
  const [message, setMessage] = useState(null);

  const [blankValues, setBlankValues] = useState({});

  const [errors, setErrors] = useState({});

  const timerRef = useRef(null);

  const inputRefs = useRef({});

  const params = useParams();

  const prompt = PROMPTS.find((prompt) => Number(params.id) === prompt.id);

  if (!prompt) {
    return <NotFound />;
  }

  const attachmentLabel = ATTACHMENT_LABELS[prompt.attachment];

  let copyText = prompt.promptText;
  prompt.blanks.forEach((blank) => {
    if (blankValues[blank.name]?.trim()) {
      copyText = copyText.replaceAll(
        `{${blank.name}}`,
        blankValues[blank.name],
      );
    } else if (blank.fallback) {
      copyText = copyText.replaceAll(`{${blank.name}}`, blank.fallback);
    }
  });

  const handleCopy = () => {
    const newErrors = {};
    prompt.blanks.forEach((blank) => {
      if (!blankValues[blank.name]?.trim() && !blank.fallback) {
        newErrors[blank.name] = "입력해 주세요";
      }
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      const firstName = Object.keys(newErrors)[0];
      inputRefs.current[firstName].focus();
      return;
    }
    navigator.clipboard
      .writeText(copyText)
      .then(() => {
        clearTimeout(timerRef.current);
        setMessage("복사했어요");
        timerRef.current = setTimeout(() => {
          setMessage(null);
        }, 2000);
      })
      .catch(() => {
        clearTimeout(timerRef.current);
        setMessage("복사하지 못했어요. 다시 눌러 주세요");
        timerRef.current = setTimeout(() => {
          setMessage(null);
        }, 2000);
      });
  };

  const handleChange = (e) => {
    setBlankValues({ ...blankValues, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  return (
    <main className={styles.detail}>
      <Header />
      <div className={styles.intro}>
        <img
          alt={`${prompt.title} 결과 예시`}
          src={prompt.images[0]}
          className={styles.image}
        />
        <div className={styles.info}>
          <h1 className={styles.title}>{prompt.title}</h1>
          <p className={styles.summary}>{prompt.summary}</p>
          <p className={styles.meta}>
            {prompt.ai} · {prompt.topic}{" "}
            {attachmentLabel && `· ${attachmentLabel}`}
          </p>
          <p className={styles.source}>
            {prompt.creator.instagram ? (
              <a
                className={styles.sourceLink}
                href={prompt.creator.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                출처 {prompt.creator.name}
                <img src="/icons/arrow-up-right.svg" alt="" />
              </a>
            ) : (
              `출처 ${prompt.creator.name}`
            )}
          </p>
        </div>
      </div>
      {prompt.blanks.length > 0 && (
        <section className={styles.blank}>
          <h2 className={styles.blankTitle}>프롬프트에 넣을 내용</h2>
          <div className={styles.fields}>
            {prompt.blanks.map((blank) => (
              <Input
                key={blank.name}
                label={blank.label}
                placeholder={`예: ${blank.example}`}
                onChange={handleChange}
                name={blank.name}
                help={blank.help}
                error={errors[blank.name]}
                ref={(el) => {
                  inputRefs.current[blank.name] = el;
                }}
              />
            ))}
          </div>
        </section>
      )}
      <div className={styles.bottomBar}>
        <button type="button" className={styles.button} onClick={handleCopy}>
          프롬프트 복사하기
        </button>
      </div>
      {message && <Toast message={message} />}
    </main>
  );
};
export default PromptDetail;
