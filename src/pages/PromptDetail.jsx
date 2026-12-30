import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "react-router";
import Header from "../components/Header";
import NotFound from "./NotFound";
import Input from "../components/Input";
import Toast from "../components/Toast";
import Step from "../components/Step";
import Upload from "../components/Upload";
import Card from "../components/Card";
import styles from "./PromptDetail.module.css";
import { supabase } from "../lib/supabase";

// 첨부 종류 → 화면에서 부르는 이름
const UPLOAD_NAMES = {
  photo: "사진",
  file: "파일",
};

// ai 이름 → AI 사이트 주소
const AI_LINKS = {
  ChatGPT: "https://chatgpt.com/",
};

// 주소의 번호를 이름표(key)로 줘서, 다른 프롬프트로 가면 화면을 새로 만든다
const PromptDetail = () => {
  const params = useParams();
  return <PromptDetailContent key={params.id} />;
};

const PromptDetailContent = () => {
  const params = useParams();

  const [prompt, setPrompt] = useState(null);

  const [relatedPrompts, setRelatedPrompts] = useState([]);

  const [isLoading, setIsLoading] = useState(true);

  const [isError, setIsError] = useState(false);

  const [message, setMessage] = useState(null);

  const [savedIds, setSavedIds] = useState(
    () => JSON.parse(localStorage.getItem("savedIds")) ?? [],
  );

  const [blankValues, setBlankValues] = useState({});

  const [errors, setErrors] = useState({});

  const timerRef = useRef(null);

  const inputRefs = useRef({});

  // 화면이 새로 태어날 때 (다른 프롬프트로 올 때) 맨 위에서 시작
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    supabase
      .from("prompts")
      .select(
        "id, title, summary, promptText:prompt_text, images, topic, ai, uploads, creator, blanks",
      )
      .eq("id", params.id)
      .maybeSingle()
      .then((result) => {
        if (result.error) {
          setIsLoading(false);
          setIsError(true);
          return;
        }

        setIsLoading(false);
        setPrompt(result.data);
      });
  }, [params.id]);

  // 프롬프트가 도착하면, 같은 주제에서 자기를 빼고 2개까지 받아 온다
  useEffect(() => {
    if (!prompt) return;

    supabase
      .from("prompts")
      .select("id, title, summary, images, topic, creator")
      .eq("topic", prompt.topic)
      .neq("id", prompt.id)
      .order("id")
      .limit(2)
      .then((result) => {
        if (result.error) return;

        setRelatedPrompts(result.data);
      });
  }, [prompt]);

  if (isLoading) {
    return (
      <main className={styles.detail}>
        <Header />
        <p className={styles.empty}>프롬프트를 불러오고 있어요</p>
      </main>
    );
  }

  if (isError === true) {
    return (
      <main className={styles.detail}>
        <Header />
        <p className={styles.empty}>
          {"프롬프트를 불러오지 못했어요.\n잠시 후 새로고침해 주세요"}
        </p>
      </main>
    );
  }

  if (!prompt) {
    return <NotFound />;
  }

  const uploadCount = prompt.uploads.length;
  const uploadName = UPLOAD_NAMES[prompt.uploads[0]?.type];

  // 첨부 없으면 한 줄 정보에서 빼고, 02번은 새 채팅
  let uploadLabel = null;
  let uploadAction = "새 채팅을 열어요";
  if (uploadCount === 1) {
    uploadLabel = `${uploadName} 필요`;
    uploadAction = `${uploadName}을 첨부해요`;
  } else if (uploadCount > 1) {
    // TODO: 파일 여러 개 · 사진과 파일 섞기는 그런 프롬프트가 생기면 정한다
    uploadLabel = `사진 ${uploadCount}장 필요`;
    uploadAction = `사진 ${uploadCount}장을 순서대로 첨부해요`;
  }

  const steps = [
    "프롬프트 복사하기 버튼을 눌러요",
    `${prompt.ai}에서 ${uploadAction}`,
    "붙여 넣고 보내요",
  ];

  const aiLink = AI_LINKS[prompt.ai];

  const isSaved = savedIds.includes(prompt.id);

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

  const showToast = (text) => {
    clearTimeout(timerRef.current);
    setMessage(text);
    timerRef.current = setTimeout(() => {
      setMessage(null);
    }, 2000);
  };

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
        showToast("복사했어요");
      })
      .catch(() => {
        showToast("복사하지 못했어요. 다시 눌러 주세요");
      });
  };

  const handleShare = () => {
    if (!navigator.share) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => {
          showToast("링크를 복사했어요");
        })
        .catch(() => {
          showToast("링크를 복사하지 못했어요. 다시 눌러 주세요");
        });
      return;
    }
    navigator
      .share({
        title: prompt.title,
        url: window.location.href,
      })
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }
        showToast("공유하지 못했어요. 다시 눌러 주세요");
      });
  };

  const handleSave = () => {
    const newIds = isSaved
      ? savedIds.filter((id) => id !== prompt.id)
      : [prompt.id, ...savedIds];
    setSavedIds(newIds);
    localStorage.setItem("savedIds", JSON.stringify(newIds));
    showToast(isSaved ? "저장을 취소했어요" : "저장했어요");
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
          <div className={styles.heading}>
            <div className={styles.titleRow}>
              <h1 className={styles.title}>{prompt.title}</h1>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label="공유하기"
                  onClick={handleShare}
                >
                  <img src="/icons/share.svg" alt="" />
                </button>
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={isSaved ? "저장 취소하기" : "저장하기"}
                  onClick={handleSave}
                >
                  <img
                    src={
                      isSaved
                        ? "/icons/bookmark-fill.svg"
                        : "/icons/bookmark.svg"
                    }
                    alt=""
                  />
                </button>
              </div>
            </div>
            <p className={styles.summary}>{prompt.summary}</p>
          </div>
          <div className={styles.details}>
            <p className={styles.meta}>
              {prompt.ai} · {prompt.topic} {uploadLabel && `· ${uploadLabel}`}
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
      <section className={styles.howTo}>
        <h2 className={styles.howToTitle}>이용 방법</h2>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <Step
              number={String(index + 1).padStart(2, "0")}
              text={step}
              key={index}
            >
              {index === 1 && uploadCount > 0 && (
                <ol className={styles.uploads}>
                  {prompt.uploads.map((upload, uploadIndex) => (
                    <Upload
                      key={uploadIndex}
                      number={uploadCount > 1 ? uploadIndex + 1 : null}
                      label={upload.label}
                      help={upload.help}
                    />
                  ))}
                </ol>
              )}
              {/* 02번에만 AI 열기 */}
              {index === 1 && (
                <a
                  className={styles.aiLink}
                  href={aiLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {prompt.ai} 열기
                  <img src="/icons/arrow-up-right.svg" alt="" />
                </a>
              )}
            </Step>
          ))}
        </ol>
      </section>
      {relatedPrompts.length > 0 && (
        <section className={styles.related}>
          <h2 className={styles.relatedTitle}>비슷한 프롬프트</h2>
          <ul className={styles.cardList}>
            {relatedPrompts.map((item) => (
              <li key={item.id}>
                <Link to={`/prompts/${item.id}`} className={styles.cardLink}>
                  <Card
                    image={item.images[0]}
                    title={item.title}
                    summary={item.summary}
                    topic={item.topic}
                    creatorName={item.creator.name}
                  />
                </Link>
              </li>
            ))}
          </ul>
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
