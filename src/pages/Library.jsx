import Header from "../components/Header";
import CardList from "../components/CardList";
import { useEffect, useState } from "react";
import styles from "./Library.module.css";
import { supabase } from "../lib/supabase";

const Library = () => {
  const [savedIds] = useState(
    () => JSON.parse(localStorage.getItem("savedIds")) ?? [],
  );

  // 받아 온 프롬프트 (처음은 빈 목록)
  const [prompts, setPrompts] = useState([]);
  // 불러오느 중인가?
  const [isLoading, setIsLoading] = useState(true);

  // 실패했나?
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    supabase
      .from("prompts")
      .select("id, title, summary, images, topic, creator")
      .in("id", savedIds)
      .then((result) => {
        if (result.error) {
          setIsLoading(false);
          setIsError(true);
          return;
        }

        setPrompts(result.data);
        setIsLoading(false);
      });
  }, [savedIds]);

  // 저장한 순서대로 세운 프롬프트 (못 찾은 번호는 뺀다)
  const savedPrompts = savedIds
    .map((id) => prompts.find((prompt) => prompt.id === id))
    .filter((prompt) => prompt !== undefined);

  // 카드 대신 보여 줄 문구 (없으면 카드를 보여준다)
  let message = null;
  if (isLoading) {
    message = "저장한 프롬프트를 불러오고 있어요";
  } else if (isError) {
    message = "저장한 프롬프트를 불러오지 못했어요.\n잠시 후 새로고침해 주세요";
  }

  return (
    <main className={styles.library}>
      <Header />
      <div className={styles.heading}>
        <h1 className={styles.title}>보관함</h1>
        <p className={styles.notice}>이 기기에만 저장돼요</p>
      </div>
      {message ? (
        <p className={styles.message}>{message}</p>
      ) : (
        <CardList prompts={savedPrompts} />
      )}
    </main>
  );
};
export default Library;
