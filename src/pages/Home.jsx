import { useState, useEffect } from "react";
import { Link } from "react-router";
import Header from "../components/Header";
import Chip from "../components/Chip";
import { TOPICS } from "../data/topics";
import Card from "../components/Card";
import styles from "./Home.module.css";

const Home = () => {
  // 받아 온 프롬프트 (처음은 빈 목록)
  const [prompts, setPrompts] = useState([]);

  useEffect(() => {
    fetch("/prompts.json")
      .then((response) => response.json())
      .then((data) => setPrompts(data));
  }, []);

  // 지금 고른 주제 (처음은 "전체")
  const [picked, setPicked] = useState("전체");

  //  걸러진 카드
  const visiblePrompts = prompts.filter(
    (prompt) => picked === prompt.topic || picked === "전체",
  );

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
      {visiblePrompts.length === 0 ? (
        <p className={styles.empty}>아직 이 주제의 프롬프트가 없어요</p>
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
