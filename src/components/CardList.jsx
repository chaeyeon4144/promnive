import { Link } from "react-router";
import Card from "./Card";
import styles from "./CardList.module.css";

const CardList = ({ prompts }) => {
  return (
    <ul className={styles.list}>
      {prompts.map((prompt) => (
        <li key={prompt.id}>
          <Link to={`/prompts/${prompt.id}`} className={styles.link}>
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
  );
};
export default CardList;
