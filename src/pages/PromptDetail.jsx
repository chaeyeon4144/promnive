import { useParams } from "react-router";
import { PROMPTS } from "../data/prompts";
import NotFound from "./NotFound";

const PromptDetail = () => {
  const params = useParams();

  const prompt = PROMPTS.find((prompt) => Number(params.id) === prompt.id);

  if (!prompt) {
    return <NotFound />;
  }

  return (
    <main>
      <img alt={`${prompt.title} 결과 예시`} src={prompt.images[0]} />
      <h1>{prompt.title}</h1>
      <p>{prompt.summary}</p>
    </main>
  );
};
export default PromptDetail;
