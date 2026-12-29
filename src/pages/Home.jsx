import { useState, useEffect } from "react";
import { Link } from "react-router";
import Header from "../components/Header";
import Chip from "../components/Chip";
import { TOPICS } from "../data/topics";
import Card from "../components/Card";
import styles from "./Home.module.css";
import { supabase } from "../lib/supabase";

const Home = () => {
  // 받아 온 프롬프트 (처음은 빈 목록)
  const [prompts, setPrompts] = useState([]);

  // 불러오는 중인가?
  const [isLoading, setIsLoading] = useState(true);

  // 실패했나?
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    supabase
      .from("prompts")
      .select("id, title, summary, images, topic, creator")
      .order("id")
      .then((result) => {
        if (result.error) {
          setIsLoading(false);
          setIsError(true);
          return;
        }

        setPrompts(result.data);
        setIsLoading(false);
      });
  }, []);

  // 지금 고른 주제 (처음은 "전체")
  const [picked, setPicked] = useState("전체");

  //  걸러진 카드
  const visiblePrompts = prompts.filter(
    (prompt) => picked === prompt.topic || picked === "전체",
  );

  // 카드 대신 보여 줄 문구 (없으면 카드를 보여 준다)
  let message = null;

  if (isLoading) {
    message = "프롬프트를 불러오고 있어요";
  } else if (isError === true) {
    message = "프롬프트를 불러오지 못했어요.\n잠시 후 새로고침해 주세요";
  } else if (visiblePrompts.length === 0) {
    message = "아직 이 주제의 프롬프트가 없어요";
  }

  return (
    <main className={styles.home}>
      <Header />
      <div className={styles.chipRow}>
        <Chip
          label="전체"
          selected={picked === "전체"}
          onClick={() => setPicked("전체")}
        />
        {TOPICS.map((topic) => (
          <Chip
            key={topic}
            label={topic}
            selected={picked === topic}
            onClick={() => setPicked(topic)}
          />
        ))}
      </div>
      {message ? (
        <p className={styles.empty}>{message}</p>
      ) : (
        <ul className={styles.list}>
          {visiblePrompts.map((prompt) => (
            <li key={prompt.id}>
              <Link to={`/prompts/${prompt.id}`} className={styles.cardLink}>
                <Card
                  image={prompt.images[0]}
                  title={prompt.title}
                  summary={prompt.summary}
                  topic={prompt.topic}
                  creatorName={prompt.creator.name}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};
export default Home;
