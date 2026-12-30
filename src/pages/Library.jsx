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

  useEffect(() => {
    supabase
      .from("prompts")
      .select("id, title, summary, images, topic, creator")
      .in("id", savedIds)
      .then((result) => {
        setPrompts(result.data);
      });
  }, [savedIds]);

  // 저장한 순서대로 세운 프롬프트 (못 찾은 번호는 뺀다)
  const savedPrompts = savedIds
    .map((id) => prompts.find((prompt) => prompt.id === id))
    .filter((prompt) => prompt !== undefined);

  return (
    <main className={styles.library}>
      <Header />
      <div className={styles.heading}>
        <h1 className={styles.title}>보관함</h1>
        <p className={styles.notice}>이 기기에만 저장돼요</p>
      </div>
      <CardList prompts={savedPrompts} />
    </main>
  );
};
export default Library;
