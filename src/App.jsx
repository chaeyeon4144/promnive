import { PROMPTS } from "./data/prompts";
import "./App.css";

function App() {
  return (
    <ul>
      {PROMPTS.map((prompt) => (
        <li key={prompt.id}>{prompt.title}</li>
      ))}
    </ul>
  );
}

export default App;
