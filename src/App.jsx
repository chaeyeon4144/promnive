import { PROMPTS } from "./data/prompts";
import Card from "./components/Card";
import styles from "./App.module.css";

function App() {
  return (
    <ul className={styles.list}>
      {PROMPTS.map((prompt) => (
        <li key={prompt.id}>
          <Card
            image={prompt.images[0]}
            title={prompt.title}
            summary={prompt.summary}
            topic={prompt.topic}
            creatorName={prompt.creator.name}
          />
        </li>
      ))}
    </ul>
  );
}

export default App;
